import {Router as createRouter} from 'express';
import {readJson, withWriteLock, writeJsonAtomic} from '../lib/data.js';

export const ordersRouter = createRouter();

const PHONE_RE = /^\+?[0-9\s\-()]{6,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_QUANTITY = 99;

ordersRouter.use((req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({message: 'Требуется авторизация'});
    return;
  }
  next();
});

ordersRouter.get('/', async (req, res, next) => {
  try {
    const orders = await readJson('orders.json');
    const own = orders
      .filter((order) => order.userId === req.session.userId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    res.json(own);
  } catch (err) {
    next(err);
  }
});

function validationError(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function validatePayload(body) {
  if (!body || typeof body !== 'object') {
    throw validationError('Некорректные данные заказа');
  }
  const {items, phone, email, deliveryType, address, paymentMethod, packaging} =
    body;

  if (!Array.isArray(items) || items.length === 0) {
    throw validationError('Заказ пуст: добавьте хотя бы один товар');
  }
  for (const item of items) {
    if (!item || typeof item.productId !== 'string') {
      throw validationError('Некорректный товар в заказе');
    }
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_QUANTITY
    ) {
      throw validationError(
        'Количество товара должно быть целым числом от 1 до 99',
      );
    }
  }

  if (typeof phone !== 'string' || !PHONE_RE.test(phone.trim())) {
    throw validationError('Укажите корректный телефон для связи');
  }
  if (email !== undefined && email !== null && email !== '') {
    if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
      throw validationError('Проверьте формат электронной почты');
    }
  }
  if (deliveryType !== 'pickup' && deliveryType !== 'delivery') {
    throw validationError('Выберите способ получения заказа');
  }
  if (
    deliveryType === 'delivery' &&
    (typeof address !== 'string' || !address.trim())
  ) {
    throw validationError('Укажите адрес доставки');
  }
  if (paymentMethod !== 'card' && paymentMethod !== 'cash') {
    throw validationError('Выберите способ оплаты');
  }

  return {
    items,
    phone: phone.trim(),
    email: typeof email === 'string' ? email.trim() : '',
    deliveryType,
    address: deliveryType === 'delivery' ? address.trim() : '',
    paymentMethod,
    packaging: packaging === true,
  };
}

ordersRouter.post('/', async (req, res, next) => {
  try {
    const payload = validatePayload(req.body);
    const products = await readJson('products.json');
    const byId = new Map(products.map((p) => [p.id, p]));

    const orderItems = payload.items.map((item) => {
      const product = byId.get(item.productId);
      if (!product) {
        throw validationError(`Товар «${item.productId}» не найден в каталоге`);
      }
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      };
    });

    const order = await withWriteLock(async () => {
      const orders = await readJson('orders.json');
      const nextNumber =
        orders.reduce((max, o) => Math.max(max, o.number ?? 0), 1000) + 1;
      const created = {
        id: `GH-${nextNumber}`,
        number: nextNumber,
        userId: req.session.userId,
        createdAt: new Date().toISOString(),
        items: orderItems,
        itemsCount: orderItems.reduce((sum, i) => sum + i.quantity, 0),
        total: orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
        phone: payload.phone,
        email: payload.email,
        deliveryType: payload.deliveryType,
        address: payload.address,
        paymentMethod: payload.paymentMethod,
        packaging: payload.packaging,
      };
      orders.push(created);
      await writeJsonAtomic('orders.json', orders);
      return created;
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});
