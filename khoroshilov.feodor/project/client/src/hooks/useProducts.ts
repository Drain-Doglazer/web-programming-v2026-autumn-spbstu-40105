import {useCallback, useEffect, useState} from 'react';
import {api, ApiError} from '../api';
import type {Product} from '../types';

interface ProductsState {
  products: Product[] | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useProducts(): ProductsState {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .goods()
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        setError(
          err instanceof ApiError ? err.message : 'Не удалось загрузить товары',
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  return {products, loading, error, retry};
}
