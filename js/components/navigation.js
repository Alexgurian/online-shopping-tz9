import { el } from "./dom.js";
import { createIcon } from "./icons.js";
import { createButton } from "./button.js";

function addIcon(button, name) {
    const icon = createIcon(name);
    if (icon !== null && icon !== undefined) {
        button.insertBefore(icon, button.firstChild);
    }
}

function createNavButton(config, actions) {
    const button = createButton({
        text: config.text,
        id: config.id,
        variant: "plain",
        className: "nav-button",
        ariaLabel: config.ariaLabel,
        data: { view: config.view }
    }, function () {
        if (actions && typeof actions.onNavigate === "function") {
            actions.onNavigate(config.view);
        }
    });
    addIcon(button, config.icon);
    if (config.status === true) {
        const status = el("span", "", config.userName);
        status.id = "auth-status";
        button.appendChild(status);
    }
    if (config.badge === true) {
        const badge = el("span", "", String(config.cartUnits));
        badge.id = "cart-badge";
        button.appendChild(badge);
    }
    return button;
}

export function createNavigation(props, actions) {
    const data = props && typeof props === "object" ? props : {};
    const userName = data.userName === undefined || data.userName === null ? "Гость" : String(data.userName);
    const cartUnits = data.cartUnits === undefined || data.cartUnits === null ? 0 : data.cartUnits;
    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", "Разделы магазина");
    const configs = [
        { view: "catalog", id: "mobile-home", icon: "grid", text: "Каталог", ariaLabel: "" },
        { view: "history", id: "", icon: "history", text: "Заказы", ariaLabel: "" },
        { view: "bank", id: "", icon: "bank", text: "Банк", ariaLabel: "" },
        { view: "admin", id: "nav-admin", icon: "admin", text: "Управление", ariaLabel: "" },
        { view: "account", id: "", icon: "account", text: "", ariaLabel: "Личный кабинет", status: true, userName: userName },
        { view: "cart", id: "", icon: "cart", text: "Корзина", ariaLabel: "", badge: true, cartUnits: cartUnits }
    ];
    for (let i = 0; i < configs.length; i++) {
        nav.appendChild(createNavButton(configs[i], actions));
    }
    return nav;
}
