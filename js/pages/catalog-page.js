import { el, productPhoto } from "../components/dom.js";
import { createButton } from "../components/button.js";
import { createIcon } from "../components/icons.js";
import { createNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField } from "../components/form-field.js";
import { createProductCard } from "../components/product-card.js";
import { createProductDialog } from "../components/product-dialog.js";
import { priceText } from "../format.js";

let promoBox = null;
let promoSlider = null;
let promoName = null;
let promoDescription = null;
let promoPrice = null;
let promoImage = null;
let categoryFiltersBox = null;
let catalogBox = null;
let countNode = null;
let filtersButton = null;
let detailsBox = null;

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

function appendIcon(node, name) {
    const icon = createIcon(name);

    if (icon !== null) {
        node.appendChild(icon);
    }
}

function prependIcon(node, name) {
    const icon = createIcon(name);

    if (icon !== null) {
        node.insertBefore(icon, node.firstChild);
    }
}

function createSortSelect() {
    const select = document.createElement("select");
    const options = [
        { value: "none", text: "По умолчанию" },
        { value: "up", text: "Сначала дешевле" },
        { value: "down", text: "Сначала дороже" }
    ];

    select.id = "sort";
    select.setAttribute("aria-label", "Сортировка по цене");

    for (let i = 0; i < options.length; i++) {
        const option = document.createElement("option");
        option.value = options[i].value;
        option.textContent = options[i].text;
        select.appendChild(option);
    }

    return select;
}

function createCategoryButton(category, title, activeCategory, actions) {
    return createButton({
        text: title,
        variant: "plain",
        className: activeCategory === category ? "cat active" : "cat",
        data: { "cat": category }
    }, function () {
        const handler = pickAction(actions, "onCategoryFilter");

        if (handler !== undefined) {
            handler(category);
        }
    });
}

function createCatalogEmpty(emptyKind, actions) {
    if (emptyKind === "catalog") {
        return createEmptyState({
            tag: "div",
            className: "empty",
            text: "В каталоге пока нет товаров."
        });
    }

    return createEmptyState({
        tag: "div",
        className: "empty",
        text: "По вашему запросу ничего не найдено. ",
        button: {
            text: "Показать все товары",
            variant: "plain",
            className: "btn",
            data: { "action": "reset-filters" }
        }
    }, {
        onAction: pickAction(actions, "onResetFilters")
    });
}

export function mountCatalogPage(actions) {
    const root = el("section", "view", "");
    root.id = "view-catalog";

    const promo = el("section", "", "");
    promo.id = "promo";
    promo.hidden = true;
    promo.setAttribute("aria-label", "Выбор магазина");
    promo.appendChild(el("div", "rings", ""));

    const image = el("div", "", "");
    image.id = "promo-image";
    promo.appendChild(image);

    const offer = el("div", "offer", "");
    offer.appendChild(el("span", "pick", "✦ \u00A0 Выбор недели"));

    const name = el("h1", "", "");
    name.id = "promo-name";
    offer.appendChild(name);

    const description = el("p", "", "");
    description.id = "promo-description";
    offer.appendChild(description);

    const open = createButton({
        id: "promo-open",
        text: "Смотреть товар \u00A0 →",
        variant: "plain"
    }, function () {
        runAction(actions, "onPromoOpen");
    });
    offer.appendChild(open);

    const price = el("strong", "", "");
    price.id = "promo-price";
    offer.appendChild(price);
    promo.appendChild(offer);

    const slider = el("div", "slider", "");
    const prevButton = createButton({
        id: "prev",
        text: "",
        variant: "plain",
        ariaLabel: "Предыдущий товар"
    }, function () {
        runAction(actions, "onPromoPrev");
    });
    appendIcon(prevButton, "prev");
    slider.appendChild(prevButton);

    const nextButton = createButton({
        id: "next",
        text: "",
        variant: "plain",
        ariaLabel: "Следующий товар"
    }, function () {
        runAction(actions, "onPromoNext");
    });
    appendIcon(nextButton, "next");
    slider.appendChild(nextButton);
    promo.appendChild(slider);
    root.appendChild(promo);

    const catalogTitle = el("div", "catalog-title", "");
    catalogTitle.appendChild(el("h2", "", "Каталог"));

    const count = el("span", "", "");
    count.id = "count";
    catalogTitle.appendChild(count);

    const filters = createButton({
        id: "filters",
        text: "Цена",
        variant: "plain"
    }, function () {
        runAction(actions, "onToggleFilters");
    });
    prependIcon(filters, "filters");
    catalogTitle.appendChild(filters);
    catalogTitle.appendChild(createSortSelect());
    root.appendChild(catalogTitle);

    const categoryFilters = el("div", "", "");
    categoryFilters.id = "category-filters";
    root.appendChild(categoryFilters);

    const prices = el("form", "row panel", "");
    prices.id = "prices";
    prices.hidden = true;
    prices.appendChild(createFormField({
        label: "Цена от, ₽",
        id: "price-min",
        type: "text",
        inputmode: "numeric",
        placeholder: "0"
    }));
    prices.appendChild(createFormField({
        label: "Цена до, ₽",
        id: "price-max",
        type: "text",
        inputmode: "numeric",
        placeholder: "Любая"
    }));
    prices.appendChild(createButton({
        id: "apply",
        text: "Применить",
        variant: "plain",
        className: "primary",
        type: "submit"
    }, null));
    prices.appendChild(createButton({
        id: "reset",
        text: "Сбросить всё",
        variant: "plain",
        type: "button"
    }, function () {
        runAction(actions, "onResetFilters");
    }));
    root.appendChild(prices);

    root.appendChild(createNotification({ id: "filter-message", role: "alert" }));

    const catalog = el("div", "", "");
    catalog.id = "catalog";
    root.appendChild(catalog);

    const dialog = createProductDialog({}, {
        onClose: pickAction(actions, "onCloseDialog"),
        onAddToCart: pickAction(actions, "onAddToCart")
    });
    root.appendChild(dialog);

    promoBox = promo;
    promoSlider = slider;
    promoName = name;
    promoDescription = description;
    promoPrice = price;
    promoImage = image;
    categoryFiltersBox = categoryFilters;
    catalogBox = catalog;
    countNode = count;
    filtersButton = filters;
    detailsBox = dialog.querySelector("#details");

    return root;
}

