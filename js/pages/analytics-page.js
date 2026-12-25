import { el } from "../components/dom.js";
import { createNotification, updateNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createMetricCard } from "../components/metric-card.js";
import { priceText, formatAverage } from "../format.js";

function buildGrid() {
    const grid = el("div", "analytics-grid", "");
    grid.appendChild(createMetricCard({ id: "analytics-active", label: "Активные товары", value: "0" }));
    grid.appendChild(createMetricCard({ id: "analytics-archived", label: "Архивные товары", value: "0" }));
    grid.appendChild(createMetricCard({ id: "analytics-total-orders", label: "Всего заказов", value: "0" }));
    grid.appendChild(createMetricCard({ id: "analytics-paid", label: "Оплаченные заказы", value: "0" }));
    grid.appendChild(createMetricCard({ id: "analytics-unpaid", label: "Неоплаченные заказы", value: "0" }));
    grid.appendChild(createMetricCard({ id: "analytics-sales", label: "Сумма продаж", value: "0 ₽", accent: true }));
    grid.appendChild(createMetricCard({ id: "analytics-average", label: "Средний чек", value: "0 ₽", accent: true }));
    grid.appendChild(createMetricCard({ id: "analytics-units", label: "Продано единиц", value: "0", accent: true }));
    return grid;
}

function buildRating() {
    const rating = el("div", "analytics-rating", "");
    rating.appendChild(el("h3", "", "Популярные товары — топ-5"));
    rating.appendChild(el("p", "note",
        "Считается по снимкам позиций оплаченных заказов: количество по убыванию, при равенстве — productId по возрастанию. Архивные товары и старые цены из заказов сохраняются в истории продаж."));
    const top = el("div", "analytics-top", "");
    top.id = "analytics-top";
    rating.appendChild(top);
    return rating;
}

export function mountAnalyticsSection(actions) {
    const section = el("section", "panel admin-section", "");
    section.id = "admin-section-analytics";
    section.hidden = true;
    section.appendChild(el("h2", "", "Аналитика"));
    section.appendChild(createNotification({ id: "analytics-message", hidden: true }));

    const content = document.createElement("div");
    content.id = "analytics-content";
    content.appendChild(buildGrid());
    content.appendChild(buildRating());
    section.appendChild(content);

    return section;
}

function setText(selector, text) {
    const node = document.querySelector(selector);

    if (node !== null) {
        node.textContent = text;
    }
}

function buildTopRow(place, product) {
    const row = el("div", "analytics-top-row", "");
    row.appendChild(el("span", "analytics-top-place", String(place)));
    row.appendChild(el("span", "analytics-top-id", "ID " + product.productId));
    row.appendChild(el("span", "analytics-top-name", product.name));
    row.appendChild(el("span", "analytics-top-qty", product.quantity + " шт."));
    return row;
}

function renderTop(top) {
    const box = document.querySelector("#analytics-top");

    if (box === null) {
        return;
    }

    const list = Array.isArray(top) ? top : [];

    if (list.length === 0) {
        box.replaceChildren(createEmptyState({ tag: "p", text: "Продаж пока нет" }));
        return;
    }

    const rows = [];

    for (let i = 0; i < list.length; i++) {
        rows.push(buildTopRow(i + 1, list[i]));
    }

    box.replaceChildren(...rows);
}

export function renderAnalytics(result) {
    if (result === null || result === undefined || typeof result !== "object") {
        return;
    }

    const message = document.querySelector("#analytics-message");
    const content = document.querySelector("#analytics-content");

    if (message === null || content === null) {
        return;
    }

    if (result.error !== "") {
        updateNotification(message, { text: result.error, type: "error", hidden: false });
        content.hidden = true;
        return;
    }

    message.hidden = true;
    message.textContent = "";
    content.hidden = false;

    const data = result.data;

    if (data === null || data === undefined || typeof data !== "object") {
        return;
    }

    setText("#analytics-active", String(data.activeProducts));
    setText("#analytics-archived", String(data.archivedProducts));
    setText("#analytics-total-orders", String(data.totalOrders));
    setText("#analytics-paid", String(data.paidOrders));
    setText("#analytics-unpaid", String(data.unpaidOrders));
    setText("#analytics-sales", priceText(data.salesSum));
    setText("#analytics-average", formatAverage(data.averageOrder));
    setText("#analytics-units", String(data.soldUnits));

    renderTop(data.top);
}
