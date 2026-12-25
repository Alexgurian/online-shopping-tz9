import {
    mountApp,
    showView,
    setMessage,
    showAdminMessage,
    showStorageError,
    showHistoryMessage,
    readInput,
    setInput,
    resetForm,
    resetFilterInputs,
    getCheckedPayment,
    getOrderFilters,
    getProductCategoryValue,
    isViewVisible,
    drawCategoryFilters,
    drawCatalog,
    drawPromo,
    drawDetails,
    drawCart,
    drawAccount,
    drawHistory,
    drawCheckout,
    drawBank,
    drawAdminShell,
    drawAdminProducts,
    drawAdminCategories,
    drawAdminOrders,
    drawAnalytics,
    drawProductForm,
    drawProductCategorySelect
} from "./ui.js";
import {
    loadCatalog,
    loadOrderAdmin,
    loadCart,
    loadProfile,
    loadOrders,
    loadBank,
    getCatalogError,
    getOrdersError,
    getStorageError,
    setStorageError,
    getProfile,
    getIsLoggedIn,
    getSelectedId,
    getEditingProductId,
    getOrderAdminError,
    setEditingProductId,
    setActiveAdminTab,
    setCatalogFilters,
    canUseAdmin
} from "./store.js";
import {
    findProduct,
    applyFilters,
    resetFilters,
    setSort,
    selectProduct,
    checkSelection,
    getCategoryFiltersView,
    getCatalogView,
    getPromoView,
    getDetailsView
} from "./catalog.js";
import {
    addPosition,
    changeQuantity,
    removePosition,
    clearCart,
    buildCartView
} from "./cart.js";
import {
    register,
    login,
    logout,
    signInWithGoogle,
    buildAccountView
} from "./account.js";
import {
    prepareCheckout,
    createOrder,
    getHistoryOrders,
    buildCheckoutView
} from "./orders.js";
import {
    topUpDebit,
    transferCreditToDebit,
    repayDebitToCredit,
    payOrder,
    getOrderStatus,
    buildBankView
} from "./bank.js";
import {
    enterAdminMode,
    resetAdminMode,
    buildAdminView,
    buildAdminProductsView,
    buildAdminCategoriesView,
    buildAdminOrdersView,
    buildCategorySelectView,
    buildProductFormView,
    selectProductForEdit,
    submitProductForm,
    toggleProductArchive,
    deleteProduct,
    addCategory,
    renameCategory,
    deleteCategory,
    changeOrderStage,
    getOrderStage
} from "./admin.js";
import { buildAnalytics } from "./analytics.js";
import { parsePositiveIdText, isDigitsOnly } from "./validators.js";
import "./constants.js";
import "./format.js";
import "./storage.js";

let promoIndex = 0;
let noticeTimer = null;
let currentActions = null;

function confirmAction(text) {
    return window.confirm(text);
}

function readIdAttribute(node, name) {
    const raw = node.getAttribute(name);

    if (raw === null) {
        return null;
    }

    return parsePositiveIdText(raw);
}

function notify(text) {
    const notice = document.querySelector("#notice");

    if (notice === null) {
        return;
    }

    notice.textContent = text;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () {
        notice.hidden = true;
    }, 2300);
}

function getProductDialog() {
    return document.querySelector("#product-dialog");
}

function setPricesHidden(hidden) {
    const prices = document.querySelector("#prices");

    if (prices !== null) {
        prices.hidden = hidden;
    }
}

function openView(name) {
    showView(name);

    if (name === "catalog") {
        renderCatalogView();
    }

    if (name === "cart") {
        renderCartView();
    }

    if (name === "account") {
        renderAccountView();
    }

    if (name === "bank") {
        renderBankView();
    }

    if (name === "history") {
        renderHistoryView();
    }

    if (name === "checkout") {
        renderCheckoutView();
    }

    if (name === "admin") {
        renderAdminView();
    }
}

function renderPromo() {
    const view = getPromoView(promoIndex);
    promoIndex = view.index;
    drawPromo(view);
}

function renderCatalogView() {
    drawCategoryFilters(getCategoryFiltersView(), currentActions);
    drawCatalog(getCatalogView(), currentActions);
    renderPromo();
}

