import type { Space } from '../../api';
import type { ViewKey } from '../../state';

type SidebarProps = {
  view: ViewKey;
  spaces: Space[];
  activeSpaceId: string | null;
  activeCurrency: string;
  onViewChange: (view: ViewKey) => void;
  onActiveSpaceChange: (spaceId: string) => void;
  onLogout: () => void;
};

export function Sidebar({
  view,
  spaces,
  activeSpaceId,
  activeCurrency,
  onViewChange,
  onActiveSpaceChange,
  onLogout
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="dot" />
        Gestion
      </div>
      <nav>
        <button className={`nav ${view === 'dashboard' ? 'active' : ''}`} onClick={() => onViewChange('dashboard')}>
          Dashboard
        </button>
        <button
          className={`nav ${view === 'transactions' ? 'active' : ''}`}
          onClick={() => onViewChange('transactions')}
        >
          Transacciones
        </button>
        <button className={`nav ${view === 'accounts' ? 'active' : ''}`} onClick={() => onViewChange('accounts')}>
          Cuentas
        </button>
        <button
          className={`nav ${view === 'categories' ? 'active' : ''}`}
          onClick={() => onViewChange('categories')}
        >
          Categorias
        </button>
        <button className={`nav ${view === 'tags' ? 'active' : ''}`} onClick={() => onViewChange('tags')}>
          Etiquetas
        </button>
        <button className={`nav ${view === 'budgets' ? 'active' : ''}`} onClick={() => onViewChange('budgets')}>
          Presupuestos
        </button>
        <button className={`nav ${view === 'reports' ? 'active' : ''}`} onClick={() => onViewChange('reports')}>
          Reportes
        </button>
        <button className={`nav ${view === 'alerts' ? 'active' : ''}`} onClick={() => onViewChange('alerts')}>
          Alertas
        </button>
      </nav>
      <div className="space-card">
        <div className="space-label">Espacio activo</div>
        <select value={activeSpaceId ?? ''} onChange={(e) => onActiveSpaceChange(e.target.value)}>
          {spaces.map((space) => (
            <option key={space.id} value={space.id}>
              {space.name}
            </option>
          ))}
        </select>
        <span>{activeCurrency}</span>
        <button className="ghost" onClick={onLogout}>
          Salir
        </button>
      </div>
    </aside>
  );
}
