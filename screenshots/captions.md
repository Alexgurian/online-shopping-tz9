# ТЗ №9 — 6 скриншотов v9.0 (компонентная архитектура)

## tz9-01-tree.png (1440×900)

**Состояние:** Дерево проекта OnlineShopping_TZ9: index.html/#app, styles/ 8 (ТЗ8 без изменений), js/ 14 модулей, js/components/ 19 файлов, js/pages/ 8 файлов, old/, results/, screenshots/, отчёты и архивы

**Компоненты:** dom.js; button.js; status-badge.js; notification.js; empty-state.js; form-field.js; product-card.js; cart-item.js; cart-summary.js; order-card.js; product-dialog.js; bank-account-card.js; transaction-row.js; admin-product-row.js; metric-card.js; header.js; navigation.js; footer.js; icons.js

**Повторное использование:**
- **все 19 компонентов** — js/components/ (kebab-case) — импортируются страницами js/pages/ и оболочкой js/ui.js
- **pages/ 8** — js/ui.js mountApp: catalog, cart, account, bank, orders, checkout, admin (включая analytics)

## tz9-02-catalog-1440.png (1440×900)

**Состояние:** Каталог control-A + вход (Алексей): 9 ProductCard, промо (Наушники), фильтры категорий (Все товары/Электроника/Одежда/Дом), сортировка, #count «9», #cart-badge «0»

**Компоненты:** Header (app-bar, #search-form, #search, #cart-badge, #auth-status); Navigation (6 .nav-button); ProductCard x9 (.card, .product-link, .quick); Button (.btn.btn-primary.quick, .cat, #filters, #prev/#next, #promo-open); EmptyState; ProductDialog (в DOM); Notification (#notice, #storage-message, #filter-message); Footer (#app-footer)

**Повторное использование:**
- **ProductCard** — каталог (9 карточек) — других разделов нет
- **Button** — каталог (.quick, .cat, #filters, #prev/#next), корзина, кабинет, чекаут, история, банк, админка, аналитика, оболочка
- **Header/Navigation/Footer** — оболочка ui.js (одна шапка/навигация/футер на все разделы)
- **Notification** — кабинет, банк, админка, чекаут, история, корзина, оболочка (#notice/#storage-message)

## tz9-03-cart-badge-1440.png (1440×900)

**Состояние:** Корзина control-A + вход: ID 7 «Наушники» × 1 (4 500 ₽) и ID 9 «Кружка» × 1 (650 ₽); #cart-positions «Позиций: 2», #cart-units «Единиц: 2», #cart-total «Итого: 5 150 ₽»; #cart-badge «2»; CartSummary с #cart-message, #clear-cart, #checkout-button

**Компоненты:** CartItem x2 (.cart-row[data-id], .cart-name, .cart-meta, .cart-actions: −/+/Удалить); CartSummary (.cart-summary: .totals #cart-positions/#cart-units/#cart-total, Notification #cart-message, #clear-cart, #checkout-button); Button (.btn.btn-sm.small-button, .btn.btn-danger.btn-sm.small-button.danger, plain #clear-cart/#checkout-button); Header (#cart-badge «2»); Notification (#cart-message, #cart-warning); Footer

**Повторное использование:**
- **CartSummary** — корзина (сводка + кнопки) и обновление Header #cart-badge через updateHeaderCartCount
- **CartItem** — корзина; та же ProductCard-фото-логика (productPhoto) в каталоге и диалоге
- **Button** — корзина + все разделы; .btn.btn-danger — удаление в корзине и в AdminProductRow
- **Notification** — все разделы (здесь #cart-message/#cart-warning)

## tz9-04-bank-history-1440.png (1440×900)

**Состояние:** Банк control-A + вход: BankAccountCard Debit (350 ₽) и Credit (лимит 30 000 ₽, долг 1 650 ₽, доступно 28 350 ₽); формы #topup-form/#credit-transfer-form/#repay-form; история — 2 TransactionRow (PAYMENT_DEBIT №1, PAYMENT_CREDIT №2)

**Компоненты:** BankAccountCard x2 (.bank-card.debit-card/.credit-card, #bank-debit, #bank-limit, #bank-debt, #bank-available); TransactionRow x2 (.bank-history-item, .bank-history-head/.bank-history-number/.bank-history-type/.bank-history-amount, .bank-history-meta); FormField (#topup-amount, #credit-transfer-amount, #repay-amount в label.field); Button (submit plain/primary: Пополнить, Перевести, Погасить); Notification (#bank-message, #topup-message, #credit-transfer-message, #repay-message); EmptyState («Операций пока нет»); Header/Navigation/Footer

**Повторное использование:**
- **BankAccountCard** — банк (2 экземпляра: Debit/Credit); id-значения обновляет renderBankPage
- **TransactionRow** — банк (история операций в обратном порядке)
- **FormField** — кабинет (.field), чекаут, банк (3 формы), админка (товар/категории/фильтры), фильтр цены каталога
- **StatusBadge/Notification/Button** — общие роли — история/админка/кабинет/корзина и т. д.

## tz9-05-admin-analytics-1440.png (1440×900)

**Состояние:** Админ-режим (control-A + вход), вкладка «Аналитика»: 8 MetricCard (9 активных, 0 архивных, 3 заказа, 2 оплачено, 1 не оплачено, продажи 11 150 ₽, средний чек 5 575 ₽, 4 единицы) и топ-5 — 3 строки (ID 7 Наушники, ID 2 Футболка, ID 9 Кружка)

**Компоненты:** MetricCard x8 (.analytics-card, .analytics-label, strong#analytics-*, 3 accent); Notification (#analytics-message, скрыт); EmptyState («Продаж пока нет» — пустой профиль); Button (admin-tab «Аналитика», #admin-exit); AdminPage-вкладки и оболочка Header/Navigation/Footer

**Повторное использование:**
- **MetricCard** — админка → вкладка «Аналитика» (8 карточек); значения обновляет renderAnalytics через drawAnalytics
- **StatusBadge** — история (.order-status, .stage-badge), админ-заказы (.stage-badge), админ-товары (.state-badge)
- **Notification** — аналитика (#analytics-message), а также кабинет/банк/админка/чекаут/история/корзина/оболочка
- **Button** — вкладки .admin-tab и все действия разделов

## tz9-06-mobile-375.png (375×812)

**Состояние:** Каталог control-A + вход на 375×812: мобильная навигация (.app-bar + nav), 9 ProductCard в 1 колонку, промо, фильтры; горизонтального скролла нет (scrollWidth 375 ≤ 375)

**Компоненты:** Header (app-bar, #home, .nav-button[data-view=catalog], #search-form, Navigation 6 кнопок, #cart-badge, #auth-status); ProductCard x9 (.card, .product-link, .quick); Button; EmptyState; ProductDialog; Notification; Footer

**Повторное использование:**
- **Header/Navigation** — все разделы (одна шапка ui.js); на 375 — компактная раскладка .app-bar и nav
- **ProductCard** — каталог; одинаковые на 375/768/1440 (1/2/4 колонки CSS ТЗ8)
- **Button/Notification/StatusBadge/EmptyState** — общие роли — каталог, корзина, кабинет, чекаут, история, банк, админка, аналитика
