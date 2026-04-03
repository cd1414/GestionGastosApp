import type { Account, Transaction } from '../../api';
import { accountTypeOptions, currencyOptions } from '../../constants/options';
import { formatMoney } from '../../utils/format';

type AccountsViewProps = {
  accounts: Account[];
  transactions: Transaction[];
  accountForm: {
    name: string;
    type: Account['type'];
    currency: string;
    isSavings: boolean;
    icon: string;
    initialAmount: string;
    creditCardCutoff: string;
    creditCardDue: string;
  };
  showAccountModal: boolean;
  modalError: string;
  onOpenAccountModal: () => void;
  onCloseAccountModal: () => void;
  onAccountFormChange: (next: Partial<AccountsViewProps['accountForm']>) => void;
  onCreateAccount: () => void;
};

export function AccountsView({
  accounts,
  transactions,
  accountForm,
  showAccountModal,
  modalError,
  onOpenAccountModal,
  onCloseAccountModal,
  onAccountFormChange,
  onCreateAccount
}: AccountsViewProps) {
  return (
    <section className="stack">
      <div className="view-actions">
        <button className="primary" onClick={onOpenAccountModal}>
          Nueva cuenta
        </button>
      </div>
      {showAccountModal && (
        <div className="modal-backdrop" onClick={onCloseAccountModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nueva cuenta</h3>
              <button className="ghost neutral" onClick={onCloseAccountModal}>
                Cerrar
              </button>
            </div>
            {modalError && <div className="modal-error">{modalError}</div>}
            <div className="form-grid">
              <label>
                Nombre
                <input value={accountForm.name} onChange={(e) => onAccountFormChange({ name: e.target.value })} />
              </label>
              <label>
                Tipo
                <select
                  value={accountForm.type}
                  onChange={(e) => onAccountFormChange({ type: e.target.value as Account['type'] })}
                >
                  {accountTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Moneda
                <select value={accountForm.currency} onChange={(e) => onAccountFormChange({ currency: e.target.value })}>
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
                  onChange={(e) => onAccountFormChange({ isSavings: e.target.checked })}
                />
                Es cuenta de ahorros (excluir del balance)
              </label>
              <label>
                Icono
                <input value={accountForm.icon} onChange={(e) => onAccountFormChange({ icon: e.target.value })} />
              </label>
              <label>
                Monto inicial
                <input
                  type="number"
                  value={accountForm.initialAmount}
                  onChange={(e) => onAccountFormChange({ initialAmount: e.target.value })}
                />
              </label>
              {accountForm.type === 'CREDIT_CARD' && (
                <>
                  <label>
                    Fecha corte
                    <input
                      type="date"
                      value={accountForm.creditCardCutoff}
                      onChange={(e) => onAccountFormChange({ creditCardCutoff: e.target.value })}
                    />
                  </label>
                  <label>
                    Fecha pago
                    <input
                      type="date"
                      value={accountForm.creditCardDue}
                      onChange={(e) => onAccountFormChange({ creditCardDue: e.target.value })}
                    />
                  </label>
                </>
              )}
            </div>
            <button className="primary" onClick={onCreateAccount}>
              Crear cuenta
            </button>
          </div>
        </div>
      )}
      <div className="panel">
        <h3>Cuentas</h3>
        <div className="list-table">
          <div className="list-header list-row-3">
            <span>Cuenta</span>
            <span>Tipo</span>
            <span className="cell-right">Total</span>
          </div>
          {accounts.map((account) => {
            const accountTransactions = transactions.filter((t) => t.accountId === account.id);
            const balance = accountTransactions.reduce((sum, t) => {
              const amount = Number(t.amount ?? 0);
              if (t.type === 'INCOME') return sum + amount;
              if (t.type === 'EXPENSE') return sum - amount;
              if (t.type === 'TRANSFER') return sum + amount;
              return sum;
            }, 0);

            return (
              <div key={account.id} className="list-row list-row-3">
                <div className="cell-main">
                  <strong>{account.name}</strong>
                  <span className="cell-muted">{account.isSavings ? 'Ahorros' : 'Transaccional'}</span>
                </div>
                <div className="cell-muted">{account.type}</div>
                <div className="cell-right">
                  <strong>{formatMoney(balance, account.currency)}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
