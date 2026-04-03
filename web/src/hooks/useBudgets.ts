import { useState } from 'react';
import { autoGenerateBudgets, upsertBudget } from '../api';
import { useAppDispatch, useAppState } from '../state';

const emptyBudgetForm = {
  categoryId: '',
  amount: ''
};

export function useBudgets(setModalError: (value: string) => void) {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [budgetForm, setBudgetForm] = useState({ ...emptyBudgetForm });
  const [showBudgetModal, setShowBudgetModal] = useState(false);

  const resetBudgetForm = () => setBudgetForm({ ...emptyBudgetForm });

  const handleUpsertBudget = async () => {
    if (state.periodType === 'year') {
      setModalError('Selecciona un mes para crear presupuestos.');
      return;
    }
    if (!budgetForm.categoryId) {
      setModalError('Selecciona una categoria.');
      return;
    }
    if (!budgetForm.amount) {
      setModalError('Ingresa un monto valido.');
      return;
    }
    if (!state.activeSpaceId || !budgetForm.categoryId || !budgetForm.amount) return;
    const response = await upsertBudget(state.activeSpaceId, {
      categoryId: budgetForm.categoryId,
      month: state.month,
      amount: Number(budgetForm.amount)
    });
    const updated = state.budgets.filter((b) => b.id !== response.budget.id);
    dispatch({ type: 'setBudgets', budgets: [...updated, response.budget] });
    resetBudgetForm();
    setShowBudgetModal(false);
    setModalError('');
  };

  const handleAutoBudgets = async () => {
    if (state.periodType === 'year') {
      setModalError('Selecciona un mes para autogenerar presupuestos.');
      return;
    }
    if (!state.activeSpaceId) return;
    const response = await autoGenerateBudgets(state.activeSpaceId, state.month);
    dispatch({ type: 'setBudgets', budgets: response.budgets });
  };

  return {
    budgetForm,
    setBudgetForm,
    showBudgetModal,
    setShowBudgetModal,
    resetBudgetForm,
    handleUpsertBudget,
    handleAutoBudgets
  };
}
