export function createFooter(props) {
    const data = props && typeof props === "object" ? props : {};
    const text = data.text === undefined || data.text === null
        ? "Полка — учебный интернет-магазин. Данные хранятся в браузере."
        : String(data.text);
    const node = document.createElement("footer");
    node.id = "app-footer";
    node.className = "app-footer";
    node.textContent = text;
    return node;
}
