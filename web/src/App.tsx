import { useEffect, useMemo, useState } from 'react';
import {
  addSpaceMember,
  autoGenerateBudgets,
  clearToken,
  createAccount,
  createCategory,
  createTag,
  createSpace,
  createTransaction,
  deleteCategory,
  deleteTag,
  fetchAccounts,
  fetchAlerts,
  fetchBudgets,
  fetchCategories,
  fetchReportSummary,
  fetchTags,
  fetchSpaces,
  fetchTransactions,
  getToken,
  login,
  register,
  setToken,
  updateTag,
  updateCategory,
  upsertBudget
} from './api';
import type { Account, Category, Tag, Transaction } from './api';
import { useAppDispatch, useAppState } from './state';

const currencyOptions = ['USD', 'CRC', 'EUR', 'MXN'];
const accountTypeOptions: Array<Account['type']> = ['CASH', 'BANK', 'CREDIT_CARD'];
const categoryIconOptions = [
  { label: 'Recibo', value: 'fa-solid fa-receipt', type: 'EXPENSE' },
  { label: 'Compras', value: 'fa-solid fa-cart-shopping', type: 'EXPENSE' },
  { label: 'Restaurantes', value: 'fa-solid fa-utensils', type: 'EXPENSE' },
  { label: 'Transporte', value: 'fa-solid fa-bus', type: 'EXPENSE' },
  { label: 'Auto', value: 'fa-solid fa-car', type: 'EXPENSE' },
  { label: 'Hogar', value: 'fa-solid fa-house', type: 'EXPENSE' },
  { label: 'Salud', value: 'fa-solid fa-heart-pulse', type: 'EXPENSE' },
  { label: 'Entretenimiento', value: 'fa-solid fa-film', type: 'EXPENSE' },
  { label: 'Viajes', value: 'fa-solid fa-plane', type: 'EXPENSE' },
  { label: 'Educacion', value: 'fa-solid fa-graduation-cap', type: 'EXPENSE' },
  { label: 'Servicios', value: 'fa-solid fa-bolt', type: 'EXPENSE' },
  { label: 'Telefono', value: 'fa-solid fa-mobile-screen', type: 'EXPENSE' },
  { label: 'Ropa', value: 'fa-solid fa-shirt', type: 'EXPENSE' },
  { label: 'Deporte', value: 'fa-solid fa-dumbbell', type: 'EXPENSE' },
  { label: 'Trabajo', value: 'fa-solid fa-briefcase', type: 'EXPENSE' },
  { label: 'Ahorro', value: 'fa-solid fa-piggy-bank', type: 'EXPENSE' },
  { label: 'Regalos', value: 'fa-solid fa-gift', type: 'EXPENSE' },
  { label: 'Educacion continua', value: 'fa-solid fa-book', type: 'EXPENSE' },
  { label: 'Streaming', value: 'fa-solid fa-tv', type: 'EXPENSE' },
  { label: 'Cafe', value: 'fa-solid fa-mug-hot', type: 'EXPENSE' },
  { label: 'Mascotas', value: 'fa-solid fa-paw', type: 'EXPENSE' },
  { label: 'Impuestos', value: 'fa-solid fa-file-invoice-dollar', type: 'EXPENSE' },
  { label: 'Seguros', value: 'fa-solid fa-shield-heart', type: 'EXPENSE' },
  { label: 'Donaciones', value: 'fa-solid fa-hand-holding-heart', type: 'EXPENSE' },
  { label: 'Farmacia', value: 'fa-solid fa-pills', type: 'EXPENSE' },
  { label: 'Ingresos', value: 'fa-solid fa-sack-dollar', type: 'INCOME' },
  { label: 'Inversiones', value: 'fa-solid fa-chart-line', type: 'INCOME' },
  { label: 'Reembolsos', value: 'fa-solid fa-money-bill-transfer', type: 'INCOME' }
];
const categoryIconValues = new Set(categoryIconOptions.map((option) => option.value));

function renderCategoryIcon(icon: string | null | undefined, color?: string | null) {
  if (!icon) return null;
  const trimmed = icon.trim();
  if (!trimmed) return null;
  if (trimmed.includes('fa-')) {
    const hasStyle =
      trimmed.includes('fa-solid') || trimmed.includes('fa-regular') || trimmed.includes('fa-brands');
    const className = hasStyle ? trimmed : `fa-solid ${trimmed}`;
    return <i className={className} aria-hidden="true" style={color ? { color } : undefined} />;
  }
  return <span style={color ? { color } : undefined}>{trimmed}</span>;
}

function formatMonth(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

function dateFromMonth(month: string) {
  return `${normalizeMonth(month)}-01`;
}

function monthFromDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatMonth();
  return value.slice(0, 7);
}

