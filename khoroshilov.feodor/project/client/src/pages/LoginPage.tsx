import {LogIn} from 'lucide-react';
import {useState} from 'react';
import type {FormEvent} from 'react';
import {Navigate, useLocation, useNavigate} from 'react-router-dom';
import {ApiError} from '../api';
import {useAuth} from '../context/AuthContext';
import styles from './LoginPage.module.css';

interface LocationFrom {
  pathname: string;
  search?: string;
  state?: unknown;
}

export function LoginPage() {
  const {user, login} = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as {from?: LocationFrom} | null)?.from ?? null;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return (
      <Navigate
        to={from ? {pathname: from.pathname, search: from.search ?? ''} : '/'}
        state={from?.state}
        replace
      />
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const errors: {username?: string; password?: string} = {};
    if (!username.trim()) {
      errors.username = 'Заполните обязательное поле';
    }
    if (!password) {
      errors.password = 'Заполните обязательное поле';
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(
        from ? {pathname: from.pathname, search: from.search ?? ''} : '/',
        {
          state: from?.state,
          replace: true,
        },
      );
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : 'Не удалось выполнить вход. Попробуйте позже.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.card}>
        <h1 className={styles.title}>Вход в Gadget Hub</h1>
        <p className={styles.subtitle}>
          Войдите, чтобы открыть каталог и оформить заказ
        </p>

        {formError && (
          <div className={styles.alert} role="alert">
            {formError}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field-label" htmlFor="login-username">
              Имя пользователя{' '}
              <span className="field-label-required" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id="login-username"
              className={`input ${fieldErrors.username ? 'input-error' : ''}`}
              type="text"
              value={username}
              autoComplete="username"
              onChange={(event) => {
                setUsername(event.target.value);
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({...prev, username: undefined}));
                }
              }}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={
                fieldErrors.username ? 'login-username-error' : undefined
              }
            />
            {fieldErrors.username && (
              <span className="field-error" id="login-username-error">
                {fieldErrors.username}
              </span>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="login-password">
              Пароль{' '}
              <span className="field-label-required" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id="login-password"
              className={`input ${fieldErrors.password ? 'input-error' : ''}`}
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({...prev, password: undefined}));
                }
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? 'login-password-error' : undefined
              }
            />
            {fieldErrors.password && (
              <span className="field-error" id="login-password-error">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${styles.submit}`}
            disabled={submitting}
          >
            <LogIn size={18} aria-hidden="true" />
            {submitting ? 'Вход…' : 'Войти'}
          </button>
        </form>

        <p className={styles['demo-hint']}>
          Тестовый доступ: логин <code>demo</code>, пароль <code>demo123</code>
        </p>
      </div>
    </div>
  );
}
