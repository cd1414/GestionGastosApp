import { currencyOptions } from '../constants/options';

type AuthScreenProps = {
  authMode: 'login' | 'register';
  authEmail: string;
  authPassword: string;
  authName: string;
  authCurrency: string;
  localError: string;
  onSubmit: (event: React.FormEvent) => void;
  onToggleMode: () => void;
  onAuthEmailChange: (value: string) => void;
  onAuthPasswordChange: (value: string) => void;
  onAuthNameChange: (value: string) => void;
  onAuthCurrencyChange: (value: string) => void;
};

export function AuthScreen({
  authMode,
  authEmail,
  authPassword,
  authName,
  authCurrency,
  localError,
  onSubmit,
  onToggleMode,
  onAuthEmailChange,
  onAuthPasswordChange,
  onAuthNameChange,
  onAuthCurrencyChange
}: AuthScreenProps) {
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
        <form onSubmit={onSubmit}>
          {authMode === 'register' && (
            <>
              <label>
                Nombre
                <input value={authName} onChange={(e) => onAuthNameChange(e.target.value)} />
              </label>
              <label>
                Moneda base
                <select value={authCurrency} onChange={(e) => onAuthCurrencyChange(e.target.value)}>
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
            <input type="email" value={authEmail} onChange={(e) => onAuthEmailChange(e.target.value)} />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              value={authPassword}
              onChange={(e) => onAuthPasswordChange(e.target.value)}
            />
          </label>
          {localError && <div className="error">{localError}</div>}
          <button type="submit" className="primary">
            {authMode === 'login' ? 'Entrar' : 'Registrarme'}
          </button>
        </form>
        <button className="link" onClick={onToggleMode}>
          {authMode === 'login' ? 'Crear cuenta nueva' : 'Ya tengo cuenta'}
        </button>
      </div>
    </div>
  );
}
