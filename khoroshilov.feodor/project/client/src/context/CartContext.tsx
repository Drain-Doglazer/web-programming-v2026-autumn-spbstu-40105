import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {ReactNode} from 'react';
import type {CartItem} from '../types';

export const CART_STORAGE_KEY = 'gadget-hub-cart-demo';
export const MAX_ITEM_QUANTITY = 99;

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter(
        (item): item is CartItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as CartItem).productId === 'string' &&
          Number.isInteger((item as CartItem).quantity) &&
          (item as CartItem).quantity > 0,
      )
      .map((item) => ({
        productId: item.productId,
        quantity: Math.min(item.quantity, MAX_ITEM_QUANTITY),
      }));
  } catch {
    return [];
  }
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  quantityOf: (productId: string) => number;
  add: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  removeMany: (productIds: string[]) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({children}: {children: ReactNode}) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // localStorage переполнен или недоступен — корзина живёт до конца сессии
    }
  }, [items]);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      const clamped = Math.max(
        0,
        Math.min(Math.floor(quantity), MAX_ITEM_QUANTITY),
      );
      const existing = prev.find((item) => item.productId === productId);
      if (clamped === 0) {
        return prev.filter((item) => item.productId !== productId);
      }
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? {...item, quantity: clamped} : item,
        );
      }
      return [...prev, {productId, quantity: clamped}];
    });
  }, []);

  const add = useCallback((productId: string) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      const next = Math.min((existing?.quantity ?? 0) + 1, MAX_ITEM_QUANTITY);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? {...item, quantity: next} : item,
        );
      }
      return [...prev, {productId, quantity: next}];
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const removeMany = useCallback((productIds: string[]) => {
    const ids = new Set(productIds);
    setItems((prev) => prev.filter((item) => !ids.has(item.productId)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    return {
      items,
      count,
      quantityOf: (productId) =>
        items.find((item) => item.productId === productId)?.quantity ?? 0,
      add,
      setQuantity,
      remove,
      removeMany,
      clear,
    };
  }, [items, add, setQuantity, remove, removeMany, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart должен использоваться внутри CartProvider');
  }
  return ctx;
}
