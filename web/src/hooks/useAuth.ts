import { useState } from 'react';
import { clearToken, login, register, setToken } from '../api';
import { useAppDispatch } from '../state';

export function useAuth() {
  const dispatch = useAppDispatch();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authCurrency, setAuthCurrency] = useState('USD');
  const [localError, setLocalError] = useState('');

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

  return {
    authMode,
    authEmail,
    authPassword,
    authName,
    authCurrency,
    localError,
    setAuthMode,
    setAuthEmail,
    setAuthPassword,
    setAuthName,
    setAuthCurrency,
    onAuthSubmit,
    handleLogout
  };
}
