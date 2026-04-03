import { useEffect } from 'react';
import {
  fetchAccounts,
  fetchAlerts,
  fetchBudgets,
  fetchCategories,
  fetchReportSummary,
  fetchSpaces,
  fetchTags,
  fetchTransactions,
  getToken
} from '../api';
import { useAppDispatch, useAppState } from '../state';
import { endOfMonth, endOfYear, startOfMonth, startOfYear } from '../utils/date';

export function useAppBootstrap() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const existing = getToken();
    if (existing) {
      dispatch({ type: 'setToken', token: existing });
    }
  }, [dispatch]);

  useEffect(() => {
    if (!state.token) return;
    dispatch({ type: 'setLoading', loading: true });
    fetchSpaces()
      .then((data) => {
        dispatch({ type: 'setSpaces', spaces: data.spaces });
        if (!state.activeSpaceId && data.spaces.length > 0) {
          dispatch({ type: 'setActiveSpace', spaceId: data.spaces[0].id });
        }
      })
      .catch((err) => dispatch({ type: 'setError', error: err.message }))
      .finally(() => dispatch({ type: 'setLoading', loading: false }));
  }, [state.token, state.activeSpaceId, dispatch]);

  useEffect(() => {
    if (!state.token || !state.activeSpaceId) return;
    const spaceId = state.activeSpaceId;
    const isYear = state.periodType === 'year';
    const from = isYear ? startOfYear(state.month) : startOfMonth(state.month);
    const to = isYear ? endOfYear(state.month) : endOfMonth(state.month);
    const reportPeriod = isYear
      ? { year: state.month.slice(0, 4) }
      : { month: state.month };
    dispatch({ type: 'setLoading', loading: true });
    Promise.all([
      fetchAccounts(spaceId),
      fetchCategories(spaceId),
      fetchTags(spaceId),
      fetchTransactions(spaceId, {
        from,
        to
      }),
      fetchBudgets(spaceId),
      fetchAlerts(spaceId),
      fetchReportSummary(spaceId, reportPeriod)
    ])
      .then(([accounts, categories, tags, transactions, budgets, alerts, reportSummary]) => {
        dispatch({ type: 'setAccounts', accounts: accounts.accounts });
        dispatch({ type: 'setCategories', categories: categories.categories });
        dispatch({ type: 'setTags', tags: tags.tags });
        dispatch({ type: 'setTransactions', transactions: transactions.transactions });
        dispatch({ type: 'setBudgets', budgets: budgets.budgets });
        dispatch({ type: 'setAlerts', alerts: alerts.alerts });
        dispatch({ type: 'setReportSummary', reportSummary });
      })
      .catch((err) => dispatch({ type: 'setError', error: err.message }))
      .finally(() => dispatch({ type: 'setLoading', loading: false }));
  }, [state.token, state.activeSpaceId, state.month, state.periodType, dispatch]);
}
