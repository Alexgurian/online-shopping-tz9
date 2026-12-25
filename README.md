# Полка — Online Shopping. Frontend v9.0 (ТЗ №9: Component-Based Architecture)

Учебный интернет-магазин на чистых HTML/CSS/JS: каталог, корзина, личный кабинет, банк
(Debit/Credit), оформление и оплата заказов, учебная админ-панель и аналитика продаж.
Все данные хранятся в `localStorage` браузера.

Версия v9.0 — это ТЗ №9 «Component-Based Architecture»: интерфейс «Полки» разобран на
переиспользуемые компоненты на чистом JS — **19 файлов `js/components/`** (общие роли, предметные
компоненты и оболочка) и **8 файлов `js/pages/`** (экраны разделов). Оболочка (`Header`,
`Navigation`, `Footer`, тост, сообщения, переходы) вынесена в `js/ui.js`, а `js/main.js` стал
единственной точкой входа и оркестратором действий (`mountApp(actions)` + `attachHandlers()` +
`init()`). Разметка v8.0 из `index.html` удалена: там остались только `#app`, ссылка на
`styles/main.css` и модульный скрипт `./js/main.js`.

**Что сохранено без изменений:**
- дизайн-система ТЗ №8 — `styles/` (8 файлов, 86 токенов) **байт-в-байт** как в `OnlineShopping_TZ8`
  (0 правок CSS, новых классов не вводилось);
- логика и данные ТЗ №1–№8 — 14 модулей верхнего уровня `js/` (12 функциональных не менялись,
  `ui.js` и `main.js` переписаны как оболочка/оркестратор), 6 ключей `localStorage` и их форматы,
  `db.json`, `products.png`, `old/**` (10 JS ТЗ6 + `style-v7.css`, не подключён);
- контракт разметки v8.0 — 139 id, все `data-*` атрибуты, ключевые классы и селекторы (см. §10);
- финансовые правила: 10% (`Math.round`), лимит 30 000, старт 10 000, `isPaymentOperation`,
  `isOrderPaid`, стадии `NEW → PROCESSING → SHIPPED → COMPLETED`, снимки заказов, аналитика.

Оформление и поведение — «Полка» (как в ТЗ №6/№7/№8): шапка с поиском, промо-слайдер, карточки
товаров с фотографиями и кнопкой «В корзину», диалог товара, тост-уведомления, корзина с фото,
пустые состояния, адаптив 375/768/1440.

## 1. Запуск

ES-модули не работают через `file://`, поэтому нужен локальный HTTP-сервер:

```bash
cd "База знаний по учёбе/OnlineShopping_TZ9"
python3 -m http.server 8000
```

Открыть в браузере: http://localhost:8000/ (не открывать `index.html` двойным кликом — через
`file://` модули будут заблокированы CORS). Внешних зависимостей, сборщиков, npm и сети нет:
приложение работает и без интернета.

Опубликованная копия (GitHub Pages): https://alexgurian.github.io/online-shopping-tz9/
(репозиторий `Alexgurian/online-shopping-tz9`, ветка `main`). Живые факты проверки — §13.

## 2. Учебный профиль и вход через Google (учебный)

- Профиль по умолчанию: **Алексей / `alexey.student.demo@gmail.com`**. Пароля нет: вход только
  по учебному email (имитация). Профиль создаётся один раз при регистрации; повторная
  регистрация не перезаписывает сохранённый профиль. Выход и перезагрузка страницы выключают
  режим администратора и сбрасывают сессию (`isLoggedIn`, `isAdmin` в памяти модулей).
- Вход через Google — демо-имитация без OAuth, Google-скриптов и сети: кнопка `#google-signin`
  («Войти через Google», `type="button"`) внутри `#account-forms` → `Button` в
  `js/pages/account-page.js` → `actions.onGoogleSignIn` → `js/main.js: onGoogleSignInClick()` →
  `account.signInWithGoogle()`. Функция подставляет демо-профиль
  `{name: "Алексей", email: "alexey.student.demo@gmail.com"}`, сохраняет его в `os_profile`
  (профиль с другим email не перезаписывает и возвращает ошибку), включает сессию
  `setLoggedIn(true)` и вызывает `loadBank()` (при отсутствии `os_bank` появляются стартовые
  10 000 / 30 000 / 0). После успеха `main.js` вызывает `finishLogin()`: отрисовка
  кабинета/истории/банка, переход в личный кабинет (или продолжение оформления из чекаута) и
  тост «Добро пожаловать, Алексей!».
- Выход (`#logout-button`, `Button` в `account-page.js` → `actions.onLogout`) сбрасывает сессию
  и админ-режим; данные `localStorage` не меняются (К20, Ф10).

## 3. Дерево проекта

```
OnlineShopping_TZ9/
  index.html        14 строк: только <div id="app"></div> + <link ./styles/main.css> +
                    <script type="module" src="./js/main.js">; старые 435 строк разметки v8.0 удалены
  styles/           8 файлов CSS ТЗ8 — байт-в-байт без изменений (86 токенов)
    main.css        только 7 @import: tokens → base → layout → components → pages → responsive → utilities
    tokens.css      :root — 86 дизайн-токенов
    base.css        box-sizing, html/body, типографика, :focus-visible, ::selection, reduced-motion
    layout.css      .wrap, .row, .app-bar, .logo, #home, сетки разделов, #catalog (4 колонки)
    components.css  кнопки (.btn/.btn-primary/.btn-danger/.btn-sm), .field, .panel, .card/.photo,
                    .admin-table*, .message/бейджи, #notice, навигация
    pages.css       каталог, корзина, кабинет, чекаут, история, банк, админка, аналитика
    responsive.css  все @media: 1050, 920, 850, 640, 600, 380, 370
    utilities.css   [hidden], .hidden, .wide
  js/               14 модулей верхнего уровня (ES-модули)
    main.js         1314 строк — единственная точка входа: state/действия (buildActions),
                    init(), attachHandlers() (формы + fallback-делегирование), notify/confirm
    ui.js           330 строк — оболочка: mountApp(actions), showView/showAdminTab, DOM-хелперы
                    ввода (readInput/setInput/resetForm/…), draw*-обёртки над pages/*
    constants.js    93 — 6 ключей localStorage, 9 начальных товаров, статусы, лимиты (10/30000/10000)
    validators.js   393 — чистые проверки/парсинг (profile, cart, product, catalog, order, …)
    format.js       88 — priceText, formatOrderDate, formatAverage, fulfillmentTitle, bankTypeTitle
    storage.js      31 — единственное место localStorage и JSON: readKey / writeKey
    store.js        516 — единственное состояние: 6 load*, 6 commit*, геттеры, сессия
    catalog.js      411 — товары/категории, фильтры, поиск, сортировка, архив, view-данные каталога
    cart.js         171 — addPosition, changeQuantity, removePosition, clearCart, buildCartView
    account.js      148 — регистрация, вход, signInWithGoogle, logout, buildAccountView
    orders.js       304 — checkout, createOrder, история, nextOrderId
    bank.js         354 — Debit/Credit, пополнение, перевод, погашение, оплата, isPaymentOperation/isOrderPaid
    admin.js        956 — админ-режим, CRUD товаров и категорий, стадии NEW→PROCESSING→SHIPPED→COMPLETED
    analytics.js    136 — продажи, средний чек, единицы, топ-5 по оплаченным заказам
    components/     19 файлов компонентов (kebab-case), контракты — §7
      dom.js 21, icons.js 114, button.js 93, status-badge.js 28, notification.js 75,
      empty-state.js 44, form-field.js 88, product-card.js 45, cart-item.js 80,
      cart-summary.js 65, order-card.js 153, product-dialog.js 41, bank-account-card.js 62,
      transaction-row.js 38, admin-product-row.js 91, metric-card.js 24,
      header.js 99, navigation.js 57, footer.js 11   (числа — строки)
    pages/          8 файлов экранов (kebab-case), контракты — §8
      catalog-page.js 402, cart-page.js 159, account-page.js 244, checkout-page.js 151,
      orders-page.js 107, bank-page.js 234, admin-page.js 624, analytics-page.js 125
  old/              10 старых JS ТЗ6 + style-v7.css (байтовая копия style.css ТЗ7) — резерв, НЕ подключён
  products.png      спрайт фотографий 9 товаров (1:1 из «Полки»)
  db.json           эталонный JSON-снимок базы (6 ключей с начальными значениями); приложение не читает
  README.md         этот файл (v9.0)
  results/          check-tz9-results.json, check-tz7-regression-results.json,
                    check-tz8-regression-results.json, run-tz9.log, run-tz7-regression.log,
                    run-tz8-regression.log + прежние (check-tz8-results.json,
                    check-tz7-regression-results-tz8.json, run-tz7-regression-tz8.log)
  screenshots/      20 PNG: 6 новых ТЗ9 (tz9-01…tz9-06) + 14 старых ТЗ7/ТЗ8 + captions.md
  Guryanov_KB_24.1_OnlineShopping_TZ9_Report.docx / .pdf   отчёт ТЗ9
  Guryanov_KB_24.1_OnlineShopping_TZ8_Report.docx / .pdf   приложение — отчёт №8
  Guryanov_KB_24.1_OnlineShopping_TZ7_Report.docx / .pdf   приложение — отчёт №7
  Гурьянов КБ 24.1 Online Shopping ТЗ9.zip                 комплект сдачи (в ZIP сам архив не входит)
```

Дерево `old/`: `data.js`, `storage.js`, `catalog-store.js`, `catalog.js`, `cart.js`, `account.js`,
`bank.js`, `analytics.js`, `admin.js`, `script.js`, `style-v7.css`. Папка `old/` не подключена к
`index.html`, не импортируется модулями и не запрашивается сетью (регрессия ТЗ7: запросов к
`old/` — 0).

