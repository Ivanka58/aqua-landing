/* ==========================================================================
   Таймер акции «Скидка 15% на первый заказ».
   Дедлайн (3 дня, до 23:59:59) хранится в localStorage, чтобы у каждого
   посетителя отсчёт шёл от его первого визита. Когда время вышло — стартует
   новое окно, чтобы акция не «залипала» на нулях.
   ========================================================================== */

const STORAGE_KEY = "aqua_promo_deadline";
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

function readDeadline(days) {
    const now = Date.now();
    let deadline = 0;
    try {
        deadline = Number(window.localStorage.getItem(STORAGE_KEY));
    } catch {
        deadline = 0;
    }
    if (!Number.isFinite(deadline) || deadline <= now) {
        const end = new Date(now + days * DAY);
        end.setHours(23, 59, 59, 999);
        deadline = end.getTime();
        try {
            window.localStorage.setItem(STORAGE_KEY, String(deadline));
        } catch {
            /* приватный режим — просто считаем от текущего момента */
        }
    }
    return deadline;
}

const pad = (n) => String(n).padStart(2, "0");

export function initPromo({ durationDays = 3 } = {}) {
    const root = document.getElementById("countdown");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-minutes");
    const sEl = document.getElementById("cd-seconds");
    if (!root || !hEl || !mEl || !sEl) return;

    const state = (window.__aqua = window.__aqua || {});
    state.promo = { deadline: 0, remaining: 0 };

    let deadline = readDeadline(durationDays);
    let timer = 0;

    function render() {
        const now = Date.now();
        let diff = deadline - now;

        if (diff <= 0) {
            /* Время вышло — запускаем новое окно акции */
            try {
                window.localStorage.removeItem(STORAGE_KEY);
            } catch {
                /* ignore */
            }
            deadline = readDeadline(durationDays);
            diff = Math.max(0, deadline - now);
        }

        const hours = Math.floor(diff / HOUR);
        const minutes = Math.floor((diff % HOUR) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);

        hEl.textContent = pad(hours);
        mEl.textContent = pad(minutes);
        sEl.textContent = pad(seconds);
        root.dataset.deadline = String(deadline);
        state.promo.deadline = deadline;
        state.promo.remaining = diff;
    }

    render();
    /* Обновляем 4 раза в секунду — дешевле, чем rAF, и секунды не «скачут» */
    timer = window.setInterval(render, 250);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            window.clearInterval(timer);
            timer = 0;
        } else if (!timer) {
            render();
            timer = window.setInterval(render, 250);
        }
    });

    /* При изменении localStorage в соседней вкладке — синхронизируем */
    window.addEventListener("storage", (event) => {
        if (event.key === STORAGE_KEY) {
            deadline = readDeadline(durationDays);
            render();
        }
    });
}