function renderCartView() {
    drawCart(buildCartView(), currentActions);
}

function renderAccountView() {
    drawAccount(buildAccountView());
}

function renderBankView() {
    drawBank(buildBankView());
}

function renderHistoryView() {
    const profile = getProfile();

    if (!getIsLoggedIn() || profile === null) {
        drawHistory({ loggedIn: false, items: [] }, currentActions);
        return;
    }

    const ownOrders = getHistoryOrders(profile.email);
    const items = [];

    for (let i = 0; i < ownOrders.length; i++) {
        items.push({
            order: ownOrders[i],
            status: getOrderStatus(ownOrders[i].id),
            stage: getOrderStage(ownOrders[i].id),
            stageVisible: getOrderAdminError() === ""
        });
    }

    drawHistory({ loggedIn: true, items: items }, currentActions);
}

function renderCheckoutView() {
    drawCheckout(buildCheckoutView());
}

function renderAdminOrders() {
    const filters = getOrderFilters();

    drawAdminOrders(buildAdminOrdersView({
        paymentFilter: filters.payment,
        stageFilter: filters.stage
    }), currentActions);
}

function renderAdminView() {
    const view = buildAdminView();
    drawAdminShell(view);

    if (!view.allowed) {
        return;
    }

    refreshAdminViews();
}

function refreshBuyerViews() {
    const selection = checkSelection();

    if (!selection.ok) {
        setMessage("#details-message", selection.message);
    }

    drawCategoryFilters(getCategoryFiltersView(), currentActions);
    drawCatalog(getCatalogView(), currentActions);
    renderPromo();
    drawDetails(getDetailsView());
    drawCart(buildCartView(), currentActions);

    if (isViewVisible("checkout")) {
        renderCheckoutView();
    }
}

function refreshAdminViews() {
    if (!canUseAdmin()) {
        return;
    }

    drawProductCategorySelect(buildCategorySelectView(getProductCategoryValue()));
    drawAdminProducts(buildAdminProductsView(), currentActions);
    drawAdminCategories(buildAdminCategoriesView(), currentActions);
    renderAdminOrders();
    drawAnalytics(buildAnalytics());
}

function refreshAfterCatalogChange() {
    refreshBuyerViews();
    refreshAdminViews();
}

function resetProductForm() {
    resetForm("#product-form");
    drawProductForm(buildProductFormView());
}

function applyProductEdit(productId) {
    const result = selectProductForEdit(productId);

    if (!result.ok) {
        showAdminMessage("#products-message", result.message, false);
        return;
    }

    drawProductForm(result.form);
    showAdminMessage("#products-message", result.message, true);
}

function resetCatalogFilters() {
    resetFilters();
    resetFilterInputs();
    setInput("#sort", "none");
    setPricesHidden(true);
    setMessage("#filter-message", "");
}

function applySearchAndPriceFilters() {
    const result = applyFilters({
        searchText: readInput("#search"),
        minText: readInput("#price-min"),
        maxText: readInput("#price-max")
    });

    if (!result.ok) {
        setMessage("#filter-message", result.message);
        return;
    }

    setMessage("#filter-message", "");
    drawCatalog(getCatalogView(), currentActions);
    renderPromo();
}

function onHomeClick() {
    resetCatalogFilters();
    showView("catalog");
    renderCatalogView();
}

function onContinueClick() {
    openView("catalog");
}

function onSearchSubmitAction() {
    showView("catalog");
    applySearchAndPriceFilters();
}

function onSearchInput() {
    if (!isViewVisible("catalog")) {
        showView("catalog");
    }

    applySearchAndPriceFilters();
}

function onFiltersClick() {
    const prices = document.querySelector("#prices");

    if (prices === null) {
        return;
    }

    prices.hidden = !prices.hidden;

    if (prices.hidden) {
        const messageNode = document.querySelector("#filter-message");

        if (messageNode !== null && messageNode.textContent !== "") {
            onResetFilters();
        }
    }
}

function onPricesSubmit(event) {
    event.preventDefault();
    applySearchAndPriceFilters();
}

function onResetFilters() {
    resetCatalogFilters();
    renderCatalogView();
}