export function renderCategoryFilters(view, actions) {
    if (categoryFiltersBox === null) {
        return;
    }

    categoryFiltersBox.replaceChildren();
    categoryFiltersBox.appendChild(
        createCategoryButton("all", "Все товары", view.category, actions));

    if (!view.available) {
        return;
    }

    const categories = Array.isArray(view.categories) ? view.categories : [];

    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        categoryFiltersBox.appendChild(
            createCategoryButton(category, category, view.category, actions));
    }
}

export function renderCatalog(view, actions) {
    if (catalogBox === null) {
        return;
    }

    if (!view.available) {
        catalogBox.textContent = "Каталог недоступен: " +
            (view.error !== "" ? view.error : "данные не загружены.");

        if (countNode !== null) {
            countNode.textContent = "Найдено: 0";
        }

        return;
    }

    catalogBox.replaceChildren();

    if (filtersButton !== null) {
        filtersButton.classList.toggle("active", view.priceFiltered === true);
    }

    const items = Array.isArray(view.items) ? view.items : [];

    if (items.length === 0) {
        catalogBox.appendChild(createCatalogEmpty(view.emptyKind, actions));
    } else {
        const catalogActions = {
            onOpen: pickAction(actions, "onSelect"),
            onQuickAdd: pickAction(actions, "onQuickAdd")
        };

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            catalogBox.appendChild(createProductCard({
                id: item.id,
                name: item.name,
                category: item.category,
                price: item.price
            }, catalogActions));
        }
    }

    if (countNode !== null) {
        countNode.textContent = String(view.count);
    }
}

export function renderPromo(view) {
    if (promoBox === null) {
        return;
    }

    promoBox.hidden = view.visible !== true;

    if (promoBox.hidden) {
        return;
    }

    if (promoSlider !== null) {
        promoSlider.hidden = !(view.total >= 2);
    }

    const offer = view.offer;

    if (offer === null || offer === undefined) {
        return;
    }

    if (promoName !== null) {
        promoName.textContent = offer.name;
    }

    if (promoDescription !== null) {
        promoDescription.textContent = typeof offer.description === "string" ? offer.description : "";
    }

    if (promoPrice !== null) {
        promoPrice.textContent = priceText(offer.price);
    }

    if (promoImage !== null) {
        promoImage.className = "photo photo-" + offer.id;
    }
}

export function renderDetails(view) {
    if (detailsBox === null) {
        return;
    }

    detailsBox.replaceChildren();

    if (view.state === "empty") {
        detailsBox.appendChild(createEmptyState({ tag: "p", text: "Товар не выбран" }));
        return;
    }

    if (view.state !== "product" || view.product === null || view.product === undefined) {
        detailsBox.appendChild(createEmptyState({ tag: "p", text: "Товар недоступен" }));
        return;
    }

    const product = view.product;
    const description = typeof product.description === "string" && product.description.trim() !== ""
        ? product.description
        : "Описание не указано";

    detailsBox.appendChild(productPhoto(product.id));
    detailsBox.appendChild(el("p", "note", product.category + " • ID " + product.id));
    detailsBox.appendChild(el("h2", "", product.name));
    detailsBox.appendChild(el("p", "", description));
    detailsBox.appendChild(el("strong", "card-price", priceText(product.price)));
}
