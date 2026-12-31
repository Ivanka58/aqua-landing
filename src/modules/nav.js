/* ==========================================================================
   Шапка: фон при скролле, прогресс-бар чтения, активный пункт меню,
   мобильное меню, кнопка поддержки с подсказкой.
   ========================================================================== */

import config from "../config.js";

let closeMenuRef = () => {};

/** Закрыть мобильное меню (используется модалкой заказа) */
export function closeMenu() {
    closeMenuRef();
}

export function initNav() {
    const header = document.getElementById("header");
    const progress = document.getElementById("scroll-progress");
    const burger = document.getElementById("burger");
    const menu = document.getElementById("mobile-menu");
    const links = Array.from(document.querySelectorAll("[data-nav-link]"));
    const sections = config.nav.map((n) => document.getElementById(n.id)).filter(Boolean);
    const support = document.getElementById("support");
    const supportBubble = document.getElementById("support-bubble");
    const root = document.documentElement;

    let ticking = false;
    let menuOpen = false;
    let bubbleShown = false;

    /* --------------------------- Скролл-события --------------------------- */

    function onScroll() {
        ticking = false;
        const y = window.scrollY || root.scrollTop || 0;
        const vh = window.innerHeight || 800;
        const max = Math.max(1, root.scrollHeight - vh);

        if (header) header.classList.toggle("is-scrolled", y > 24);
        if (progress) {
            const p = Math.min(1, Math.max(0, y / max));
            progress.style.transform = `scaleX(${p.toFixed(4)})`;
        }

        /* Активный раздел: «проба» чуть выше середины экрана */
        const probe = y + Math.min(vh * 0.4, 340);
        let activeId = "";
        for (const section of sections) {
            const top = section.getBoundingClientRect().top + y;
            if (probe >= top && probe < top + section.offsetHeight) {
                activeId = section.id;
                break;
            }
        }
        /* У самого низа подсвечиваем последний пункт */
        if (y > 0 && y + vh >= root.scrollHeight - 4 && sections.length) {
            activeId = sections[sections.length - 1].id;
        }
        for (const link of links) {
            link.classList.toggle("is-active", Boolean(activeId) && link.dataset.navLink === activeId);
        }

        /* Кнопка поддержки появляется после первого экрана */
        if (support) {
            const show = y > vh * 0.62;
            support.classList.toggle("is-visible", show);
            if (show && !bubbleShown) {
                bubbleShown = true;
                window.setTimeout(() => supportBubble && supportBubble.classList.add("is-show"), 900);
                window.setTimeout(() => supportBubble && supportBubble.classList.remove("is-show"), 8600);
            }
        }
    }

    function requestScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(onScroll);
    }

    window.addEventListener("scroll", requestScroll, { passive: true });
    window.addEventListener("resize", requestScroll, { passive: true });
    window.addEventListener("load", requestScroll);
    onScroll();

    /* ---------------------------- Мобильное меню -------------------------- */

    function setMenu(open) {
        if (!burger || !menu) return;
        menuOpen = open;
        menu.classList.toggle("is-open", open);
        burger.classList.toggle("is-active", open);
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? config.ui.menuClose : config.ui.menuOpen);
        menu.setAttribute("aria-hidden", String(!open));
        root.classList.toggle("is-locked", open);

        if (open) {
            const first = menu.querySelector("a, button");
            if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 80);
        } else if (document.activeElement && menu.contains(document.activeElement)) {
            burger.focus({ preventScroll: true });
        }
    }

    closeMenuRef = () => {
        if (menuOpen) setMenu(false);
    };

    if (burger && menu) {
        burger.addEventListener("click", () => setMenu(!menuOpen));

        menu.addEventListener("click", (event) => {
            const link = event.target.closest("a[href^='#']");
            if (link) setMenu(false);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && menuOpen) {
                event.preventDefault();
                setMenu(false);
            }
        });

        window.addEventListener("resize", () => {
            if (menuOpen && window.innerWidth > 1100) setMenu(false);
        });
    }

    /* ------------------------------- Поддержка ---------------------------- */

    if (support) {
        support.addEventListener("click", () => {
            window.open(config.contacts.supportUrl, "_blank", "noopener,noreferrer");
        });
    }
}