## 4. Архитектура и направление зависимостей

```
                 main.js  (единственная точка входа, импортирует ui.js и 13 модулей домена)
                    │
                    ▼
                  ui.js    (оболочка: Header/Footer/Notification, mountApp, переходы, DOM-хелперы)
                    │
                    ▼
                js/pages/  (8 экранов: mount* создаёт разметку, render* обновляет данные-регионы)
                    │
                    ▼
              js/components/  (19 переиспользуемых компонентов; только components/* и ../format.js)
                    │
                    ▼
             components/dom.js + ../format.js
```

- **Одно направление:** `main → ui → pages → components`; обратных импортов и циклов нет
  (К4: граф 41 модуль / 144 ребра, циклов 0).
- **Компоненты** импортируют только соседние `./components/*` и `../format.js`; `window`/
  `globalThis`/`self` в `components/` и `pages/` — 0 (К2, К4).
- **Страницы** импортируют `../components/*`, другие страницы (`admin-page.js` → `analytics-page.js`,
  без цикла), `../format.js`; в `main/ui` и функциональные модули — нет.
- **12 функциональных модулей** (`constants, validators, format, storage, store, catalog, cart,
  account, orders, bank, admin, analytics`) не импортируют `ui.js`, `main.js`, `pages/`,
  `components/` — только верхнеуровневые модули (регрессия ТЗ7, К2).
- **`main.js`** — единственный владелец состояния-действий: `buildActions()` собирает объект
  callback-функций (`onHome`, `onNavigate`, `onSearch`, `onQuickAdd`, `onPay`, `onOrderStage`,
  `onProductEdit`, …) и передаёт его в `mountApp(actions)`. Точка входа: `init()` →
  `loadCatalog/loadOrderAdmin/loadCart/loadProfile/loadOrders/loadBank` → `buildActions()` →
  `mountApp(actions)` → `attachHandlers()` → `showStorageError` → `openView("catalog")` →
  `renderCartView/renderAccountView/renderHistoryView`.
- **`ui.js`** — оболочка (`mountApp`) и совместимые обёртки с прежними именами: `showView`,
  `showAdminTab`, `setMessage`, `showAdminMessage`, `showStorageError`, `showHistoryMessage`,
  `hideHistoryMessage`, `readInput`, `setInput`, `resetForm`, `resetFilterInputs`,
  `getCheckedPayment`, `getOrderFilters`, `getProductCategoryValue`, `isViewVisible` и `draw*`
  (`drawCategoryFilters`, `drawCatalog`, `drawPromo`, `drawDetails`, `drawCart`, `drawAccount`,
  `drawHistory`, `drawCheckout`, `drawBank`, `drawAdminShell`, `drawAdminProducts`,
  `drawAdminCategories`, `drawAdminOrders`, `drawAnalytics`, `drawProductForm`,
  `drawProductCategorySelect`) — тонкие делегаты в `pages/*`. `window` в `ui.js` — только
  `scrollTo`; в `main.js` — только `confirm` (К2).
- **Стиль JS:** только `function`/`for`/`const`/`let`; 0 стрелочных функций, 0 комментариев
  `//`/`/*`, 0 ES-классов, 0 `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write`
  во всех `components/`, `pages/`, `ui.js`, `main.js` (К2, К15); текст — только `textContent`/
  `createTextNode`.
- **Циклы и уникальность экспортов:** 41 модуль `js/**` (14 + 19 + 8), все импорт-цели
  существуют; экспорты между верхнеуровневыми модулями уникальны (регрессия ТЗ7 Р2/Р5/Р7).

## 5. Событийная модель

Единая модель без двойной обработки (К6, К10, К11–К13, К14; §4.2 плана):

1. **Компонентные слушатели.** Каждый интерактивный компонент сам вешает `addEventListener` на
   созданные им узлы и сообщает наружу только ID/значение через `actions`:
   - `Button` (`createButton(props, onClick)`): `click` → `event.stopPropagation(); onClick(props)`;
   - `ProductCard`: ссылка `.product-link` → `stopPropagation(); actions.onOpen(id)`, кнопка
     `.quick` (через `Button`) → `actions.onQuickAdd(id)`;
   - `CartItem` → `onMinus(id)` / `onPlus(id)` / `onRemove(id)`; `CartSummary` → `onClear()` /
     `onCheckout()`; `OrderCard` → `onPay(orderId)` (история) / `onStage(orderId, nextStatus)`
     (админка); `AdminProductRow` → `onEdit(id)` / `onToggleArchive(id)` / `onDelete(id)`;
     `EmptyState` → `onAction()`; `Navigation` → `onNavigate(view)` (на каждой из 6 кнопок);
     `Header` → `onHome()`, `onNavigate("catalog")`, `onSearch()`, `onSearchInput()`;
     `ProductDialog` → `onClose()`, `onAddToCart()`; `FormField` — опциональные `onInput`/
     `onChange(node)`; `Notification(dismissible)` → `onClose(node)`.
2. **Делегирование в `main.js` — только fallback** на постоянных контейнерах для синтетических/
   внедрённых узлов (регрессия ТЗ7: `#pay-probe` в `#history`, `#stage-probe` в
   `#admin-orders-list`): `#catalog`, `#category-filters`, `#cart`, `#history`, `#products-body`,
   `#categories-list`, `#admin-orders-list`. Подключается один раз в `attachHandlers()` после
   `mountApp()`. Реальные компонентные клики сюда не доходят из-за `stopPropagation`; внедрённые
   тестом кнопки доходят и обрабатываются один раз — через те же функции (`onCatalogClick`,
   `onCategoryFilterClick`, `onCartClick`, `onHistoryClick` → `handlePayOrder`,
   `onProductsTableClick`, `onCategoriesListClick`, `onAdminOrdersClick` → `handleOrderStage`,
   `handleCategoryFilter`, `openProductDialog`, `onQuickAdd`, `handleCartAction`,
   `handleAdminProductAction`, `handleCategoryAction`).
3. **Постоянные формы — один раз.** `attachHandlers()` подключает `submit`/`change` к `#prices`,
   `#sort`, `#register-form`, `#login-form`, `#checkout-form`, `#topup-form`,
   `#credit-transfer-form`, `#repay-form`, `#product-form`, `#category-add-form`,
   `#orders-filter-payment`, `#orders-filter-stage`. `Header` сам вешает `submit` на `#search-form`
   и `input` на `#search` один раз при создании. Прямых слушателей на кнопки, которые стали
   callback-ами компонентов (`#filters`, `#reset`, `#prev`, `#next`, `#promo-open`, `#close`,
   `#add-to-cart`, `#clear-cart`, `#checkout-button`, `#continue`, `#back-to-cart`, `#google-signin`,
   `#logout-button`, `#account-history`, `#account-bank`, `#history-login-button`,
   `#bank-login-button`, `#admin-enter`, `#admin-exit`, `#admin-lock-button`, `#product-edit-by-id`,
   `#product-new`, `.admin-tab`), в `main.js` нет.
4. **После действия.** Компонент → `actions.onX(...)` → `main` вызывает прежнюю доменную
   функцию (`cart.addPosition`, `orders.createOrder`, `bank.payOrder`, `admin.changeOrderStage`, …)
   → `store`/`storage` → `main` обновляет только затронутые регионы: `renderCartView()`,
   `renderHistoryView()`, `renderBankView()` и т. д. Списки — `replaceChildren(...newNodes)`;
   одиночные значения — `textContent`; формы и поля ввода не пересоздаются.
5. **Фокус и ввод (К14).** Формы монтируются один раз (`mount*` при `mountApp`); `render*` меняет
   только списки/значения/сообщения: `renderBankPage` не трогает `#topup-form`/
   `#credit-transfer-form`/`#repay-form`; `renderAccountPage` только переключает `hidden`;
   `renderCheckoutPage` трогает `#checkout-items`/`#checkout-total-value`; сообщения обновляются
   `updateNotification` in place. `CartSummary` пересоздаётся в `CartPage` вне форм (старый узел
   заменяется `replaceWith`, дублей id нет). К14: ввод «50» в `#topup-amount` и отправка
   соседней формы `#credit-transfer-form` сохраняют значение/фокус и те же DOM-узлы форм; ввод
   «лампа» в `#search` — значение/фокус и 1 карточка.
6. **Никаких записей при создании компонента (К9).** `create*` не пишет в storage и не вызывает
   callback; 5× переход в каталог даёт 9 карточек (не 45), 6 ключей `localStorage` до=после.
7. **Уникальность id (К10).** Все id — из прежней разметки и присваиваются один раз при mount
   либо передаются в props (`FormField.id`, `Button.id`, `MetricCard.id`, `EmptyState.id`,
   `Notification.id`); динамические списки получают только классы и `data-*`. В живом DOM
   (контроль-A + вход + корзина 7/9 + админка + чекаут) дублей `[id]` нет (141 `[id]`; в
   состоянии «гость» — тоже 141).
8. **Текст — только `textContent` (К15).** `<b>Тест</b>` в имени товара отображается литералом
   (в `td` нет элемента `b`, `innerHTML` экранирован `&lt;b&gt;`), `ProductCard`/`Notification`/
   `StatusBadge` с таким текстом создают литерал и 0 вложенных `b`.

## 6. Карта переноса: старый фрагмент → компонент/страница

Полная таблица «функция/фрагмент v8.0 → новое место → данные → действие → где используется» —
`docs/workflow/online-shopping-tz9/COMPONENTS_PLAN.md` §8 (внешний документ); ниже сжатая
самодостаточная карта (25 строк, покрывает все `draw*`/`make*`/группы обработчиков v8.0).

