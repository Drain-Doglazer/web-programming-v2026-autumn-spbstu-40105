import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  PackageSearch,
} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {FiltersPanel} from '../components/FiltersPanel';
import {Pagination} from '../components/Pagination';
import {ProductCard} from '../components/ProductCard';
import {ProductModal} from '../components/ProductModal';
import {ErrorView, PageSpinner} from '../components/StatusView';
import {useProducts} from '../hooks/useProducts';
import type {CatalogFilters, Product} from '../types';
import {plural} from '../utils/format';
import type {CatalogFiltersHint} from '../utils/gadgetMatch';
import styles from './CatalogPage.module.css';

const PAGE_SIZE = 6;

const EMPTY_FILTERS: CatalogFilters = {
  priceFrom: '',
  priceTo: '',
  categories: [],
  colors: [],
};

const ALL_CATEGORIES = [
  'Смартфоны',
  'Ноутбуки',
  'Наушники',
  'Умные часы',
  'Планшеты',
  'Игровые аксессуары',
];

const COLOR_HEX: Record<string, string> = {
  Чёрный: '#2a3040',
  Белый: '#e9edf4',
  Синий: '#3157d5',
  Серебристый: '#c3cad6',
  Серый: '#8a94a6',
  Графит: '#454d5e',
  Голубой: '#58a6e8',
  Зелёный: '#2e9e6b',
  Красный: '#d95043',
  Розовый: '#e87aa2',
};

type SortField = 'novelty' | 'price' | 'popularity';
type SortDir = 'asc' | 'desc';

const DIRECTION_LABELS: Record<SortField, Record<SortDir, string>> = {
  novelty: {asc: 'Сначала старые', desc: 'Сначала новые'},
  price: {asc: 'Сначала дешевле', desc: 'Сначала дороже'},
  popularity: {asc: 'Менее популярные', desc: 'Более популярные'},
};

function applyFilters(products: Product[], filters: CatalogFilters): Product[] {
  const from =
    filters.priceFrom.trim() === '' ? null : Number(filters.priceFrom);
  const to = filters.priceTo.trim() === '' ? null : Number(filters.priceTo);
  return products.filter((product) => {
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(product.category)
    ) {
      return false;
    }
    if (filters.colors.length > 0 && !filters.colors.includes(product.color)) {
      return false;
    }
    if (from !== null && product.price < from) {
      return false;
    }
    if (to !== null && product.price > to) {
      return false;
    }
    return true;
  });
}