function onSortChange() {
    setSort(readInput("#sort"));
    drawCatalog(getCatalogView(), currentActions);
    renderPromo();
}

function onPromoPrevClick() {
    promoIndex--;
    renderPromo();
}

function onPromoNextClick() {
    promoIndex++;
    renderPromo();
}

function onPromoOpenClick() {
    const view = getPromoView(promoIndex);
    promoIndex = view.index;

    if (view.offer === null || view.offer === undefined) {
        return;
    }

    openProductDialog(view.offer.id);
}

function openProductDialog(productId) {
    if (productId === null || productId === undefined) {
        return;
    }

    const result = selectProduct(productId);

    if (!result.ok) {
        setMessage("#details-message", result.message);
        return;
    }

    const dialog = getProductDialog();
    setMessage("#details-message", "");
    drawDetails(getDetailsView());

    if (dialog !== null) {
        dialog.showModal();
    }
}

function onDialogCloseClick() {
    const dialog = getProductDialog();

    if (dialog !== null) {
        dialog.close();
    }
}

function onAddToCartClick() {
    const selectedId = getSelectedId();

    if (selectedId === null || !addPosition(selectedId)) {
        setMessage("#details-message", "Не удалось добавить товар.");
        return;
    }

    showStorageError(getStorageError());
    setMessage("#details-message", "");
    const dialog = getProductDialog();

    if (dialog !== null) {
        dialog.close();
    }

    notify("Товар добавлен в корзину");
    renderCartView();
}

function onQuickAdd(productId) {
    if (productId === null || productId === undefined) {
        return;
    }

    const product = findProduct(productId);

    if (product === null || !addPosition(productId)) {
        return;
    }

    showStorageError(getStorageError());
    renderCartView();
    notify(product.name + " — в корзине");
}

function onCatalogClick(event) {
    const productLink = event.target.closest(".product-link");

    if (productLink !== null) {
        openProductDialog(readIdAttribute(productLink, "data-product-id"));
        return;
    }

    const quickButton = event.target.closest(".quick");

    if (quickButton !== null) {
        onQuickAdd(readIdAttribute(quickButton, "data-product-id"));
        return;
    }

    const resetAction = event.target.closest("[data-action='reset-filters']");

    if (resetAction !== null) {
        onResetFilters();
    }
}

function handleCategoryFilter(category) {
    setCatalogFilters({ category: category });
    drawCategoryFilters(getCategoryFiltersView(), currentActions);
    drawCatalog(getCatalogView(), currentActions);
    renderPromo();
}

function onCategoryFilterClick(event) {
    const button = event.target.closest("[data-cat]");

    if (button === null) {
        return;
    }

    handleCategoryFilter(button.getAttribute("data-cat"));
}

function handleCartAction(action, productId) {
    if (productId === null || productId === undefined) {
        return;
    }

    if (action === "minus") {
        changeQuantity(productId, -1);
    } else if (action === "plus") {
        changeQuantity(productId, 1);
    } else if (action === "remove") {
        removePosition(productId);
    } else {
        return;
    }

    showStorageError(getStorageError());
    setMessage("#cart-message", "");
    renderCartView();
}

function onCartClick(event) {
    const button = event.target.closest("[data-action]");

    if (button === null) {
        return;
    }

    const action = button.getAttribute("data-action");

    if (action !== "minus" && action !== "plus" && action !== "remove") {
        return;
    }

    let productId = readIdAttribute(button, "data-product-id");

    if (productId === null) {
        const row = button.closest(".cart-row");

        if (row !== null) {
            productId = readIdAttribute(row, "data-id");
        }
    }

    handleCartAction(action, productId);
}

function onClearCartClick() {
    const error = clearCart();

    if (error === "") {
        notify("Корзина очищена");
    }

    showStorageError(getStorageError());
    setMessage("#cart-message", "");
    renderCartView();
}

function openCheckout() {
    setMessage("#cart-message", "");
    setMessage("#checkout-message", "");
    resetForm("#checkout-form");
    const profile = getProfile();
    setInput("#checkout-name", profile === null ? "" : profile.name);
    setInput("#checkout-address", "");
    renderCheckoutView();
    showView("checkout");
}

