import { el } from "../components/dom.js";
import { createButton } from "../components/button.js";
import { createNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { priceText } from "../format.js";

let checkoutItems = null;
let checkoutTotal = null;

function pickAction(actions, name) {
    if (actions === null || actions === undefined) {
        return undefined;
    }

    if (typeof actions[name] === "function") {
        return actions[name];
    }

    return undefined;
}

function runAction(actions, name) {
    const handler = pickAction(actions, name);

    if (handler !== undefined) {
        handler();
    }
}

function createPaymentOption(value, title, text) {
    const option = el("label", "payment-option", "");
    const input = document.createElement("input");
    input.setAttribute("type", "radio");
    input.setAttribute("name", "payment");
    input.setAttribute("value", value);
    option.appendChild(input);

    const label = el("span", "", "");
    label.appendChild(el("strong", "", title));
    label.appendChild(document.createTextNode(text));
    option.appendChild(label);

    return option;
}

export function mountCheckoutPage(actions) {
    const root = el("section", "view", "");
    root.id = "view-checkout";
    root.hidden = true;

    const panel = el("section", "panel checkout-panel", "");
    panel.appendChild(el("h2", "", "Оформление заказа"));

    const grid = el("div", "checkout-grid", "");

    const summary = el("div", "checkout-summary", "");
    summary.appendChild(el("h3", "", "Состав заказа"));

    const items = el("div", "", "");
    items.id = "checkout-items";
    summary.appendChild(items);

    const totalLine = el("p", "checkout-total", "Итого: ");
    const totalValue = el("strong", "", "0 ₽");
    totalValue.id = "checkout-total-value";
    totalLine.appendChild(totalValue);
    summary.appendChild(totalLine);

    summary.appendChild(el("p", "note",
        "После подтверждения откроется раздел «Заказы». Там нажмите «Оплатить»."));
    grid.appendChild(summary);

    const form = document.createElement("form");
    form.id = "checkout-form";
    form.setAttribute("novalidate", "");
    form.appendChild(createFormField({
        label: "Имя получателя",
        id: "checkout-name",
        type: "text",
        autocomplete: "name",
        placeholder: "Алексей"
    }));
    form.appendChild(createFormField({
        label: "Адрес доставки",
        id: "checkout-address",
        type: "text",
        autocomplete: "street-address",
        placeholder: "Учебная, 10"
    }));

    const payment = el("fieldset", "payment", "");
    payment.appendChild(el("legend", "", "Способ оплаты"));
    payment.appendChild(createPaymentOption("Debit", "Debit", " — за собственные средства"));
    payment.appendChild(createPaymentOption("Credit", "Credit",
        " — в кредит с разовой надбавкой 10%"));
    form.appendChild(payment);

    form.appendChild(createNotification({ id: "checkout-message" }));

    const actionsRow = el("div", "row checkout-actions", "");
    actionsRow.appendChild(createButton({
        text: "Подтвердить заказ",
        variant: "plain",
        className: "primary",
        type: "submit"
    }, null));
    actionsRow.appendChild(createButton({
        id: "back-to-cart",
        text: "Назад в корзину",
        variant: "plain",
        type: "button"
    }, function () {
        runAction(actions, "onBackToCart");
    }));
    form.appendChild(actionsRow);
    grid.appendChild(form);
    panel.appendChild(grid);
    root.appendChild(panel);

    checkoutItems = items;
    checkoutTotal = totalValue;

    return root;
}

export function renderCheckoutPage(view) {
    if (checkoutItems === null || checkoutTotal === null) {
        return;
    }

    checkoutItems.replaceChildren();

    if (view.empty === true) {
        checkoutItems.appendChild(createEmptyState({ tag: "p", text: "Корзина пуста" }));
        checkoutTotal.textContent = priceText(0);
        return;
    }

    const lines = Array.isArray(view.lines) ? view.lines : [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const row = el("div", "checkout-item", "");
        row.appendChild(el("span", "checkout-item-name", line.name + " × " + line.quantity));
        row.appendChild(el("span", "checkout-item-sum", priceText(line.sum)));
        checkoutItems.appendChild(row);
    }

    checkoutTotal.textContent = priceText(view.total);
}
