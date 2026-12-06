import {useSearchParams} from 'react-router-dom';
import {CartTab} from '../components/CartTab';
import {OrdersTab} from '../components/OrdersTab';
import {useCart} from '../context/CartContext';
import styles from './CartPage.module.css';

export function CartPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'orders' ? 'orders' : 'cart';
  const {count} = useCart();

  const setTab = (next: 'cart' | 'orders') => {
    setSearchParams(next === 'orders' ? {tab: 'orders'} : {});
  };

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>Корзина и заказы</h1>
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Корзина и история заказов"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'cart'}
          className={`${styles.tab} ${tab === 'cart' ? styles['tab-active'] : ''}`}
          onClick={() => setTab('cart')}
        >
          Корзина{count > 0 ? ` (${count})` : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'orders'}
          className={`${styles.tab} ${tab === 'orders' ? styles['tab-active'] : ''}`}
          onClick={() => setTab('orders')}
        >
          История заказов
        </button>
      </div>
      <div role="tabpanel" className={styles.panel}>
        {tab === 'cart' ? (
          <CartTab goToOrders={() => setTab('orders')} />
        ) : (
          <OrdersTab />
        )}
      </div>
    </div>
  );
}
