import { createHeader } from "./components/header.js";
import { createFooter } from "./components/footer.js";
import { createNotification, updateNotification } from "./components/notification.js";
import {
    mountCatalogPage,
    renderCategoryFilters,
    renderCatalog,
    renderPromo,
    renderDetails
} from "./pages/catalog-page.js";
import { mountCartPage, renderCartPage } from "./pages/cart-page.js";
import { mountAccountPage, renderAccountPage } from "./pages/account-page.js";
import { mountBankPage, renderBankPage } from "./pages/bank-page.js";
import { mountOrdersPage, renderOrdersPage } from "./pages/orders-page.js";
import { mountCheckoutPage, renderCheckoutPage } from "./pages/checkout-page.js";
import {
    mountAdminPage,
    renderAdminShell,
    renderAdminProducts,
    renderAdminCategories,
    renderAdminOrders,
    renderProductForm,
    renderProductCategorySelect
} from "./pages/admin-page.js";
import { renderAnalytics } from "./pages/analytics-page.js";

export function mountApp(actions) {
    const app = document.querySelector("#app");

    if (app === null) {
        return null;
    }

    const handlers = actions === null || actions === undefined ? {} : actions;
    const wrap = document.createElement("div");
    wrap.className = "wrap";
    wrap.appendChild(createHeader({
        storeName: "Полка",
        userName: "Гость",
        cartUnits: 0
    }, {
        onHome: handlers.onHome,
        onNavigate: handlers.onNavigate,
        onSearch: handlers.onSearch,
        onSearchInput: handlers.onSearchInput
    }));
    wrap.appendChild(createNotification({ id: "storage-message", hidden: true }));

    const main = document.createElement("main");
    main.appendChild(mountCatalogPage(handlers));
    main.appendChild(mountCartPage(handlers));
    main.appendChild(mountAccountPage(handlers));
    main.appendChild(mountBankPage(handlers));
    main.appendChild(mountOrdersPage(handlers));
    main.appendChild(mountCheckoutPage(handlers));
    main.appendChild(mountAdminPage(handlers));
    wrap.appendChild(main);
    app.appendChild(wrap);
    app.appendChild(createFooter({}));
    app.appendChild(createNotification({
        id: "notice",
        variant: "toast",
        role: "status",
        hidden: true
    }));

    return app;
}

export function showView(name) {
    const notice = document.querySelector("#notice");

    if (notice !== null) {
        notice.hidden = true;
    }

    const loginNote = document.querySelector("#login-note");

    if (loginNote !== null && name !== "account") {
        loginNote.hidden = true;
    }

    const historyFlash = document.querySelector("#history-flash");

    if (historyFlash !== null && name !== "history") {
        historyFlash.hidden = true;
    }

    const views = document.querySelectorAll(".view");
    const activeName = name === "checkout" ? "cart" : name;

    for (let i = 0; i < views.length; i++) {
        views[i].hidden = views[i].id !== "view-" + name;
    }

    const navButtons = document.querySelectorAll(".nav-button");

    for (let i = 0; i < navButtons.length; i++) {
        if (navButtons[i].getAttribute("data-view") === activeName) {
            navButtons[i].classList.add("active");
        } else {
            navButtons[i].classList.remove("active");
        }
    }

    window.scrollTo(0, 0);
}

export function showAdminTab(tabName) {
    const tabs = document.querySelectorAll(".admin-tab");

    for (let i = 0; i < tabs.length; i++) {
        if (tabs[i].getAttribute("data-admin-tab") === tabName) {
            tabs[i].classList.add("active");
        } else {
            tabs[i].classList.remove("active");
        }
    }

    const names = ["products", "categories", "orders", "analytics"];

    for (let i = 0; i < names.length; i++) {
        const section = document.querySelector("#admin-section-" + names[i]);

        if (section !== null) {
            section.hidden = names[i] !== tabName;
        }
    }
}

