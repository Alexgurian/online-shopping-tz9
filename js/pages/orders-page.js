import { el } from "../components/dom.js";
import { createNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createOrderCard } from "../components/order-card.js";
import { fulfillmentTitle } from "../format.js";

let historyBox = null;
let historyLogin = null;
let historyFlash = null;

function pickAction(actions, name) {
    if (actions === null || actions === undefined) {
        return undefined;
    }

    if (typeof actions[name] === "function") {
        return actions[name];
    }

    return undefined;
}

export function mountOrdersPage(actions) {
    const root = el("section", "view", "");
    root.id = "view-history";
    root.hidden = true;

    const panel = el("section", "panel", "");
    panel.appendChild(el("h2", "", "История заказов"));

    const flash = createNotification({ id: "history-flash", hidden: true });
    panel.appendChild(flash);

    const login = createEmptyState({
        id: "history-login",
        tag: "div",
        hidden: true,
        text: "Войдите в личный кабинет, чтобы увидеть историю заказов. ",
        button: {
            text: "Войти",
            id: "history-login-button",
            variant: "plain"
        }
    }, {
        onAction: pickAction(actions, "onHistoryLogin")
    });
    panel.appendChild(login);

    const box = el("div", "", "");
    box.id = "history";
    panel.appendChild(box);

    root.appendChild(panel);

    historyBox = box;
    historyLogin = login;
    historyFlash = flash;

    return root;
}

export function renderOrdersPage(view, actions) {
    if (historyBox === null || historyLogin === null) {
        return;
    }

    if (view.loggedIn !== true) {
        historyBox.replaceChildren();

        if (historyFlash !== null) {
            historyFlash.hidden = true;
            historyFlash.textContent = "";
        }

        historyLogin.hidden = false;
        return;
    }

    historyLogin.hidden = true;
    historyBox.replaceChildren();

    const items = Array.isArray(view.items) ? view.items : [];

    if (items.length === 0) {
        historyBox.appendChild(createEmptyState({ tag: "p", text: "У вас пока нет заказов" }));
        return;
    }

    const cardActions = { onPay: pickAction(actions, "onPay") };

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        historyBox.appendChild(createOrderCard({
            variant: "history",
            id: item.order.id,
            createdAt: item.order.createdAt,
            items: item.order.items,
            total: item.order.total,
            paymentMethod: item.order.paymentMethod,
            paymentStatus: item.status,
            paid: item.status === "DEMO_PAID",
            stage: item.stage,
            stageTitle: fulfillmentTitle(item.stage),
            stageVisible: item.stageVisible === true
        }, cardActions));
    }
}
