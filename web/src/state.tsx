import { createContext, useContext, useMemo, useReducer } from 'react';
import type { Account, Alert, Budget, Category, ReportSummary, Space, Tag, Transaction } from './api';

export type ViewKey =
  | 'dashboard'
  | 'transactions'
  | 'accounts'
  | 'categories'
  | 'tags'
  | 'budgets'
  | 'reports'
  | 'alerts';

export type PeriodType = 'month' | 'year';

type AppState = {
  token: string | null;
  userName: string;
  spaces: Space[];
  activeSpaceId: string | null;
  accounts: Account[];
  categories: Category[];
  tags: Tag[];
  transactions: Transaction[];
  budgets: Budget[];
  alerts: Alert[];
  reportSummary: ReportSummary | null;
  loading: boolean;
  error: string;
  view: ViewKey;
  month: string;
  periodType: PeriodType;
};

const initialState: AppState = {
  token: null,
  userName: '',
  spaces: [],
  activeSpaceId: null,
  accounts: [],
  categories: [],
  tags: [],
  transactions: [],
  budgets: [],
  alerts: [],
  reportSummary: null,
  loading: false,
  error: '',
  view: 'dashboard',
  month: new Date().toISOString().slice(0, 7),
  periodType: 'month'
};

type Action =
  | { type: 'setToken'; token: string | null }
  | { type: 'setUserName'; userName: string }
  | { type: 'setSpaces'; spaces: Space[] }
  | { type: 'setActiveSpace'; spaceId: string | null }
  | { type: 'setAccounts'; accounts: Account[] }
  | { type: 'setCategories'; categories: Category[] }
  | { type: 'setTags'; tags: Tag[] }
  | { type: 'setTransactions'; transactions: Transaction[] }
  | { type: 'setBudgets'; budgets: Budget[] }
  | { type: 'setAlerts'; alerts: Alert[] }
  | { type: 'setReportSummary'; reportSummary: ReportSummary | null }
  | { type: 'setLoading'; loading: boolean }
  | { type: 'setError'; error: string }
  | { type: 'setView'; view: ViewKey }
  | { type: 'setMonth'; month: string }
  | { type: 'setPeriodType'; periodType: PeriodType };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'setToken':
      return { ...state, token: action.token };
    case 'setUserName':
      return { ...state, userName: action.userName };
    case 'setSpaces':
      return { ...state, spaces: action.spaces };
    case 'setActiveSpace':
      return { ...state, activeSpaceId: action.spaceId };
    case 'setAccounts':
      return { ...state, accounts: action.accounts };
    case 'setCategories':
      return { ...state, categories: action.categories };
    case 'setTags':
      return { ...state, tags: action.tags };
    case 'setTransactions':
      return { ...state, transactions: action.transactions };
    case 'setBudgets':
      return { ...state, budgets: action.budgets };
    case 'setAlerts':
      return { ...state, alerts: action.alerts };
    case 'setReportSummary':
      return { ...state, reportSummary: action.reportSummary };
    case 'setLoading':
      return { ...state, loading: action.loading };
    case 'setError':
      return { ...state, error: action.error };
    case 'setView':
      return { ...state, view: action.view };
    case 'setMonth':
      return { ...state, month: action.month };
    case 'setPeriodType':
      return { ...state, periodType: action.periodType };
    default:
      return state;
  }
}

const AppStateContext = createContext<AppState | undefined>(undefined);
const AppDispatchContext = createContext<React.Dispatch<Action> | undefined>(undefined);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const memoState = useMemo(() => state, [state]);

  return (
    <AppStateContext.Provider value={memoState}>
      <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
}

export function useAppDispatch() {
  const context = useContext(AppDispatchContext);
  if (!context) {
    throw new Error('useAppDispatch must be used within AppStateProvider');
  }
  return context;
}
