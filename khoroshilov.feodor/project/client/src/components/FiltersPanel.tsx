import type {CatalogFilters} from '../types';
import styles from './FiltersPanel.module.css';

interface ColorOption {
  name: string;
  hex: string;
}

interface FiltersPanelProps {
  categories: string[];
  colors: ColorOption[];
  draft: CatalogFilters;
  error: string | null;
  onChange: (next: CatalogFilters) => void;
  onApply: () => void;
  onReset: () => void;
}

export function FiltersPanel({
  categories,
  colors,
  draft,
  error,
  onChange,
  onApply,
  onReset,
}: FiltersPanelProps) {
  const toggle = (key: 'categories' | 'colors', value: string) => {
    const list = draft[key];
    onChange({
      ...draft,
      [key]: list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value],
    });
  };

  return (
    <aside className={styles.panel} aria-label="Фильтры товаров">
      <h2 className={styles.title}>Фильтры</h2>

      <div className={styles.group}>
        <span className={styles['group-label']} id="price-filter-label">
          Цена, ₽
        </span>
        <div
          className={styles['price-row']}
          role="group"
          aria-labelledby="price-filter-label"
        >
          <input
            className="input"
            type="number"
            min={0}
            step={500}
            placeholder="от"
            value={draft.priceFrom}
            onChange={(event) =>
              onChange({...draft, priceFrom: event.target.value})
            }
            aria-label="Цена от"
          />
          <span className={styles['price-dash']} aria-hidden="true">
            —
          </span>
          <input
            className="input"
            type="number"
            min={0}
            step={500}
            placeholder="до"
            value={draft.priceTo}
            onChange={(event) =>
              onChange({...draft, priceTo: event.target.value})
            }
            aria-label="Цена до"
          />
        </div>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>

      <fieldset className={styles.group}>
        <legend className={styles['group-label']}>Тип товара</legend>
        <div className={styles['check-list']}>
          {categories.map((category) => (
            <label key={category} className={styles['check-row']}>
              <input
                type="checkbox"
                checked={draft.categories.includes(category)}
                onChange={() => toggle('categories', category)}
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
        <p className={styles.hint}>
          Если ничего не выбрано — показываются все товары
        </p>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles['group-label']}>Цвет</legend>
        <div className={styles['check-list']}>
          {colors.map((color) => (
            <label key={color.name} className={styles['check-row']}>
              <input
                type="checkbox"
                checked={draft.colors.includes(color.name)}
                onChange={() => toggle('colors', color.name)}
              />
              <span
                className={styles.swatch}
                style={{backgroundColor: color.hex}}
                aria-hidden="true"
              />
              <span>{color.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.buttons}>
        <button type="button" className="btn btn-primary" onClick={onApply}>
          Показать
        </button>
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Сбросить
        </button>
      </div>
    </aside>
  );
}
