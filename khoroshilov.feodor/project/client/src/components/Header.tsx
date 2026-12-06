import {LogIn, LogOut, ShoppingCart} from 'lucide-react';
import {useState} from 'react';
import {Link, NavLink, useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {useCart} from '../context/CartContext';
import {Logo} from './Logo';
import styles from './Header.module.css';

export function Header() {
  const {user, logout} = useAuth();
  const {count} = useCart();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);

  const handleLogout = async () => {
    if (pending) {
      return;
    }
    setPending(true);
    try {
      await logout();
      navigate('/');
    } catch {
      // даже если запрос не удался, локально разлогиниваемся через состояние
    } finally {
      setPending(false);
    }
  };

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Logo />
        <nav className={styles.nav} aria-label="Основная навигация">
          <NavLink
            to="/catalog"
            className={({isActive}) =>
              `${styles['nav-link']} ${isActive ? styles.active : ''}`
            }
          >
            Каталог
          </NavLink>
        </nav>
        <div className={styles.actions}>
          {user ? (
            <>
              <span className={styles['user-name']} title={user.name}>
                {user.name}
              </span>
              <NavLink
                to="/cart"
                className={({isActive}) =>
                  `${styles['cart-link']} ${isActive ? styles.active : ''}`
                }
                aria-label={
                  count > 0 ? `Корзина, товаров: ${count}` : 'Корзина пуста'
                }
              >
                <ShoppingCart size={22} aria-hidden="true" />
                {count > 0 && (
                  <span className={styles.badge}>
                    {count > 99 ? '99+' : count}
                  </span>
                )}
              </NavLink>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
                disabled={pending}
              >
                <LogOut size={18} aria-hidden="true" />
                Выйти
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              <LogIn size={18} aria-hidden="true" />
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
