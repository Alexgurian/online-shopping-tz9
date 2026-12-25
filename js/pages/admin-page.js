import { el } from "../components/dom.js";
import { createButton } from "../components/button.js";
import { createNotification, updateNotification } from "../components/notification.js";
import { createFormField } from "../components/form-field.js";
import { createEmptyState } from "../components/empty-state.js";
import { createAdminProductRow } from "../components/admin-product-row.js";
import { createOrderCard } from "../components/order-card.js";
import { mountAnalyticsSection, renderAnalytics } from "./analytics-page.js";

function callAction(actions, name) {
    if (actions !== null && actions !== undefined && typeof actions[name] === "function") {
        actions[name]();
    }
}

function setMessage(selector, text, ok) {
    const node = document.querySelector(selector);

    if (node === null) {
        return;
    }

    const value = text === undefined || text === null ? "" : String(text);
    updateNotification(node, { text: value, type: ok === true ? "success" : "error" });
}

function buildLock(actions) {
    const lock = el("section", "panel", "");
    lock.id = "admin-lock";
    lock.appendChild(el("h2", "", "Панель администратора"));
    lock.appendChild(createNotification({ id: "admin-lock-message" }));
    lock.appendChild(createButton({
        id: "admin-lock-button",
        text: "Личный кабинет",
        variant: "plain",
        type: "button"
    }, function () {
        callAction(actions, "onAdminLock");
    }));
    return lock;
}

function createAdminTab(tab, label, actions) {
    return createButton({
        text: label,
        variant: "plain",
        className: tab === "products" ? "admin-tab active" : "admin-tab",
        type: "button",
        data: { "admin-tab": tab }
    }, function () {
        if (actions !== null && actions !== undefined && typeof actions.onAdminTab === "function") {
            actions.onAdminTab(tab);
        }
    });
}

function buildTop(actions) {
    const top = el("section", "panel admin-top", "");
    top.appendChild(el("h2", "", "Панель администратора"));
    top.appendChild(el("p", "note",
        "Учебный режим администратора: отдельные пароли и роли не используются. Выход и перезагрузка страницы выключают режим — для возврата войдите и включите его снова."));

    const tabs = el("div", "row admin-tabs", "");
    const defs = [
        ["products", "Товары"],
        ["categories", "Категории"],
        ["orders", "Заказы"],
        ["analytics", "Аналитика"]
    ];

    for (let i = 0; i < defs.length; i++) {
        tabs.appendChild(createAdminTab(defs[i][0], defs[i][1], actions));
    }

    top.appendChild(tabs);

    const topActions = el("div", "row admin-top-actions", "");
    topActions.appendChild(createButton({
        id: "admin-exit",
        text: "Выйти из режима администратора",
        variant: "plain",
        type: "button"
    }, function () {
        callAction(actions, "onAdminExit");
    }));
    top.appendChild(topActions);

    return top;
}

function buildProductsTable() {
    const wrap = el("div", "admin-table-wrap", "");
    wrap.id = "products-table-wrap";

    const table = el("table", "admin-table", "");
    table.id = "products-table";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const headers = ["ID", "Название", "Категория", "Цена", "Состояние", "Действия"];

    for (let i = 0; i < headers.length; i++) {
        const th = document.createElement("th");
        th.textContent = headers[i];
        headRow.appendChild(th);
    }

    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    tbody.id = "products-body";
    table.appendChild(tbody);

    wrap.appendChild(table);
    return wrap;
}

function buildProductForm() {
    const form = document.createElement("form");
    form.id = "product-form";
    form.className = "admin-form";
    form.setAttribute("novalidate", "");

    const grid = el("div", "admin-form-grid", "");
    grid.appendChild(createFormField({
        label: "Название",
        id: "product-name",
        type: "text",
        placeholder: "например, Мышь"
    }));
    grid.appendChild(createFormField({
        label: "Категория",
        id: "product-category",
        options: []
    }));
    grid.appendChild(createFormField({
        label: "Цена, ₽",
        id: "product-price",
        type: "text",
        inputmode: "numeric",
        placeholder: "1200"
    }));
    form.appendChild(grid);

    const actionsRow = el("div", "row admin-form-actions", "");
    actionsRow.appendChild(createButton({
        text: "Сохранить товар",
        variant: "plain",
        className: "primary",
        type: "submit"
    }));
    form.appendChild(actionsRow);

    return form;
}

