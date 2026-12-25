import { createButton } from "./button.js";

export function createNotification(props, actions) {
    const options = props === null || props === undefined ? {} : props;
    const variant = options.variant === "toast" ? "toast" : "message";
    const node = document.createElement("p");
    const text = options.text === undefined || options.text === null ? "" : String(options.text);

    node.textContent = text;

    if (variant === "toast") {
        const role = typeof options.role === "string" && options.role !== "" ? options.role : "status";
        node.setAttribute("role", role);
    } else {
        node.className = options.type === "success" ? "message success" : "message";

        if (typeof options.role === "string" && options.role !== "") {
            node.setAttribute("role", options.role);
        }
    }

    if (typeof options.id === "string" && options.id !== "") {
        node.id = options.id;
    }

    node.hidden = options.hidden === true;

    if (options.dismissible === true) {
        node.appendChild(createButton({
            text: "×",
            variant: "plain",
            className: "notification-close",
            ariaLabel: "Закрыть уведомление"
        }, function () {
            node.hidden = true;

            if (actions && typeof actions.onClose === "function") {
                actions.onClose(node);
            }
        }));
    }

    return node;
}

export function updateNotification(node, props) {
    if (node === null || node === undefined) {
        return node;
    }

    const options = props === null || props === undefined ? {} : props;
    const hasHidden = Object.prototype.hasOwnProperty.call(options, "hidden");

    if (node.id === "notice") {
        node.textContent = options.text === undefined || options.text === null ? "" : String(options.text);

        if (hasHidden) {
            node.hidden = options.hidden === true;
        }

        return node;
    }

    node.className = options.type === "success" ? "message success" : "message";

    if (options.text !== undefined && options.text !== null) {
        node.textContent = String(options.text);
    }

    if (hasHidden) {
        node.hidden = options.hidden === true;
    }

    return node;
}
