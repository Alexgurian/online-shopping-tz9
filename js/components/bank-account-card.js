import { el } from "./dom.js";
import { priceText } from "../format.js";

function textValue(value) {
    if (value === undefined || value === null) {
        return "";
    }
    return String(value);
}

function numberValue(value) {
    if (value === undefined || value === null) {
        return 0;
    }
    return value;
}

function createBankRow(label, id, text) {
    const row = el("div", "bank-row");
    row.appendChild(el("span", "", label));
    const strong = el("strong", "", text);
    if (id !== "" && id !== null && id !== undefined) {
        strong.id = String(id);
    }
    row.appendChild(strong);
    return row;
}

function createDebitCard(data, ids) {
    const card = document.createElement("article");
    card.className = "bank-card debit-card";
    card.appendChild(el("p", "bank-kicker", textValue(data.title)));
    const balance = el("p", "bank-value", priceText(numberValue(data.balance)));
    if (ids.balance !== "" && ids.balance !== null && ids.balance !== undefined) {
        balance.id = String(ids.balance);
    }
    card.appendChild(balance);
    card.appendChild(el("p", "bank-note", textValue(data.note)));
    return card;
}

function createCreditCard(data, ids) {
    const card = document.createElement("article");
    card.className = "bank-card credit-card";
    card.appendChild(el("p", "bank-kicker", textValue(data.title)));
    const rows = el("div", "bank-rows");
    rows.appendChild(createBankRow("Лимит", ids.limit, priceText(numberValue(data.limit))));
    rows.appendChild(createBankRow("Долг", ids.debt, priceText(numberValue(data.debt))));
    rows.appendChild(createBankRow("Доступно", ids.available, priceText(numberValue(data.available))));
    card.appendChild(rows);
    card.appendChild(el("p", "bank-note", textValue(data.note)));
    return card;
}

export function createBankAccountCard(props) {
    const data = props && typeof props === "object" ? props : {};
    const ids = data.ids && typeof data.ids === "object" ? data.ids : {};
    if (data.kind === "credit") {
        return createCreditCard(data, ids);
    }
    return createDebitCard(data, ids);
}
