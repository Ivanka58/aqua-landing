/* ==========================================================================
   Анимации появления: GSAP + ScrollTrigger.
   Только transform/opacity (без layout-свойств), одноразовые reveal-батчи,
   счётчики цифр. При reduced-motion не создаётся ни одного твина.
   ========================================================================== */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const toArray = (target) =>
    (Array.isArray(target) ? target : gsap.utils.toArray(target)).filter(Boolean);

export async function initAnimations({ reduced = false } = {}) {
    const root = document.documentElement;
    const state = (window.__aqua = window.__aqua || {});
    state.motion = { reduced: Boolean(reduced), ready: false };

    if (reduced) {
        root.classList.add("is-reduced");
        state.motion.ready = true;
        return;
    }

    /* Ждём локальные шрифты (не дольше 450 мс), чтобы строки hero не «прыгали» */
    try {
        if (document.fonts && document.fonts.ready) {
            await Promise.race([Promise.resolve(document.fonts.ready), wait(450)]);
        }
    } catch {
        /* шрифты не критичны для анимации */
    }

    /* ------------------------------ Hero intro ---------------------------- */

    const lines = toArray(".hero__line");
    const chips = toArray(".hero__chip");
    const floats = toArray(".hero__float");

    const tl = gsap.timeline({ delay: 0.06, defaults: { ease: "power3.out" } });
    if (lines.length) gsap.set(lines, { y: 0, yPercent: 114 });

    /**
     * Появление с подстраховкой: после завершения элементу ставится класс is-in
     * (он перекрывает стартовое opacity: 0 из CSS) и только потом очищаются
     * инлайн-стили, чтобы вернуть CSS-ховеры и анимации.
     */
    const tweenIn = (targets, { y = 16, duration = 0.7, stagger = 0, scaleFrom = 0, position } = {}) => {
        const els = toArray(targets);
        if (!els.length) return tl;
        const from = { autoAlpha: 0, y };
        const to = {
            autoAlpha: 1,
            y: 0,
            duration,
            stagger,
            ease: "power3.out",
            onComplete: () => {
                els.forEach((el) => el.classList.add("is-in"));
                gsap.set(els, { clearProps: "all" });
            },
        };
        if (scaleFrom) {
            from.scale = scaleFrom;
            to.scale = 1;
        }
        return tl.fromTo(els, from, to, position);
    };

    tweenIn("[data-hero='badge']", { duration: 0.65, position: 0 });

    if (lines.length) {
        tl.fromTo(
            lines,
            { yPercent: 114 },
            {
                yPercent: 0,
                duration: 1.05,
                stagger: 0.1,
                ease: "power3.out",
                onComplete: () => {
                    lines.forEach((el) => el.classList.add("is-in"));
                    gsap.set(lines, { clearProps: "all" });
                },
            },
            0.12
        );
    }

    tweenIn("[data-hero='slogan']", { duration: 0.7, position: "-=0.55" });
    tweenIn(chips, { duration: 0.55, y: 14, stagger: 0.06, position: "-=0.42" });
    tweenIn("[data-hero='order']", { duration: 0.7, y: 18, position: "-=0.38" });
    tweenIn("[data-hero='visual']", { duration: 1.25, y: 0, scaleFrom: 0.92, position: 0.16 });
    tweenIn(floats, { duration: 0.55, y: 0, stagger: 0.14, position: "-=0.75" });

    /* ------------------------- Reveal при скролле ------------------------- */

    const reveals = toArray("[data-reveal]");
    if (reveals.length) {
        gsap.set(reveals, { opacity: 0, y: 28 });
        ScrollTrigger.batch(reveals, {
            start: "top 88%",
            once: true,
            onEnter: (batch) => {
                gsap.to(batch, {
                    opacity: 1,
                    y: 0,
                    duration: 0.85,
                    ease: "power3.out",
                    stagger: 0.085,
                    overwrite: true,
                    onComplete: () => {
                        batch.forEach((el) => el.classList.add("is-revealed"));
                        gsap.set(batch, { clearProps: "transform,opacity" });
                    },
                });
            },
        });
    }

    /* --------------------------- Счётчики цифр ---------------------------- */

    toArray("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count) || 0;
        const counter = { value: 0 };
        el.textContent = "0";
        ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: () => {
                gsap.to(counter, {
                    value: target,
                    duration: 1.35,
                    ease: "power2.out",
                    onUpdate: () => {
                        el.textContent = String(Math.round(counter.value));
                    },
                    onComplete: () => {
                        el.textContent = String(target);
                    },
                });
            },
        });
    });

    /* Пересчёт позиций, когда меняется высота страницы (отзывы, шрифты) */
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("aqua:layout", refresh);
    window.addEventListener("load", refresh);
    window.setTimeout(refresh, 1200);

    state.motion.ready = true;
}