function onCheckoutClick() {
    const result = prepareCheckout();

    if (result.view === "account") {
        showView("account");
        const loginNote = document.querySelector("#login-note");

        if (loginNote !== null) {
            loginNote.hidden = false;
        }

        return;
    }

    if (result.view === "cart") {
        setMessage("#cart-message", result.message);
        showView("cart");
        return;
    }

    if (result.ok && result.view === "checkout") {
        openCheckout();
    }
}

function onBackToCartClick() {
    openView("cart");
}

function onCheckoutSubmit(event) {
    event.preventDefault();

    const result = createOrder({
        name: readInput("#checkout-name"),
        address: readInput("#checkout-address"),
        paymentMethod: getCheckedPayment()
    });

    showStorageError(getStorageError());

    if (!result.ok) {
        setMessage("#checkout-message", result.message);
        return;
    }

    renderCartView();
    renderCheckoutView();
    renderAccountView();
    renderHistoryView();
    refreshAdminViews();
    showView("history");
    showHistoryMessage(result.flash, true);
    resetForm("#checkout-form");
    setMessage("#checkout-message", "");
}

function finishLogin() {
    const loginNote = document.querySelector("#login-note");
    const continueCheckout = loginNote !== null && !loginNote.hidden;

    if (continueCheckout) {
        loginNote.hidden = true;
    }

    renderAccountView();
    renderHistoryView();
    renderBankView();

    if (continueCheckout) {
        onCheckoutClick();
    } else {
        showView("account");
    }

    const profile = getProfile();

    if (profile !== null) {
        notify("Добро пожаловать, " + profile.name + "!");
    }
}

function isRegisterEmailValid() {
    const node = document.querySelector("#register-email");
    return node !== null && node.checkValidity();
}

function onRegisterSubmit(event) {
    event.preventDefault();

    const result = register({
        name: readInput("#register-name"),
        email: readInput("#register-email"),
        emailValid: isRegisterEmailValid()
    });

    if (!result.ok) {
        if (result.storageFailed) {
            showStorageError(getStorageError());
        }

        setMessage("#register-message", result.message);
        return;
    }

    resetForm("#register-form");
    setMessage("#register-message", "");
    setMessage("#login-message", "");
    showStorageError(getStorageError());
    finishLogin();
}

function onLoginSubmit(event) {
    event.preventDefault();

    const result = login(readInput("#login-email"));

    if (!result.ok) {
        setMessage("#login-message", result.message);
        return;
    }

    resetForm("#login-form");
    setMessage("#login-message", "");
    setMessage("#register-message", "");
    showStorageError(getStorageError());
    finishLogin();
}

function onGoogleSignInClick() {
    const result = signInWithGoogle();

    if (!result.ok) {
        if (result.storageFailed) {
            showStorageError(getStorageError());
        }

        setMessage("#login-message", result.message);
        return;
    }

    setMessage("#register-message", "");
    setMessage("#login-message", "");
    showStorageError(getStorageError());
    finishLogin();
}

function onLogoutClick() {
    logout();
    setMessage("#register-message", "");
    setMessage("#login-message", "");
    setMessage("#checkout-message", "");
    renderAccountView();
    renderHistoryView();
    openView("account");
}

function onAccountHistoryClick() {
    openView("history");
}

function onAccountBankClick() {
    openView("bank");
}

function onHistoryLoginClick() {
    openView("account");
}

function handlePayOrder(orderId) {
    if (orderId === null || orderId === undefined) {
        return;
    }

    const result = payOrder(orderId);
    showStorageError(getStorageError());

    if (!result.ok) {
        showHistoryMessage(result.message, false);
        return;
    }

    showHistoryMessage(result.message, true);
    renderBankView();
    renderHistoryView();
    renderAccountView();
    refreshAdminViews();
}

function onHistoryClick(event) {
    const button = event.target.closest("[data-action='pay']");

    if (button === null) {
        return;
    }

    const orderId = readIdAttribute(button, "data-order-id");

    if (orderId === null) {
        return;
    }

    handlePayOrder(orderId);
}

