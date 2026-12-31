/* ==========================================================================
   «Печатающийся» ротатор слоганов в hero.
   Пишет текст по символам, держит паузу, стирает и переходит к следующему.
   При prefers-reduced-motion просто показывает первый слоган.
   ========================================================================== */

export function initSlogan(slogans, { reduced = false } = {}) {
    const wrap = document.querySelector("[data-hero='slogan']");
    const textEl = document.getElementById("slogan-text");
    const iconEl = document.getElementById("slogan-icon");
    if (!wrap || !textEl || !Array.isArray(slogans) || !slogans.length) return;

    const state = (window.__aqua = window.__aqua || {});
    const meta = (state.slogan = { index: 0, total: slogans.length, done: 0, typed: "" });

    const apply = (i) => {
        const cur = slogans[i];
        meta.index = i;
        meta.typed = cur.text;
        if (iconEl) iconEl.textContent = cur.icon;
        wrap.dataset.sloganIndex = String(i);
    };

    const showStatic = (i = 0) => {
        apply(i);
        textEl.textContent = slogans[i].text;
        meta.done = slogans.length;
    };

    if (reduced || slogans.length < 2) {
        showStatic(0);
        return;
    }

    const TYPE_MS = 42;
    const ERASE_MS = 20;
    const HOLD_MS = 2400;
    const GAP_MS = 380;

    let index = 0;
    let chars = Array.from(slogans[0].text);
    let pos = 0;
    let timer = 0;

    apply(0);
    textEl.textContent = "";

    const tick = () => {
        const cur = slogans[index];
        chars = Array.from(cur.text);

        if (pos < chars.length) {
            pos++;
            textEl.textContent = chars.slice(0, pos).join("");
            meta.typed = textEl.textContent;
            if (pos >= chars.length) {
                meta.done++;
                timer = window.setTimeout(erase, HOLD_MS);
            } else {
                /* лёгкая «живая» задержка после знаков препинания */
                const ch = chars[pos - 1];
                const extra = ch === "," || ch === "—" || ch === "…" ? 120 : 0;
                timer = window.setTimeout(tick, TYPE_MS + Math.random() * 26 + extra);
            }
            return;
        }
        erase();
    };

    function erase() {
        if (pos > 0) {
            pos--;
            textEl.textContent = chars.slice(0, pos).join("");
            meta.typed = textEl.textContent;
            timer = window.setTimeout(erase, ERASE_MS);
            return;
        }
        timer = window.setTimeout(() => {
            index = (index + 1) % slogans.length;
            apply(index);
            chars = Array.from(slogans[index].text);
            pos = 0;
            timer = window.setTimeout(tick, TYPE_MS);
        }, GAP_MS);
    }

    timer = window.setTimeout(tick, 700);

    /* Останавливаем печать, когда вкладка скрыта (экономия ресурсов) */
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            window.clearTimeout(timer);
        } else {
            window.clearTimeout(timer);
            timer = window.setTimeout(tick, 500);
        }
    });
}
