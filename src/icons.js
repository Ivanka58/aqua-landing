/* ==========================================================================
   Набор аккуратных SVG-иконок (24×24, currentColor, без внешних файлов).
   ========================================================================== */

const stroke = (body, cls = "") =>
    `<svg class="icon${cls ? " " + cls : ""}" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

const fill = (body, cls = "") =>
    `<svg class="icon${cls ? " " + cls : ""}" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false">${body}</svg>`;

/* Фирменный бумажный самолётик Telegram — путь из логотипа logotg.svg */
const telegram = (cls = "") =>
    `<svg class="icon icon--tg${cls ? " " + cls : ""}" viewBox="0 0 1000 1000" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><path d="M226.3,494.7c145.8-63.5,243-105.4,291.6-125.6c138.9-57.8,167.7-67.8,186.5-68.1c4.1-0.1,13.4,1,19.4,5.8c5.1,4.1,6.5,9.6,7.1,13.5s1.5,12.8,0.8,19.7c-7.5,79.1-40.1,270.9-56.6,359.5c-7,37.5-20.8,50-34.2,51.3c-29,2.7-51.1-19.2-79.2-37.6c-44-28.8-68.9-46.8-111.6-75c-49.4-32.5-17.4-50.4,10.8-79.6c7.4-7.6,135.3-124,137.8-134.6c0.3-1.3,0.6-6.2-2.3-8.8s-7.2-1.7-10.4-1c-4.4,1-74.7,47.5-210.9,139.4c-20,13.7-38,20.4-54.2,20c-17.9-0.4-52.2-10.1-77.7-18.4c-31.3-10.2-56.2-15.6-54-32.8C190.3,513.3,202.7,504.1,226.3,494.7z"/></svg>`;

const vk = (cls = "") =>
    `<svg class="icon${cls ? " " + cls : ""}" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.6 7.4 6.4 16.6 10.2 7.4"/><path d="M13.2 7.4v9.2"/><path d="m19.4 7.4-5.3 4.7 5.6 4.5"/></svg>`;

