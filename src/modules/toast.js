/* Всплывающее уведомление внизу экрана */

let hideTimer = 0;

export function toast(message, { error = false, duration = 3200 } = {}) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(error));
    el.classList.add("is-show");
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => el.classList.remove("is-show"), duration);
}
