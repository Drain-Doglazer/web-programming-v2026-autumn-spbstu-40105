import type {Product} from '../types';
import {formatRating} from './format';

export type Purpose = 'work' | 'gaming' | 'music' | 'sport' | 'universal';
export type Budget = 'b1' | 'b2' | 'b3' | 'b4' | 'any';
export type Priority = 'price' | 'rating' | 'popularity' | 'novelty';

export interface MatchAnswers {
  purpose: Purpose;
  budget: Budget;
  priority: Priority;
}

export interface MatchItem {
  product: Product;
  explanation: string;
}

export interface CatalogFiltersHint {
  priceFrom: string;
  priceTo: string;
  categories: string[];
}

export interface MatchOutput {
  items: MatchItem[];
  exact: boolean;
  notice: string | null;
  catalogFilters: CatalogFiltersHint;
}

export const PURPOSE_OPTIONS: {value: Purpose; label: string}[] = [
  {value: 'work', label: 'Для работы и учёбы'},
  {value: 'gaming', label: 'Для игр'},
  {value: 'music', label: 'Для музыки'},
  {value: 'sport', label: 'Для спорта'},
  {value: 'universal', label: 'Универсальный вариант'},
];

export const BUDGET_OPTIONS: {value: Budget; label: string}[] = [
  {value: 'b1', label: 'До 30 000 ₽'},
  {value: 'b2', label: '30 000–80 000 ₽'},
  {value: 'b3', label: '80 000–150 000 ₽'},
  {value: 'b4', label: 'Больше 150 000 ₽'},
  {value: 'any', label: 'Бюджет не важен'},
];

export const PRIORITY_OPTIONS: {value: Priority; label: string}[] = [
  {value: 'price', label: 'Более низкая цена'},
  {value: 'rating', label: 'Высокий рейтинг'},
  {value: 'popularity', label: 'Популярность'},
  {value: 'novelty', label: 'Новизна'},
];

const PURPOSE_TAGS: Record<Purpose, string[]> = {
  work: ['работа', 'учёба'],
  gaming: ['игры'],
  music: ['музыка'],
  sport: ['спорт'],
  universal: ['универсальный'],
};

const PURPOSE_CATEGORIES: Record<Purpose, string[]> = {
  work: ['Ноутбуки', 'Планшеты', 'Смартфоны'],
  gaming: ['Игровые аксессуары', 'Ноутбуки'],
  music: ['Наушники'],
  sport: ['Умные часы', 'Наушники'],
  universal: [],
};

const BUDGET_RANGE: Record<Budget, {min: number; max: number | null}> = {
  b1: {min: 0, max: 30000},
  b2: {min: 30000, max: 80000},
  b3: {min: 80000, max: 150000},
  b4: {min: 150000, max: null},
  any: {min: 0, max: null},
};

const BUDGET_FILTERS: Record<Budget, {priceFrom: string; priceTo: string}> = {
  b1: {priceFrom: '', priceTo: '30000'},
  b2: {priceFrom: '30000', priceTo: '80000'},
  b3: {priceFrom: '80000', priceTo: '150000'},
  b4: {priceFrom: '150000', priceTo: ''},
  any: {priceFrom: '', priceTo: ''},
};

const PURPOSE_PHRASES: Record<Purpose, string> = {
  work: 'Подходит для работы и учёбы',
  gaming: 'Подходит для игр',
  music: 'Подходит для музыки',
  sport: 'Подходит для спорта',
  universal: 'Универсальный вариант на каждый день',
};

function inBudget(product: Product, budget: Budget): boolean {
  const {min, max} = BUDGET_RANGE[budget];
  if (min > 0 && product.price <= min) {
    return false;
  }
  return max === null || product.price <= max;
}

function hasPurposeTag(product: Product, purpose: Purpose): boolean {
  return PURPOSE_TAGS[purpose].some((tag) => product.tags.includes(tag));
}

