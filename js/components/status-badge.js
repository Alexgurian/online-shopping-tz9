import { el } from "./dom.js";

export function createStatusBadge(props) {
    const options = props === null || props === undefined ? {} : props;
    const kind = options.kind;
    let className;

    if (kind === "stage") {
        className = "stage-badge";

        if (options.error === true) {
            className += " stage-error";
        } else if (options.stageCode === true && typeof options.stage === "string" && options.stage !== "") {
            className += " stage-" + options.stage.toLowerCase();
        }
    } else if (kind === "archive") {
        className = options.archived === true ? "state-badge archived" : "state-badge active";
    } else {
        className = "order-status";

        if (options.paid === true) {
            className += " paid";
        }
    }

    const text = options.text === undefined || options.text === null ? "" : String(options.text);
    return el("span", className, text);
}
