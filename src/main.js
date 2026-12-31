/* ==========================================================================
   АкваДелив — точка входа. Собираем разметку из config.js и включаем модули.
   ========================================================================== */

import "./styles/index.css";
import config from "./config.js";
import { renderApp } from "./render.js";
import { initNav } from "./modules/nav.js";
import { initSlogan } from "./modules/slogan.js";
import { initPromo } from "./modules/promo.js";
import { initFaq } from "./modules/faq.js";
import { initModal } from "./modules/modal.js";
import { initReviews } from "./modules/reviews.js";
import { initAnimations } from "./modules/animations.js";
import { initScenes } from "./modules/webgl.js";

const state = (window.__aqua = window.__aqua || {});
state.booted = true;

const root = document.documentElement;
const prefersReduced = (() => {
    try {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
        return false;
    }
})();

function failSafe(error) {
    console.warn("[АкваДелив] Не удалось запустить анимации — показываем контент без них.", error);
    root.classList.add("no-motion");
    root.classList.remove("js");
}

function boot() {
    const app = document.getElementById("app");
    if (!app) return;

    renderApp(app, config);

    if (prefersReduced) root.classList.add("is-reduced");

    initNav();
    initSlogan(config.hero.slogans, { reduced: prefersReduced });
    initPromo({ durationDays: config.promo.durationDays });
    initFaq();
    initModal();
    initReviews({ reduced: prefersReduced });

    /* Анимации появления — параллельно с первой отрисовкой */
    initAnimations({ reduced: prefersReduced })
        .then(() => window.dispatchEvent(new Event("aqua:layout")))
        .catch(failSafe);

    /* 3D-сцены — лениво, после первой отрисовки (внутри initScenes свой afterPaint) */
    initScenes({ reduced: prefersReduced }).catch((error) => {
        console.warn("[АкваДелив] 3D-сцены недоступны, показываем запасные иллюстрации.", error);
        document.querySelectorAll("[data-scene]").forEach((node) => {
            node.classList.remove("is-ready");
            node.classList.add("is-failed");
        });
    });
}

try {
    boot();
} catch (error) {
    failSafe(error);
}
