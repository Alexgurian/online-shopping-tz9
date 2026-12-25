function addTokens(list, value) {
    if (typeof value !== "string") {
        return;
    }

    const parts = value.split(" ");

    for (let i = 0; i < parts.length; i++) {
        const token = parts[i].trim();

        if (token === "") {
            continue;
        }

        let exists = false;

        for (let j = 0; j < list.length; j++) {
            if (list[j] === token) {
                exists = true;
                break;
            }
        }

        if (!exists) {
            list.push(token);
        }
    }
}

export function createButton(props, onClick) {
    const options = props === null || props === undefined ? {} : props;
    const node = document.createElement("button");
    const tokens = [];

    if (options.variant === "primary") {
        addTokens(tokens, "btn btn-primary");
    } else if (options.variant === "danger") {
        addTokens(tokens, "btn btn-danger");
    } else if (options.variant !== "plain") {
        addTokens(tokens, "btn");
    }

    if (options.size === "sm") {
        addTokens(tokens, "btn-sm");
    }

    addTokens(tokens, options.className);

    if (tokens.length > 0) {
        node.className = tokens.join(" ");
    }

    const text = options.text === undefined || options.text === null ? "" : String(options.text);
    node.textContent = text;

    const type = typeof options.type === "string" && options.type !== "" ? options.type : "button";
    node.setAttribute("type", type);

    if (typeof options.id === "string" && options.id !== "") {
        node.id = options.id;
    }

    if (typeof options.ariaLabel === "string" && options.ariaLabel !== "") {
        node.setAttribute("aria-label", options.ariaLabel);
    }

    if (typeof options.title === "string" && options.title !== "") {
        node.setAttribute("title", options.title);
    }

    node.disabled = options.disabled === true;

    const data = options.data;

    if (data !== null && data !== undefined && typeof data === "object") {
        for (let key in data) {
            const value = data[key];

            if (key !== "" && value !== null && value !== undefined) {
                node.setAttribute("data-" + key, String(value));
            }
        }
    }

    if (typeof onClick === "function") {
        node.addEventListener("click", function (event) {
            event.stopPropagation();
            onClick(props);
        });
    }

    return node;
}
