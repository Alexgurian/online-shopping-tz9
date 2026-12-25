import { el } from "./dom.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";
import { priceText } from "../format.js";

function textValue(value) {
    if (value === undefined || value === null) {
        return "";
    }
    return String(value);
}

function numberValue(value) {
    if (value === undefined || value === null) {
        return 0;
    }
    return value;
}

export function createAdminProductRow(props, actions) {
    const data = props && typeof props === "object" ? props : {};
    const rawId = data.id === undefined || data.id === null ? "" : data.id;
    const idText = String(rawId);
    const archived = data.archived === true;
    const row = document.createElement("tr");
    row.setAttribute("data-product-id", idText);

    const idCell = document.createElement("td");
    idCell.textContent = idText;
    row.appendChild(idCell);

    const nameCell = document.createElement("td");
    nameCell.textContent = textValue(data.name);
    row.appendChild(nameCell);

    const categoryCell = document.createElement("td");
    categoryCell.textContent = textValue(data.category);
    row.appendChild(categoryCell);

    const priceCell = document.createElement("td");
    priceCell.className = "admin-price-cell";
    priceCell.textContent = priceText(numberValue(data.price));
    row.appendChild(priceCell);

    const stateCell = document.createElement("td");
    stateCell.appendChild(createStatusBadge({
        kind: "archive",
        text: archived ? "В архиве" : "Активен",
        archived: archived
    }));
    row.appendChild(stateCell);

    const actionsCell = document.createElement("td");
    const box = el("div", "admin-row-actions");
    box.appendChild(createButton({
        text: "Изменить",
        variant: "secondary",
        size: "sm",
        className: "small-button",
        data: { action: "edit", "product-id": idText }
    }, function () {
        if (actions && typeof actions.onEdit === "function") {
            actions.onEdit(rawId);
        }
    }));
    box.appendChild(createButton({
        text: archived ? "Восстановить" : "В архив",
        variant: "secondary",
        size: "sm",
        className: "small-button",
        data: { action: "archive", "product-id": idText }
    }, function () {
        if (actions && typeof actions.onToggleArchive === "function") {
            actions.onToggleArchive(rawId);
        }
    }));
    box.appendChild(createButton({
        text: "Удалить",
        variant: "danger",
        size: "sm",
        className: "small-button danger",
        data: { action: "delete", "product-id": idText }
    }, function () {
        if (actions && typeof actions.onDelete === "function") {
            actions.onDelete(rawId);
        }
    }));
    actionsCell.appendChild(box);
    row.appendChild(actionsCell);
    return row;
}