function onBankTopUpSubmit(event) {
    event.preventDefault();
    setMessage("#topup-message", "");

    const result = topUpDebit(readInput("#topup-amount"));
    showStorageError(getStorageError());

    if (!result.ok) {
        setMessage("#topup-message", result.message);
        return;
    }

    setInput("#topup-amount", "");
    renderBankView();
}

function onCreditTransferSubmit(event) {
    event.preventDefault();
    setMessage("#credit-transfer-message", "");

    const result = transferCreditToDebit(readInput("#credit-transfer-amount"));
    showStorageError(getStorageError());

    if (!result.ok) {
        setMessage("#credit-transfer-message", result.message);
        return;
    }

    setInput("#credit-transfer-amount", "");
    renderBankView();
}

function onRepaySubmit(event) {
    event.preventDefault();
    setMessage("#repay-message", "");

    const result = repayDebitToCredit(readInput("#repay-amount"));
    showStorageError(getStorageError());

    if (!result.ok) {
        setMessage("#repay-message", result.message);
        return;
    }

    setInput("#repay-amount", "");
    renderBankView();
}

function onBankLoginClick() {
    openView("account");
}

function onAdminEnterClick() {
    const result = enterAdminMode();

    if (!result.ok) {
        setMessage("#login-message", result.message);
        openView("account");
        return;
    }

    openView("admin");
}

function onAdminExitClick() {
    resetAdminMode();
    openView("account");
}

function onAdminLockClick() {
    openView("account");
}

function onAdminTabAction(tab) {
    if (!canUseAdmin()) {
        renderAdminView();
        return;
    }

    setActiveAdminTab(tab);
    renderAdminView();
}

function onProductFormSubmit(event) {
    event.preventDefault();

    const result = submitProductForm({
        nameRaw: readInput("#product-name"),
        priceRaw: readInput("#product-price"),
        category: getProductCategoryValue()
    });

    if (!result.ok) {
        showAdminMessage("#products-message", result.message, false);
        return;
    }

    if (result.changed) {
        refreshAfterCatalogChange();
    }

    if (result.resetForm) {
        resetProductForm();
    }

    showAdminMessage("#products-message", result.message, true);
}

function onProductEditById() {
    if (!canUseAdmin()) {
        showAdminMessage("#products-message", "Режим администратора недоступен.", false);
        return;
    }

    const raw = readInput("#product-edit-id").trim();

    if (!isDigitsOnly(raw)) {
        showAdminMessage("#products-message", "ID должен быть целым положительным числом, например 2.", false);
        return;
    }

    const productId = parsePositiveIdText(raw);

    if (productId === null) {
        showAdminMessage("#products-message", "ID должен быть положительным безопасным целым числом.", false);
        return;
    }

    applyProductEdit(productId);
}

function onProductNew() {
    if (!canUseAdmin()) {
        showAdminMessage("#products-message", "Режим администратора недоступен.", false);
        return;
    }

    setEditingProductId(null);
    resetProductForm();
    showAdminMessage("#products-message", "", true);
}

function onProductToggleArchive(productId) {
    if (productId === null || productId === undefined) {
        return;
    }

    const result = toggleProductArchive(productId);

    if (!result.ok) {
        showAdminMessage("#products-message", result.message, false);
        return;
    }

    if (result.changed) {
        refreshAfterCatalogChange();
    }

    showAdminMessage("#products-message", result.message, true);
}

function onProductDelete(productId) {
    if (productId === null || productId === undefined) {
        return;
    }

    const wasEditing = getEditingProductId() === productId;
    const result = deleteProduct(productId, confirmAction);

    if (!result.ok) {
        showAdminMessage("#products-message", result.message, false);
        return;
    }

    if (result.changed) {
        refreshAfterCatalogChange();

        if (wasEditing) {
            resetProductForm();
        }
    }

    showAdminMessage("#products-message", result.message, true);
}

function onProductsTableClick(event) {
    const button = event.target.closest("[data-action]");

    if (button === null) {
        return;
    }

    const productId = readIdAttribute(button, "data-product-id");

    if (productId === null) {
        return;
    }

    const action = button.getAttribute("data-action");

    if (action === "edit") {
        applyProductEdit(productId);
        return;
    }

    if (action === "archive") {
        onProductToggleArchive(productId);
        return;
    }

    if (action === "delete") {
        onProductDelete(productId);
    }
}