const ICONS = {
    droplet: () =>
        stroke(
            `<path d="M12 3.1c3.5 4.2 6.1 7.5 6.1 10.8a6.1 6.1 0 0 1-12.2 0C5.9 10.6 8.5 7.3 12 3.1Z"/><path d="M9.1 14.1a3 3 0 0 0 2.7 2.9"/>`
        ),
    box: () => stroke(`<path d="M12 3 4.5 7v10L12 21l7.5-4V7L12 3Z"/><path d="M4.5 7 12 11l7.5-4M12 11v10"/>`),
    pin: () =>
        stroke(
            `<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/>`
        ),
    wallet: () =>
        stroke(
            `<path d="M4.2 7.4A2.4 2.4 0 0 1 6.6 5h11v3"/><rect x="3" y="7.5" width="18" height="12" rx="2.6"/><path d="M16 13.5h2.4"/>`
        ),
    truck: () =>
        stroke(
            `<path d="M3 6.8h11v9.2H3z"/><path d="M14 9.6h3.7l3.3 3.2v3.2h-7z"/><circle cx="7.4" cy="17.8" r="1.9"/><circle cx="16.8" cy="17.8" r="1.9"/>`
        ),
    barrel: () =>
        stroke(
            `<ellipse cx="12" cy="6.2" rx="6.4" ry="2.6"/><path d="M5.6 6.2v11.6c0 1.4 2.9 2.6 6.4 2.6s6.4-1.2 6.4-2.6V6.2"/><path d="M5.6 11.4c0 1.4 2.9 2.5 6.4 2.5s6.4-1.1 6.4-2.5"/>`
        ),
    factory: () =>
        stroke(
            `<path d="M3 20.5V9.8l5 3V9.8l5 3V6.2l8 4.3v10H3Z"/><path d="M7 20.5v-3.6M12 20.5v-3.6M17 20.5v-3.6"/>`
        ),
    wrench: () =>
        stroke(
            `<path d="M14.8 6.4a4.4 4.4 0 0 0-5.7 5.7l-5.5 5.5a2 2 0 0 0 2.8 2.8l5.5-5.5a4.4 4.4 0 0 0 5.7-5.7l-2.7 2.7-2.7-.7-.7-2.7 3.3-2.1Z"/>`
        ),
    building: () =>
        stroke(
            `<path d="M4 21V8.6l6.2-3V21"/><path d="M10.2 21V10.8l5.6 2V21"/><path d="M15.8 21V8.4L20 10.4V21"/><path d="M2.5 21h19"/><path d="M6.7 11.4h.9M6.7 14.6h.9M6.7 17.8h.9M12.8 15.4h.9M12.8 18.2h.9"/>`
        ),
    phone: () =>
        stroke(
            `<path d="M6.5 3.6h3l1.5 4-2 1.5a12.4 12.4 0 0 0 5.9 5.9l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.5 5.8a2 2 0 0 1 2-2.2Z"/>`
        ),
    telegram,
    vk,
    headset: () =>
        stroke(
            `<path d="M4.4 13.2v-1.6a7.6 7.6 0 0 1 15.2 0v1.6"/><rect x="3.2" y="12.6" width="4.2" height="6.4" rx="2.1"/><rect x="16.6" y="12.6" width="4.2" height="6.4" rx="2.1"/><path d="M19 19v.3a2.3 2.3 0 0 1-2.3 2.3H13.2"/>`
        ),
    clock: () => stroke(`<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.1 2"/>`),
    check: () => stroke(`<path d="m5.2 12.6 4.4 4.4 9.2-9.8"/>`),
    arrowRight: () => stroke(`<path d="M4.5 12h14.6m0 0-5.8-5.8m5.8 5.8-5.8 5.8"/>`),
    arrowUp: () => stroke(`<path d="M12 19.4V4.8m0 0-5.8 5.8M12 4.8l5.8 5.8"/>`),
    arrowUpRight: () => stroke(`<path d="M7 17 17 7m0 0H8.2M17 7v8.8"/>`),
    copy: () =>
        stroke(
            `<rect x="8.6" y="8.6" width="11" height="11" rx="2.6"/><path d="M15.4 8.6V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>`
        ),
    close: () => stroke(`<path d="m6.2 6.2 11.6 11.6M17.8 6.2 6.2 17.8"/>`),
    bolt: () => stroke(`<path d="M13.2 2.8 4.8 13.6h6.1l-1 7.6 8.3-10.8h-6.1l1.1-7.6Z"/>`),
    shield: () =>
        stroke(
            `<path d="M12 3.2 19 6v5.4c0 4.5-2.9 8-7 9.4-4.1-1.4-7-4.9-7-9.4V6l7-2.8Z"/><path d="m8.8 11.9 2.2 2.2 4.2-4.4"/>`
        ),
    sparkles: () =>
        stroke(
            `<path d="M12 3.6 13.7 9l5.4 1.7-5.4 1.7L12 17.8l-1.7-5.4L4.9 10.7 10.3 9 12 3.6Z"/><path d="M19 16.4v4M17 18.4h4"/>`
        ),
    star: () => fill(`<path d="m12 3.4 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.7l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.4Z"/>`),
    starHalf: () => fill(`<path d="M12 3.4V16.7l5.2 2.7-1-5.8 4.2-4.1-5.8-.8L12 3.4Z"/>`),
    plus: () => stroke(`<path d="M12 5.5v13M5.5 12h13"/>`),
    menu: () => stroke(`<path d="M4 7h16M4 12h16M4 17h16"/>`),
    route: () => stroke(`<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3.2 3.2 0 0 0 0-6.4H9a3.2 3.2 0 0 1 0-6.4h6.8"/>`),
    ruble: () => stroke(`<path d="M8 20V4.5h4.6a4.4 4.4 0 0 1 0 8.8H6.4M6 16.8h8.4"/>`),
    plug: () =>
        stroke(
            `<path d="M9 2.8v4.4M15 2.8v4.4"/><path d="M6.2 7.2h11.6v3.6a5.8 5.8 0 0 1-11.6 0V7.2Z"/><path d="M12 16.6v4.6"/>`
        ),
};

/**
 * Вернуть SVG-иконку по имени.
 * @param {keyof typeof ICONS} name
 * @param {string} [cls]
 */
export function icon(name, cls = "") {
    const fn = ICONS[name];
    if (!fn) return "";
    return fn(cls);
}

export const iconNames = Object.keys(ICONS);