function buildProductsSection(actions) {
    const section = el("section", "panel admin-section", "");
    section.id = "admin-section-products";
    section.appendChild(el("h2", "", "Товары"));

    const summary = el("p", "admin-summary", "");
    summary.id = "products-summary";
    section.appendChild(summary);
    section.appendChild(createNotification({ id: "products-message" }));

    section.appendChild(buildProductsTable());

    const block = el("div", "admin-form-block", "");
    const title = el("h3", "", "Новый товар");
    title.id = "product-form-title";
    block.appendChild(title);
    const editingId = el("p", "admin-edit-id", "");
    editingId.id = "product-editing-id";
    block.appendChild(editingId);

    const idRow = el("div", "row admin-id-row", "");
    idRow.appendChild(createFormField({
        label: "ID товара для изменения",
        id: "product-edit-id",
        type: "text",
        inputmode: "numeric",
        placeholder: "например, 2"
    }));
    idRow.appendChild(createButton({
        id: "product-edit-by-id",
        text: "Изменить по ID",
        variant: "plain",
        type: "button"
    }, function () {
        callAction(actions, "onProductEditById");
    }));
    idRow.appendChild(createButton({
        id: "product-new",
        text: "Новый товар",
        variant: "plain",
        type: "button"
    }, function () {
        callAction(actions, "onProductNew");
    }));
    block.appendChild(idRow);

    block.appendChild(buildProductForm());
    section.appendChild(block);

    return section;
}

function buildCategoriesSection() {
    const section = el("section", "panel admin-section", "");
    section.id = "admin-section-categories";
    section.hidden = true;
    section.appendChild(el("h2", "", "Категории"));
    section.appendChild(createNotification({ id: "categories-message" }));

    const form = document.createElement("form");
    form.id = "category-add-form";
    form.className = "admin-inline-form";
    form.setAttribute("novalidate", "");
    form.appendChild(createFormField({
        label: "Новая категория",
        id: "category-new-name",
        type: "text",
        placeholder: "например, Аксессуары"
    }));
    form.appendChild(createButton({
        text: "Добавить категорию",
        variant: "plain",
        className: "primary",
        type: "submit"
    }));
    section.appendChild(form);

    const list = el("div", "categories-list", "");
    list.id = "categories-list";
    section.appendChild(list);

    return section;
}

function buildOrdersSection() {
    const section = el("section", "panel admin-section", "");
    section.id = "admin-section-orders";
    section.hidden = true;
    section.appendChild(el("h2", "", "Заказы"));

    const filters = el("div", "row orders-filters", "");
    filters.appendChild(createFormField({
        label: "Оплата",
        id: "orders-filter-payment",
        options: [
            { value: "all", text: "Все" },
            { value: "paid", text: "Оплаченные" },
            { value: "unpaid", text: "Неоплаченные" }
        ]
    }));
    filters.appendChild(createFormField({
        label: "Стадия обработки",
        id: "orders-filter-stage",
        options: [
            { value: "all", text: "Все стадии" },
            { value: "NEW", text: "NEW — новый" },
            { value: "PROCESSING", text: "PROCESSING — в обработке" },
            { value: "SHIPPED", text: "SHIPPED — отправлен" },
            { value: "COMPLETED", text: "COMPLETED — завершён" }
        ]
    }));
    section.appendChild(filters);

    section.appendChild(createNotification({ id: "orders-message" }));

    const list = el("div", "admin-orders-list", "");
    list.id = "admin-orders-list";
    section.appendChild(list);

    return section;
}

