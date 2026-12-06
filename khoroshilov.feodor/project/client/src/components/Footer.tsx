import {Link} from 'react-router-dom';
import {Logo} from './Logo';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Logo light />
            <p className={styles.tagline}>
              Магазин гаджетов с доставкой в день заказа. Оригинальная техника и
              гарантия до 24 месяцев.
            </p>
          </div>
          <nav className={styles.column} aria-label="Навигация в подвале">
            <h2 className={styles.heading}>Магазин</h2>
            <Link className={styles.link} to="/">
              Главная
            </Link>
            <Link className={styles.link} to="/catalog">
              Каталог
            </Link>
            <Link className={styles.link} to="/cart">
              Корзина
            </Link>
          </nav>
          <div className={styles.column}>
            <h2 className={styles.heading}>Контакты</h2>
            <a className={styles.link} href="tel:+78003502472">
              8 (800) 350-24-72
            </a>
            <a className={styles.link} href="tel:+79215550312">
              +7 (921) 555-03-12
            </a>
            <a className={styles.link} href="mailto:hello@gadget-hub.ru">
              hello@gadget-hub.ru
            </a>
          </div>
          <div className={styles.column}>
            <h2 className={styles.heading}>Мы в соцсетях</h2>
            <a
              className={styles.link}
              href="https://t.me"
              target="_blank"
              rel="noreferrer"
            >
              Telegram
            </a>
            <a
              className={styles.link}
              href="https://vk.com"
              target="_blank"
              rel="noreferrer"
            >
              ВКонтакте
            </a>
            <a
              className={styles.link}
              href="https://www.youtube.com"
              target="_blank"
              rel="noreferrer"
            >
              YouTube
            </a>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>© 2026 Gadget Hub. Учебный проект.</span>
          <span>Работаем ежедневно с 9:00 до 21:00</span>
        </div>
      </div>
    </footer>
  );
}
