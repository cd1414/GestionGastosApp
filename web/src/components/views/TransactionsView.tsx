import type { Account, Category, Tag, Transaction } from '../../api';
import { localDateKey } from '../../utils/date';
import { formatMoney } from '../../utils/format';
import { renderCategoryIcon } from '../../utils/icons';

type TransactionsViewProps = {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  tags: Tag[];
  transactionForm: {
    type: Transaction['type'];
    accountId: string;
    counterpartyAccountId: string;
    categoryId: string;
    amount: string;
    currency: string;
    occurredAt: string;
    note: string;
    tagIds: string[];
  };
  showTransactionModal: boolean;
  showNewTagInput: boolean;
  newTagName: string;
  modalError: string;
  onOpenNewTransaction: () => void;
  onCloseTransactionModal: () => void;
  onTransactionFormChange: (next: Partial<TransactionsViewProps['transactionForm']>) => void;
  onCreateTransaction: () => void;
  onToggleTag: (tagId: string) => void;
  onToggleNewTagInput: () => void;
  onNewTagNameChange: (value: string) => void;
  onCreateInlineTag: () => void;
  onCloseNewTagModal: () => void;
};

export function TransactionsView({
  transactions,
  accounts,
  categories,
  tags,
  transactionForm,
  showTransactionModal,
  showNewTagInput,
  newTagName,
  modalError,
  onOpenNewTransaction,
  onCloseTransactionModal,
  onTransactionFormChange,
  onCreateTransaction,
  onToggleTag,
  onToggleNewTagInput,
  onNewTagNameChange,
  onCreateInlineTag,
  onCloseNewTagModal
}: TransactionsViewProps) {
  return (
    <section className="stack">
      <div className="view-actions">
        <button className="primary" onClick={onOpenNewTransaction}>
          Nueva transaccion
        </button>
      </div>
      {showTransactionModal && (
        <div className="modal-backdrop" onClick={onCloseTransactionModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nueva transaccion</h3>
              <button className="ghost neutral" onClick={onCloseTransactionModal}>
                Cerrar
              </button>
            </div>
            {modalError && <div className="modal-error">{modalError}</div>}
            <div className="form-grid">
              <label>
                Tipo
                <select
                  value={transactionForm.type}
                  onChange={(e) => {
                    const nextType = e.target.value as Transaction['type'];
                    const selectedCategory = categories.find((c) => c.id === transactionForm.categoryId);
                    const nextCategoryId =
                      nextType === 'TRANSFER' || (selectedCategory && selectedCategory.type !== nextType)
                        ? ''
                        : transactionForm.categoryId;
                    onTransactionFormChange({
                      type: nextType,
                      categoryId: nextCategoryId,
                      counterpartyAccountId: nextType === 'TRANSFER' ? transactionForm.counterpartyAccountId : '',
                      tagIds: nextType === 'TRANSFER' ? [] : transactionForm.tagIds
                    });
                    if (nextType === 'TRANSFER') {
                      onCloseNewTagModal();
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
                    const account = accounts.find((a) => a.id === accountId);
                    onTransactionFormChange({
                      accountId,
                      currency: account?.currency ?? transactionForm.currency
                    });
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
              {transactionForm.type === 'TRANSFER' && (
                <label>
                  Cuenta destino
                  <select
                    value={transactionForm.counterpartyAccountId}
                    onChange={(e) => onTransactionFormChange({ counterpartyAccountId: e.target.value })}
                  >
                    <option value="">Selecciona</option>
                    {accounts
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
                  onChange={(e) => onTransactionFormChange({ categoryId: e.target.value })}
                  disabled={transactionForm.type === 'TRANSFER'}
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
                Monto
                <input
                  type="number"
                  value={transactionForm.amount}
                  onChange={(e) => onTransactionFormChange({ amount: e.target.value })}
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
                  onChange={(e) => onTransactionFormChange({ occurredAt: e.target.value })}
                />
              </label>
              <label>
                Nota
                <input value={transactionForm.note} onChange={(e) => onTransactionFormChange({ note: e.target.value })} />
              </label>
              <label className="tag-field">
                <div className="tag-field-header">
                  <span>Etiquetas</span>
                  <button
                    type="button"
                    className="ghost neutral tag-manage"
                    onClick={onToggleNewTagInput}
                    disabled={transactionForm.type === 'TRANSFER'}
                  >
                    +
                  </button>
                </div>
                <div className="tag-selector">
                  <div className="tag-option-list">
                    {tags.map((tag) => {
                      const selected = transactionForm.tagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          className={`tag-option ${selected ? 'selected' : ''}`}
                          onClick={() => onToggleTag(tag.id)}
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
            <button className="primary" onClick={onCreateTransaction}>
              Guardar transaccion
            </button>
          </div>
        </div>
      )}
      {showNewTagInput && (
        <div className="modal-backdrop" onClick={onCloseNewTagModal}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nueva etiqueta</h3>
              <button className="ghost neutral" onClick={onCloseNewTagModal}>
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
                  onChange={(e) => onNewTagNameChange(e.target.value)}
                />
              </label>
            </div>
            <div className="modal-actions">
              <button className="ghost neutral" onClick={onCloseNewTagModal}>
                Cancelar
              </button>
              <button className="primary" onClick={onCreateInlineTag}>
                Guardar etiqueta
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="panel">
        <h3>Transacciones recientes</h3>
        {transactions.length === 0 && <p className="muted">No hay transacciones.</p>}
        <div className="list">
          {Object.entries(
            transactions.reduce<Record<string, Transaction[]>>((acc, t) => {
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
                    const account = accounts.find((a) => a.id === t.accountId);
                    const category = categories.find((c) => c.id === t.categoryId);
                    const counterparty = accounts.find((a) => a.id === t.counterpartyAccountId);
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
  );
}