export function mountAdminPage(actions) {
    const root = document.createElement("section");
    root.className = "view";
    root.id = "view-admin";
    root.hidden = true;

    root.appendChild(buildLock(actions));

    const app = document.createElement("div");
    app.id = "admin-app";
    app.hidden = true;
    app.appendChild(buildTop(actions));
    app.appendChild(buildProductsSection(actions));
    app.appendChild(buildCategoriesSection());
    app.appendChild(buildOrdersSection());
    app.appendChild(mountAnalyticsSection(actions));
    root.appendChild(app);

    return root;
}

function applyAdminTab(tabName) {
    const tabs = document.querySelectorAll(".admin-tab");

    for (let i = 0; i < tabs.length; i++) {
        if (tabs[i].getAttribute("data-admin-tab") === tabName) {
            tabs[i].classList.add("active");
        } else {
            tabs[i].classList.remove("active");
        }
    }

    const names = ["products", "categories", "orders", "analytics"];

    for (let i = 0; i < names.length; i++) {
        const section = document.querySelector("#admin-section-" + names[i]);

        if (section !== null) {
            section.hidden = names[i] !== tabName;
        }
    }
}

export function renderAdminShell(view) {
    if (view === null || view === undefined || typeof view !== "object") {
        return;
    }

    const lock = document.querySelector("#admin-lock");
    const app = document.querySelector("#admin-app");

    if (lock === null || app === null) {
        return;
    }

    const allowed = view.allowed === true;
    lock.hidden = allowed;
    app.hidden = !allowed;

    if (!allowed) {
        const message = document.querySelector("#admin-lock-message");

        if (message !== null) {
            message.textContent = view.lockMessage === undefined || view.lockMessage === null
                ? ""
                : String(view.lockMessage);
        }

        return;
    }

    applyAdminTab(view.tab);
}

export function renderAdminProducts(view, actions) {
    if (view === null || view === undefined || typeof view !== "object") {
        return;
    }

    const body = document.querySelector("#products-body");
    const wrap = document.querySelector("#products-table-wrap");
    const summary = document.querySelector("#products-summary");

    if (body === null) {
        return;
    }

    body.replaceChildren();

    if (view.available !== true) {
        if (wrap !== null) {
            wrap.hidden = true;
        }

        if (summary !== null) {
            summary.textContent = "";
        }

        setMessage("#products-message", view.error, false);
        return;
    }

    if (wrap !== null) {
        wrap.hidden = false;
    }

    const rows = Array.isArray(view.rows) ? view.rows : [];
    const rowActions = {
        onEdit: actions !== null && actions !== undefined ? actions.onProductEdit : null,
        onToggleArchive: actions !== null && actions !== undefined ? actions.onProductToggleArchive : null,
        onDelete: actions !== null && actions !== undefined ? actions.onProductDelete : null
    };
    const nodes = [];

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        nodes.push(createAdminProductRow({
            id: row.id,
            name: row.name,
            category: row.category,
            price: row.price,
            archived: row.isArchived === true
        }, rowActions));
    }

    body.replaceChildren(...nodes);

    if (summary !== null) {
        summary.textContent = view.summary === undefined || view.summary === null ? "" : String(view.summary);
    }
}

function createCategoryRow(category, actions) {
    const row = el("div", "category-row", "");
    const input = document.createElement("input");
    input.setAttribute("type", "text");
    input.className = "category-name-input";
    input.value = category.name;
    input.setAttribute("aria-label", "Название категории " + category.name);
    row.appendChild(input);

    row.appendChild(el("span", "category-count",
        "товаров: " + category.count + " (с архивными)"));

    row.appendChild(createButton({
        text: "Переименовать",
        variant: "secondary",
        size: "sm",
        className: "small-button",
        data: { action: "rename", category: category.name }
    }, function () {
        if (actions !== null && actions !== undefined && typeof actions.onCategoryAction === "function") {
            actions.onCategoryAction("rename", category.name, input.value);
        }
    }));

    row.appendChild(createButton({
        text: "Удалить",
        variant: "danger",
        size: "sm",
        className: "small-button danger",
        data: { action: "delete", category: category.name }
    }, function () {
        if (actions !== null && actions !== undefined && typeof actions.onCategoryAction === "function") {
            actions.onCategoryAction("delete", category.name, "");
        }
    }));

    return row;
}

