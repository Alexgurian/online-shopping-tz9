import { el } from "./dom.js";
import { createButton } from "./button.js";
import { createIcon } from "./icons.js";
import { createNavigation } from "./navigation.js";

export function createHeader(props, actions) {
    const data = props && typeof props === "object" ? props : {};
    const storeName = data.storeName === undefined || data.storeName === null ? "Полка" : String(data.storeName);
    const userName = data.userName === undefined || data.userName === null ? "Гость" : String(data.userName);
    const cartUnits = data.cartUnits === undefined || data.cartUnits === null ? 0 : data.cartUnits;
    const header = document.createElement("header");
    header.className = "app-bar";

    const home = createButton({
        id: "home",
        text: storeName,
        variant: "plain",
        ariaLabel: "Полка — главная"
    }, function () {
        if (actions && typeof actions.onHome === "function") {
            actions.onHome();
        }
    });
    home.insertBefore(el("span", "logo", ""), home.firstChild);
    header.appendChild(home);

    const catalogButton = createButton({
        text: "Каталог",
        variant: "plain",
        className: "nav-button",
        data: { view: "catalog" }
    }, function () {
        if (actions && typeof actions.onNavigate === "function") {
            actions.onNavigate("catalog");
        }
    });
    const catalogIcon = createIcon("grid");
    if (catalogIcon !== null && catalogIcon !== undefined) {
        catalogButton.insertBefore(catalogIcon, catalogButton.firstChild);
    }
    header.appendChild(catalogButton);

    const form = document.createElement("form");
    form.id = "search-form";
    form.setAttribute("role", "search");
    const input = document.createElement("input");
    input.type = "search";
    input.id = "search";
    input.placeholder = "Найти товар по названию или ID";
    input.setAttribute("aria-label", "Поиск товара");
    form.appendChild(input);
    const submit = createButton({
        text: "",
        variant: "plain",
        type: "submit",
        ariaLabel: "Найти"
    }, null);
    const searchIcon = createIcon("search");
    if (searchIcon !== null && searchIcon !== undefined) {
        submit.appendChild(searchIcon);
    }
    form.appendChild(submit);
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (actions && typeof actions.onSearch === "function") {
            actions.onSearch();
        }
    });
    input.addEventListener("input", function () {
        if (actions && typeof actions.onSearchInput === "function") {
            actions.onSearchInput();
        }
    });
    header.appendChild(form);

    header.appendChild(createNavigation({
        storeName: storeName,
        userName: userName,
        cartUnits: cartUnits
    }, {
        onNavigate: actions ? actions.onNavigate : undefined
    }));

    return header;
}

export function updateHeaderCartCount(units) {
    const badge = document.querySelector("#cart-badge");
    if (badge !== null) {
        badge.textContent = units === undefined || units === null ? "0" : String(units);
    }
}

export function updateHeaderUser(name) {
    const status = document.querySelector("#auth-status");
    if (status !== null) {
        status.textContent = name === undefined || name === null ? "" : String(name);
    }
}
