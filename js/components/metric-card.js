import { el } from "./dom.js";

function textValue(value) {
    if (value === undefined || value === null) {
        return "";
    }
    return String(value);
}

export function createMetricCard(props) {
    const data = props && typeof props === "object" ? props : {};
    const node = document.createElement("div");
    node.className = data.accent === true ? "analytics-card analytics-card-accent" : "analytics-card";
    node.appendChild(el("span", "analytics-label", textValue(data.label)));
    const strong = document.createElement("strong");
    if (data.id !== "" && data.id !== null && data.id !== undefined) {
        strong.id = String(data.id);
    }
    const value = textValue(data.value);
    const unit = textValue(data.unit);
    strong.textContent = unit !== "" ? value + " " + unit : value;
    node.appendChild(strong);
    return node;
}
