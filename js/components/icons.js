const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const ICON_NAMES = [
    "grid",
    "search",
    "history",
    "bank",
    "admin",
    "account",
    "cart",
    "prev",
    "next",
    "filters"
];

function createSvg() {
    const svg = document.createElementNS(SVG_NAMESPACE, "svg");
    svg.setAttribute("width", "22");
    svg.setAttribute("height", "22");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    return svg;
}

function addPath(svg, d) {
    const path = document.createElementNS(SVG_NAMESPACE, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
}

function addCircle(svg, cx, cy, r) {
    const circle = document.createElementNS(SVG_NAMESPACE, "circle");
    circle.setAttribute("cx", cx);
    circle.setAttribute("cy", cy);
    circle.setAttribute("r", r);
    svg.appendChild(circle);
}

function addRect(svg, x, y, width, height, rx) {
    const rect = document.createElementNS(SVG_NAMESPACE, "rect");
    rect.setAttribute("x", x);
    rect.setAttribute("y", y);
    rect.setAttribute("width", width);
    rect.setAttribute("height", height);
    rect.setAttribute("rx", rx);
    svg.appendChild(rect);
}

export function createIcon(name) {
    if (typeof name !== "string" || ICON_NAMES.indexOf(name) === -1) {
        return null;
    }

    const svg = createSvg();

    if (name === "grid") {
        addPath(svg, "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z");
        return svg;
    }

    if (name === "search") {
        addCircle(svg, "10.5", "10.5", "7");
        addPath(svg, "m16 16 5 5");
        return svg;
    }

    if (name === "history") {
        addPath(svg, "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5");
        return svg;
    }

    if (name === "bank") {
        addRect(svg, "2", "5", "20", "14", "3");
        addPath(svg, "M2 10h20M6 15h4");
        return svg;
    }

    if (name === "admin") {
        addPath(svg, "M3 20V10h4v10zM10 20V4h4v16zM17 20v-7h4v7z");
        return svg;
    }

    if (name === "account") {
        addCircle(svg, "12", "7", "4");
        addPath(svg, "M4 21v-2a8 6 0 0 1 16 0v2");
        return svg;
    }

    if (name === "cart") {
        addPath(svg, "M3 3h2l3 13h11l2-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0");
        return svg;
    }

    if (name === "prev") {
        addPath(svg, "M15 6l-6 6 6 6");
        return svg;
    }

    if (name === "next") {
        addPath(svg, "M9 6l6 6-6 6");
        return svg;
    }

    if (name === "filters") {
        addPath(svg, "M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z");
        return svg;
    }

    return null;
}