export function CatalogPage() {
  const {products, loading, error, retry} = useProducts();
  const location = useLocation();
  const navigate = useNavigate();

  const [draft, setDraft] = useState<CatalogFilters>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<CatalogFilters>(EMPTY_FILTERS);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('novelty');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Product | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const matchHandled = useRef(false);

  const openProduct = (product: Product, trigger: HTMLElement | null) => {
    triggerRef.current = trigger;
    setSelected(product);
  };

  // Одноразово применяем фильтры, переданные из Gadget Match
  useEffect(() => {
    if (matchHandled.current) {
      return;
    }
    matchHandled.current = true;
    const state = location.state as {
      catalogFilters?: CatalogFiltersHint;
    } | null;
    if (!state?.catalogFilters) {
      return;
    }
    const next: CatalogFilters = {
      priceFrom: state.catalogFilters.priceFrom,
      priceTo: state.catalogFilters.priceTo,
      categories: state.catalogFilters.categories,
      colors: [],
    };
    setDraft(next);
    setApplied(next);
    setPage(1);
    navigate('.', {replace: true, state: null});
  }, [location.state, navigate]);

  const filtered = useMemo(
    () => applyFilters(products ?? [], applied),
    [products, applied],
  );

  const sorted = useMemo(() => {
    const list = [...filtered];
    const dir = sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      let cmp: number;
      if (sortField === 'price') {
        cmp = a.price - b.price;
      } else if (sortField === 'popularity') {
        cmp = a.popularity - b.popularity;
      } else {
        cmp = a.createdAt.localeCompare(b.createdAt);
      }
      if (cmp === 0) {
        cmp = b.popularity - a.popularity;
      }
      return cmp * dir;
    });
    return list;
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const pageItems = useMemo(
    () => sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [sorted, page],
  );

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const firstPageRender = useRef(true);
  useEffect(() => {
    if (firstPageRender.current) {
      firstPageRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
  }, [page]);

  const availableColors = useMemo(() => {
    const present = new Set((products ?? []).map((p) => p.color));
    return Object.keys(COLOR_HEX)
      .filter((name) => present.has(name))
      .map((name) => ({name, hex: COLOR_HEX[name]}));
  }, [products]);

  const handleApply = () => {
    const from = draft.priceFrom.trim();
    const to = draft.priceTo.trim();
    const fromNum = from === '' ? null : Number(from);
    const toNum = to === '' ? null : Number(to);
    if (
      (fromNum !== null && (!Number.isFinite(fromNum) || fromNum < 0)) ||
      (toNum !== null && (!Number.isFinite(toNum) || toNum < 0))
    ) {
      setFilterError('Цена должна быть неотрицательным числом');
      return;
    }
    if (fromNum !== null && toNum !== null && fromNum > toNum) {
      setFilterError('Минимальная цена не может быть больше максимальной');
      return;
    }
    setFilterError(null);
    setApplied(draft);
    setPage(1);
  };

  const handleReset = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setFilterError(null);
    setPage(1);
  };

  const changeSortField = (field: SortField) => {
    setSortField(field);
    setPage(1);
  };

  const toggleSortDir = () => {
    setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    setPage(1);
  };

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <h1 className={styles.title}>Каталог</h1>
        {!loading && !error && products && (
          <p className={styles.count} aria-live="polite">
            Найдено {filtered.length}{' '}
            {plural(filtered.length, ['товар', 'товара', 'товаров'])}
          </p>
        )}
      </header>

      {loading ? (
        <PageSpinner label="Загружаем товары…" />
      ) : error ? (
        <ErrorView message={error} onRetry={retry} />
      ) : (
        <div className={styles.layout}>
          <div className={styles.content}>
            <div className={styles.toolbar}>
              <div className={styles['sort-field']}>
                <label className={styles['sort-label']} htmlFor="sort-select">
                  Сортировка
                </label>
                <select
                  id="sort-select"
                  className={`input ${styles['sort-select']}`}
                  value={sortField}
                  onChange={(event) =>
                    changeSortField(event.target.value as SortField)
                  }
                >
                  <option value="novelty">по новизне</option>
                  <option value="price">по цене</option>
                  <option value="popularity">по популярности</option>
                </select>
              </div>
              <button
                type="button"
                className={styles['dir-button']}
                onClick={toggleSortDir}
                aria-label={`Изменить направление сортировки: ${DIRECTION_LABELS[sortField][sortDir]}`}
              >
                {sortDir === 'asc' ? (
                  <ArrowUpNarrowWide size={18} aria-hidden="true" />
                ) : (
                  <ArrowDownWideNarrow size={18} aria-hidden="true" />
                )}
                {DIRECTION_LABELS[sortField][sortDir]}
              </button>
            </div>

            {pageItems.length === 0 ? (
              <div className={styles.empty}>
                <PackageSearch
                  size={44}
                  aria-hidden="true"
                  className={styles['empty-icon']}
                />
                <p className={styles['empty-text']}>
                  Товары по вашему запросу не найдены
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleReset}
                >
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <div className={styles.grid}>
                {pageItems.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpen={openProduct}
                  />
                ))}
              </div>
            )}

            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={setPage}
            />
          </div>

          <FiltersPanel
            categories={ALL_CATEGORIES}
            colors={availableColors}
            draft={draft}
            error={filterError}
            onChange={setDraft}
            onApply={handleApply}
            onReset={handleReset}
          />
        </div>
      )}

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