| Старый фрагмент (`ui.js` / `main.js` / `index.html` v8.0) | Новое место | Входные данные | Действие / результат | Где используется |
|---|---|---|---|---|
| `el(tag, class, text)`, `productPhoto(id)` | `components/dom.js` | tag, class, text; id | узел; `.photo.photo-N` / `.placeholder` «Полка» | все компоненты/страницы |
| Кнопки разметки `index.html` + JS `btn*` | `components/button.js` (`createButton`) | props §7 | DOM-кнопка; `onClick(props)` | все разделы |
| SVG-иконки из `index.html` | `components/icons.js` (`createIcon`) | имя иконки | точный `<svg>` (aria-hidden) | Header, Navigation, CatalogPage, ProductDialog |
| `makeCategoryButton`, `drawCategoryFilters` | `pages/catalog-page.js::renderCategoryFilters` + `Button` | category, title, active | `.cat`/`.cat active`, `data-cat`; `onCategoryFilter` | каталог |
| `makeCard`, `drawCatalog` | `components/product-card.js` + `renderCatalog` | id, name, category, price | `article.card`; `onOpen(id)` / `onQuickAdd(id)` | каталог (9 карточек) |
| `drawPromo` | `pages/catalog-page.js::renderPromo` | promo-товар, индекс | `#promo*`, `#promo-open` | каталог |
| `drawDetails` | `pages/catalog-page.js::renderDetails` + `ProductDialog` | товар | `#details`, `#details-message` | диалог товара |
| `drawCategoryFilters`/`drawCatalog`/`drawDetails` в `openProductDialog` | `pages/catalog-page.js` + `components/product-dialog.js` | view-объекты каталога | DOM каталога/диалога; `onClose`/`onAddToCart` | каталог |
| `makeMinusButton`, `makePlusButton`, `makeRemoveButton`, `makeCartRow`, `makeUnavailableRow` | `components/cart-item.js` | id, name, price, quantity, archived, missing, sum | `div.cart-row`; `onMinus/onPlus/onRemove(id)` | корзина |
| `updateCartSummary`, `drawCart` + `#view-cart` | `components/cart-summary.js` + `pages/cart-page.js::mountCartPage/renderCartPage` | positions, units, total, empty, loggedIn | `#cart` ← CartItem/EmptyState; summary замена; `onClear`/`onCheckout`; `#cart-badge` | корзина + шапка |
| `makeOrderCard`, `drawHistory` | `components/order-card.js` (variant history) + `pages/orders-page.js` | заказ, статус, стадия | `article.order-card`; `onPay(orderId)` | история |
| `makeProductRow`, `makeStageButton`, `stageIsBroken` | `components/admin-product-row.js`, `StatusBadge`, `Button` | товар / стадия | edit / archive / delete; переход стадии | админка: товары |
| `makeAdminOrderCard` | `components/order-card.js` (variant admin) | заказ, стадия, stageError/nextStatus | `article.admin-order-card`; `onStage(orderId, nextStatus)` | админка: заказы |
| `makeTopProductRow` | `pages/analytics-page.js` (buildTopRow) | место, товар | `.analytics-top-row` | аналитика |
| `drawAnalytics` | `pages/analytics-page.js::renderAnalytics` + `MetricCard` | `buildAnalytics()` | 8 значений `#analytics-*`, топ-5 / EmptyState | админка: аналитика |
| `drawBankHistory`, `#bank-history` | `components/transaction-row.js` + `pages/bank-page.js::renderBankPage` | транзакция | `.bank-history-item` (в обратном порядке) | банк |
| `.bank-card` Debit/Credit из `index.html` | `components/bank-account-card.js` | kind, title, note, balance, limit, debt, available, ids | `#bank-debit/#bank-limit/#bank-debt/#bank-available` | банк (2 экземпляра) |
| `fillCategoryOptions`, `drawProductCategorySelect` | `FormField` (select) + `pages/admin-page.js` | options/value | `<select>/<option>` | админка: товар/фильтры |
| `drawAccount`, `updateAuthStatus` + `#view-account` | `pages/account-page.js::mountAccountPage/renderAccountPage` + `FormField`/`Notification`/`Button` | view кабинета | формы/карточка, `hidden`; `#auth-status` через `Header.updateHeaderUser` | кабинет |
| `drawCheckout` + `#view-checkout` | `pages/checkout-page.js` + `FormField`/`EmptyState`/`Button` | view чекаута | `#checkout-items`, `#checkout-total-value`; `onBackToCart` | чекаут |
| `drawBank` + `#view-bank` | `pages/bank-page.js` + `BankAccountCard`/`TransactionRow`/`FormField`/`Notification` | view банка | `#bank-login/#bank-content/#bank-message`, счета, история | банк |
| `drawAdminShell/Products/Categories/Orders/ProductForm` | `pages/admin-page.js` + `AdminProductRow`/`OrderCard`/`StatusBadge`/`FormField`/`Notification`/`EmptyState`/`Button` | view-объекты админки | DOM вкладок, `#admin-lock/#admin-app`, `showAdminTab` | админка (4 вкладки) |
| `setMessage`, `showAdminMessage`, `showStorageError`, `showHistoryMessage`, `hideHistoryMessage` | `ui.js` + `components/notification.js::updateNotification` | селектор, текст, ok | `.message[.success]`, hidden, textContent | все разделы |
| `readInput/setInput/resetForm/resetFilterInputs/getCheckedPayment/getOrderFilters/getProductCategoryValue/isViewVisible` | `js/ui.js` (поведение без изменений) | селекторы | DOM-хелперы | main |
| `showView`, `showAdminTab`, шапка/футер/тост | `js/ui.js` (`mountApp`) + `header.js`/`navigation.js`/`footer.js` | имя view/tab | `.view[hidden]`, `.nav-button.active`, `scrollTo(0,0)` | main/оболочка |
| Делегирующие `onCatalogClick/onCategoryFilterClick/onCartClick/onHistoryClick/onProductsTableClick/onCategoriesListClick/onAdminOrdersClick` | `js/main.js::attachHandlers` (fallback на 7 контейнерах) + те же функции в `actions` | event, `closest([data-action])` | доменные вызовы (`handlePayOrder`, `handleOrderStage`, `handleCartAction`, …) | main (fallback) |
| Прямые `addEventListener` на статические кнопки | `Button` callbacks из `pages/*` → `actions` | props | доменные вызовы | main/страницы |
| `attachHandlers` submit/change/input | `main.js::attachHandlers` один раз после mount + `Header` (`#search-form`, `#search`) | формы | доменные вызовы | main |
| `notify`, `confirmAction`, `openView`, `render*`, `refresh*`, `init` | `js/main.js` (логика v8.0) | — | оркестрация, `window.confirm` | main |

## 7. Контракт каждого компонента (`js/components/`, 19 файлов)

Правила: `export function create<Role>(props, actions)` возвращает **один** DOM-элемент, не пишет
данные, не вызывает callback при создании, каждый вызов создаёт новый узел; `props` — только
данные для показа; `actions` — объект callback-функций (`on...`), переданных сверху
(`main → ui → pages → components`); имена callback-ов проверяются на `typeof === "function"`.
Экспорты-утилиты и апдейтеры: `update<Role>`, `el`, `productPhoto`, `createIcon`.

