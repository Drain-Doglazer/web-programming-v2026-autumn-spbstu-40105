# Gadget Hub

Учебный интернет-магазин гаджетов: смартфоны, ноутбуки, наушники, умные часы, планшеты и игровые аксессуары. Полный пользовательский сценарий: вход → каталог → фильтры и сортировка → корзина → оформление заказа → история заказов → выход. Фирменная фишка — интерактивный подборщик **Gadget Match** на главной странице.

## Технологии

- **Клиент:** React 18, TypeScript, Vite, React Router, CSS Modules, lucide-react.
- **Сервер:** Express.js, сессия в HttpOnly-cookie (express-session), хранение данных в JSON-файлах через `fs/promises`.
- Шрифт Rubik подключён локально (`client/public/fonts`), изображения товаров — локальные SVG (`client/public/images/products`), генерируются скриптом.

## Быстрый старт

```bash
cd khoroshilov.feodor/project
npm install   # установит зависимости корня, клиента и сервера (npm workspaces)
npm run dev   # запустит API-сервер и клиент одновременно
```

- Клиент: http://localhost:3000
- API-сервер: http://localhost:8080

Клиент обращается к API через Vite-proxy (`/api` → `http://localhost:8080`), поэтому CORS не требуется.

**Тестовый пользователь:** логин `demo`, пароль `demo123`.

### Production-режим

```bash
npm run build   # tsc --noEmit + vite build → client/dist
npm start       # Express на :8080 раздаёт API и собранный клиент (SPA-fallback)
```

### Прочие команды

```bash
npm run generate:images  # перегенерировать SVG-иллюстрации товаров из products.json
```

## Структура проекта

```
khoroshilov.feodor/project/
├── client/                  # фронтенд (React + TS + Vite)
│   ├── public/
│   │   ├── fonts/           # локальный шрифт Rubik (woff2)
│   │   └── images/products/ # SVG-иллюстрации товаров
│   └── src/
│       ├── api.ts           # fetch-клиент и ApiError
│       ├── types.ts         # типы Product, Order, User, CartItem…
│       ├── context/         # AuthContext (сессия) и CartContext (localStorage)
│       ├── hooks/           # useProducts (загрузка/ошибка/повтор)
│       ├── utils/           # форматирование, алгоритм Gadget Match
│       ├── components/      # Header, Footer, Modal, ProductCard, Carousel,
│       │                    # FiltersPanel, Pagination, GadgetMatch, CartTab,
│       │                    # CheckoutForm, OrdersTab и др.
│       └── pages/           # Home, Login, Catalog, Cart, NotFound
├── server/                  # бэкенд (Express)
│   ├── data/
│   │   ├── products.json    # каталог товаров (31 позиция)
│   │   ├── users.json       # пользователи (demo/demo123)
│   │   └── orders.json      # заказы (заполняется через API)
│   ├── lib/data.js          # чтение/атомарная запись JSON, очередь записи
│   ├── routes/              # auth, goods, orders
│   └── index.js             # точка входа, сессии, статика в production
├── scripts/generate-product-images.mjs
└── package.json             # workspaces + команды dev/build/start
```

## Где что хранится

- **Товары** — `server/data/products.json` (отдаётся через `GET /api/goods`).
- **Пользователи** — `server/data/users.json` (пароль только на сервере, в localStorage не сохраняется).
- **Заказы** — `server/data/orders.json`; итоговая стоимость всегда пересчитывается на сервере по актуальным ценам, запись сериализуется очередью, чтобы параллельные заказы не затирали друг друга.
- **Корзина** — localStorage браузера, ключ `gadget-hub-cart-demo`, формат `[{ "productId": "...", "quantity": 1 }]`. Корзина не привязана к сессии и не очищается при выходе.
- **Сессия** — HttpOnly-cookie `gadget-hub.sid` (express-session, MemoryStore — для учебного проекта; после перезапуска сервера нужно войти заново).

## API

| Метод | Адрес | Доступ | Описание |
| --- | --- | --- | --- |
| POST | `/api/login` | все | Вход: `{username, password}` → `{user}`; 401 при неверной паре |
| POST | `/api/logout` | все | Завершает сессию, очищает cookie (204) |
| GET | `/api/auth/me` | все | Текущий пользователь по сессии; 401, если не авторизован |
| GET | `/api/goods` | все | Массив товаров каталога |
| GET | `/api/orders` | авторизованные | Заказы текущего пользователя, новые первыми |
| POST | `/api/orders` | авторизованные | Создание заказа: валидация позиций/телефона/адреса, серверный пересчёт суммы, запись в `orders.json` |

Ошибки возвращаются как `{ "message": "…" }` с кодами 400/401/404/500.

## Gadget Match

Интерактивный подборщик на главной: три вопроса (сценарий использования, бюджет, приоритет) → до трёх подходящих товаров с объяснением. Алгоритм полностью локальный (`client/src/utils/gadgetMatch.ts`): фильтрация по бюджету, баллы за совпадение тегов товара (`tags` в `products.json`), учёт приоритета (цена/рейтинг/популярность/новизна). Если точных совпадений нет, честно сообщает об этом и показывает ближайшие варианты. Кнопка «Показать подходящие в каталоге» открывает каталог с автоматически применёнными фильтрами (в том числе после входа для гостя).

## Особенности реализации

- Каталог: фильтры (цена от/до, тип, цвет) применяются кнопкой «Показать», сортировка (новизна/цена/популярность × asc/desc), пагинация по 6 товаров, всё на фронтенде после одной загрузки каталога.
- Модальные окна доступны с клавиатуры: фокус-трап, Esc, клик по фону, возврат фокуса на открывший элемент, блокировка прокрутки страницы.
- Все состояния запросов (загрузка/ошибка/повтор) обработаны, пустые состояния каталога, корзины и истории имеют понятные подсказки.
