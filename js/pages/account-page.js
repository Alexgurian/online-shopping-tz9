import { el } from "../components/dom.js";
import { createButton } from "../components/button.js";
import { createNotification } from "../components/notification.js";
import { createFormField } from "../components/form-field.js";
import { updateHeaderUser } from "../components/header.js";

let accountForms = null;
let accountCard = null;
let profileExists = null;
let accountName = null;
let accountEmail = null;
let accountOrders = null;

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

function createNote(text) {
    return el("p", "note", text);
}

function createRegisterPanel() {
    const panel = el("section", "panel", "");
    panel.appendChild(el("h2", "", "Регистрация"));

    const exists = el("p", "note", "Профиль уже создан. Войдите с сохранённым email — " +
        "повторная регистрация его не перезапишет.");
    exists.id = "profile-exists";
    exists.hidden = true;
    panel.appendChild(exists);

    const form = document.createElement("form");
    form.id = "register-form";
    form.setAttribute("novalidate", "");
    form.appendChild(createFormField({
        label: "Имя",
        id: "register-name",
        type: "text",
        autocomplete: "name",
        placeholder: "Алексей"
    }));
    form.appendChild(createFormField({
        label: "Email",
        id: "register-email",
        type: "email",
        autocomplete: "email",
        placeholder: "student@example.com"
    }));
    form.appendChild(createNotification({ id: "register-message" }));
    form.appendChild(createButton({
        text: "Зарегистрироваться",
        variant: "plain",
        className: "wide primary",
        type: "submit"
    }, null));
    panel.appendChild(form);

    profileExists = exists;

    return panel;
}

function createLoginPanel(actions) {
    const panel = el("section", "panel", "");
    panel.appendChild(el("h2", "", "Вход"));

    const form = document.createElement("form");
    form.id = "login-form";
    form.setAttribute("novalidate", "");
    form.appendChild(createFormField({
        label: "Email",
        id: "login-email",
        type: "email",
        autocomplete: "email",
        placeholder: "student@example.com"
    }));
    form.appendChild(createNotification({ id: "login-message" }));
    form.appendChild(createButton({
        text: "Войти",
        variant: "plain",
        className: "wide",
        type: "submit"
    }, null));
    panel.appendChild(form);

    panel.appendChild(createButton({
        id: "google-signin",
        text: "Войти через Google",
        variant: "plain",
        className: "wide",
        type: "button"
    }, function () {
        runAction(actions, "onGoogleSignIn");
    }));

    panel.appendChild(createNote("Учебный вход Google (демо): Алексей, alexey.student.demo@gmail.com."));
    panel.appendChild(createNote("Для учебного входа достаточно email, указанного при регистрации."));

    return panel;
}

function createAccountCard(actions) {
    const card = el("section", "panel account-card", "");
    card.id = "account-card";
    card.hidden = true;
    card.appendChild(el("h2", "", "Личный кабинет"));
    card.appendChild(el("p", "account-kicker", "Учебный профиль"));

    const name = el("p", "account-name", "");
    name.id = "account-name";
    card.appendChild(name);

    const email = el("p", "account-email", "");
    email.id = "account-email";
    card.appendChild(email);

    const orders = el("p", "account-orders", "");
    orders.id = "account-orders";
    card.appendChild(orders);

    const row = el("div", "row", "");
    row.appendChild(createButton({
        id: "account-history",
        text: "История заказов",
        variant: "plain",
        className: "primary",
        type: "button"
    }, function () {
        runAction(actions, "onAccountHistory");
    }));
    row.appendChild(createButton({
        id: "account-bank",
        text: "Банк",
        variant: "plain"
    }, function () {
        runAction(actions, "onAccountBank");
    }));
    row.appendChild(createButton({
        id: "admin-enter",
        text: "Режим администратора",
        variant: "plain",
        className: "admin-enter-button"
    }, function () {
        runAction(actions, "onAdminEnter");
    }));
    row.appendChild(createButton({
        id: "logout-button",
        text: "Выйти",
        variant: "plain"
    }, function () {
        runAction(actions, "onLogout");
    }));
    card.appendChild(row);

    accountName = name;
    accountEmail = email;
    accountOrders = orders;

    return card;
}

export function mountAccountPage(actions) {
    const root = el("section", "view", "");
    root.id = "view-account";
    root.hidden = true;

    const loginNote = el("p", "panel", "Войдите или зарегистрируйтесь, чтобы продолжить оформление. " +
        "Товары останутся в корзине.");
    loginNote.id = "login-note";
    loginNote.hidden = true;
    root.appendChild(loginNote);

    const forms = el("div", "account-grid", "");
    forms.id = "account-forms";
    forms.appendChild(createRegisterPanel());
    forms.appendChild(createLoginPanel(actions));
    root.appendChild(forms);

    const card = createAccountCard(actions);
    root.appendChild(card);

    accountForms = forms;
    accountCard = card;

    return root;
}

export function renderAccountPage(view) {
    if (accountForms === null || accountCard === null || profileExists === null) {
        return;
    }

    const profile = view.profile === undefined ? null : view.profile;
    const loggedIn = view.loggedIn === true && profile !== null;

    if (loggedIn) {
        accountForms.hidden = true;
        accountCard.hidden = false;
        profileExists.hidden = true;

        if (accountName !== null) {
            accountName.textContent = profile.name;
        }

        if (accountEmail !== null) {
            accountEmail.textContent = profile.email;
        }

        if (accountOrders !== null) {
            if (view.ordersCount === 0) {
                accountOrders.textContent = "У вас пока нет заказов";
            } else {
                accountOrders.textContent = "Оформленных заказов: " + view.ordersCount;
            }
        }
    } else {
        accountForms.hidden = false;
        accountCard.hidden = true;
        profileExists.hidden = !view.exists;

        if (view.exists && profile !== null) {
            profileExists.textContent = "Профиль уже создан (" + profile.email +
                "). Войдите — повторная регистрация его не перезапишет.";
        }
    }

    updateHeaderUser(loggedIn ? profile.name : "Гость");
}
