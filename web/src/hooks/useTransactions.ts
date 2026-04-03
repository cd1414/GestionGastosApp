import { useState } from 'react';
import { createTag, createTransaction } from '../api';
import type { Transaction } from '../api';
import { useAppDispatch, useAppState } from '../state';

const initialTransactionForm = {
  type: 'EXPENSE' as Transaction['type'],
  accountId: '',
  counterpartyAccountId: '',
  categoryId: '',
  amount: '',
  currency: 'USD',
  occurredAt: new Date().toISOString().slice(0, 16),
  note: '',
  tagIds: [] as string[]
};

export function useTransactions(setModalError: (value: string) => void) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [transactionForm, setTransactionForm] = useState({ ...initialTransactionForm });
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showNewTagInput, setShowNewTagInput] = useState(false);
  const [newTagName, setNewTagName] = useState('');

  const resetTransactionForm = () => {
    setTransactionForm({
      ...initialTransactionForm,
      occurredAt: new Date().toISOString().slice(0, 16)
    });
  };

  const handleToggleTag = (tagId: string) => {
    if (transactionForm.tagIds.includes(tagId)) {
      setTransactionForm({
        ...transactionForm,
        tagIds: transactionForm.tagIds.filter((id) => id !== tagId)
      });
      return;
    }
    if (transactionForm.tagIds.length >= 5) {
      setModalError('Selecciona maximo 5 etiquetas.');
      return;
    }
    setTransactionForm({
      ...transactionForm,
      tagIds: [...transactionForm.tagIds, tagId]
    });
  };

  const handleCreateInlineTag = async () => {
    const candidateName = newTagName.trim();
    if (!candidateName) {
      setModalError('El nombre de la etiqueta es obligatorio.');
      return;
    }
    if (!state.activeSpaceId) return;
    if (transactionForm.tagIds.length >= 5) {
      setModalError('Selecciona maximo 5 etiquetas.');
      return;
    }
    const existing = state.tags.find((tag) => tag.name.trim().toLowerCase() === candidateName.toLowerCase());
    if (existing) {
      if (!transactionForm.tagIds.includes(existing.id)) {
        setTransactionForm({ ...transactionForm, tagIds: [...transactionForm.tagIds, existing.id] });
      }
      setNewTagName('');
      setShowNewTagInput(false);
      return;
    }
    const created = await createTag(state.activeSpaceId, { name: candidateName });
    dispatch({ type: 'setTags', tags: [...state.tags, created.tag] });
    setTransactionForm({ ...transactionForm, tagIds: [...transactionForm.tagIds, created.tag.id] });
    setNewTagName('');
    setShowNewTagInput(false);
  };

  const handleCreateTransaction = async () => {
    if (!transactionForm.accountId) {
      setModalError('Selecciona una cuenta.');
      return;
    }
    if (!transactionForm.amount) {
      setModalError('Ingresa un monto valido.');
      return;
    }
    if (transactionForm.tagIds.length > 5) {
      setModalError('Selecciona maximo 5 etiquetas.');
      return;
    }
    if (!state.activeSpaceId || !transactionForm.accountId || !transactionForm.amount) return;
    const selectedAccount = state.accounts.find((a) => a.id === transactionForm.accountId);
    const currency = transactionForm.currency || selectedAccount?.currency || 'USD';
    if (transactionForm.type === 'TRANSFER') {
      if (!transactionForm.counterpartyAccountId) return;
      const destination = state.accounts.find((a) => a.id === transactionForm.counterpartyAccountId);
      if (!destination) return;
      if (destination.currency !== currency) {
        setModalError('La cuenta destino debe tener la misma moneda.');
        return;
      }
      const amount = Number(transactionForm.amount);
      const outgoingPayload = {
        type: 'TRANSFER' as const,
        accountId: transactionForm.accountId,
        counterpartyAccountId: transactionForm.counterpartyAccountId,
        categoryId: undefined,
        amount: -Math.abs(amount),
        currency,
        occurredAt: new Date(transactionForm.occurredAt).toISOString(),
        note: transactionForm.note || undefined
      };
      const incomingPayload = {
        type: 'TRANSFER' as const,
        accountId: transactionForm.counterpartyAccountId,
        counterpartyAccountId: transactionForm.accountId,
        categoryId: undefined,
        amount: Math.abs(amount),
        currency,
        occurredAt: new Date(transactionForm.occurredAt).toISOString(),
        note: transactionForm.note || undefined
      };
      const outgoing = await createTransaction(state.activeSpaceId, outgoingPayload);
      const incoming = await createTransaction(state.activeSpaceId, incomingPayload);
      dispatch({
        type: 'setTransactions',
        transactions: [outgoing.transaction, incoming.transaction, ...state.transactions]
      });
      setTransactionForm({ ...transactionForm, amount: '', note: '', tagIds: [] });
      setNewTagName('');
      setShowNewTagInput(false);
      setShowTransactionModal(false);
      setModalError('');
      return;
    }
    const payload = {
      type: transactionForm.type,
      accountId: transactionForm.accountId,
      categoryId: transactionForm.categoryId || undefined,
      amount: Number(transactionForm.amount),
      currency,
      occurredAt: new Date(transactionForm.occurredAt).toISOString(),
      note: transactionForm.note || undefined,
      tagIds: transactionForm.tagIds.length ? transactionForm.tagIds : undefined
    };
    const response = await createTransaction(state.activeSpaceId, payload);
    dispatch({ type: 'setTransactions', transactions: [response.transaction, ...state.transactions] });
    setTransactionForm({ ...transactionForm, amount: '', note: '', tagIds: [] });
    setShowTransactionModal(false);
    setModalError('');
  };

  const removeTagFromSelection = (tagId: string) => {
    setTransactionForm({
      ...transactionForm,
      tagIds: transactionForm.tagIds.filter((id) => id !== tagId)
    });
  };

  return {
    transactionForm,
    setTransactionForm,
    showTransactionModal,
    setShowTransactionModal,
    showNewTagInput,
    setShowNewTagInput,
    newTagName,
    setNewTagName,
    resetTransactionForm,
    handleToggleTag,
    handleCreateInlineTag,
    handleCreateTransaction,
    removeTagFromSelection
  };
}
