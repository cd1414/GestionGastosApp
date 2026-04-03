import { useState } from 'react';
import { createAccount } from '../api';
import type { Account } from '../api';
import { useAppDispatch, useAppState } from '../state';

const emptyAccountForm = {
  name: '',
  type: 'CASH' as Account['type'],
  currency: 'USD',
  isSavings: false,
  icon: '',
  initialAmount: '',
  creditCardCutoff: '',
  creditCardDue: ''
};

export function useAccounts(setModalError: (value: string) => void) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [accountForm, setAccountForm] = useState({ ...emptyAccountForm });
  const [showAccountModal, setShowAccountModal] = useState(false);

  const resetAccountForm = () => setAccountForm({ ...emptyAccountForm });

  const handleCreateAccount = async () => {
    if (!accountForm.name.trim()) {
      setModalError('El nombre de la cuenta es obligatorio.');
      return;
    }
    if (!state.activeSpaceId || !accountForm.name.trim()) return;
    const payload = {
      name: accountForm.name,
      type: accountForm.type,
      currency: accountForm.currency,
      isSavings: accountForm.isSavings,
      icon: accountForm.icon || undefined,
      initialAmount: accountForm.initialAmount ? Number(accountForm.initialAmount) : undefined,
      creditCardCutoff: accountForm.creditCardCutoff || undefined,
      creditCardDue: accountForm.creditCardDue || undefined
    };
    const response = await createAccount(state.activeSpaceId, payload);
    dispatch({ type: 'setAccounts', accounts: [...state.accounts, response.account] });
    resetAccountForm();
    setShowAccountModal(false);
    setModalError('');
  };

  return {
    accountForm,
    setAccountForm,
    showAccountModal,
    setShowAccountModal,
    resetAccountForm,
    handleCreateAccount
  };
}