| Компонент / файл (строк) | Экспорт(ы) | props (данные) | actions (callbacks) | DOM / классы / id / data | Где используется / повторно |
|---|---|---|---|---|---|
| `dom.js` (21) | `el(tag, className, text)`, `productPhoto(id)` | tag/className/text; id | — | `span.photo.photo-N` (id ≤ 9), `span.placeholder` «Полка» (id > 9) | все компоненты и страницы |
| `icons.js` (114) | `createIcon(name)` | name: `grid, search, history, bank, admin, account, cart, prev, next, filters` | — | точные `<svg>` 1:1 из v8.0 (`aria-hidden="true"`, 22×22, viewBox 24); неизвестное имя → `null` | Header (grid, search), Navigation (5+иконки), CatalogPage (prev/next/filters), ProductDialog |
| `button.js` (93) | `createButton(props, onClick)` | `{text, id, variant:"secondary"\|"primary"\|"danger"\|"plain", size:"md"\|"sm", type:"button"\|"submit", disabled, className, ariaLabel, title, data:{}}` | `onClick(props)` (клик; `stopPropagation()`) | `<button>`; классы: `primary` → `btn btn-primary`, `secondary` → `btn`, `danger` → `btn btn-danger`, `plain` → без базовых, `size:"sm"` → `+ btn-sm`, `className` дословно; `type` всегда; `data` → `data-<key>`; `id`/`aria-label`/`title` при непустых | **все 8 разделов + оболочка**: `.quick`, `.cat`, `#filters`, `#prev/#next`, `#promo-open`, `#clear-cart`, `#checkout-button`, `#continue`, `#back-to-cart`, `#google-signin`, `#logout-button`, `#account-history`, `#account-bank`, `#history-login-button`, `#bank-login-button`, `#admin-enter`, `#admin-exit`, `#admin-lock-button`, `.admin-tab`, `#product-edit-by-id`, `#product-new`, `#close`, `#add-to-cart`, `#home`, `.nav-button`, `.order-pay-button`, `.order-stage-button`, `.small-button`, `.notification-close` |
| `status-badge.js` (28) | `createStatusBadge(props)` | `{kind:"payment"\|"stage"\|"archive", text, paid, stage, stageCode, error, archived}` | — | payment: `span.order-status[.paid]`; stage: `span.stage-badge` + `.stage-<code>` (если `stageCode`) или `.stage-error`; archive: `span.state-badge.active\|.archived`; текст — `textContent` | **3 раздела**: история (`.order-status`, `.stage-badge`), админ-заказы (`.stage-badge`), админ-товары (`.state-badge`) |
| `notification.js` (75) | `createNotification(props, actions?)`, `updateNotification(node, props)` | `{id, text, type:"success"\|"error"\|undefined, variant:"message"\|"toast", hidden, role, dismissible}`; update: `{text, type, hidden}` | `onClose(node)` (dismissible) | message: `p.message[.success]`; toast: `p#notice[role=status][hidden]` без класса; dismissible → `Button.notification-close` («×», aria-label «Закрыть уведомление») | **все разделы** (17 `.message`-id: `#storage-message`, `#notice`, `#filter-message`, `#cart-warning`, `#cart-message`, `#register-message`, `#login-message`, `#bank-message`, `#topup-message`, `#credit-transfer-message`, `#repay-message`, `#history-flash`, `#checkout-message`, `#products-message`, `#categories-message`, `#orders-message`, `#analytics-message`) |
| `empty-state.js` (44) | `createEmptyState(props, actions?)` | `{id, text, tag:"p"\|"div", className:"empty", hidden, button:null\|{text,id,className,variant,data}}` | `onAction()` (клик по кнопке; `stopPropagation` через `Button`) | `p.empty` / `div.empty`; `button` через `Button` (по умолчанию `variant:"plain"`) | **5 разделов**: каталог («По вашему запросу ничего не найдено…» + «Показать все товары»), корзина («Корзина пуста»), история (`#history-login` «Войдите…», «У вас пока нет заказов»), аналитика (`#analytics-top` «Продаж пока нет»), банк («Операций пока нет») |
| `form-field.js` (88) | `createFormField(props)` | `{label, id, name, type:"text"\|"email"\|"search", value, placeholder, autocomplete, inputmode, error, options:[{value,text}] (select), onInput, onChange, …}` | `onInput(node)` / `onChange(node)` (если переданы) | `label.field` + текст подписи + `input#id` / `select#id`; при `error` — `span.message#<id>-error`, `aria-invalid`; опции 1:1 | **кабинет** (`#register-name/#register-email/#login-email`), **чекаут** (`#checkout-name/#checkout-address`), **банк** (`#topup-amount/#credit-transfer-amount/#repay-amount`), **админка** (`#product-name/#product-category/#product-price/#product-edit-id/#category-new-name/#orders-filter-payment/#orders-filter-stage`), **каталог** (`#price-min/#price-max`) |
| `product-card.js` (45) | `createProductCard(props, actions)` | `{id, name, category, price}` | `onOpen(id)` (клик `.product-link`), `onQuickAdd(id)` (клик `.quick`) | `article.card`; `button.product-link[data-action=select][data-product-id][data-cat]` (фото + `strong.card-name` + `span.card-meta`); `div.buy` (`strong.card-price` через `priceText`, `Button` `btn btn-primary quick` «В корзину», `data-action=quick-add`, `data-product-id`, aria-label) | **каталог** (9 карточек; К5/К6/К7/К15) |
| `cart-item.js` (80) | `createCartItem(props, actions)` | `{id, name, price, quantity, archived, missing, sum}` | `onMinus(id)`, `onPlus(id)`, `onRemove(id)` | `div.cart-row[.unavailable][data-id]` > `.cart-info` (`productPhoto`, `strong.cart-name`, `span.cart-meta`: `ID n • 1 500 ₽ × 1 = 1 500 ₽` / архив / не найден) + `.cart-actions`: `Button` `btn btn-sm small-button` «−»/«+», `btn btn-danger btn-sm small-button danger` «Удалить» (`data-action`, `data-product-id`) | **корзина**; фото/суммы — те же `dom.js`/`priceText`, что у `ProductCard`/`ProductDialog` |
| `cart-summary.js` (65) | `createCartSummary(props, actions)` | `{positions, units, total, empty, loggedIn, canCheckout}` | `onClear()`, `onCheckout()` | `div.cart-summary` (без CSS-правил): `div.totals[hidden]` (`#cart-positions` «Позиций: N», `#cart-units` «Единиц: N», `#cart-total.total-sum` «Итого: …»), `Notification#cart-message`, `div.cart-actions-row` (`Button` `#clear-cart` plain «Очистить корзину», `Button` `#checkout-button` plain `primary` «Оформить заказ»/«Войти и оформить»); оба `hidden` при пустой корзине | **корзина** (пересоздаётся в `renderCartPage` вне форм, старый заменяется) + `#cart-badge` в `Header` (`updateHeaderCartCount`) |
| `order-card.js` (153) | `createOrderCard(props, actions)` | `{variant:"history"\|"admin", id, createdAt, items:[{productId,name,price,quantity}], total, paymentMethod, paymentStatus, paid, stage, stageTitle, stageVisible, stageCode, stageError, stageNextStatus, stageNextTitle, stageNote, userEmail}` | history: `onPay(orderId)`; admin: `onStage(orderId, nextStatus)` | history: `article.order-card` (`.order-head`: `strong.order-number` «Заказ №N», `StatusBadge payment`; опц. stage badge; `.order-meta`; `.order-items/.order-item`; `.order-total`; при неоплате `.order-actions` + `Button.btn.btn-primary.order-pay-button[data-action=pay][data-order-id]`). admin: `article.order-card.admin-order-card[data-order-id]`; stage badge (code/error); meta (покупатель/метод/оплата); `items` «ID n × q»; кнопка `Button.btn.btn-primary.order-stage-button[data-action=stage][data-order-id][data-next-status]` или `span.order-stage-note`; при `stageError` действий нет | **2 раздела**: история (variant history) и админка → вкладка «Заказы» (variant admin); `StatusBadge` внутри |
| `product-dialog.js` (41) | `createProductDialog(props, actions)` | — (props не используются) | `onClose()`, `onAddToCart()` | `dialog#product-dialog[aria-label="О товаре"]`: `Button#close` («×», aria-label «Закрыть»), `div#details`, `p#details-message[role=status]` (без класса `.message` — паритет v8.0), `Button#add-to-cart` (plain, `wide primary`, «Добавить в корзину») | **каталог** (диалог монтируется внутри `#view-catalog`); использует `Button` |
| `bank-account-card.js` (62) | `createBankAccountCard(props)` | `{kind:"debit"\|"credit", title, note, balance, limit, debt, available, ids:{balance?,limit?,debt?,available?}}` | — | debit: `article.bank-card.debit-card` (`p.bank-kicker`, `p.bank-value#bank-debit`, `p.bank-note`); credit: `article.bank-card.credit-card` + `div.bank-rows` (3 `.bank-row` «Лимит»/«Долг»/«Доступно» → `strong#bank-limit/#bank-debt/#bank-available`); суммы `priceText` | **банк** (2 экземпляра: Debit и Credit); значения обновляет `renderBankPage` |
| `transaction-row.js` (38) | `createTransactionRow(props)` | `{id, type, amount, createdAt, interest, orderId, debitAfter, debtAfter}` | — | `div.bank-history-item` (`.bank-history-head`: `strong.bank-history-number` «№id», `span.bank-history-type` `type · bankTypeTitle(type)`, `span.bank-history-amount`; `p.bank-history-meta`: дата, проценты, опц. «заказ №N», Debit, долг) | **банк** (история операций, в обратном порядке) |
| `admin-product-row.js` (91) | `createAdminProductRow(props, actions)` | `{id, name, category, price, archived}` | `onEdit(id)`, `onToggleArchive(id)`, `onDelete(id)` | `tr[data-product-id]`: `td` id / name / category, `td.admin-price-cell`, `td` `StatusBadge archive` («В архиве»/«Активен»), `td` `.admin-row-actions`: `Button` «Изменить» / «В архив»|«Восстановить» (`btn btn-sm small-button`, `data-action=edit\|archive`, `data-product-id`), «Удалить» (`btn btn-danger btn-sm small-button danger`, `data-action=delete`) | **админка** → вкладка «Товары» (9 строк); использует `Button`, `StatusBadge` |
| `metric-card.js` (24) | `createMetricCard(props)` | `{id, label, value, unit, accent}` | — | `div.analytics-card[.analytics-card-accent]` (`span.analytics-label`, `strong#id` = `value` (+ ` unit` при непустом `unit`)) | **админка → «Аналитика»** (8 карточек: `#analytics-active/archived/total-orders/paid/unpaid/sales/average/units`) |
| `header.js` (99) | `createHeader(props, actions)`, `updateHeaderCartCount(units)`, `updateHeaderUser(name)` | `{storeName:"Полка", userName:"Гость", cartUnits:0}` | `onHome()`, `onNavigate(view)`, `onSearch()`, `onSearchInput()` | `header.app-bar`: `Button#home` (plain, «Полка» + `span.logo`, aria-label «Полка — главная»); `button.nav-button[data-view=catalog]` (icon `grid` + «Каталог»); `form#search-form[role=search]` (`input#search[type=search]` + submit-иконка `search` с aria-label «Найти»; слушатели `submit`/`input` — один раз при создании); `createNavigation(...)`; `updateHeaderCartCount` → `#cart-badge`, `updateHeaderUser` → `#auth-status` | **оболочка** (`ui.js::mountApp`, ровно 1 экземпляр); строку поиска и бейдж/статус видят все разделы |
| `navigation.js` (57) | `createNavigation(props, actions)` | `{userName, cartUnits, storeName}` | `onNavigate(view)` | `nav[aria-label="Разделы магазина"]`: 6 кнопок `button.nav-button[data-view]` с иконками 1:1: catalog (`#mobile-home`, «Каталог»), history («Заказы»), bank («Банк»), admin (`#nav-admin`, «Управление»), account (aria-label «Личный кабинет», `span#auth-status` = userName), cart («Корзина», `span#cart-badge` = cartUnits) | **оболочка** (внутри `Header`), 6 разделов; `#auth-status`/`#cart-badge` обновляются `Header.update*` |
| `footer.js` (11) | `createFooter(props)` | `{text:"Полка — учебный интернет-магазин. Данные хранятся в браузере."}` | — | `footer#app-footer.app-footer` (класс без правил CSS; **не** `.note`/`.panel` — паритет PARITY) | **оболочка** (`ui.js::mountApp`, ровно 1 экземпляр) |

