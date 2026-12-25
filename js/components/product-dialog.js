import { createButton } from "./button.js";

export function createProductDialog(props, actions) {
    const dialog = document.createElement("dialog");
    dialog.id = "product-dialog";
    dialog.setAttribute("aria-label", "О товаре");

    dialog.appendChild(createButton({
        id: "close",
        text: "×",
        variant: "plain",
        ariaLabel: "Закрыть"
    }, function () {
        if (actions && typeof actions.onClose === "function") {
            actions.onClose();
        }
    }));

    const details = document.createElement("div");
    details.id = "details";
    dialog.appendChild(details);

    const detailsMessage = document.createElement("p");
    detailsMessage.id = "details-message";
    detailsMessage.setAttribute("role", "status");
    dialog.appendChild(detailsMessage);

    dialog.appendChild(createButton({
        id: "add-to-cart",
        text: "Добавить в корзину",
        variant: "plain",
        className: "wide primary",
        type: "button"
    }, function () {
        if (actions && typeof actions.onAddToCart === "function") {
            actions.onAddToCart();
        }
    }));

    return dialog;
}
