import { el } from "../components/dom.js";
import { createButton } from "../components/button.js";
import { createNotification } from "../components/notification.js";
import { createFormField } from "../components/form-field.js";
import { createBankAccountCard } from "../components/bank-account-card.js";
import { createTransactionRow } from "../components/transaction-row.js";
import { createEmptyState } from "../components/empty-state.js";
import { priceText } from "../format.js";

function callAction(actions, name) {
    if (actions !== null && actions !== undefined && typeof actions[name] === "function") {
        actions[name]();
    }
}

function buildGuest(actions) {
    const guest = el("div", "bank-guest", "");
    guest.id = "bank-login";
    guest.hidden = true;
    guest.appendChild(el("p", "", "Войдите в личный кабинет, чтобы открыть счета и выполнять операции."));
    guest.appendChild(createButton({
        id: "bank-login-button",
        text: "Войти",
        variant: "plain",
        className: "primary",
        type: "button"
    }, function () {
        callAction(actions, "onBankLogin");
    }));
    return guest;
}

function buildTopupForm() {
    const form = document.createElement("form");
    form.id = "topup-form";
    form.className = "bank-form";
    form.setAttribute("novalidate", "");
    form.appendChild(el("h3", "", "Пополнить Debit"));
    form.appendChild(createFormField({
        label: "Сумма, ₽",
        id: "topup-amount",
        type: "text",
        inputmode: "numeric",
        placeholder: "5000"
    }));
    form.appendChild(createButton({
        text: "Пополнить",
        variant: "plain",
        className: "primary wide",
        type: "submit"
    }));
    form.appendChild(createNotification({ id: "topup-message" }));
    return form;
}

function buildCreditTransferForm() {
    const form = document.createElement("form");
    form.id = "credit-transfer-form";
    form.className = "bank-form";
    form.setAttribute("novalidate", "");
    form.appendChild(el("h3", "", "Credit → Debit"));
    form.appendChild(createFormField({
        label: "Сумма перевода, ₽",
        id: "credit-transfer-amount",
        type: "text",
        inputmode: "numeric",
        placeholder: "2000"
    }));
    form.appendChild(createButton({
        text: "Перевести",
        variant: "plain",
        className: "wide",
        type: "submit"
    }));
    form.appendChild(createNotification({ id: "credit-transfer-message" }));
    form.appendChild(el("p", "note",
        "Разово 10% от суммы, округление до целого рубля. Проценты сразу входят в долг."));
    return form;
}

function buildRepayForm() {
    const form = document.createElement("form");
    form.id = "repay-form";
    form.className = "bank-form";
    form.setAttribute("novalidate", "");
    form.appendChild(el("h3", "", "Debit → Credit"));
    form.appendChild(createFormField({
        label: "Сумма погашения, ₽",
        id: "repay-amount",
        type: "text",
        inputmode: "numeric",
        placeholder: "1000"
    }));
    form.appendChild(createButton({
        text: "Погасить",
        variant: "plain",
        className: "wide",
        type: "submit"
    }));
    form.appendChild(createNotification({ id: "repay-message" }));
    form.appendChild(el("p", "note",
        "Погашение уменьшает Debit и долг на одну сумму, новые проценты не начисляются."));
    return form;
}

function buildForms() {
    const wrap = el("div", "bank-forms", "");
    wrap.appendChild(buildTopupForm());
    wrap.appendChild(buildCreditTransferForm());
    wrap.appendChild(buildRepayForm());
    return wrap;
}

function buildContent() {
    const content = document.createElement("div");
    content.id = "bank-content";
    content.hidden = true;

    const grid = el("div", "bank-grid", "");
    grid.appendChild(createBankAccountCard({
        kind: "debit",
        title: "Debit Account",
        note: "Собственные средства. Пополнение увеличивает только Debit.",
        balance: 0,
        ids: { balance: "bank-debit" }
    }));
    grid.appendChild(createBankAccountCard({
        kind: "credit",
        title: "Credit Account",
        note: "Доступный кредит = лимит − долг. Новое использование кредита добавляет 10% к долгу.",
        limit: 0,
        debt: 0,
        available: 0,
        ids: { limit: "bank-limit", debt: "bank-debt", available: "bank-available" }
    }));
    content.appendChild(grid);
    content.appendChild(buildForms());

    const historyWrap = el("div", "bank-history-wrap", "");
    historyWrap.appendChild(el("h3", "", "История операций"));
    const history = document.createElement("div");
    history.id = "bank-history";
    historyWrap.appendChild(history);
    content.appendChild(historyWrap);

    return content;
}

export function mountBankPage(actions) {
    const root = document.createElement("section");
    root.className = "view";
    root.id = "view-bank";
    root.hidden = true;

    const panel = el("section", "panel", "");
    panel.appendChild(el("h2", "", "Банк"));
    panel.appendChild(createNotification({ id: "bank-message", hidden: true }));
    panel.appendChild(buildGuest(actions));
    panel.appendChild(buildContent());
    root.appendChild(panel);

    return root;
}

function setText(selector, text) {
    const node = document.querySelector(selector);

    if (node !== null) {
        node.textContent = text;
    }
}

function renderHistory(transactions) {
    const history = document.querySelector("#bank-history");

    if (history === null) {
        return;
    }

    const list = Array.isArray(transactions) ? transactions : [];

    if (list.length === 0) {
        history.replaceChildren(createEmptyState({ tag: "p", text: "Операций пока нет" }));
        return;
    }

    const rows = [];

    for (let i = list.length - 1; i >= 0; i--) {
        rows.push(createTransactionRow(list[i]));
    }

    history.replaceChildren(...rows);
}

export function renderBankPage(view) {
    if (view === null || view === undefined || typeof view !== "object") {
        return;
    }

    const login = document.querySelector("#bank-login");
    const content = document.querySelector("#bank-content");
    const message = document.querySelector("#bank-message");

    if (login === null || content === null || message === null) {
        return;
    }

    if (view.loggedIn !== true) {
        login.hidden = false;
        content.hidden = true;
        message.hidden = true;
        return;
    }

    if (view.available !== true) {
        login.hidden = true;
        content.hidden = true;
        message.hidden = false;
        message.textContent = view.message === undefined || view.message === null ? "" : String(view.message);
        return;
    }

    login.hidden = true;
    message.hidden = true;
    content.hidden = false;

    setText("#bank-debit", priceText(view.debit));
    setText("#bank-limit", priceText(view.limit));
    setText("#bank-debt", priceText(view.debt));
    setText("#bank-available", priceText(view.availableCredit));

    renderHistory(view.transactions);
}
