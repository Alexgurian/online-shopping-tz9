export function el(tag, className, text) {
    const node = document.createElement(tag);

    if (typeof className === "string" && className !== "") {
        node.className = className;
    }

    if (text !== undefined && text !== null) {
        node.textContent = text;
    }

    return node;
}

export function productPhoto(id) {
    if (id <= 9) {
        return el("span", "photo photo-" + id, "");
    }

    return el("span", "placeholder", "Полка");
}
