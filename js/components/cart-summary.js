import { el } from "./dom.js";
import { createButton } from "./button.js";
import { createNotification } from "./notification.js";
import { priceText } from "../format.js";

export function createCartSummary(props, actions) {
    const options = props === null || props === undefined ? {} : props;
    const positions = options.positions === undefined || options.positions === null ? 0 : options.positions;
    const units = options.units === undefined || options.units === null ? 0 : options.units;
    const total = options.total === undefined || options.total === null ? 0 : options.total;
    const empty = options.empty === true;
    const loggedIn = options.loggedIn === true;
    const root = el("div", "cart-summary", "");

    const totals = el("div", "totals", "");
    totals.hidden = empty;
    const positionsNode = el("span", "", "Позиций: " + positions);
    positionsNode.id = "cart-positions";
    totals.appendChild(positionsNode);

    const unitsNode = el("span", "", "Единиц: " + units);
    unitsNode.id = "cart-units";
    totals.appendChild(unitsNode);

    const totalNode = el("span", "total-sum", "Итого: " + priceText(total));
    totalNode.id = "cart-total";
    totals.appendChild(totalNode);
    root.appendChild(totals);

    root.appendChild(createNotification({id: "cart-message", text: ""}));

    const row = el("div", "cart-actions-row", "");

    const clearButton = createButton({
        id: "clear-cart",
        text: "Очистить корзину",
        variant: "plain",
        type: "button"
    }, function () {
        if (actions && typeof actions.onClear === "function") {
            actions.onClear();
        }
    });
    clearButton.hidden = empty;
    row.appendChild(clearButton);

    const checkoutButton = createButton({
        id: "checkout-button",
        text: loggedIn ? "Оформить заказ" : "Войти и оформить",
        variant: "plain",
        className: "primary",
        type: "button",
        disabled: options.canCheckout === false
    }, function () {
        if (actions && typeof actions.onCheckout === "function") {
            actions.onCheckout();
        }
    });
    checkoutButton.hidden = empty;
    row.appendChild(checkoutButton);

    root.appendChild(row);

    return root;
}