function tagScore(product: Product, purpose: Purpose): number {
  const wanted = PURPOSE_TAGS[purpose];
  let score = 0;
  for (const tag of wanted) {
    if (product.tags.includes(tag)) {
      score += 10;
    }
  }
  if (purpose !== 'universal' && product.tags.includes('универсальный')) {
    score += 4;
  }
  return score;
}

function priorityScore(
  product: Product,
  priority: Priority,
  maxPrice: number,
  maxPopularity: number,
  now: number,
): number {
  switch (priority) {
    case 'price':
      return maxPrice > 0 ? (1 - product.price / maxPrice) * 6 : 0;
    case 'rating':
      return (product.rating / 5) * 6;
    case 'popularity':
      return maxPopularity > 0 ? (product.popularity / maxPopularity) * 6 : 0;
    case 'novelty': {
      if (product.isNew) {
        return 6;
      }
      const ageDays =
        (now - new Date(product.createdAt).getTime()) / 86_400_000;
      return Math.max(0, 1 - ageDays / 730) * 4;
    }
  }
}

function buildExplanation(
  product: Product,
  answers: MatchAnswers,
  budgetFit: boolean,
): string {
  const hasPurpose = PURPOSE_TAGS[answers.purpose].some((tag) =>
    product.tags.includes(tag),
  );
  const parts: string[] = [];
  parts.push(
    hasPurpose
      ? PURPOSE_PHRASES[answers.purpose]
      : 'Не самое очевидное совпадение по сценарию, но достойный вариант',
  );
  parts.push(`рейтинг ${formatRating(product.rating)}`);
  if (answers.budget !== 'any') {
    parts.push(
      budgetFit
        ? 'укладывается в ваш бюджет'
        : 'немного выходит за рамки бюджета',
    );
  } else {
    parts.push(
      product.isNew ? 'это свежая новинка' : 'проверен временем и покупателями',
    );
  }
  return `${parts.join(', ')}.`;
}

export function findMatches(
  products: Product[],
  answers: MatchAnswers,
): MatchOutput {
  const now = Date.now();
  const maxPrice = Math.max(...products.map((p) => p.price), 1);
  const maxPopularity = Math.max(...products.map((p) => p.popularity), 1);

  const scoreOf = (product: Product) =>
    tagScore(product, answers.purpose) +
    priorityScore(product, answers.priority, maxPrice, maxPopularity, now);

  const withinBudget = products.filter((p) => inBudget(p, answers.budget));
  const scored = withinBudget.map((product) => ({
    product,
    exact: hasPurposeTag(product, answers.purpose),
    score: scoreOf(product),
  }));

  let pool = scored.filter((entry) => entry.exact);
  let exact = true;
  let notice: string | null = null;

  if (pool.length === 0 && scored.length > 0) {
    exact = false;
    pool = scored;
    notice =
      'Точных совпадений по вашему сценарию в этом бюджете нет — показываем ближайшие варианты.';
  } else if (scored.length === 0) {
    exact = false;
    pool = products.map((product) => ({
      product,
      exact: hasPurposeTag(product, answers.purpose),
      score: scoreOf(product),
    }));
    notice =
      'В выбранном бюджете товаров не нашлось — показываем ближайшие варианты вне бюджета.';
  }

  pool.sort((a, b) => b.score - a.score || a.product.price - b.product.price);

  const items = pool.slice(0, 3).map((entry) => ({
    product: entry.product,
    explanation: buildExplanation(
      entry.product,
      answers,
      inBudget(entry.product, answers.budget),
    ),
  }));

  const budgetFilter = BUDGET_FILTERS[answers.budget];
  return {
    items,
    exact,
    notice,
    catalogFilters: {
      priceFrom: budgetFilter.priceFrom,
      priceTo: budgetFilter.priceTo,
      categories: PURPOSE_CATEGORIES[answers.purpose],
    },
  };
}
