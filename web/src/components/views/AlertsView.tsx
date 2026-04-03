import type { Alert } from '../../api';

type AlertsViewProps = {
  alerts: Alert[];
};

export function AlertsView({ alerts }: AlertsViewProps) {
  return (
    <section className="panel">
      <h3>Alertas</h3>
      {alerts.length === 0 && <p className="muted">No hay alertas.</p>}
      <div className="list-table">
        <div className="list-header list-row-3">
          <span>Tipo</span>
          <span>Mensaje</span>
          <span className="cell-right">Severidad</span>
        </div>
        {alerts.map((alert) => (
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
  );
}
