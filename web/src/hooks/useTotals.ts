import { useMemo } from 'react';
import { useAppState } from '../state';
import type { Space } from '../api';

export function useTotals(activeSpace: Space | null) {
  const state = useAppState();

  return useMemo(() => {
    const totalsByCurrency = new Map<string, { income: number; expenses: number }>();
    state.transactions.forEach((t) => {
      const account = state.accounts.find((a) => a.id === t.accountId);
      if (account?.isSavings) return;
      const entry = totalsByCurrency.get(t.currency) || { income: 0, expenses: 0 };
      const amount = Number(t.amount ?? 0);
      if (t.type === 'INCOME') entry.income += amount;
      if (t.type === 'EXPENSE') entry.expenses += amount;
      totalsByCurrency.set(t.currency, entry);
    });

    const summaryCurrency = activeSpace?.defaultCurrency ?? 'USD';
    return {
      totalsByCurrency,
      summaryCurrency,
      summaryIncome: state.reportSummary?.income ?? 0,
      summaryExpenses: state.reportSummary?.expenses ?? 0
    };
  }, [state.transactions, state.accounts, state.reportSummary, activeSpace]);
}
