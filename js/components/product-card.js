import { el, productPhoto } from "./dom.js";
import { createButton } from "./button.js";
import { priceText } from "../format.js";

export function createProductCard(props, actions) {
    const options = props === null || props === undefined ? {} : props;
    const card = el("article", "card", "");
    const open = el("button", "product-link", "");
    open.setAttribute("type", "button");
    open.setAttribute("data-action", "select");
    open.setAttribute("data-product-id", String(options.id));
    if (typeof options.category === "string") {
        open.setAttribute("data-cat", options.category);
    }
    open.appendChild(productPhoto(options.id));
    open.appendChild(el("strong", "card-name", options.name));
    open.appendChild(el("span", "card-meta", options.category + " • ID " + options.id));

    const bottom = el("div", "buy", "");
    bottom.appendChild(el("strong", "card-price", priceText(options.price)));
    bottom.appendChild(createButton({
        text: "В корзину",
        variant: "primary",
        className: "quick",
        ariaLabel: "В корзину — " + options.name,
        data: {"action": "quick-add", "product-id": String(options.id)}
    }, function () {
        if (actions && typeof actions.onQuickAdd === "function") {
            actions.onQuickAdd(options.id);
        }
    }));

    card.appendChild(open);
    card.appendChild(bottom);

    open.addEventListener("click", function (event) {
        event.stopPropagation();

        if (actions && typeof actions.onOpen === "function") {
            actions.onOpen(options.id);
        }
    });

    return card;
}
