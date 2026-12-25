import { el } from "./dom.js";
import { bankTypeTitle, formatOrderDate, priceText } from "../format.js";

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

export function createTransactionRow(props) {
    const data = props && typeof props === "object" ? props : {};
    const id = textValue(data.id);
    const type = textValue(data.type);
    const createdAt = data.createdAt === undefined || data.createdAt === null ? "" : data.createdAt;
    const orderId = data.orderId;
    const row = el("div", "bank-history-item");
    const head = el("div", "bank-history-head");
    head.appendChild(el("strong", "bank-history-number", "№" + id));
    head.appendChild(el("span", "bank-history-type", type + " · " + bankTypeTitle(type)));
    head.appendChild(el("span", "bank-history-amount", priceText(numberValue(data.amount))));
    row.appendChild(head);
    let meta = formatOrderDate(createdAt) + " • проценты: " + priceText(numberValue(data.interest));
    if (orderId !== null && orderId !== undefined) {
        meta += " • заказ №" + orderId;
    }
    meta += " • Debit: " + priceText(numberValue(data.debitAfter)) +
        " • долг: " + priceText(numberValue(data.debtAfter));
    row.appendChild(el("p", "bank-history-meta", meta));
    return row;
}