**Повторное использование общих ролей (К8):**
- `Button` — импортируется 6 страницами + оболочкой; `.btn`-элементы есть в каталоге, корзине,
  истории, админ-товарах, админ-заказах, кабинете, чекауте, банке, аналитике и оболочке;
  `.btn.btn-primary` — `.quick` в каталоге, `.order-pay-button` в истории, `.order-stage-button`
  в админке, `#add-to-cart` (plain `primary`) в диалоге, `#checkout-button` (plain `primary`),
  `#apply`; `.btn.btn-danger` — «Удалить» в корзине (`.small-button.danger`) и в админ-товарах
  (`К7` доказывает: замена `"btn-primary"`/`"btn-danger"` в `button.js` меняет все места сразу).
- `StatusBadge` — история (`.order-status`, `.stage-badge`), админ-заказы (`.stage-badge`),
  админ-товары (`.state-badge`): 3 раздела.
- `Notification` — 10 импортёров; 17 `.message`-id в кабинете, банке, админке, чекауте, истории,
  корзине, каталоге и оболочке (`#storage-message`, `#notice`).
- `EmptyState` — 7 импортёров: каталог, корзина, история (гость/нет заказов), аналитика, банк.
- `FormField` — кабинет, чекаут, банк (3 формы), админка (товар, категория, фильтры заказов),
  фильтр цены каталога.
- `dom.js`/`productPhoto` — все карточки/строки (каталог, корзина, диалог).
- Единственность реализаций: `export function createButton`, `createStatusBadge`,
  `createNotification`, `createEmptyState` встречаются в `js/**` ровно по 1 разу.

## 8. Контракт каждой страницы (`js/pages/`, 8 файлов)

Каждая страница: `mount<Name>Page(actions)` (или `mountAnalyticsSection(actions)`) создаёт
разметку 1:1 по v8.0 и возвращает корневой `<section class="view" id="view-…">`; `render<Name>…`
обновляет **только** данные-регионы (`replaceChildren`/`textContent`/`hidden`), формы и поля не
пересоздаёт. Все id/классы/`data-*`/тексты — как в v8.0.

| Файл (строк) | mount: что создаёт (id/форма) | render: что обновляет | Компоненты | actions из `main.js` |
|---|---|---|---|---|
| `catalog-page.js` (402) | `#view-catalog`: `#promo` (`.rings`, `#promo-image`, `.offer`: `.pick`, `#promo-name`, `#promo-description`, `#promo-open`, `#promo-price`; `.slider`: `#prev`, `#next`), `.catalog-title` (`h2`, `#count`, `#filters`, `#sort` — select), `#category-filters`, `form#prices.row.panel[hidden]` (`FormField` `#price-min`/`#price-max`, `Button#apply` plain `primary` submit, `Button#reset` plain), `p#filter-message.message[role=alert]`, `div#catalog`, `ProductDialog` | `renderCategoryFilters` (Button plain `cat`/`cat active`, `data-cat`), `renderCatalog` (ProductCard/EmptyState, `#count`, `#filters.active`), `renderPromo`, `renderDetails` | Button, EmptyState, ProductCard, ProductDialog, Notification, FormField, icons | `onSelect`, `onQuickAdd`, `onCategoryFilter`, `onResetFilters`, `onPromoPrev/Next/Open`, `onToggleFilters`, `onCloseDialog`, `onAddToCart`; формы `#prices`/`#sort` — `attachHandlers` |
| `cart-page.js` (159) | `#view-cart`: `section.panel` (`h2` «Корзина», `div#cart`, `Button#continue` plain, `Notification#cart-warning` hidden, первый `CartSummary`) | `renderCartPage`: `#cart` ← `CartItem`/`EmptyState` «Корзина пуста»; `#cart-warning`; замена `CartSummary` (`replaceWith`); `updateHeaderCartCount(view.units)` | CartItem, CartSummary, EmptyState, Notification, Button | `onMinus`, `onPlus`, `onRemove`, `onClearCart`, `onCheckout`, `onContinueToCatalog` |
| `account-page.js` (244) | `#view-account`: `p#login-note.panel[hidden]`, `div.account-grid#account-forms` (регистрация: `p#profile-exists.note[hidden]`, `form#register-form` с `FormField` `#register-name/#register-email`, `Notification#register-message`, submit plain `wide primary`; вход: `form#login-form` с `FormField#login-email`, `Notification#login-message`, submit plain `wide`, `Button#google-signin` plain `wide`, два `p.note`), `section.panel.account-card#account-card[hidden]` (`h2`, `.account-kicker`, `#account-name`, `#account-email`, `#account-orders`, `.row` с `Button` `#account-history` (plain `primary`), `#account-bank`, `#admin-enter` (`admin-enter-button`), `#logout-button`) | `renderAccountPage`: переключение `hidden` форм/карточки/`#profile-exists`, тексты, `updateHeaderUser(view.loggedIn && view.profile ? view.profile.name : "Гость")` | FormField, Notification, Button | `onGoogleSignIn`, `onAccountHistory`, `onAccountBank`, `onAdminEnter`, `onLogout`; submit `#register-form/#login-form` — `attachHandlers` |
| `checkout-page.js` (151) | `#view-checkout`: `section.panel.checkout-panel` (`h2`, `.checkout-grid`: `.checkout-summary` (`h3`, `#checkout-items`, `p.checkout-total` с `strong#checkout-total-value`, `p.note`), `form#checkout-form` (`FormField` `#checkout-name/#checkout-address`, `fieldset.payment` с radio `name=payment` Debit/Credit 1:1, `Notification#checkout-message`, `.row.checkout-actions`: submit plain `primary` + `Button#back-to-cart` plain)) | `renderCheckoutPage`: `#checkout-items` (`.checkout-item`/`EmptyState`), `#checkout-total-value` | FormField, Notification, EmptyState, Button | `onBackToCart`; submit `#checkout-form` — `attachHandlers` |
| `orders-page.js` (107) | `#view-history`: `section.panel` (`h2` «История заказов», `Notification#history-flash` hidden, `EmptyState#history-login` (tag div, hidden, `Button#history-login-button`), `div#history`) | `renderOrdersPage(view, actions)`: гость → `#history-login` видим, `#history` пуст; вход: скрыть login; 0 заказов → `EmptyState` «У вас пока нет заказов»; иначе `OrderCard` (history, `onPay`) | OrderCard, StatusBadge, EmptyState, Notification, Button | `onHistoryLogin`, `onPay` |
| `bank-page.js` (234) | `#view-bank`: `section.panel` (`h2` «Банк», `Notification#bank-message` hidden, `div.bank-guest#bank-login[hidden]` (`p` + `Button#bank-login-button` plain `primary`), `div#bank-content[hidden]`: `.bank-grid` с двумя `BankAccountCard`, `.bank-forms` с формами `#topup-form`/`#credit-transfer-form`/`#repay-form` (`h3`, `FormField`, submit, `Notification#topup-message/#credit-transfer-message/#repay-message`, `p.note`), `.bank-history-wrap` (`h3`, `div#bank-history`)) | `renderBankPage(view)`: `#bank-login/#bank-content/#bank-message`, `#bank-debit/#bank-limit/#bank-debt/#bank-available`, `#bank-history` ← `TransactionRow` (в обратном порядке) / `EmptyState` «Операций пока нет»; формы не трогает | BankAccountCard, TransactionRow, FormField, Notification, EmptyState, Button | `onBankLogin`; submit `#topup-form/#credit-transfer-form/#repay-form` — `attachHandlers` |
| `admin-page.js` (624) | `#view-admin`: `section.panel#admin-lock` (`h2`, `Notification#admin-lock-message`, `Button#admin-lock-button`), `div#admin-app[hidden]`: `.panel.admin-top` (`h2`, `p.note`, `.row.admin-tabs` — 4 `Button` plain `admin-tab`/`admin-tab active` с `data-admin-tab` («Товары»/«Категории»/«Заказы»/«Аналитика»), `.admin-top-actions` + `Button#admin-exit`), `#admin-section-products` (`h2`, `#products-summary`, `Notification#products-message`, `#products-table-wrap` + `table#products-table` + `tbody#products-body`, `.admin-form-block` (`h3#product-form-title`, `#product-editing-id`, `.admin-id-row` (`FormField#product-edit-id`, `Button#product-edit-by-id`, `Button#product-new`), `form#product-form` (`FormField#product-name`, select `#product-category`, `#product-price`, submit plain `primary`))), `#admin-section-categories[hidden]` (`h2`, `Notification#categories-message`, `form#category-add-form` (`FormField#category-new-name`, submit plain `primary`), `#categories-list.categories-list`), `#admin-section-orders[hidden]` (`h2`, `.orders-filters` (`FormField` select `#orders-filter-payment/#orders-filter-stage` с опциями 1:1), `Notification#orders-message`, `#admin-orders-list.admin-orders-list`), `section#admin-section-analytics` из `analytics-page.js` (`mountAnalyticsSection`) | `renderAdminShell` (`#admin-lock/#admin-app`, lock-сообщение, `showAdminTab`), `renderAdminProducts` (`AdminProductRow` в `#products-body`, `#products-summary`, скрытие wrap при ошибке), `renderAdminCategories` (`.category-row` с `input.category-name-input`, `.category-count`, `Button` «Переименовать»/«Удалить»; `EmptyState` «Категорий пока нет»), `renderAdminOrders` (`OrderCard` admin / `EmptyState`), `renderProductForm`, `renderProductCategorySelect` | AdminProductRow, OrderCard, StatusBadge, FormField, Notification, EmptyState, Button (+ `analytics-page.js`) | `onAdminLock`, `onAdminExit`, `onAdminTab`, `onProductEdit`, `onProductEditById`, `onProductNew`, `onProductToggleArchive`, `onProductDelete`, `onCategoryAction`, `onOrderStage`; submit/change — `attachHandlers` |
| `analytics-page.js` (125) | `mountAnalyticsSection`: `section.panel.admin-section#admin-section-analytics[hidden]` (`h2` «Аналитика», `Notification#analytics-message` hidden, `#analytics-content`: `.analytics-grid` с 8 `MetricCard` (`#analytics-active/archived/total-orders/paid/unpaid/sales/average/units`, акценты у sales/average/units), `.analytics-rating` (`h3` «Популярные товары — топ-5», `p.note`, `div#analytics-top.analytics-top`)) | `renderAnalytics(result)`: ошибка → `Notification` (message, hidden=false), `#analytics-content` hidden; иначе скрыть сообщение, показать контент, значения 8 карточек (`textContent`), `#analytics-top` ← `.analytics-top-row` (место, `ID n`, имя, `qty шт.`) / `EmptyState` «Продаж пока нет» | MetricCard, Notification, EmptyState | — (данные из `buildAnalytics()`) |

