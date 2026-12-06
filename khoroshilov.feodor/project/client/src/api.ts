import type {Order, OrderPayload, Product, User} from './types';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      headers: {'Content-Type': 'application/json'},
      ...init,
    });
  } catch {
    throw new ApiError(
      0,
      'Не удалось связаться с сервером. Проверьте подключение и повторите попытку.',
    );
  }

  if (!response.ok) {
    let message = `Ошибка сервера (${response.status}). Попробуйте позже.`;
    try {
      const data: unknown = await response.json();
      if (
        data &&
        typeof data === 'object' &&
        'message' in data &&
        typeof data.message === 'string'
      ) {
        message = data.message;
      }
    } catch {
      // тело ответа не JSON — оставляем сообщение по умолчанию
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  login(username: string, password: string) {
    return request<{user: User}>('/api/login', {
      method: 'POST',
      body: JSON.stringify({username, password}),
    });
  },
  logout() {
    return request<void>('/api/logout', {method: 'POST'});
  },
  me() {
    return request<{user: User}>('/api/auth/me');
  },
  goods() {
    return request<Product[]>('/api/goods');
  },
  orders() {
    return request<Order[]>('/api/orders');
  },
  createOrder(payload: OrderPayload) {
    return request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