export function renderAdminCategories(view, actions) {
    if (view === null || view === undefined || typeof view !== "object") {
        return;
    }

    const list = document.querySelector("#categories-list");

    if (list === null) {
        return;
    }

    list.replaceChildren();

    if (view.available !== true) {
        setMessage("#categories-message", view.error, false);
        return;
    }

    const categories = Array.isArray(view.categories) ? view.categories : [];

    if (categories.length === 0) {
        list.appendChild(createEmptyState({ tag: "p", text: "Категорий пока нет" }));
        return;
    }

    const nodes = [];

    for (let i = 0; i < categories.length; i++) {
        nodes.push(createCategoryRow(categories[i], actions));
    }

    list.replaceChildren(...nodes);
}

function buildAdminOrderProps(card) {
    const order = card.order;
    return {
        variant: "admin",
        id: order.id,
        createdAt: order.createdAt,
        items: order.items,
        total: order.total,
        paymentMethod: order.paymentMethod,
        userEmail: order.userEmail,
        paid: card.paid === true,
        paymentStatus: card.status,
        stage: card.stage,
        stageError: card.stage === "" || card.stageError === true ||
            (typeof card.stageError === "string" && card.stageError !== ""),
        stageNextStatus: card.nextStatus,
        stageNextTitle: card.nextTitle,
        stageNote: card.note
    };
}

export function renderAdminOrders(view, actions) {
    if (view === null || view === undefined || typeof view !== "object") {
        return;
    }

    const list = document.querySelector("#admin-orders-list");

    if (list === null) {
        return;
    }

    list.replaceChildren();
    setMessage("#orders-message", view.errorText, false);

    if (view.unavailable === true) {
        list.appendChild(createEmptyState({
            tag: "p",
            text: "Список заказов недоступен из-за ошибки данных"
        }));
        return;
    }

    const cards = Array.isArray(view.cards) ? view.cards : [];

    if (cards.length === 0) {
        list.appendChild(createEmptyState({ tag: "p", text: "Заказов не найдено" }));
        return;
    }

    const cardActions = {
        onStage: actions !== null && actions !== undefined ? actions.onOrderStage : null
    };
    const nodes = [];

    for (let i = 0; i < cards.length; i++) {
        nodes.push(createOrderCard(buildAdminOrderProps(cards[i]), cardActions));
    }

    list.replaceChildren(...nodes);
}

export function renderProductForm(view) {
    if (view === null || view === undefined || typeof view !== "object") {
        return;
    }

    const title = document.querySelector("#product-form-title");

    if (title !== null) {
        title.textContent = view.title;
    }

    const editingId = document.querySelector("#product-editing-id");

    if (editingId !== null) {
        editingId.textContent = view.editingNote;
    }

    const select = document.querySelector("#product-category");
    const categories = Array.isArray(view.categories) ? view.categories : [];

    if (select !== null && categories.length > 0) {
        select.replaceChildren();

        for (let i = 0; i < categories.length; i++) {
            const option = document.createElement("option");
            option.value = categories[i];
            option.textContent = categories[i];
            select.appendChild(option);
        }

        select.value = view.category;
    }

    const name = document.querySelector("#product-name");

    if (name !== null) {
        name.value = view.name;
    }

    const price = document.querySelector("#product-price");

    if (price !== null) {
        price.value = view.price;
    }
}

export function renderProductCategorySelect(view) {
    if (view === null || view === undefined || typeof view !== "object") {
        return;
    }

    const select = document.querySelector("#product-category");

    if (select === null) {
        return;
    }

    select.replaceChildren();

    const options = Array.isArray(view.options) ? view.options : [];

    if (options.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = view.placeholder;
        select.appendChild(option);
        return;
    }

    for (let i = 0; i < options.length; i++) {
        const option = document.createElement("option");
        option.value = options[i];
        option.textContent = options[i];
        select.appendChild(option);
    }

    select.value = view.value;
}
