import { el } from "./dom.js";
import { createButton } from "./button.js";

export function createEmptyState(props, actions) {
    const options = props === null || props === undefined ? {} : props;
    const buttonProps = options.button === null || options.button === undefined ? null : options.button;
    let tag = options.tag;

    if (typeof tag !== "string" || tag === "") {
        tag = buttonProps !== null ? "div" : "p";
    }

    const className = typeof options.className === "string" ? options.className : "empty";
    const text = options.text === undefined || options.text === null ? "" : String(options.text);
    const node = el(tag, className, text);

    if (typeof options.id === "string" && options.id !== "") {
        node.id = options.id;
    }

    node.hidden = options.hidden === true;

    if (buttonProps !== null) {
        const buttonOptions = {};

        for (let key in buttonProps) {
            buttonOptions[key] = buttonProps[key];
        }

        if (buttonOptions.variant === undefined) {
            buttonOptions.variant = "plain";
        }

        const buttonNode = createButton(buttonOptions, function () {
            if (actions && typeof actions.onAction === "function") {
                actions.onAction();
            }
        });

        node.appendChild(buttonNode);
    }

    return node;
}
