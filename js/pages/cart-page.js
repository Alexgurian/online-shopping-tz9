import { el } from "../components/dom.js";
import { createButton } from "../components/button.js";
import { createNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createCartItem } from "../components/cart-item.js";
import { createCartSummary } from "../components/cart-summary.js";
import { updateHeaderCartCount } from "../components/header.js";

let cartBox = null;
let cartWarning = null;
let cartSummaryNode = null;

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

function createCartLine(line, cartActions) {
    if (line.kind === "missing") {
        return createCartItem({
            id: line.productId,
            missing: true
        }, cartActions);
    }

    if (line.kind === "archived") {
        return createCartItem({
            id: line.product.id,
            name: line.product.name,
            price: line.product.price,
            quantity: line.quantity,
            archived: true,
            sum: line.sum
        }, cartActions);
    }

    return createCartItem({
        id: line.product.id,
        name: line.product.name,
        price: line.product.price,
        quantity: line.quantity,
        archived: false,
        sum: line.sum
    }, cartActions);
}

export function mountCartPage(actions) {
    const root = el("section", "view", "");
    root.id = "view-cart";
    root.hidden = true;

    const panel = el("section", "panel", "");
    panel.appendChild(el("h2", "", "Корзина"));

    const cart = el("div", "", "");
    cart.id = "cart";
    panel.appendChild(cart);

    panel.appendChild(createButton({
        id: "continue",
        text: "Вернуться в каталог",
        variant: "plain",
        type: "button"
    }, function () {
        runAction(actions, "onContinueToCatalog");
    }));

    const warning = createNotification({ id: "cart-warning", hidden: true });
    panel.appendChild(warning);

    const summary = createCartSummary({
        positions: 0,
        units: 0,
        total: 0,
        empty: true,
        loggedIn: false
    }, {
        onClear: function () {
            runAction(actions, "onClearCart");
        },
        onCheckout: function () {
            runAction(actions, "onCheckout");
        }
    });
    panel.appendChild(summary);

    root.appendChild(panel);

    cartBox = cart;
    cartWarning = warning;
    cartSummaryNode = summary;

    return root;
}

export function renderCartPage(view, actions) {
    if (cartBox === null) {
        return;
    }

    cartBox.replaceChildren();

    if (view.empty === true) {
        cartBox.appendChild(createEmptyState({ tag: "p", text: "Корзина пуста" }));
    }

    const cartActions = {
        onMinus: pickAction(actions, "onMinus"),
        onPlus: pickAction(actions, "onPlus"),
        onRemove: pickAction(actions, "onRemove")
    };
    const lines = Array.isArray(view.lines) ? view.lines : [];

    for (let i = 0; i < lines.length; i++) {
        cartBox.appendChild(createCartLine(lines[i], cartActions));
    }

    if (cartWarning !== null) {
        cartWarning.hidden = !view.hasUnavailable;
        cartWarning.textContent = view.hasUnavailable ? view.warning : "";
    }

    const nextSummary = createCartSummary({
        positions: view.positions,
        units: view.units,
        total: view.total,
        empty: view.empty === true,
        loggedIn: view.loggedIn === true,
        canCheckout: view.empty !== true
    }, {
        onClear: pickAction(actions, "onClearCart"),
        onCheckout: pickAction(actions, "onCheckout")
    });

    if (cartSummaryNode !== null && cartSummaryNode.parentNode !== null) {
        cartSummaryNode.replaceWith(nextSummary);
    } else if (cartBox.parentNode !== null) {
        cartBox.parentNode.appendChild(nextSummary);
    }

    cartSummaryNode = nextSummary;

    updateHeaderCartCount(view.units);
}
