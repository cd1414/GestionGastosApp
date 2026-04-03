import type { Category, ReportSummary } from '../../api';
import { formatMoney } from '../../utils/format';
import { renderCategoryIcon } from '../../utils/icons';

type Totals = {
  summaryIncome: number;
  summaryExpenses: number;
  summaryCurrency: string;
};

type ReportsViewProps = {
  reportSummary: ReportSummary | null;
  categories: Category[];
  totals: Totals;
};

export function ReportsView({ reportSummary, categories, totals }: ReportsViewProps) {
  return (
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
          {reportSummary?.totalsByCategory.map((row) => {
            const category = categories.find((c) => c.id === row.categoryId);
            return (
              <div key={row.categoryId ?? 'none'} className="list-row list-row-2">
                <div className="cell-main">
                  <strong>{category?.name ?? 'Sin categoria'}</strong>
                  <div className="category-meta">{renderCategoryIcon(category?.icon, category?.color)}</div>
                </div>
                <div className="cell-right">
                  {formatMoney(Number(row._sum.amount || 0), totals.summaryCurrency)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
