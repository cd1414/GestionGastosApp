import type { PeriodType, ViewKey } from '../../state';
import { monthLabels } from '../../constants/options';
import { buildMonth, getMonthParts } from '../../utils/date';

type TopbarProps = {
  view: ViewKey;
  activeSpaceName: string;
  month: string;
  periodType: PeriodType;
  onMonthChange: (value: string) => void;
  onPeriodTypeChange: (value: PeriodType) => void;
  onAutoBudgets: () => void;
};

export function Topbar({
  view,
  activeSpaceName,
  month,
  periodType,
  onMonthChange,
  onPeriodTypeChange,
  onAutoBudgets
}: TopbarProps) {
  const showMonthPicker =
    view === 'dashboard' || view === 'reports' || view === 'budgets' || view === 'transactions';
  const showAutoBudgets = view === 'budgets' && periodType === 'month';
  const isYear = periodType === 'year';

  return (
    <header className="topbar">
      <div>
        <h2>{view === 'dashboard' ? 'Dashboard' : view.charAt(0).toUpperCase() + view.slice(1)}</h2>
        <p>{activeSpaceName}</p>
      </div>
      <div className="top-actions">
        {showMonthPicker && (
          <label className="month-picker">
            <span>Periodo activo</span>
            <div className={`period-selectors${isYear ? ' period-selectors--year' : ''}`}>
              <select value={periodType} onChange={(e) => onPeriodTypeChange(e.target.value as PeriodType)}>
                <option value="month">Mes</option>
                <option value="year">Año completo</option>
              </select>
              {!isYear && (
                <select
                  value={getMonthParts(month).month}
                  onChange={(e) => onMonthChange(buildMonth(getMonthParts(month).year, e.target.value))}
                >
                  {monthLabels.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              )}
              <select
                value={getMonthParts(month).year}
                onChange={(e) => onMonthChange(buildMonth(e.target.value, getMonthParts(month).month))}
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
        {showAutoBudgets && (
          <button className="primary" onClick={onAutoBudgets}>
            Auto-presupuesto
          </button>
        )}
      </div>
    </header>
  );
}
