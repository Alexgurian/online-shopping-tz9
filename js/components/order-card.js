import { el } from "./dom.js";
import { createStatusBadge } from "./status-badge.js";
import { createButton } from "./button.js";
import { priceText, formatOrderDate } from "../format.js";

function buildItems(items) {
    const box = el("div", "order-items", "");
    const list = Array.isArray(items) ? items : [];

    for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const row = el("div", "order-item", "");
        row.appendChild(el("span", "order-item-name", item.name + " × " + item.quantity));
        row.appendChild(el("span", "order-item-sum", priceText(item.price * item.quantity)));
        box.appendChild(row);
    }

    return box;
}

function buildAdminItems(items) {
    const box = el("div", "order-items", "");
    const list = Array.isArray(items) ? items : [];

    for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const row = el("div", "order-item", "");
        row.appendChild(el("span", "order-item-name",
            item.name + " (ID " + item.productId + ") × " + item.quantity + " по " + priceText(item.price)));
        row.appendChild(el("span", "order-item-sum", priceText(item.price * item.quantity)));
        box.appendChild(row);
    }

    return box;
}

function createHistoryCard(options, actions) {
    const card = el("article", "order-card", "");
    const head = el("div", "order-head", "");
    head.appendChild(el("strong", "order-number", "Заказ №" + options.id));
    head.appendChild(createStatusBadge({
        kind: "payment",
        text: options.paymentStatus,
        paid: options.paid === true
    }));

    if (options.stageVisible === true) {
        head.appendChild(createStatusBadge({kind: "stage", text: options.stageTitle}));
    }

    card.appendChild(head);
    card.appendChild(el("p", "order-meta",
        formatOrderDate(options.createdAt) + " • Оплата: " + options.paymentMethod));
    card.appendChild(buildItems(options.items));
    card.appendChild(el("p", "order-total", "Итого: " + priceText(options.total)));

    if (options.paid !== true) {
        const actionsBox = el("div", "order-actions", "");
        actionsBox.appendChild(createButton({
            text: "Оплатить",
            variant: "primary",
            className: "order-pay-button",
            data: {"action": "pay", "order-id": String(options.id)}
        }, function () {
            if (actions && typeof actions.onPay === "function") {
                actions.onPay(options.id);
            }
        }));
        card.appendChild(actionsBox);
    }

    return card;
}

function createAdminCard(options, actions) {
    const stage = typeof options.stage === "string" ? options.stage : "";
    const broken = stage === "" || options.stageError === true ||
        (typeof options.stageError === "string" && options.stageError !== "");
    const card = el("article", "order-card admin-order-card", "");
    card.setAttribute("data-order-id", String(options.id));

    const head = el("div", "order-head", "");
    head.appendChild(el("strong", "order-number", "Заказ №" + options.id));
    head.appendChild(createStatusBadge({
        kind: "payment",
        text: options.paymentStatus,
        paid: options.paid === true
    }));

    if (broken) {
        head.appendChild(createStatusBadge({
            kind: "stage",
            text: "стадия: ошибка данных",
            error: true
        }));
    } else {
        head.appendChild(createStatusBadge({
            kind: "stage",
            text: stage,
            stage: stage,
            stageCode: true
        }));
    }

    card.appendChild(head);
    card.appendChild(el("p", "order-meta",
        formatOrderDate(options.createdAt) + " • Покупатель: " + options.userEmail +
        " • Способ оплаты: " + options.paymentMethod + " • " +
        (options.paid === true ? "оплачен" : "не оплачен")));
    card.appendChild(buildAdminItems(options.items));
    card.appendChild(el("p", "order-total", "Итого: " + priceText(options.total)));

    if (broken) {
        return card;
    }

    const actionsBox = el("div", "order-actions admin-order-actions", "");
    const nextTitle = typeof options.stageNextTitle === "string" ? options.stageNextTitle : "";
    const note = typeof options.stageNote === "string" ? options.stageNote : "";

    if (nextTitle !== "") {
        actionsBox.appendChild(createButton({
            text: nextTitle,
            variant: "primary",
            className: "order-stage-button",
            data: {
                "action": "stage",
                "order-id": String(options.id),
                "next-status": options.stageNextStatus
            }
        }, function () {
            if (actions && typeof actions.onStage === "function") {
                actions.onStage(options.id, options.stageNextStatus);
            }
        }));
    } else if (note !== "") {
        actionsBox.appendChild(el("span", "order-stage-note", note));
    }

    card.appendChild(actionsBox);

    return card;
}

export function createOrderCard(props, actions) {
    const options = props === null || props === undefined ? {} : props;

    if (options.variant === "admin") {
        return createAdminCard(options, actions);
    }

    return createHistoryCard(options, actions);
}