function onCategoryAddSubmit(event) {
    event.preventDefault();

    const result = addCategory(readInput("#category-new-name"));

    if (!result.ok) {
        showAdminMessage("#categories-message", result.message, false);
        return;
    }

    if (result.changed) {
        setInput("#category-new-name", "");
        refreshAfterCatalogChange();
    }

    showAdminMessage("#categories-message", result.message, true);
}

function handleCategoryAction(action, category, newNameRaw) {
    if (category === null || category === undefined) {
        return;
    }

    const newName = newNameRaw === null || newNameRaw === undefined ? "" : newNameRaw;
    let result = null;

    if (action === "rename") {
        result = renameCategory(category, newName);
    } else if (action === "delete") {
        result = deleteCategory(category);
    } else {
        return;
    }

    if (!result.ok) {
        showAdminMessage("#categories-message", result.message, false);
        return;
    }

    if (result.changed) {
        refreshAfterCatalogChange();
    }

    showAdminMessage("#categories-message", result.message, true);
}

function onCategoriesListClick(event) {
    const button = event.target.closest("[data-action]");

    if (button === null) {
        return;
    }

    const action = button.getAttribute("data-action");
    const category = button.getAttribute("data-category");

    if (category === null) {
        return;
    }

    if (action === "rename") {
        const row = button.closest(".category-row");
        const input = row === null ? null : row.querySelector(".category-name-input");
        handleCategoryAction("rename", category, input === null ? "" : input.value);
    } else if (action === "delete") {
        handleCategoryAction("delete", category, "");
    }
}

function onOrderFiltersChange() {
    renderAdminOrders();
}

function handleOrderStage(orderId, nextStatus) {
    if (orderId === null || orderId === undefined || nextStatus === null || nextStatus === undefined) {
        return;
    }

    const result = changeOrderStage(orderId, nextStatus);

    if (!result.ok) {
        showAdminMessage("#orders-message", result.message, false);
        return;
    }

    renderAdminOrders();
    drawAnalytics(buildAnalytics());
    showAdminMessage("#orders-message", result.message, true);
}

function onAdminOrdersClick(event) {
    const button = event.target.closest("[data-action='stage']");

    if (button === null) {
        return;
    }

    const orderId = readIdAttribute(button, "data-order-id");
    const nextStatus = button.getAttribute("data-next-status");

    if (orderId === null || nextStatus === null) {
        return;
    }

    handleOrderStage(orderId, nextStatus);
}

