export function createFormField(props) {
    const options = props === null || props === undefined ? {} : props;
    const field = document.createElement("label");
    field.className = "field";
    field.textContent = options.label === undefined || options.label === null ? "" : String(options.label);

    let control;

    if (Array.isArray(options.options)) {
        control = document.createElement("select");
        const list = options.options;

        for (let i = 0; i < list.length; i++) {
            const item = list[i];
            const option = document.createElement("option");
            const optionValue = item.value === undefined || item.value === null ? "" : String(item.value);
            option.value = optionValue;
            option.textContent = item.text === undefined || item.text === null ? optionValue : String(item.text);
            control.appendChild(option);
        }

        if (typeof options.value === "string" && options.value !== "") {
            control.value = options.value;
        }
    } else {
        control = document.createElement("input");
        const type = typeof options.type === "string" && options.type !== "" ? options.type : "text";
        control.setAttribute("type", type);

        if (options.value !== undefined && options.value !== null && String(options.value) !== "") {
            control.value = String(options.value);
        }

        if (typeof options.placeholder === "string" && options.placeholder !== "") {
            control.setAttribute("placeholder", options.placeholder);
        }

        if (typeof options.autocomplete === "string" && options.autocomplete !== "") {
            control.setAttribute("autocomplete", options.autocomplete);
        }

        if (typeof options.inputmode === "string" && options.inputmode !== "") {
            control.setAttribute("inputmode", options.inputmode);
        }
    }

    if (typeof options.name === "string" && options.name !== "") {
        control.setAttribute("name", options.name);
    }

    if (typeof options.id === "string" && options.id !== "") {
        control.id = options.id;
    }

    if (typeof options.ariaLabel === "string" && options.ariaLabel !== "") {
        control.setAttribute("aria-label", options.ariaLabel);
    }

    if (typeof options.onInput === "function") {
        control.addEventListener("input", function () {
            options.onInput(control);
        });
    }

    if (typeof options.onChange === "function") {
        control.addEventListener("change", function () {
            options.onChange(control);
        });
    }

    const hasError = typeof options.error === "string" && options.error !== "";

    if (hasError) {
        control.setAttribute("aria-invalid", "true");
    }

    field.appendChild(control);

    if (hasError) {
        const errorNode = document.createElement("span");
        errorNode.className = "message";
        errorNode.id = (typeof options.id === "string" ? options.id : "") + "-error";
        errorNode.textContent = options.error;
        field.appendChild(errorNode);
    }

    return field;
}
