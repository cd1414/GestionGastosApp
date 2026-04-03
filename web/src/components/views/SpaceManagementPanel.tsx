import { currencyOptions } from '../../constants/options';

type SpaceManagementPanelProps = {
  spaceName: string;
  spaceCurrency: string;
  spaceType: 'PERSONAL' | 'GROUP';
  memberEmail: string;
  onSpaceNameChange: (value: string) => void;
  onSpaceCurrencyChange: (value: string) => void;
  onSpaceTypeChange: (value: 'PERSONAL' | 'GROUP') => void;
  onMemberEmailChange: (value: string) => void;
  onCreateSpace: () => void;
  onAddMember: () => void;
};

export function SpaceManagementPanel({
  spaceName,
  spaceCurrency,
  spaceType,
  memberEmail,
  onSpaceNameChange,
  onSpaceCurrencyChange,
  onSpaceTypeChange,
  onMemberEmailChange,
  onCreateSpace,
  onAddMember
}: SpaceManagementPanelProps) {
  return (
    <section className="panel">
      <h3>Gestion de espacios</h3>
      <div className="form-grid">
        <label>
          Nuevo espacio
          <input value={spaceName} onChange={(e) => onSpaceNameChange(e.target.value)} placeholder="Nombre del grupo" />
        </label>
        <label>
          Moneda
          <select value={spaceCurrency} onChange={(e) => onSpaceCurrencyChange(e.target.value)}>
            {currencyOptions.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tipo
          <select value={spaceType} onChange={(e) => onSpaceTypeChange(e.target.value as 'PERSONAL' | 'GROUP')}>
            <option value="GROUP">Grupo</option>
            <option value="PERSONAL">Personal</option>
          </select>
        </label>
      </div>
      <button className="primary" onClick={onCreateSpace}>
        Crear espacio
      </button>
      <div className="divider" />
      <div className="form-grid">
        <label>
          Invitar miembro (email)
          <input value={memberEmail} onChange={(e) => onMemberEmailChange(e.target.value)} />
        </label>
      </div>
      <button className="ghost" onClick={onAddMember}>
        Agregar miembro
      </button>
    </section>
  );
}