`admin-page.js` импортирует `mountAnalyticsSection`/`renderAnalytics` из `./analytics-page.js`
(между страницами цикла нет). `ProductDialog` монтируется внутри `#view-catalog` (как в v8.0).
Порядок views в `main` — как в v8.0: catalog, cart, account, bank, history, checkout, admin.

## 9. Оболочка (`js/ui.js`, `index.html`)

- **`index.html` (14 строк):** `<title>Полка — Online Shopping</title>`, favicon `data:,`, один
  `<link rel="stylesheet" href="./styles/main.css">`, `<div id="app"></div>`, один
  `<script type="module" src="./js/main.js"></script>`. Ни `<style>`, ни inline `style=`/`on*`,
  ни других скриптов/разметки (старые 435 строк и 139 id из HTML перенесены в `pages/*` и
  `components/*` — в `index.html` их нет: К1, К2).
- **`mountApp(actions)` в `ui.js`:**
  1. `#app` → `div.wrap`;
  2. `wrap.append(createHeader({storeName:"Полка", userName:"Гость", cartUnits:0}, actions-подмножество))`;
  3. `wrap.append(createNotification({id:"storage-message", hidden:true}))`;
  4. `main` ← `mountCatalogPage`, `mountCartPage`, `mountAccountPage`, `mountBankPage`,
     `mountOrdersPage`, `mountCheckoutPage`, `mountAdminPage` (порядок ровно как v8.0);
  5. `wrap.append(main)`; `app.append(wrap)`; `app.append(createFooter({}))`;
     `app.append(createNotification({id:"notice", variant:"toast", role:"status", hidden:true}))`
     (сиблинг `.wrap`, как в v8.0).
  Вызывается один раз в `init()` до первого рендера.
- **`Header` (`components/header.js`):** `header.app-bar` с кнопкой `#home` (plain, текст «Полка»,
  `span.logo` перед текстом, aria-label «Полка — главная»), отдельной кнопкой
  `button.nav-button[data-view=catalog]` (icon `grid` + «Каталог»), формой поиска
  `#search-form[role=search]` (`#search[type=search]`, submit-иконка с aria-label «Найти»;
  `submit`/`input` — один раз при создании) и `Navigation`. Обновления: `updateHeaderCartCount(units)`
  пишет `#cart-badge`, `updateHeaderUser(name)` — `#auth-status`.
- **`Navigation` (`components/navigation.js`):** `nav[aria-label="Разделы магазина"]`, 6 кнопок
  `button.nav-button[data-view]` с иконками и подписями 1:1 из v8.0: catalog (`#mobile-home`,
  «Каталог»), history («Заказы»), bank («Банк»), admin (`#nav-admin`, «Управление»), account
  (aria-label «Личный кабинет», `span#auth-status`), cart («Корзина», `span#cart-badge`).
  Активный класс `.active` ставит `showView` (`ui.js`); доступ по входу/админ-режиму — как
  v8.0: гостю доступны замки `#history-login`/`#bank-login`/`#admin-lock` (К20), «Управление»
  показывает `#admin-lock` до `#admin-enter`.
- **`Footer` (`components/footer.js`):** `footer#app-footer.app-footer` с текстом «Полка —
  учебный интернет-магазин. Данные хранятся в браузере.», один экземпляр; класс `.app-footer`
  без CSS-правил и **не** `.note`/`.panel` (паритет PARITY 3/3 не меняется).
- **`showView(name)`:** прежняя логика — скрывает `#notice`, `#login-note` (кроме account),
  `#history-flash` (кроме history), переключает `hidden` у `.view` (`#view-<name>`), ставит
  `.nav-button.active` по `data-view` (для checkout активен cart), `window.scrollTo(0, 0)`.
- **`showAdminTab(tabName)`:** `.admin-tab.active` по `data-admin-tab` и `hidden` у
  `#admin-section-*` (products/categories/orders/analytics).
- **Сообщения/хелперы:** `setMessage(sel, text)`, `showAdminMessage(sel, text, ok)`,
  `showStorageError(text)`, `showHistoryMessage(text, ok)`, `hideHistoryMessage()` через
  `updateNotification` (`type:"success"` только при `ok === true`, иначе `message`);
  `readInput/setInput/resetForm/resetFilterInputs/getCheckedPayment/getOrderFilters/
  getProductCategoryValue/isViewVisible` — прежние селекторы и поведение.

## 10. Сохранение контракта и данных

- **139 id из v8.0** сохранены и присвоены при mount (в живом DOM контроль-A + вход + корзина +
  админка + чекаут — 141 `[id]`, дублей 0; К10): `#home`, `#search-form`, `#search`,
  `#auth-status`, `#cart-badge`, `#mobile-home`, `#nav-admin`, `#storage-message`, `#notice`,
  `#promo`, `#promo-image`, `#promo-name`, `#promo-description`, `#promo-open`, `#promo-price`,
  `#prev`, `#next`, `#count`, `#filters`, `#sort`, `#category-filters`, `#prices`, `#price-min`,
  `#price-max`, `#apply`, `#reset`, `#filter-message`, `#catalog`, `#product-dialog`, `#close`,
  `#details`, `#details-message`, `#add-to-cart`, `#view-catalog`, `#view-cart`, `#cart`,
  `#continue`, `#cart-warning`, `#cart-positions`, `#cart-units`, `#cart-total`, `#cart-message`,
  `#clear-cart`, `#checkout-button`, `#login-note`, `#account-forms`, `#profile-exists`,
  `#register-form`, `#register-name`, `#register-email`, `#register-message`, `#login-form`,
  `#login-email`, `#login-message`, `#google-signin`, `#account-card`, `#account-name`,
  `#account-email`, `#account-orders`, `#account-history`, `#account-bank`, `#admin-enter`,
  `#logout-button`, `#view-bank`, `#bank-message`, `#bank-login`, `#bank-login-button`,
  `#bank-content`, `#bank-debit`, `#bank-limit`, `#bank-debt`, `#bank-available`, `#topup-form`,
  `#topup-amount`, `#topup-message`, `#credit-transfer-form`, `#credit-transfer-amount`,
  `#credit-transfer-message`, `#repay-form`, `#repay-amount`, `#repay-message`, `#bank-history`,
  `#view-history`, `#history-flash`, `#history-login`, `#history-login-button`, `#history`,
  `#view-checkout`, `#checkout-items`, `#checkout-total-value`, `#checkout-form`,
  `#checkout-name`, `#checkout-address`, `#checkout-message`, `#back-to-cart`, `#view-admin`,
  `#admin-lock`, `#admin-lock-message`, `#admin-lock-button`, `#admin-app`, `#admin-exit`,
  `#admin-section-products`, `#admin-section-categories`, `#admin-section-orders`,
  `#products-summary`, `#products-message`, `#products-table-wrap`, `#products-table`,
  `#products-body`, `#product-form-title`, `#product-editing-id`, `#product-edit-id`,
  `#product-edit-by-id`, `#product-new`, `#product-form`, `#product-name`, `#product-category`,
  `#product-price`, `#category-add-form`, `#category-new-name`, `#categories-message`,
  `#categories-list`, `#orders-filter-payment`, `#orders-filter-stage`, `#orders-message`,
  `#admin-orders-list`, `#admin-section-analytics`, `#analytics-message`, `#analytics-content`,
  `#analytics-active`, `#analytics-archived`, `#analytics-total-orders`, `#analytics-paid`,
  `#analytics-unpaid`, `#analytics-sales`, `#analytics-average`, `#analytics-units`,
  `#analytics-top`, а также `#app` (контейнер) и `#app-footer` (футер ТЗ9).