function attachHandlers() {
    const pricesForm = document.querySelector("#prices");

    if (pricesForm !== null) {
        pricesForm.addEventListener("submit", onPricesSubmit);
    }

    const sortSelect = document.querySelector("#sort");

    if (sortSelect !== null) {
        sortSelect.addEventListener("change", onSortChange);
    }

    const registerForm = document.querySelector("#register-form");

    if (registerForm !== null) {
        registerForm.addEventListener("submit", onRegisterSubmit);
    }

    const loginForm = document.querySelector("#login-form");

    if (loginForm !== null) {
        loginForm.addEventListener("submit", onLoginSubmit);
    }

    const checkoutForm = document.querySelector("#checkout-form");

    if (checkoutForm !== null) {
        checkoutForm.addEventListener("submit", onCheckoutSubmit);
    }

    const topUpForm = document.querySelector("#topup-form");

    if (topUpForm !== null) {
        topUpForm.addEventListener("submit", onBankTopUpSubmit);
    }

    const creditTransferForm = document.querySelector("#credit-transfer-form");

    if (creditTransferForm !== null) {
        creditTransferForm.addEventListener("submit", onCreditTransferSubmit);
    }

    const repayForm = document.querySelector("#repay-form");

    if (repayForm !== null) {
        repayForm.addEventListener("submit", onRepaySubmit);
    }

    const productForm = document.querySelector("#product-form");

    if (productForm !== null) {
        productForm.addEventListener("submit", onProductFormSubmit);
    }

    const categoryAddForm = document.querySelector("#category-add-form");

    if (categoryAddForm !== null) {
        categoryAddForm.addEventListener("submit", onCategoryAddSubmit);
    }

    const ordersFilterPayment = document.querySelector("#orders-filter-payment");

    if (ordersFilterPayment !== null) {
        ordersFilterPayment.addEventListener("change", onOrderFiltersChange);
    }

    const ordersFilterStage = document.querySelector("#orders-filter-stage");

    if (ordersFilterStage !== null) {
        ordersFilterStage.addEventListener("change", onOrderFiltersChange);
    }

    const catalogBox = document.querySelector("#catalog");

    if (catalogBox !== null) {
        catalogBox.addEventListener("click", onCatalogClick);
    }

    const categoryFiltersBox = document.querySelector("#category-filters");

    if (categoryFiltersBox !== null) {
        categoryFiltersBox.addEventListener("click", onCategoryFilterClick);
    }

    const cartBox = document.querySelector("#cart");

    if (cartBox !== null) {
        cartBox.addEventListener("click", onCartClick);
    }

    const historyBox = document.querySelector("#history");

    if (historyBox !== null) {
        historyBox.addEventListener("click", onHistoryClick);
    }

    const productsBody = document.querySelector("#products-body");

    if (productsBody !== null) {
        productsBody.addEventListener("click", onProductsTableClick);
    }

    const categoriesList = document.querySelector("#categories-list");

    if (categoriesList !== null) {
        categoriesList.addEventListener("click", onCategoriesListClick);
    }

    const adminOrdersList = document.querySelector("#admin-orders-list");

    if (adminOrdersList !== null) {
        adminOrdersList.addEventListener("click", onAdminOrdersClick);
    }
}

function buildActions() {
    return {
        onHome: onHomeClick,
        onNavigate: openView,
        onSearch: onSearchSubmitAction,
        onSearchInput: onSearchInput,
        onToggleFilters: onFiltersClick,
        onResetFilters: onResetFilters,
        onPromoPrev: onPromoPrevClick,
        onPromoNext: onPromoNextClick,
        onPromoOpen: onPromoOpenClick,
        onSelect: openProductDialog,
        onQuickAdd: onQuickAdd,
        onCategoryFilter: handleCategoryFilter,
        onCloseDialog: onDialogCloseClick,
        onAddToCart: onAddToCartClick,
        onMinus: function (id) {
            handleCartAction("minus", id);
        },
        onPlus: function (id) {
            handleCartAction("plus", id);
        },
        onRemove: function (id) {
            handleCartAction("remove", id);
        },
        onClearCart: onClearCartClick,
        onCheckout: onCheckoutClick,
        onContinueToCatalog: onContinueClick,
        onBackToCart: onBackToCartClick,
        onGoogleSignIn: onGoogleSignInClick,
        onLogout: onLogoutClick,
        onAccountHistory: onAccountHistoryClick,
        onAccountBank: onAccountBankClick,
        onHistoryLogin: onHistoryLoginClick,
        onPay: handlePayOrder,
        onBankLogin: onBankLoginClick,
        onAdminEnter: onAdminEnterClick,
        onAdminExit: onAdminExitClick,
        onAdminLock: onAdminLockClick,
        onAdminTab: onAdminTabAction,
        onProductEdit: applyProductEdit,
        onProductEditById: onProductEditById,
        onProductNew: onProductNew,
        onProductToggleArchive: onProductToggleArchive,
        onProductDelete: onProductDelete,
        onCategoryAction: handleCategoryAction,
        onOrderStage: handleOrderStage
    };
}

function init() {
    loadCatalog();

    if (getCatalogError() !== "") {
        setStorageError(getCatalogError());
    }

    loadOrderAdmin();
    loadCart();
    loadProfile();
    loadOrders();

    if (getOrdersError() !== "") {
        setStorageError(getOrdersError());
    }

    loadBank();
    currentActions = buildActions();
    mountApp(currentActions);
    attachHandlers();
    showStorageError(getStorageError());
    openView("catalog");
    renderCartView();
    renderAccountView();
    renderHistoryView();
}

init();
