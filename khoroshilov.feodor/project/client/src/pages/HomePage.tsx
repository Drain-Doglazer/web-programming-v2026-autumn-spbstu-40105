import {
  ArrowRight,
  BadgeCheck,
  Headset,
  Mail,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {useMemo, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {Carousel} from '../components/Carousel';
import {GadgetMatch} from '../components/GadgetMatch';
import {ProductModal} from '../components/ProductModal';
import {ErrorView, PageSpinner} from '../components/StatusView';
import {useProducts} from '../hooks/useProducts';
import type {Product} from '../types';
import styles from './HomePage.module.css';

const BENEFITS = [
  {
    icon: Truck,
    title: 'Доставка в день заказа',
    text: 'Оформите заказ до 15:00 — привезём его по городу до конца дня.',
  },
  {
    icon: BadgeCheck,
    title: 'Оригинальные товары',
    text: 'Работаем напрямую с официальными поставщиками и брендами.',
  },
  {
    icon: ShieldCheck,
    title: 'Гарантия до 24 месяцев',
    text: 'Обменяем товар или вернём деньги без лишних вопросов.',
  },
  {
    icon: Headset,
    title: 'Поддержка 7 дней в неделю',
    text: 'Отвечаем на звонки и письма ежедневно с 9:00 до 21:00.',
  },
];

export function HomePage() {
  const {products, loading, error, retry} = useProducts();
  const [selected, setSelected] = useState<Product | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openProduct = (product: Product, trigger: HTMLElement | null) => {
    triggerRef.current = trigger;
    setSelected(product);
  };

  const hits = useMemo(
    () =>
      (products ?? [])
        .filter((p) => p.isHit)
        .sort((a, b) => b.popularity - a.popularity),
    [products],
  );
  const fresh = useMemo(
    () =>
      (products ?? [])
        .filter((p) => p.isNew)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [products],
  );

  return (
    <div className={`container ${styles.page}`}>
      <section className={styles.hero}>
        <div className={styles['hero-text']}>
          <h1 className={styles['hero-title']}>Все гаджеты в одном месте</h1>
          <p className={styles['hero-subtitle']}>
            Смартфоны, ноутбуки, наушники и аксессуары с доставкой в день
            заказа. Только оригинальная техника с гарантией до 24 месяцев.
          </p>
          <Link
            to="/catalog"
            className={`btn btn-primary ${styles['hero-button']}`}
          >
            Перейти в каталог
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles['hero-art']} aria-hidden="true">
          <img
            src="/images/products/sp-orion-x5.svg"
            alt=""
            className={styles['hero-image']}
            width={600}
            height={450}
          />
        </div>
      </section>

      <GadgetMatch
        products={products}
        loading={loading}
        error={error}
        onRetry={retry}
      />

      {loading ? (
        <PageSpinner label="Загружаем товары…" />
      ) : error ? (
        <ErrorView message={error} onRetry={retry} />
      ) : (
        <div className={styles.carousels}>
          <Carousel title="Хиты продаж" products={hits} onOpen={openProduct} />
          <Carousel title="Новинки" products={fresh} onOpen={openProduct} />
        </div>
      )}

      <section className={styles.benefits} aria-labelledby="benefits-title">
        <h2 className={styles['section-title']} id="benefits-title">
          Почему Gadget Hub
        </h2>
        <div className={styles['benefits-grid']}>
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} className={styles.benefit}>
              <span className={styles['benefit-icon']} aria-hidden="true">
                <benefit.icon size={22} />
              </span>
              <h3 className={styles['benefit-title']}>{benefit.title}</h3>
              <p className={styles['benefit-text']}>{benefit.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.contacts} aria-labelledby="contacts-title">
        <div className={styles['contacts-text']}>
          <h2 className={styles['section-title']} id="contacts-title">
            Остались вопросы?
          </h2>
          <p className={styles['contacts-subtitle']}>
            Позвоните или напишите нам — поможем подобрать технику, проверить
            наличие и оформить заказ.
          </p>
        </div>
        <div className={styles['contact-links']}>
          <a className={styles['contact-link']} href="tel:+78003502472">
            <Phone size={18} aria-hidden="true" />8 (800) 350-24-72
          </a>
          <a className={styles['contact-link']} href="tel:+79215550312">
            <Phone size={18} aria-hidden="true" />
            +7 (921) 555-03-12
          </a>
          <a
            className={styles['contact-link']}
            href="mailto:hello@gadget-hub.ru"
          >
            <Mail size={18} aria-hidden="true" />
            hello@gadget-hub.ru
          </a>
        </div>
      </section>

      {selected && (
        <ProductModal
          product={selected}
          onClose={() => setSelected(null)}
          returnFocusTo={triggerRef.current}
        />
      )}
    </div>
  );
}