- **`data-*`:** `data-action` (`select`, `quick-add`, `minus`, `plus`, `remove`, `reset-filters`,
  `pay`, `stage`, `edit`, `archive`, `delete`, `rename`), `data-product-id`, `data-order-id`,
  `data-id` (`.cart-row`), `data-cat`, `data-category`, `data-next-status`, `data-admin-tab`,
  `data-view` (`.nav-button`, кнопка «Каталог» в шапке). Согласованность: `.cart-row[data-id]` ↔
  `data-product-id` кнопок строки; `.admin-order-card[data-order-id]` ↔ `.order-stage-button`;
  `#products-body tr[data-product-id]` ↔ кнопки строки (К10).
- **Классы:** `.view`, `.nav-button[.active]`, `.app-bar`, `.wrap`, `.panel`, `.card`,
  `.product-link`, `.card-name`, `.card-meta`, `.card-price`, `.buy`, `.quick`, `.photo`/
  `.photo-N`/`.placeholder`, `.cart-row[.unavailable]`, `.cart-info`, `.cart-name`, `.cart-meta`,
  `.cart-actions`, `.small-button`, `.danger`, `.totals`, `.total-sum`, `.cart-actions-row`,
  `.field`, `.message[.success]`, `.empty`, `.note`, `.order-card[.admin-order-card]`,
  `.order-head`, `.order-number`, `.order-status[.paid]`, `.stage-badge[.stage-new/-processing/
  -shipped/-completed/-error]`, `.state-badge[.active/.archived]`, `.order-meta`, `.order-items`,
  `.order-item`, `.order-item-name`, `.order-item-sum`, `.order-total`, `.order-actions`,
  `.order-pay-button`, `.order-stage-button`, `.admin-order-card`, `.order-stage-note`,
  `.admin-row-actions`, `.admin-price-cell`, `.category-row`, `.category-name-input`,
  `.category-count`, `.admin-tabs`, `.admin-tab[.active]`, `.bank-card[.debit-card/.credit-card]`,
  `.bank-history-item`, `.bank-history-*`, `.analytics-card[.analytics-card-accent]`,
  `.analytics-label`, `.analytics-top-row`, `.checkout-item`, `.checkout-item-name/-sum` и др.
  Новых классов CSS не вводилось: `styles/` sha256 всех 8 файлов ТЗ9 == ТЗ8 (К18).
- **Поведенческие инварианты v8.0:** `#add-to-cart` — `wide primary` (без обязательного `.btn`);
  `#checkout-button` — `primary`; submit-кнопки `#credit-transfer-form`/`#repay-form` — без
  `primary` (число `button.primary` = ТЗ7 − 2); в каталоге контроль-A — 9 `.card`; пустые
  состояния — тексты v8.0; `#prices` скрыта; поиск срабатывает на `input`; `#notice`
  авто-скрывается через 2300 мс; `#logout-button` сбрасывает сессию и админ-режим; банк/история/
  админка для гостя показывают `#bank-login`/`#history-login`/`#admin-lock`; `#history
  .order-card .stage-badge` содержит `fulfillmentTitle`, админ-карточка — код стадии.
  Паритет ТЗ7→ТЗ9 (`check_tz8_regression`): новые элементы не попадают под PARITY-селекторы
  (Footer — `.app-footer` без `.note`; `.cart-summary` без CSS-правил; `#app` без классов).
- **6 ключей `localStorage` и форматы:** `os_profile`, `os_cart`, `os_orders`, `os_catalog`,
  `os_order_admin`, `os_bank` — имена и JSON-форматы не менялись; `db.json` — эталонный снимок
  (9 товаров, 3 категории, `nextProductId: 10`, пустые корзина/заказы/стадии, `profile` и
  `bank` = `null`); приложение его не читает (без сети/fetch), рабочая база — `localStorage`;
  единственное место работы с `localStorage`/JSON — `js/storage.js` (`readKey`/`writeKey`),
  остальные — через `js/store.js` (`load*`/`commit*`). Форматы описаны в
  `docs/workflow/online-shopping-tz7/FILES_AND_DB.md` (только чтение).
- **Финансовые и логические правила (не менялись, Ф1–Ф10 `same=true`):** 10% — `Math.round`,
  лимит 30 000, старт 10 000; `isPaymentOperation`, `isOrderPaid`; стадии заказа
  `NEW → PROCESSING → SHIPPED → COMPLETED` (обратные переходы запрещены; `NEW → PROCESSING`
  только после оплаты); снимки заказов хранят цену на момент оформления (Ф6: изменение цены
  ID 2 на 1 800 меняет корзину до 1 800 ₽, но заказ №2 в истории остаётся 1 500 ₽); аналитика
  по снимкам оплаченных заказов (`buildAnalytics()`): продажи 11 150 ₽, средний чек 5 575 ₽,
  4 единицы на control-A; `pack`/архив: архивный товар в корзине недоступен для покупки (Ф7).
- **`old/**`, `db.json`, `products.png`:** не изменялись (sha256 до=после T4; регрессия
  STATIC-7).

## 11. Проверки и результаты

Скрипты проверок лежат вне комплекта сдачи: `docs/workflow/online-shopping-tz9/check_tz9.py`,
`check_tz7_regression.py`, `check_tz8_regression.py`, `capture_tz9_shots.py`; результаты — в
`results/` (JSON/логи скопированы из `docs/workflow/online-shopping-tz9/evidence/`).

- **`check_tz9.py` → `results/check-tz9-results.json`:** **30/30 PASS** — К1–К20 (20/20) и
  Ф1–Ф10 (10/10) на одном прогоне; `summary`: K 20/20, Ф 10/10, total 30, fail 0;
  Console-ошибок 0; `run_at` 2026-12-25T23:42:11Z; контроль-A: 51 локальный запрос — все 200/304.
  Покрытие К: К1 — `index.html`/Network (1 module-скрипт, 1 link, 0 ошибок); К2 — структура и
  чистота JS (19/8/14, 0 `innerHTML`/`=>`/комментариев/классов); К3 — карта 17 ролей + живые
  экземпляры в DOM; К4 — граф 41 модуля/144 рёбер без циклов; К5–К7 — экземпляры/пропсы/
  варианты кнопок (temp-копии); К8 — общие роли в ≥2 разделах; К9 — 5× каталог без дублей,
  storage без изменений; К10 — id/формы/data/двойной submit; К11–К13 — корзина/сортировка/банк;
  К14 — фокус и ввод; К15 — `<b>Тест</b>` литералом; К16 — Notification error/success/
  dismissible; К17 — пустые состояния; К18 — 375/768/1440 + sha256 стилей; К19 — клавиатура;
  К20 — выход/повторный вход.
- **`check_tz7_regression.py` → `results/check-tz7-regression-results.json` + `run-tz7-regression.log`:**
  **60/60 PASS** — 30 обязательных тестов ТЗ7 + 5 собственных (A1–A5) + 5 дополнительных +
  20 проверок рефакторинга (Р1–Р20); Network: 41 JS-модуль (14 top-level + 19 components +
  8 pages), все 200, запросов к `old/` — 0, 404 — 0; Console-ошибок 0; `run_at`
  2026-12-25T23:50:18Z.
- **`check_tz8_regression.py` → `results/check-tz8-regression-results.json` + `run-tz8-regression.log`:**
  **40/40 PASS** — C1–C20 (20/20), Ф1–Ф10 (10/10), PARITY 3/3, STATIC 7/7; Console-ошибок 0;
  `run_at` 2026-12-25T23:48:40Z. C1 адаптирован под v9.0: ожидается ровно 41 JS-модуль (все
  существуют и 200); Р2/Р7/Р18 и сеть регрессии ТЗ7 адаптированы под структуру components/pages
  (подробности — `docs/workflow/online-shopping-tz9/evidence/defects.md`, раздел «Адаптации»);
  ассерты не ослаблялись, v8-специфичных FAIL нет. PARITY-375/768/1440: 25 156 сравнений
  computed-стилей на ширину, 0 запрещённых отличий (допустимые §7.4: 23/10/10). STATIC: 8 файлов
  styles/, `main.css` = 7 `@import`, 0 комментариев, `!important` 5, 0 inline, `style.css` в
  корне нет, `old/style-v7.css` == `style.css` ТЗ7, sha256 до=после.
- **Итог:** 30/30 + 60/60 + 40/40, все PASS; Console-ошибок 0; проекты ТЗ7/ТЗ8 и чужие
  workflow-папки не изменены (отпечатки в JSON/`defects.md`).

## 12. Скриншоты

`screenshots/` — 20 PNG: **6 новых ТЗ9** (`tz9-*`, из `docs/workflow/online-shopping-tz9/screenshots/`)
+ **14 старых ТЗ7/ТЗ8** (`01-…` … `08-control-state-a.png`, сохранены без изменений);
подписи — `screenshots/captions.md` (копия `captions.json`).