const monthLabels = [
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' },
  { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' }
];

function getMonthParts(value: string) {
  const safe = normalizeMonth(value);
  const [year, month] = safe.split('-');
  return { year, month };
}

function buildMonth(year: string, month: string) {
  return `${year}-${month}`;
}

function localDateKey(value: string) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


function formatMoney(amount: number | string | null | undefined, currency: string) {
  const value = typeof amount === 'number' ? amount : Number(amount ?? 0);
  if (Number.isNaN(value)) {
    return `${currency} 0.00`;
  }
  return `${currency} ${value.toFixed(2)}`;
}

function normalizeMonth(value: string) {
  return /^\d{4}-\d{2}$/.test(value) ? value : formatMonth();
}

function startOfMonth(month: string) {
  const safeMonth = normalizeMonth(month);
  const [year, monthPart] = safeMonth.split('-').map(Number);
  const start = new Date(year, monthPart - 1, 1, 0, 0, 0, 0);
  return start.toISOString();
}

function endOfMonth(month: string) {
  const safeMonth = normalizeMonth(month);
  const [year, monthPart] = safeMonth.split('-').map(Number);
  const end = new Date(year, monthPart, 1, 0, 0, 0, 0);
  return end.toISOString();
}

export default function App() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authCurrency, setAuthCurrency] = useState('USD');
  const [localError, setLocalError] = useState('');

  const [spaceName, setSpaceName] = useState('');
  const [spaceCurrency, setSpaceCurrency] = useState('USD');
  const [spaceType, setSpaceType] = useState<'PERSONAL' | 'GROUP'>('GROUP');
  const [memberEmail, setMemberEmail] = useState('');

  const [accountForm, setAccountForm] = useState({
    name: '',
    type: 'CASH' as Account['type'],
    currency: 'USD',
    isSavings: false,
    icon: '',
    initialAmount: '',
    creditCardCutoff: '',
    creditCardDue: ''
  });

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    color: '#ff6b35',
    icon: categoryIconOptions[0].value,
    type: 'EXPENSE' as Category['type']
  });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [iconSearch, setIconSearch] = useState('');
  const [iconTypeFilter, setIconTypeFilter] = useState<'ALL' | 'EXPENSE' | 'INCOME'>('ALL');

  const [transactionForm, setTransactionForm] = useState({
    type: 'EXPENSE' as Transaction['type'],
    accountId: '',
    counterpartyAccountId: '',
    categoryId: '',
    amount: '',
    currency: 'USD',
    occurredAt: new Date().toISOString().slice(0, 16),
    note: '',
    tagIds: [] as string[]
  });
  const [showNewTagInput, setShowNewTagInput] = useState(false);
  const [newTagName, setNewTagName] = useState('');

  const [tagForm, setTagForm] = useState({ name: '' });
  const [editingTagId, setEditingTagId] = useState<string | null>(null);

  const [budgetForm, setBudgetForm] = useState({
    categoryId: '',
    amount: ''
  });
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [modalError, setModalError] = useState('');

  const filteredCategoryIcons = useMemo(() => {
    const search = iconSearch.trim().toLowerCase();
    return categoryIconOptions.filter((option) => {
      const matchesType = iconTypeFilter === 'ALL' || option.type === iconTypeFilter;
      const matchesSearch = !search || option.label.toLowerCase().includes(search);
      return matchesType && matchesSearch;
    });
  }, [iconSearch, iconTypeFilter]);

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
    dispatch({ type: 'setLoading', loading: true });
    Promise.all([
      fetchAccounts(spaceId),
      fetchCategories(spaceId),
      fetchTags(spaceId),
      fetchTransactions(spaceId, {
        from: startOfMonth(state.month),
        to: endOfMonth(state.month)
      }),
      fetchBudgets(spaceId),
      fetchAlerts(spaceId),
      fetchReportSummary(spaceId, state.month)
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
  }, [state.token, state.activeSpaceId, state.month, dispatch]);

  useEffect(() => {
    if (!showTransactionModal && !showAccountModal && !showCategoryModal && !showBudgetModal && !showTagModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowTransactionModal(false);
        setShowAccountModal(false);
        setShowCategoryModal(false);
        setShowBudgetModal(false);
        setShowTagModal(false);
        setModalError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showTransactionModal, showAccountModal, showCategoryModal, showBudgetModal, showTagModal]);

  const activeSpace = useMemo(
    () => state.spaces.find((space) => space.id === state.activeSpaceId) || null,
    [state.spaces, state.activeSpaceId]
  );

  const onAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError('');
    try {
      const response =
        authMode === 'login'
          ? await login(authEmail, authPassword)
          : await register(authEmail, authPassword, authName, authCurrency);
      setToken(response.token);
      dispatch({ type: 'setToken', token: response.token });
      dispatch({ type: 'setUserName', userName: response.user?.name ?? '' });
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Error inesperado');
    }
  };

  const handleLogout = () => {
    clearToken();
    dispatch({ type: 'setToken', token: null });
  };

  const handleCreateSpace = async () => {
    if (!spaceName.trim()) return;
    const response = await createSpace({
      name: spaceName,
      defaultCurrency: spaceCurrency,
      type: spaceType
    });
    const spaces = [...state.spaces, response.space];
    dispatch({ type: 'setSpaces', spaces });
    dispatch({ type: 'setActiveSpace', spaceId: response.space.id });
    setSpaceName('');
  };

  const handleAddMember = async () => {
    if (!memberEmail || !state.activeSpaceId) return;
    await addSpaceMember(state.activeSpaceId, memberEmail);
    setMemberEmail('');
  };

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
    setAccountForm({ name: '', type: 'CASH', currency: 'USD', isSavings: false, icon: '', initialAmount: '', creditCardCutoff: '', creditCardDue: '' });
    setShowAccountModal(false);
    setModalError('');
  };

  const handleCreateCategory = async () => {
    if (!categoryForm.name.trim()) {
      setModalError('El nombre de la categoria es obligatorio.');
      return;
    }
    if (!state.activeSpaceId || !categoryForm.name.trim()) return;
    if (editingCategoryId) {
      const response = await updateCategory(state.activeSpaceId, editingCategoryId, categoryForm);
      const updated = state.categories.map((c) => (c.id === editingCategoryId ? response.category : c));
      dispatch({ type: 'setCategories', categories: updated });
      setEditingCategoryId(null);
    } else {
      const response = await createCategory(state.activeSpaceId, categoryForm);
      dispatch({ type: 'setCategories', categories: [...state.categories, response.category] });
    }
    setCategoryForm({ name: '', color: '#ff6b35', icon: categoryIconOptions[0].value, type: 'EXPENSE' });
    setIconSearch('');
    setIconTypeFilter('ALL');
    setShowCategoryModal(false);
    setModalError('');
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategoryId(category.id);
    setCategoryForm({
      name: category.name,
      color: category.color,
      icon: category.icon,
      type: category.type
    });
    setIconSearch('');
    setIconTypeFilter(category.type);
    setShowCategoryModal(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!state.activeSpaceId) return;
    await deleteCategory(state.activeSpaceId, categoryId);
    dispatch({ type: 'setCategories', categories: state.categories.filter((c) => c.id !== categoryId) });
  };

  const handleCreateTag = async () => {
    if (!tagForm.name.trim()) {
      setModalError('El nombre de la etiqueta es obligatorio.');
      return;
    }
    if (!state.activeSpaceId) return;
    if (editingTagId) {
      const response = await updateTag(state.activeSpaceId, editingTagId, { name: tagForm.name.trim() });
      const updated = state.tags.map((t) => (t.id === editingTagId ? response.tag : t));
      dispatch({ type: 'setTags', tags: updated });
      setEditingTagId(null);
    } else {
      const response = await createTag(state.activeSpaceId, { name: tagForm.name.trim() });
      dispatch({ type: 'setTags', tags: [...state.tags, response.tag] });
    }
    setTagForm({ name: '' });
    setShowTagModal(false);
    setModalError('');
  };

  const handleEditTag = (tag: Tag) => {
    setEditingTagId(tag.id);
    setTagForm({ name: tag.name });
    setShowTagModal(true);
  };

  const handleDeleteTag = async (tagId: string) => {
    if (!state.activeSpaceId) return;
    await deleteTag(state.activeSpaceId, tagId);
    dispatch({ type: 'setTags', tags: state.tags.filter((t) => t.id !== tagId) });
    dispatch({
      type: 'setTransactions',
      transactions: state.transactions.map((t) => ({
        ...t,
        tags: t.tags ? t.tags.filter((tag) => tag.id !== tagId) : t.tags
      }))
    });
    setTransactionForm({
      ...transactionForm,
      tagIds: transactionForm.tagIds.filter((id) => id !== tagId)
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
      dispatch({ type: 'setTransactions', transactions: [outgoing.transaction, incoming.transaction, ...state.transactions] });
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

  const handleUpsertBudget = async () => {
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
    setBudgetForm({ categoryId: '', amount: '' });
    setShowBudgetModal(false);
    setModalError('');
  };

  const handleAutoBudgets = async () => {
    if (!state.activeSpaceId) return;
    const response = await autoGenerateBudgets(state.activeSpaceId, state.month);
    dispatch({ type: 'setBudgets', budgets: response.budgets });
  };

  const totals = useMemo(() => {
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
  }, [state.transactions, state.reportSummary, activeSpace]);

  if (!state.token) {
    return (
      <div className="auth">
        <div className="auth-card">
          <div className="brand">
            <span className="dot" />
            Gestion de Gastos
          </div>
          <h1>{authMode === 'login' ? 'Bienvenido de vuelta' : 'Crea tu espacio'}</h1>
          <p className="subtitle">
            Controla gastos personales y de tu grupo con presupuestos automáticos y reportes claros.
          </p>
          <form onSubmit={onAuthSubmit}>
            {authMode === 'register' && (
              <>
                <label>
                  Nombre
                  <input value={authName} onChange={(e) => setAuthName(e.target.value)} />
                </label>
                <label>
                  Moneda base
                  <select value={authCurrency} onChange={(e) => setAuthCurrency(e.target.value)}>
                    {currencyOptions.map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label>
              Email
              <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
            </label>
            <label>
              Contraseña
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
              />
            </label>
            {localError && <div className="error">{localError}</div>}
            <button type="submit" className="primary">
              {authMode === 'login' ? 'Entrar' : 'Registrarme'}
            </button>
          </form>
          <button className="link" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
            {authMode === 'login' ? 'Crear cuenta nueva' : 'Ya tengo cuenta'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="dot" />
          Gestion
        </div>
        <nav>
          <button className={`nav ${state.view === 'dashboard' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'dashboard' })}>
            Dashboard
          </button>
          <button className={`nav ${state.view === 'transactions' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'transactions' })}>
            Transacciones
          </button>
          <button className={`nav ${state.view === 'accounts' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'accounts' })}>
            Cuentas
          </button>
          <button className={`nav ${state.view === 'categories' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'categories' })}>
            Categorias
          </button>
          <button className={`nav ${state.view === 'tags' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'tags' })}>
            Etiquetas
          </button>
          <button className={`nav ${state.view === 'budgets' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'budgets' })}>
            Presupuestos
          </button>
          <button className={`nav ${state.view === 'reports' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'reports' })}>
            Reportes
          </button>
          <button className={`nav ${state.view === 'alerts' ? 'active' : ''}`} onClick={() => dispatch({ type: 'setView', view: 'alerts' })}>
            Alertas
          </button>
        </nav>
        <div className="space-card">
          <div className="space-label">Espacio activo</div>
          <select
            value={state.activeSpaceId ?? ''}
            onChange={(e) => dispatch({ type: 'setActiveSpace', spaceId: e.target.value })}
          >
            {state.spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
          <span>{activeSpace?.defaultCurrency ?? 'USD'}</span>
          <button className="ghost" onClick={handleLogout}>Salir</button>
        </div>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <h2>{state.view === 'dashboard' ? 'Dashboard' : state.view.charAt(0).toUpperCase() + state.view.slice(1)}</h2>
            <p>{activeSpace ? activeSpace.name : 'Selecciona un espacio'}</p>
          </div>
          <div className="top-actions">
            {(state.view === 'dashboard' || state.view === 'reports' || state.view === 'budgets' || state.view === 'transactions') && (
              <label className="month-picker">
                <span>Mes activo</span>
                <div className="month-selectors">
                  <select
                    value={getMonthParts(state.month).month}
                    onChange={(e) =>
                      dispatch({
                        type: 'setMonth',
                        month: buildMonth(getMonthParts(state.month).year, e.target.value)
                      })
                    }
                  >
                    {monthLabels.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={getMonthParts(state.month).year}
                    onChange={(e) =>
                      dispatch({
                        type: 'setMonth',
                        month: buildMonth(e.target.value, getMonthParts(state.month).month)
                      })
                    }
                  >
                    {Array.from({ length: 6 }).map((_, index) => {
                      const year = new Date().getFullYear() - 2 + index;
                      return (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </label>
            )}
            {state.view === 'budgets' && (
              <button className="primary" onClick={handleAutoBudgets}>Auto-presupuesto</button>
            )}
          </div>
        </header>

        {state.error && <div className="error">{state.error}</div>}

        {state.view === 'dashboard' && (
          <>
            <section className="cards">
              <div className="card">
                <span>Balance</span>
                <div className="stack">
                  {Array.from(totals.totalsByCurrency.entries()).map(([currency, values]) => (
                    <strong key={currency}>{formatMoney(values.income - values.expenses, currency)}</strong>
                  ))}
                </div>
                <small>Mes actual por moneda</small>
              </div>
              <div className="card">
                <span>Ingresos</span>
                <div className="stack">
                  {Array.from(totals.totalsByCurrency.entries()).map(([currency, values]) => (
                    <strong key={currency}>{formatMoney(values.income, currency)}</strong>
                  ))}
                </div>
                <small>Mes actual por moneda</small>
              </div>
              <div className="card">
                <span>Gastos</span>
                <div className="stack">
                  {Array.from(totals.totalsByCurrency.entries()).map(([currency, values]) => (
                    <strong key={currency}>{formatMoney(values.expenses, currency)}</strong>
                  ))}
                </div>
                <small>Mes actual por moneda</small>
              </div>
            </section>
            <section className="grid">
              <div className="panel">
                <h3>Presupuestos destacados</h3>
                {state.budgets.length === 0 && <p className="muted">No hay presupuestos cargados.</p>}
                {state.budgets.slice(0, 4).map((b) => {
                  const category = state.categories.find((c) => c.id === b.categoryId);
                  const spent = state.transactions
                    .filter((t) => t.categoryId === b.categoryId && t.type === 'EXPENSE')
                    .reduce((sum, t) => sum + Number(t.amount ?? 0), 0);
                  const budgetCurrency = activeSpace?.defaultCurrency ?? 'USD';
                  const pct = b.amount ? Math.min(100, Math.round((spent / b.amount) * 100)) : 0;
                  return (
                    <div key={b.id} className="budget">
                      <div className="budget-row">
                        <span>{category?.name ?? 'Categoria'}</span>
                        <strong>
                          {formatMoney(spent, budgetCurrency)} / {formatMoney(b.amount, budgetCurrency)}
                        </strong>
                      </div>
                      <div className="progress">
                        <div className="progress-bar" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="panel">
                <h3>Registro rapido</h3>
                <form className="quick-form" onSubmit={(e) => e.preventDefault()}>
                  <label>
                    Monto
                    <input
                      type="number"
                      value={transactionForm.amount}
                      onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                    />
                  </label>
                  <label>
                    Categoria
                    <select
                      value={transactionForm.categoryId}
                      onChange={(e) => setTransactionForm({ ...transactionForm, categoryId: e.target.value })}
                    >
                      <option value="">Sin categoria</option>
                      {state.categories
                        .filter((c) => c.type === transactionForm.type)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Cuenta
                    <select
                      value={transactionForm.accountId}
                      onChange={(e) => {
                        const accountId = e.target.value;
                        const account = state.accounts.find((a) => a.id === accountId);
                        setTransactionForm({
                          ...transactionForm,
                          accountId,
                          currency: account?.currency ?? transactionForm.currency
                        });
                      }}
                    >
                      <option value="">Selecciona</option>
                      {state.accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="button" className="primary" onClick={handleCreateTransaction}>
                    Guardar
                  </button>
                </form>
              </div>
            </section>
          </>
        )}

        {state.view === 'transactions' && (
          <section className="stack">
            <div className="view-actions">
              <button
                className="primary"
                onClick={() => {
                  setModalError('');
                  setTransactionForm({
                    type: 'EXPENSE',
                    accountId: '',
                    counterpartyAccountId: '',
                    categoryId: '',
                    amount: '',
                    currency: 'USD',
                    occurredAt: new Date().toISOString().slice(0, 16),
                    note: '',
                    tagIds: []
                  });
                  setNewTagName('');
                  setShowNewTagInput(false);
                  setShowTransactionModal(true);
                }}
              >
                Nueva transaccion
              </button>
            </div>
            {showTransactionModal && (
              <div className="modal-backdrop" onClick={() => setShowTransactionModal(false)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3>Nueva transaccion</h3>
                    <button className="ghost neutral" onClick={() => { setShowTransactionModal(false); setModalError(''); }}>Cerrar</button>
                  </div>
                  {modalError && <div className="modal-error">{modalError}</div>}
                  <div className="form-grid">
                    <label>
                      Tipo
                      <select
                        value={transactionForm.type}
                        onChange={(e) => {
                          const nextType = e.target.value as Transaction['type'];
                          const selectedCategory = state.categories.find((c) => c.id === transactionForm.categoryId);
                          const nextCategoryId =
                            nextType === 'TRANSFER' || (selectedCategory && selectedCategory.type !== nextType)
                              ? ''
                              : transactionForm.categoryId;
                          setTransactionForm({
                            ...transactionForm,
                            type: nextType,
                            categoryId: nextCategoryId,
                            counterpartyAccountId: nextType === 'TRANSFER' ? transactionForm.counterpartyAccountId : '',
                            tagIds: nextType === 'TRANSFER' ? [] : transactionForm.tagIds
                          });
                          if (nextType === 'TRANSFER') {
                            setNewTagName('');
                            setShowNewTagInput(false);
                          }
                        }}
                      >
                        <option value="EXPENSE">Gasto</option>
                        <option value="INCOME">Ingreso</option>
                        <option value="TRANSFER">Transferencia</option>
                      </select>
                    </label>
                    <label>
                      Cuenta
                      <select
                        value={transactionForm.accountId}
                        onChange={(e) => {
                          const accountId = e.target.value;
                          const account = state.accounts.find((a) => a.id === accountId);
                          setTransactionForm({
                            ...transactionForm,
                            accountId,
                            currency: account?.currency ?? transactionForm.currency
                          });
                        }}
                      >
                        <option value="">Selecciona</option>
                        {state.accounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    {transactionForm.type === 'TRANSFER' && (
                      <label>
                        Cuenta destino
                        <select
                          value={transactionForm.counterpartyAccountId}
                          onChange={(e) =>
                            setTransactionForm({
                              ...transactionForm,
                              counterpartyAccountId: e.target.value
                            })
                          }
                        >
                          <option value="">Selecciona</option>
                          {state.accounts
                            .filter((a) => a.id !== transactionForm.accountId)
                            .map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name}
                              </option>
                            ))}
                        </select>
                      </label>
                    )}
                    <label>
                      Categoria
                      <select
                        value={transactionForm.categoryId}
                        onChange={(e) => setTransactionForm({ ...transactionForm, categoryId: e.target.value })}
                        disabled={transactionForm.type === 'TRANSFER'}
                      >
                        <option value="">Sin categoria</option>
                        {state.categories
                          .filter((c) => c.type === transactionForm.type)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label>
                      Monto
                      <input
                        type="number"
                        value={transactionForm.amount}
                        onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                      />
                    </label>
                    <label>
                      Moneda
                      <input value={transactionForm.currency} disabled />
                    </label>
                    <label>
                      Fecha
                      <input
                        type="datetime-local"
                        value={transactionForm.occurredAt}
                        onChange={(e) => setTransactionForm({ ...transactionForm, occurredAt: e.target.value })}
                      />
                    </label>
                    <label>
                      Nota
                      <input
                        value={transactionForm.note}
                        onChange={(e) => setTransactionForm({ ...transactionForm, note: e.target.value })}
                      />
                    </label>
                    <label className="tag-field">
                      <div className="tag-field-header">
                        <span>Etiquetas</span>
                        <button
                          type="button"
                          className="ghost neutral tag-manage"
                          onClick={() => {
                            setModalError('');
                            setShowNewTagInput((current) => !current);
                          }}
                          disabled={transactionForm.type === 'TRANSFER'}
                        >
                          +
                        </button>
                      </div>
                      <div className="tag-selector">
                        <div className="tag-option-list">
                          {state.tags.map((tag) => {
                            const selected = transactionForm.tagIds.includes(tag.id);
                            return (
                              <button
                                key={tag.id}
                                type="button"
                                className={`tag-option ${selected ? 'selected' : ''}`}
                                onClick={() => handleToggleTag(tag.id)}
                                disabled={transactionForm.type === 'TRANSFER'}
                              >
                                {tag.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </label>
                  </div>
                  <button className="primary" onClick={handleCreateTransaction}>
                    Guardar transaccion
                  </button>
                </div>
              </div>
            )}
            {showNewTagInput && (
              <div
                className="modal-backdrop"
                onClick={() => {
                  setShowNewTagInput(false);
                  setNewTagName('');
                  setModalError('');
                }}
              >
                <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3>Nueva etiqueta</h3>
                    <button
                      className="ghost neutral"
                      onClick={() => {
                        setShowNewTagInput(false);
                        setNewTagName('');
                        setModalError('');
                      }}
                    >
                      Cerrar
                    </button>
                  </div>
                  {modalError && <div className="modal-error">{modalError}</div>}
                  <div className="form-grid single">
                    <label>
                      Nombre
                      <input
                        value={newTagName}
                        placeholder="Ej: Super"
                        onChange={(e) => setNewTagName(e.target.value)}
                      />
                    </label>
                  </div>
                  <div className="modal-actions">
                    <button
                      className="ghost neutral"
                      onClick={() => {
                        setShowNewTagInput(false);
                        setNewTagName('');
                        setModalError('');
                      }}
                    >
                      Cancelar
                    </button>
                    <button className="primary" onClick={handleCreateInlineTag}>
                      Guardar etiqueta
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="panel">
              <h3>Transacciones recientes</h3>
              {state.transactions.length === 0 && <p className="muted">No hay transacciones.</p>}
              <div className="list">
                {Object.entries(
                  state.transactions.reduce<Record<string, Transaction[]>>((acc, t) => {
                    const key = localDateKey(t.occurredAt);
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(t);
                    return acc;
                  }, {})
                ).map(([dateKey, items]) => {
                  const label = new Intl.DateTimeFormat('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }).format(new Date(`${dateKey}T00:00:00`));
                  return (
                    <div key={dateKey} className="group">
                      <div className="group-title">{label}</div>
                      <div className="list-table">
                        <div className="list-header list-row-3">
                          <span>Concepto</span>
                          <span>Cuenta</span>
                          <span className="cell-right">Monto</span>
                        </div>
                        {items.map((t) => {
                          const account = state.accounts.find((a) => a.id === t.accountId);
                          const category = state.categories.find((c) => c.id === t.categoryId);
                          const counterparty = state.accounts.find((a) => a.id === t.counterpartyAccountId);
                          const isTransfer = t.type === 'TRANSFER';
                          const transferLabel =
                            Number(t.amount ?? 0) < 0
                              ? `Transferencia a ${counterparty?.name ?? 'otra cuenta'}`
                              : `Transferencia desde ${counterparty?.name ?? 'otra cuenta'}`;
                          const amountValue = Math.abs(Number(t.amount ?? 0));
                          return (
                            <div key={t.id} className="list-row list-row-3">
                              <div className="cell-main compact">
                                <strong className="concept-inline">
                                  {!isTransfer && category && renderCategoryIcon(category.icon, category.color)}
                                  <span>{isTransfer ? transferLabel : category?.name ?? account?.name ?? 'Movimiento'}</span>
                                </strong>
                                {!isTransfer && t.tags && t.tags.length > 0 && (
                                  <div className="tag-line">
                                    {t.tags.map((tag) => (
                                      <span key={tag.id} className="tag-chip small">
                                        {tag.name}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {!isTransfer && t.note && <div className="note-inline">{t.note}</div>}
                              </div>
                              <div className="cell-muted">{account?.name ?? ''}</div>
                              <div className={`amount cell-right ${t.type === 'EXPENSE' ? 'neg' : 'pos'}`}>
                                {t.type === 'EXPENSE' || (isTransfer && Number(t.amount ?? 0) < 0) ? '-' : '+'}
                                {formatMoney(amountValue, t.currency)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {state.view === 'accounts' && (
          <section className="stack">
            <div className="view-actions">
              <button
                className="primary"
                onClick={() => {
                  setModalError('');
                  setAccountForm({ name: '', type: 'CASH', currency: 'USD', isSavings: false, icon: '', initialAmount: '', creditCardCutoff: '', creditCardDue: '' });
                  setShowAccountModal(true);
                }}
              >
                Nueva cuenta
              </button>
            </div>
            {showAccountModal && (
              <div className="modal-backdrop" onClick={() => setShowAccountModal(false)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3>Nueva cuenta</h3>
                    <button className="ghost neutral" onClick={() => { setShowAccountModal(false); setModalError(''); }}>Cerrar</button>
                  </div>
                  {modalError && <div className="modal-error">{modalError}</div>}
                  <div className="form-grid">
                    <label>
                      Nombre
                      <input value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} />
                    </label>
                    <label>
                      Tipo
                      <select value={accountForm.type} onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value as Account['type'] })}>
                        {accountTypeOptions.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Moneda
                      <select value={accountForm.currency} onChange={(e) => setAccountForm({ ...accountForm, currency: e.target.value })}>
                        {currencyOptions.map((currency) => (
                          <option key={currency} value={currency}>
                            {currency}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={accountForm.isSavings}
                        onChange={(e) => setAccountForm({ ...accountForm, isSavings: e.target.checked })}
                      />
                      Es cuenta de ahorros (excluir del balance)
                    </label>
                    <label>
                      Icono
                      <input value={accountForm.icon} onChange={(e) => setAccountForm({ ...accountForm, icon: e.target.value })} />
                    </label>
                    <label>
                      Monto inicial
                      <input
                        type="number"
                        value={accountForm.initialAmount}
                        onChange={(e) => setAccountForm({ ...accountForm, initialAmount: e.target.value })}
                      />
                    </label>
                    {accountForm.type === 'CREDIT_CARD' && (
                      <>
                        <label>
                          Fecha corte
                          <input
                            type="date"
                            value={accountForm.creditCardCutoff}
                            onChange={(e) => setAccountForm({ ...accountForm, creditCardCutoff: e.target.value })}
                          />
                        </label>
                        <label>
                          Fecha pago
                          <input
                            type="date"
                            value={accountForm.creditCardDue}
                            onChange={(e) => setAccountForm({ ...accountForm, creditCardDue: e.target.value })}
                          />
                        </label>
                      </>
                    )}
                  </div>
                  <button className="primary" onClick={handleCreateAccount}>
                    Crear cuenta
                  </button>
                </div>
              </div>
            )}
            <div className="panel">
              <h3>Cuentas</h3>
              <div className="list-table">
                <div className="list-header list-row-4">
                  <span>Cuenta</span>
                  <span>Tipo</span>
                  <span className="cell-right">Total</span>
                  <span className="cell-right">Moneda</span>
                </div>
                {state.accounts.map((account) => {
                  const accountTransactions = state.transactions.filter((t) => t.accountId === account.id);
                  const balance = accountTransactions.reduce((sum, t) => {
                    const amount = Number(t.amount ?? 0);
                    if (t.type === 'INCOME') return sum + amount;
                    if (t.type === 'EXPENSE') return sum - amount;
                    if (t.type === 'TRANSFER') return sum + amount;
                    return sum;
                  }, 0);

                  return (
                    <div key={account.id} className="list-row list-row-4">
                      <div className="cell-main">
                        <strong>{account.name}</strong>
                        <span className="cell-muted">{account.isSavings ? 'Ahorros' : 'Transaccional'}</span>
                      </div>
                      <div className="cell-muted">{account.type}</div>
                      <div className="cell-right">
                        <strong>{Number(balance).toFixed(2)}</strong>
                      </div>
                      <div className="cell-right cell-muted">{account.currency}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {state.view === 'categories' && (
          <section className="stack">
            <div className="view-actions">
              <button
                className="primary"
                onClick={() => {
                  setModalError('');
                  setEditingCategoryId(null);
                  setCategoryForm({ name: '', color: '#ff6b35', icon: categoryIconOptions[0].value, type: 'EXPENSE' });
                  setIconSearch('');
                  setIconTypeFilter('EXPENSE');
                  setShowCategoryModal(true);
                }}
              >
                Nueva categoria
              </button>
            </div>
            {showCategoryModal && (
              <div className="modal-backdrop" onClick={() => setShowCategoryModal(false)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3>{editingCategoryId ? 'Editar categoria' : 'Nueva categoria'}</h3>
                    <button className="ghost neutral" onClick={() => {
                      setShowCategoryModal(false);
                      setEditingCategoryId(null);
                      setCategoryForm({ name: '', color: '#ff6b35', icon: categoryIconOptions[0].value, type: 'EXPENSE' });
                      setIconSearch('');
                      setIconTypeFilter('ALL');
                      setModalError('');
                    }}>Cerrar</button>
                  </div>
                  {modalError && <div className="modal-error">{modalError}</div>}
                  <div className="form-grid">
                    <label>
                      Nombre
                      <input value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} />
                    </label>
                    <label>
                      Tipo
                      <select value={categoryForm.type} onChange={(e) => setCategoryForm({ ...categoryForm, type: e.target.value as Category['type'] })}>
                        <option value="EXPENSE">Gasto</option>
                        <option value="INCOME">Ingreso</option>
                      </select>
                    </label>
                    <label>
                      Color
                      <div className="color-picker">
                        <input
                          type="color"
                          value={categoryForm.color}
                          onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                        />
                        <span className="color-dot" style={{ backgroundColor: categoryForm.color }} />
                      </div>
                    </label>
                    <label>
                      Icono
                      <div className="icon-picker">
                        <div className="icon-picker-controls">
                          <input
                            placeholder="Buscar icono"
                            value={iconSearch}
                            onChange={(e) => setIconSearch(e.target.value)}
                          />
                          <div className="icon-type-toggle">
                            <button
                              type="button"
                              className={iconTypeFilter === 'ALL' ? 'active' : ''}
                              onClick={() => setIconTypeFilter('ALL')}
                            >
                              Todos
                            </button>
                            <button
                              type="button"
                              className={iconTypeFilter === 'EXPENSE' ? 'active' : ''}
                              onClick={() => setIconTypeFilter('EXPENSE')}
                            >
                              Gasto
                            </button>
                            <button
                              type="button"
                              className={iconTypeFilter === 'INCOME' ? 'active' : ''}
                              onClick={() => setIconTypeFilter('INCOME')}
                            >
                              Ingreso
                            </button>
                          </div>
                        </div>
                        <div className="icon-picker-grid">
                          {!categoryIconValues.has(categoryForm.icon) && (
                            <button
                              type="button"
                              className={`icon-option selected`}
                              onClick={() => setCategoryForm({ ...categoryForm, icon: categoryForm.icon })}
                            >
                              {renderCategoryIcon(categoryForm.icon, categoryForm.color)}
                              <span>Icono actual</span>
                            </button>
                          )}
                          {filteredCategoryIcons.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`icon-option ${categoryForm.icon === option.value ? 'selected' : ''}`}
                              onClick={() => setCategoryForm({ ...categoryForm, icon: option.value })}
                            >
                              {renderCategoryIcon(option.value, categoryForm.color)}
                              <span>{option.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </label>
                  </div>
                  <div className="actions-row">
                    <button className="primary" onClick={handleCreateCategory}>
                      {editingCategoryId ? 'Guardar cambios' : 'Crear categoria'}
                    </button>
                    {editingCategoryId && (
                      <button
                        className="ghost neutral"
                        onClick={() => {
                          setEditingCategoryId(null);
                          setCategoryForm({ name: '', color: '#ff6b35', icon: categoryIconOptions[0].value, type: 'EXPENSE' });
                          setIconSearch('');
                          setIconTypeFilter('ALL');
                          setShowCategoryModal(false);
                          setModalError('');
                        }}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
            <div className="panel">
              <h3>Categorias</h3>
              <div className="list-table">
                <div className="list-header list-row-3">
                  <span>Categoria</span>
                  <span>Tipo</span>
                  <span className="cell-right">Acciones</span>
                </div>
                {state.categories.map((category) => (
                  <div key={category.id} className="list-row list-row-3">
                    <div className="cell-main">
                      <strong>{category.name}</strong>
                      <span className="cell-muted icon-inline">{renderCategoryIcon(category.icon, category.color)}</span>
                    </div>
                    <div className="cell-muted">{category.type === 'EXPENSE' ? 'Gasto' : 'Ingreso'}</div>
                    <div className="cell-right list-actions">
                      <button className="ghost neutral" onClick={() => handleEditCategory(category)}>Editar</button>
                      <button className="ghost danger" onClick={() => handleDeleteCategory(category.id)}>Borrar</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {state.view === 'tags' && (
          <section className="stack">
            <div className="view-actions">
              <button
                className="primary"
                onClick={() => {
                  setModalError('');
                  setEditingTagId(null);
                  setTagForm({ name: '' });
                  setShowTagModal(true);
                }}
              >
                Nueva etiqueta
              </button>
            </div>
            {showTagModal && (
              <div className="modal-backdrop" onClick={() => setShowTagModal(false)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3>{editingTagId ? 'Editar etiqueta' : 'Nueva etiqueta'}</h3>
                    <button
                      className="ghost neutral"
                      onClick={() => {
                        setShowTagModal(false);
                        setEditingTagId(null);
                        setTagForm({ name: '' });
                        setModalError('');
                      }}
                    >
                      Cerrar
                    </button>
                  </div>
                  {modalError && <div className="modal-error">{modalError}</div>}
                  <div className="form-grid">
                    <label>
                      Nombre
                      <input value={tagForm.name} onChange={(e) => setTagForm({ name: e.target.value })} />
                    </label>
                  </div>
                  <div className="actions-row">
                    <button className="primary" onClick={handleCreateTag}>
                      {editingTagId ? 'Guardar cambios' : 'Crear etiqueta'}
                    </button>
                    {editingTagId && (
                      <button
                        className="ghost neutral"
                        onClick={() => {
                          setEditingTagId(null);
                          setTagForm({ name: '' });
                          setShowTagModal(false);
                          setModalError('');
                        }}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
            <div className="panel">
              <h3>Etiquetas</h3>
              <div className="list-table">
                <div className="list-header list-row-2">
                  <span>Etiqueta</span>
                  <span className="cell-right">Acciones</span>
                </div>
                {state.tags.map((tag) => (
                  <div key={tag.id} className="list-row list-row-2">
                    <div className="cell-main">
                      <strong>{tag.name}</strong>
                    </div>
                    <div className="cell-right list-actions">
                      <button className="ghost neutral" onClick={() => handleEditTag(tag)}>Editar</button>
                      <button className="ghost danger" onClick={() => handleDeleteTag(tag.id)}>Borrar</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {state.view === 'budgets' && (
          <section className="stack">
            <div className="view-actions">
              <button
                className="primary"
                onClick={() => {
                  setModalError('');
                  setBudgetForm({ categoryId: '', amount: '' });
                  setShowBudgetModal(true);
                }}
              >
                Nuevo presupuesto
              </button>
            </div>
            {showBudgetModal && (
              <div className="modal-backdrop" onClick={() => setShowBudgetModal(false)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3>Presupuesto manual</h3>
                    <button className="ghost neutral" onClick={() => { setShowBudgetModal(false); setModalError(''); }}>Cerrar</button>
                  </div>
                  {modalError && <div className="modal-error">{modalError}</div>}
                  <div className="form-grid">
                    <label>
                      Categoria
                      <select value={budgetForm.categoryId} onChange={(e) => setBudgetForm({ ...budgetForm, categoryId: e.target.value })}>
                        <option value="">Selecciona</option>
                        {state.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Monto
                      <input
                        type="number"
                        value={budgetForm.amount}
                        onChange={(e) => setBudgetForm({ ...budgetForm, amount: e.target.value })}
                      />
                    </label>
                  </div>
                  <button className="primary" onClick={handleUpsertBudget}>
                    Guardar presupuesto
                  </button>
                </div>
              </div>
            )}
            <div className="panel">
              <h3>Presupuestos del mes</h3>
              <div className="list-table">
                <div className="list-header list-row-3">
                  <span>Categoria</span>
                  <span>Tipo</span>
                  <span className="cell-right">Monto</span>
                </div>
                {state.budgets.map((b) => {
                  const category = state.categories.find((c) => c.id === b.categoryId);
                  return (
                    <div key={b.id} className="list-row list-row-3">
                      <div className="cell-main">
                        <strong>{category?.name ?? 'Categoria'}</strong>
                        <div className="category-meta">
                          {renderCategoryIcon(category?.icon, category?.color)}
                        </div>
                      </div>
                      <div className="cell-muted">{b.autoGenerated ? 'Auto' : 'Manual'}</div>
                      <div className="cell-right">{formatMoney(b.amount, activeSpace?.defaultCurrency ?? 'USD')}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {state.view === 'reports' && (
          <section className="grid">
            <div className="panel">
              <h3>Resumen</h3>
              <div className="report-grid">
                <div>
                  <span>Ingresos</span>
                  <strong>{formatMoney(totals.summaryIncome, totals.summaryCurrency)}</strong>
                </div>
                <div>
                  <span>Gastos</span>
                  <strong>{formatMoney(totals.summaryExpenses, totals.summaryCurrency)}</strong>
                </div>
                <div>
                  <span>Balance</span>
                  <strong>{formatMoney(totals.summaryIncome - totals.summaryExpenses, totals.summaryCurrency)}</strong>
                </div>
              </div>
            </div>
            <div className="panel">
              <h3>Gasto por categoria</h3>
              <div className="list-table">
                <div className="list-header list-row-2">
                  <span>Categoria</span>
                  <span className="cell-right">Total</span>
                </div>
                {state.reportSummary?.totalsByCategory.map((row) => {
                  const category = state.categories.find((c) => c.id === row.categoryId);
                  return (
                    <div key={row.categoryId ?? 'none'} className="list-row list-row-2">
                      <div className="cell-main">
                        <strong>{category?.name ?? 'Sin categoria'}</strong>
                        <div className="category-meta">
                          {renderCategoryIcon(category?.icon, category?.color)}
                        </div>
                      </div>
                      <div className="cell-right">{formatMoney(Number(row._sum.amount || 0), totals.summaryCurrency)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {state.view === 'alerts' && (
          <section className="panel">
            <h3>Alertas</h3>
            {state.alerts.length === 0 && <p className="muted">No hay alertas.</p>}
            <div className="list-table">
              <div className="list-header list-row-3">
                <span>Tipo</span>
                <span>Mensaje</span>
                <span className="cell-right">Severidad</span>
              </div>
              {state.alerts.map((alert) => (
                <div key={alert.id} className="list-row list-row-3">
                  <div className="cell-main">
                    <strong>{alert.type}</strong>
                  </div>
                  <div className="cell-muted">{alert.message}</div>
                  <div className="cell-right">
                    <span className={`pill ${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {state.view === 'dashboard' && (
          <section className="panel">
            <h3>Gestion de espacios</h3>
            <div className="form-grid">
              <label>
                Nuevo espacio
                <input value={spaceName} onChange={(e) => setSpaceName(e.target.value)} placeholder="Nombre del grupo" />
              </label>
              <label>
                Moneda
                <select value={spaceCurrency} onChange={(e) => setSpaceCurrency(e.target.value)}>
                  {currencyOptions.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Tipo
                <select value={spaceType} onChange={(e) => setSpaceType(e.target.value as 'PERSONAL' | 'GROUP')}>
                  <option value="GROUP">Grupo</option>
                  <option value="PERSONAL">Personal</option>
                </select>
              </label>
            </div>
            <button className="primary" onClick={handleCreateSpace}>
              Crear espacio
            </button>
            <div className="divider" />
            <div className="form-grid">
              <label>
                Invitar miembro (email)
                <input value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} />
              </label>
            </div>
            <button className="ghost" onClick={handleAddMember}>
              Agregar miembro
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
