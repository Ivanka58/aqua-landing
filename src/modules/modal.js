/* ==========================================================================
   Модалка заявки (<dialog>): открывается со всех кнопок [data-order],
   тексты берутся из config.orders. Закрытие — крестик, клик по фону, Esc.
   Здесь же — копирование телефона и кнопка «ВКонтакте — скоро».
   ========================================================================== */

import config from "../config.js";
import { toast } from "./toast.js";
import { closeMenu } from "./nav.js";

export function initModal() {
    const dialog = document.getElementById("order-modal");
    if (!dialog) return;

    const labelEl = document.getElementById("order-label");
    const titleEl = document.getElementById("order-title");
    const textEl = document.getElementById("order-text");
    const copyBtn = document.getElementById("copy-phone");

    let lastTrigger = null;
    let closing = false;
    let closeTimer = 0;

    const setContent = (kind, payload = {}) => {
        const base = config.orders[kind] || config.orders.water;
        let { label, title, text } = base;

        if (kind === "route") {
            const route = config.orders.route;
            label = route.label;
            title = payload.route || "Межгород";
            text = route.textTemplate.replace("{price}", payload.price || "");
        }

        if (labelEl) labelEl.textContent = label;
        if (titleEl) titleEl.textContent = title;
        if (textEl) textEl.textContent = text;
        dialog.dataset.kind = kind;
    };

    function finishClose() {
        closing = false;
        dialog.classList.remove("is-closing");
        if (dialog.open) dialog.close();
        document.documentElement.classList.remove("is-locked");
        if (lastTrigger && typeof lastTrigger.focus === "function" && document.contains(lastTrigger)) {
            lastTrigger.focus({ preventScroll: true });
        }
        lastTrigger = null;
    }

    function closeModal() {
        if (!dialog.open || closing) return;
        closing = true;
        dialog.classList.add("is-closing");
        window.clearTimeout(closeTimer);
        closeTimer = window.setTimeout(finishClose, 240);
    }

    function openModal(kind, payload, trigger) {
        window.clearTimeout(closeTimer);
        closing = false;
        dialog.classList.remove("is-closing");
        closeMenu();
        setContent(kind, payload);
        lastTrigger = trigger || document.activeElement;

        if (typeof dialog.showModal === "function") {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
        }
        document.documentElement.classList.add("is-locked");

        const focusTarget = dialog.querySelector(".order-opt--tg") || dialog.querySelector("button, a");
        if (focusTarget) window.setTimeout(() => focusTarget.focus({ preventScroll: true }), 60);

        const state = (window.__aqua = window.__aqua || {});
        state.lastOrder = { kind, title: titleEl ? titleEl.textContent : "" };
    }

    /* ----------------------- Открытие со всех кнопок ---------------------- */

    document.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-order]");
        if (!trigger) return;
        event.preventDefault();
        const kind = trigger.dataset.order || "water";
        const payload = { route: trigger.dataset.route, price: trigger.dataset.price };
        openModal(kind, payload, trigger);
    });

    /* ------------------------------- Закрытие ----------------------------- */

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeModal();
        if (event.target.closest("[data-modal-close]")) closeModal();
    });

    dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeModal();
    });

    dialog.addEventListener("close", () => {
        dialog.classList.remove("is-closing");
        closing = false;
        document.documentElement.classList.remove("is-locked");
    });

    /* --------------------------- Копирование номера ----------------------- */

    async function copyText(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch {
            /* пробуем запасной способ ниже */
        }
        try {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand("copy");
            area.remove();
            return ok;
        } catch {
            return false;
        }
    }

    if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
            const ok = await copyText(copyBtn.dataset.phone || config.contacts.phoneDisplay);
            toast(ok ? config.ui.phoneCopied : config.ui.copyFailed, { error: !ok, duration: 2200 });
        });
    }

    /* --------------------- ВКонтакте — скоро (тост) ----------------------- */

    document.addEventListener("click", (event) => {
        const vk = event.target.closest("[data-vk-soon]");
        if (!vk) return;
        toast(config.ui.vkSoon, { duration: 2600 });
    });
}