export function setMessage(selector, text) {
    const node = document.querySelector(selector);

    if (node !== null) {
        node.textContent = text;
    }
}

export function showAdminMessage(selector, text, ok) {
    const node = document.querySelector(selector);

    if (node === null) {
        return;
    }

    const value = text === undefined || text === null ? "" : String(text);
    updateNotification(node, { text: value, type: ok === true ? "success" : "error" });
}

export function showStorageError(text) {
    if (text === undefined || text === null || text === "") {
        return;
    }

    const node = document.querySelector("#storage-message");

    if (node === null) {
        return;
    }

    updateNotification(node, { text: String(text), hidden: false });
}

export function showHistoryMessage(text, ok) {
    const node = document.querySelector("#history-flash");

    if (node === null) {
        return;
    }

    const value = text === undefined || text === null ? "" : String(text);
    updateNotification(node, { text: value, type: ok === true ? "success" : "error" });
    node.hidden = false;
}

export function hideHistoryMessage() {
    const node = document.querySelector("#history-flash");

    if (node === null) {
        return;
    }

    node.hidden = true;
    node.textContent = "";
}

export function readInput(selector) {
    const node = document.querySelector(selector);

    if (node === null) {
        return "";
    }

    return node.value;
}

export function setInput(selector, value) {
    const node = document.querySelector(selector);

    if (node !== null) {
        node.value = value;
    }
}

export function resetForm(selector) {
    const node = document.querySelector(selector);

    if (node !== null) {
        node.reset();
    }
}

export function resetFilterInputs() {
    const searchInput = document.querySelector("#search");

    if (searchInput !== null) {
        searchInput.value = "";
    }

    const priceMinInput = document.querySelector("#price-min");

    if (priceMinInput !== null) {
        priceMinInput.value = "";
    }

    const priceMaxInput = document.querySelector("#price-max");

    if (priceMaxInput !== null) {
        priceMaxInput.value = "";
    }
}

export function getCheckedPayment() {
    const node = document.querySelector("input[name=\"payment\"]:checked");

    if (node === null) {
        return null;
    }

    return node.value;
}

export function getOrderFilters() {
    const paymentNode = document.querySelector("#orders-filter-payment");
    const stageNode = document.querySelector("#orders-filter-stage");

    return {
        payment: paymentNode === null ? "all" : paymentNode.value,
        stage: stageNode === null ? "all" : stageNode.value
    };
}

export function getProductCategoryValue() {
    const node = document.querySelector("#product-category");

    if (node === null) {
        return "";
    }

    return node.value;
}

export function isViewVisible(name) {
    const node = document.querySelector("#view-" + name);
    return node !== null && !node.hidden;
}

export function drawCategoryFilters(view, actions) {
    renderCategoryFilters(view, actions);
}

export function drawCatalog(view, actions) {
    renderCatalog(view, actions);
}

export function drawPromo(view) {
    renderPromo(view);
}

export function drawDetails(view) {
    renderDetails(view);
}

export function drawCart(view, actions) {
    renderCartPage(view, actions);
}

export function drawAccount(view) {
    renderAccountPage(view);
}

export function drawHistory(view, actions) {
    renderOrdersPage(view, actions);
}

export function drawCheckout(view) {
    renderCheckoutPage(view);
}

export function drawBank(view) {
    renderBankPage(view);
}

export function drawAdminShell(view) {
    renderAdminShell(view);
}

export function drawAdminProducts(view, actions) {
    renderAdminProducts(view, actions);
}

export function drawAdminCategories(view, actions) {
    renderAdminCategories(view, actions);
}

export function drawAdminOrders(view, actions) {
    renderAdminOrders(view, actions);
}

export function drawAnalytics(result) {
    renderAnalytics(result);
}

export function drawProductForm(view) {
    renderProductForm(view);
}

export function drawProductCategorySelect(view) {
    renderProductCategorySelect(view);
}
