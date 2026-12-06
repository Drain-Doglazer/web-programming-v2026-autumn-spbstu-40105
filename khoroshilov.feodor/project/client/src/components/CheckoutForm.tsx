import {useState} from 'react';
import type {FormEvent} from 'react';
import {api, ApiError} from '../api';
import type {DeliveryType, Order, PaymentMethod} from '../types';
import styles from './CheckoutForm.module.css';

const PHONE_RE = /^\+?[0-9\s\-()]{6,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface CheckoutFormProps {
  items: {productId: string; quantity: number}[];
  onSuccess: (order: Order) => void;
}

interface FieldErrors {
  phone?: string;
  email?: string;
  address?: string;
}

export function CheckoutForm({items, onSuccess}: CheckoutFormProps) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('pickup');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [packaging, setPackaging] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const nextErrors: FieldErrors = {};
    if (!phone.trim()) {
      nextErrors.phone = 'Заполните обязательное поле';
    } else if (!PHONE_RE.test(phone.trim())) {
      nextErrors.phone = 'Проверьте номер телефона';
    }
    if (email.trim() && !EMAIL_RE.test(email.trim())) {
      nextErrors.email = 'Проверьте формат электронной почты';
    }
    if (deliveryType === 'delivery' && !address.trim()) {
      nextErrors.address = 'Заполните обязательное поле';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || items.length === 0) {
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        items,
        phone: phone.trim(),
        email: email.trim() || undefined,
        deliveryType,
        address: deliveryType === 'delivery' ? address.trim() : undefined,
        paymentMethod,
        packaging,
      });
      onSuccess(order);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Не удалось оформить заказ. Попробуйте позже.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>Оформление заказа</h2>

      {submitError && (
        <div className={styles.alert} role="alert">
          {submitError}
        </div>
      )}

      <div className={styles.grid}>
        <div className="field">
          <label className="field-label" htmlFor="checkout-phone">
            Телефон{' '}
            <span className="field-label-required" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="checkout-phone"
            className={`input ${errors.phone ? 'input-error' : ''}`}
            type="tel"
            placeholder="+7 (921) 000-00-00"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              if (errors.phone) {
                setErrors((prev) => ({...prev, phone: undefined}));
              }
            }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
          />
          {errors.phone && (
            <span className="field-error" id="checkout-phone-error">
              {errors.phone}
            </span>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="checkout-email">
            Почта <span className="field-hint">(необязательно)</span>
          </label>
          <input
            id="checkout-email"
            className={`input ${errors.email ? 'input-error' : ''}`}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) {
                setErrors((prev) => ({...prev, email: undefined}));
              }
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'checkout-email-error' : undefined}
          />
          {errors.email && (
            <span className="field-error" id="checkout-email-error">
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Способ получения</legend>
        <div className={styles['radio-row']}>
          <label className={styles['radio-card']}>
            <input
              type="radio"
              name="deliveryType"
              value="pickup"
              checked={deliveryType === 'pickup'}
              onChange={() => setDeliveryType('pickup')}
            />
            <span className={styles['radio-text']}>
              <span className={styles['radio-title']}>Самовывоз</span>
              <span className={styles['radio-hint']}>
                из магазина на Невском, 1–2 дня
              </span>
            </span>
          </label>
          <label className={styles['radio-card']}>
            <input
              type="radio"
              name="deliveryType"
              value="delivery"
              checked={deliveryType === 'delivery'}
              onChange={() => setDeliveryType('delivery')}
            />
            <span className={styles['radio-text']}>
              <span className={styles['radio-title']}>Доставка</span>
              <span className={styles['radio-hint']}>
                курьером по городу, в день заказа
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      {deliveryType === 'delivery' && (
        <div className="field">
          <label className="field-label" htmlFor="checkout-address">
            Адрес доставки{' '}
            <span className="field-label-required" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="checkout-address"
            className={`input ${errors.address ? 'input-error' : ''}`}
            type="text"
            placeholder="Город, улица, дом, квартира"
            value={address}
            onChange={(event) => {
              setAddress(event.target.value);
              if (errors.address) {
                setErrors((prev) => ({...prev, address: undefined}));
              }
            }}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={
              errors.address ? 'checkout-address-error' : undefined
            }
          />
          {errors.address && (
            <span className="field-error" id="checkout-address-error">
              {errors.address}
            </span>
          )}
        </div>
      )}

      <div className={styles.grid}>
        <div className="field">
          <label className="field-label" htmlFor="checkout-payment">
            Способ оплаты
          </label>
          <select
            id="checkout-payment"
            className="input input-select"
            value={paymentMethod}
            onChange={(event) =>
              setPaymentMethod(event.target.value as PaymentMethod)
            }
          >
            <option value="card">По карте</option>
            <option value="cash">Наличными</option>
          </select>
        </div>
        <label className={styles.packaging}>
          <input
            type="checkbox"
            checked={packaging}
            onChange={(event) => setPackaging(event.target.checked)}
          />
          <span>Нужна упаковка</span>
        </label>
      </div>

      <div className={styles.actions}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || items.length === 0}
        >
          {submitting ? 'Оформляем…' : 'Оформить заказ'}
        </button>
        {items.length === 0 && (
          <span className="field-hint">
            Отметьте хотя бы один товар, чтобы оформить заказ
          </span>
        )}
      </div>
    </form>
  );
}
