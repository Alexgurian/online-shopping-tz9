import { el, productPhoto } from "./dom.js";
import { createButton } from "./button.js";
import { priceText } from "../format.js";

export function createCartItem(props, actions) {
    const options = props === null || props === undefined ? {} : props;
    const id = options.id;
    const price = options.price === undefined || options.price === null ? 0 : options.price;
    const quantity = options.quantity === undefined || options.quantity === null ? 0 : options.quantity;
    const sum = options.sum === undefined || options.sum === null ? 0 : options.sum;
    const missing = options.missing === true;
    const archived = options.archived === true;
    const unavailable = missing || archived;
    const row = el("div", unavailable ? "cart-row unavailable" : "cart-row", "");
    row.setAttribute("data-id", String(id));

    const info = el("div", "cart-info", "");
    info.appendChild(productPhoto(id));

    if (missing) {
        info.appendChild(el("strong", "cart-name", "Товар ID " + id));
        info.appendChild(el("span", "cart-meta",
            "Товар не найден в каталоге — недоступен для покупки. Удалите позицию."));
    } else if (archived) {
        info.appendChild(el("strong", "cart-name", options.name));
        info.appendChild(el("span", "cart-meta",
            "ID " + id + " • " + priceText(price) + " × " + quantity +
            " — товар в архиве и недоступен для покупки. Удалите позицию или восстановите товар."));
    } else {
        info.appendChild(el("strong", "cart-name", options.name));
        info.appendChild(el("span", "cart-meta",
            "ID " + id + " • " + priceText(price) + " × " + quantity + " = " + priceText(sum)));
    }

    row.appendChild(info);

    const actionsBox = el("div", "cart-actions", "");

    if (!unavailable) {
        actionsBox.appendChild(createButton({
            text: "−",
            variant: "secondary",
            size: "sm",
            className: "small-button",
            data: {"action": "minus", "product-id": String(id)}
        }, function () {
            if (actions && typeof actions.onMinus === "function") {
                actions.onMinus(id);
            }
        }));

        actionsBox.appendChild(createButton({
            text: "+",
            variant: "secondary",
            size: "sm",
            className: "small-button",
            data: {"action": "plus", "product-id": String(id)}
        }, function () {
            if (actions && typeof actions.onPlus === "function") {
                actions.onPlus(id);
            }
        }));
    }

    actionsBox.appendChild(createButton({
        text: "Удалить",
        variant: "danger",
        size: "sm",
        className: "small-button danger",
        data: {"action": "remove", "product-id": String(id)}
    }, function () {
        if (actions && typeof actions.onRemove === "function") {
            actions.onRemove(id);
        }
    }));

    row.appendChild(actionsBox);

    return row;
}
