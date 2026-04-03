import type { Account, Budget, Category, Transaction } from '../../api';
import { formatMoney } from '../../utils/format';

type Totals = {
  totalsByCurrency: Map<string, { income: number; expenses: number }>;
};

type DashboardViewProps = {
  totals: Totals;
  budgets: Budget[];
  categories: Category[];
  transactions: Transaction[];
  accounts: Account[];
  activeCurrency: string;
  periodType: 'month' | 'year';
  transactionForm: {
    type: Transaction['type'];
    accountId: string;
    categoryId: string;
    amount: string;
    currency: string;
  };
  onTransactionFormChange: (next: Partial<DashboardViewProps['transactionForm']>) => void;
  onCreateTransaction: () => void;
};

export function DashboardView({
  totals,
  budgets,
  categories,
  transactions,
  accounts,
  activeCurrency,
  periodType,
  transactionForm,
  onTransactionFormChange,
  onCreateTransaction
}: DashboardViewProps) {
  const periodLabel = periodType === 'year' ? 'Año actual' : 'Mes actual';
  return (
    <>
      <section className="cards">
        <div className="card">
          <span>Balance</span>
          <div className="stack">
            {Array.from(totals.totalsByCurrency.entries()).map(([currency, values]) => (
              <strong key={currency}>{formatMoney(values.income - values.expenses, currency)}</strong>
            ))}
          </div>
          <small>{periodLabel} por moneda</small>
        </div>
        <div className="card">
          <span>Ingresos</span>
          <div className="stack">
            {Array.from(totals.totalsByCurrency.entries()).map(([currency, values]) => (
              <strong key={currency}>{formatMoney(values.income, currency)}</strong>
            ))}
          </div>
          <small>{periodLabel} por moneda</small>
        </div>
        <div className="card">
          <span>Gastos</span>
          <div className="stack">
            {Array.from(totals.totalsByCurrency.entries()).map(([currency, values]) => (
              <strong key={currency}>{formatMoney(values.expenses, currency)}</strong>
            ))}
          </div>
          <small>{periodLabel} por moneda</small>
        </div>
      </section>
      <section className="grid">
        <div className="panel">
          <h3>Presupuestos destacados</h3>
          {budgets.length === 0 && <p className="muted">No hay presupuestos cargados.</p>}
          {budgets.slice(0, 4).map((b) => {
            const category = categories.find((c) => c.id === b.categoryId);
            const spent = transactions
              .filter((t) => t.categoryId === b.categoryId && t.type === 'EXPENSE')
              .reduce((sum, t) => sum + Number(t.amount ?? 0), 0);
            const pct = b.amount ? Math.min(100, Math.round((spent / b.amount) * 100)) : 0;
            return (
              <div key={b.id} className="budget">
                <div className="budget-row">
                  <span>{category?.name ?? 'Categoria'}</span>
                  <strong>
                    {formatMoney(spent, activeCurrency)} / {formatMoney(b.amount, activeCurrency)}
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
                onChange={(e) => onTransactionFormChange({ amount: e.target.value })}
              />
            </label>
            <label>
              Categoria
              <select
                value={transactionForm.categoryId}
                onChange={(e) => onTransactionFormChange({ categoryId: e.target.value })}
              >
                <option value="">Sin categoria</option>
                {categories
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
                  const account = accounts.find((a) => a.id === accountId);
                  onTransactionFormChange({ accountId, currency: account?.currency ?? transactionForm.currency });
                }}
              >
                <option value="">Selecciona</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="primary" onClick={onCreateTransaction}>
              Guardar
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