| Файл | Ширина | Что показано | Какие компоненты | Где повторно используются |
|---|---|---|---|---|
| `tz9-01-tree.png` | 1440×900 | Дерево проекта ТЗ9: `index.html`/`#app`, `styles/` 8 (ТЗ8 без изменений), `js/` 14 модулей, `js/components/` 19, `js/pages/` 8, `old/`, `results/`, `screenshots/`, отчёты и архивы | все 19 компонентов `js/components/` | все 19 импортируются страницами `js/pages/` и оболочкой `js/ui.js`; 8 страниц монтируются в `ui.js::mountApp` |
| `tz9-02-catalog-1440.png` | 1440×900 | Каталог (control-A + вход): 9 `ProductCard`, промо «Наушники», фильтры категорий, сортировка, `#count` «9», `#cart-badge` «0» | Header (`app-bar`, `#search-form`, `#search`, `#cart-badge`, `#auth-status`), Navigation (6 `.nav-button`), ProductCard ×9, Button (`.quick`, `.cat`, `#filters`, `#prev/#next`, `#promo-open`), EmptyState, ProductDialog (в DOM), Notification (`#notice`, `#storage-message`, `#filter-message`), Footer | ProductCard — каталог; Button — каталог + корзина/кабинет/чекаут/история/банк/админка/аналитика/оболочка; Header/Navigation/Footer — оболочка (одна шапка на все разделы); Notification — все разделы |
| `tz9-03-cart-badge-1440.png` | 1440×900 | Корзина (control-A + вход): ID 7 «Наушники» ×1 (4 500 ₽), ID 9 «Кружка» ×1 (650 ₽); «Позиций: 2», «Единиц: 2», «Итого: 5 150 ₽»; `#cart-badge` «2» | CartItem ×2 (`.cart-row[data-id]`, `.cart-name`, `.cart-meta`, `.cart-actions` −/+/Удалить), CartSummary (`.totals`, `#cart-positions/#cart-units/#cart-total`, Notification `#cart-message`, `#clear-cart`, `#checkout-button`), Button (`.btn.btn-sm.small-button`, `.btn.btn-danger.btn-sm.small-button.danger`, plain), Header, Notification (`#cart-message`, `#cart-warning`), Footer | CartSummary — корзина + обновление `#cart-badge` через `Header.updateHeaderCartCount`; CartItem — корзина (та же `productPhoto`-логика `dom.js`, что в ProductCard/диалоге); Button — все разделы (`.btn-danger` — удаление в корзине и AdminProductRow); Notification — все разделы |
| `tz9-04-bank-history-1440.png` | 1440×900 | Банк (control-A + вход): BankAccountCard Debit (350 ₽) и Credit (лимит 30 000 ₽, долг 1 650 ₽, доступно 28 350 ₽); формы `#topup-form/#credit-transfer-form/#repay-form`; история — 2 TransactionRow (PAYMENT_DEBIT №1, PAYMENT_CREDIT №2) | BankAccountCard ×2 (`.bank-card.debit-card/.credit-card`, `#bank-debit/#bank-limit/#bank-debt/#bank-available`), TransactionRow ×2 (`.bank-history-item`, `.bank-history-head/number/type/amount/meta`), FormField (`#topup-amount/#credit-transfer-amount/#repay-amount` в `label.field`), Button (submit), Notification (`#bank-message`, `#topup-message/#credit-transfer-message/#repay-message`), EmptyState («Операций пока нет»), Header/Navigation/Footer | BankAccountCard — банк (2 экземпляра); TransactionRow — банк; FormField — кабинет, чекаут, банк (3 формы), админка (товар/категория/фильтры), фильтр цены каталога; Button/Notification — все разделы |
| `tz9-05-admin-analytics-1440.png` | 1440×900 | Админ-режим (control-A + вход), вкладка «Аналитика»: 8 MetricCard (9 активных, 0 архивных, 3 заказа, 2 оплачено, 1 не оплачено, продажи 11 150 ₽, средний чек 5 575 ₽, 4 единицы) и топ-5 — 3 строки (ID 7 Наушники, ID 2 Футболка, ID 9 Кружка) | MetricCard ×8 (`.analytics-card`, `.analytics-label`, `strong#analytics-*`, 3 accent), Notification (`#analytics-message`, скрыт), EmptyState («Продаж пока нет» — пустой профиль), Button (`.admin-tab` «Аналитика», `#admin-exit`), AdminPage-вкладки, оболочка Header/Navigation/Footer | MetricCard — админка → «Аналитика» (8 карточек; значения обновляет `renderAnalytics`); StatusBadge — история/админ-заказы/админ-товары; Notification — аналитика + кабинет/банк/админка/чекаут/история/корзина/оболочка; Button — вкладки `.admin-tab` и все действия |
| `tz9-06-mobile-375.png` | 375×812 | Каталог (control-A + вход) на 375×812: мобильная навигация (`.app-bar` + `nav`), 9 ProductCard в 1 колонку, промо, фильтры; горизонтального скролла нет (`scrollWidth` 375 ≤ 375) | Header (`#home`, `.nav-button[data-view=catalog]`, `#search-form`, `#cart-badge`, `#auth-status`), Navigation (6 кнопок), ProductCard ×9, Button, EmptyState, ProductDialog, Notification, Footer | Header/Navigation — все разделы (одна шапка `ui.js`); ProductCard — каталог (1/2/4 колонки на 375/768/1440 — CSS ТЗ8); Button/Notification/StatusBadge/EmptyState — общие роли всех разделов |

Старые 14 PNG (`01-navigation-cart.png`, `02-orders-payment.png`, `03-bank-accounts-operations.png`,
`04-admin-changes.png`, `05-analytics-checkpoint-a.png`, `06-file-tree.png`,
`07-module-loading-network.png`, `08-control-state-a.png` — ТЗ7; `01-catalog-before-1440.png`,
`02-catalog-after-375.png`, `03-catalog-after-768.png`, `04-catalog-after-1440.png`,
`05-admin-table-phone-375.png`, `06-css-js-tree.png` — ТЗ8) сохранены без изменений.

## 13. Отчёт, приложение, ZIP, публикация

- **Отчёт ТЗ9:** `Guryanov_KB_24.1_OnlineShopping_TZ9_Report.docx` и `.pdf` в корне проекта;
  Markdown-копия — `docs/workflow/online-shopping-tz9/evidence/guryanov-TZ9-REPORT.md`; генератор —
  `docs/workflow/online-shopping-tz9/make_reports_tz9.py`. Содержание: титул, цель и что сделано,
  дерево и контракты компонентов, страницы/оболочка, событийная модель, карта переноса,
  сохранение дизайна/данных/логики, **проверки К1–К20 + Ф1–Ф10 = 30** (таблицы с фактами и
  «до (TZ8) / после (TZ9) / совпадает»), регрессии ТЗ7 (60/60) и ТЗ8 (40/40), 6 скриншотов с
  подписями, приложение (PDF-страницы отчётов ТЗ7 и ТЗ8 сшиты в конец PDF отчёта ТЗ9 через
  `pypdf`) и выводы. Все статусы взяты из JSON T3 (`evidence/`), не придумывались.
- **Приложение (прежние отчёты):** `Guryanov_KB_24.1_OnlineShopping_TZ7_Report.docx/.pdf`
  (ТЗ7 «Полка» v7.0: модульная структура JS, 6 ключей localStorage, функциональные сценарии) и
  `Guryanov_KB_24.1_OnlineShopping_TZ8_Report.docx/.pdf` (ТЗ8 «CSS Refactoring & Design System»:
  8 файлов styles/, 86 токенов, PARITY-375/768/1440) — лежат в корне проекта без изменений и
  включены в ZIP. Прежние результаты: `results/check-tz8-results.json`,
  `results/check-tz7-regression-results-tz8.json`, `results/run-tz7-regression-tz8.log`.
- **Состав ZIP** `Гурьянов КБ 24.1 Online Shopping ТЗ9.zip` (в корне проекта + копия на
  Рабочем столе): `index.html`, `styles/` (8), `js/` (14 + `components/` 19 + `pages/` 8),
  `old/` (10 JS + `style-v7.css`), `products.png`, `db.json`, `README.md`, `results/` (9),
  `screenshots/` (20 PNG + `captions.md`), отчёты ТЗ7/ТЗ8/ТЗ9 (DOCX+PDF). Исключены: `*.zip`,
  `*.py`, `*.pyc`, `__pycache__`, `.DS_Store`; старых ZIP внутри нет; `style.css` в корне нет
  (есть `styles/main.css`). Целостность — `unzip -t`.
- **Публикация (GitHub):**
  - Репозиторий: https://github.com/Alexgurian/online-shopping-tz9 (public, ветка `main`).
    Содержимое: `index.html`, `styles/` (8), `js/` (14 + `components/` 19 + `pages/` 8),
    `old/`, `products.png`, `db.json`, `README.md`, `screenshots/` (20 PNG + `captions.md`),
    `results/` — без отчётов, ZIP и скриптов проверок.
  - GitHub Pages: https://alexgurian.github.io/online-shopping-tz9/ (источник — `main`, `/`).
  - Live-проверка (Playwright, Chrome, 26.12.2026, после сборки Pages — `status: built`):
    `https://alexgurian.github.io/online-shopping-tz9/` — HTTP **200**; `title` «Полка —
    Online Shopping»; `#catalog .card` = **9** (`#count` «9»); CSS **8/8** и JS **41/41**
    (14 top-level + 19 `components/` + 8 `pages/`) — все **200**; запросов к `style.css` — **0**;
    Console-ошибок и `pageerror` — **0**; 1440 → **4** колонки каталога, 375 → **1** колонка
    (`scrollWidth` ≤ `innerWidth`).

## 14. История версий

- **v9.0 (ТЗ №9, 26.12.2026):** компонентная архитектура — 19 компонентов `js/components/`,
  8 страниц `js/pages/`, оболочка в `js/ui.js`, `js/main.js` — единственная точка входа;
  `index.html` — 14 строк (`#app` + CSS + module-скрипт). Дизайн-система №8, 6 ключей,
  `db.json`, `old/` и логика 12 функциональных модулей — без изменений.
- **v8.0 (ТЗ №8, 23.12.2026):** CSS разделён на 8 файлов `styles/` (86 токенов), каталог 1/2/4
  колонки, паритет computed-стилей ТЗ7 — 0 запрещённых отличий. (Отчёт и README v8.0 —
  в `docs/workflow/online-shopping-tz8/` и `OnlineShopping_TZ8/README.md` — исторические.)
- **v7.0 (ТЗ №7):** ES-модули (14 модулей `js/`), 6 ключей `localStorage`, `db.json`.
- **v1.0–v6.0:** «Полка» — разметка, стили, логика магазина, банк, админка, аналитика.
