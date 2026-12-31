/* ==========================================================================
   Отзывы: статические из конфига + живые из Supabase (REST без SDK),
   «показать все», средняя оценка и форма добавления отзыва.
   Если Supabase недоступен — отзыв сохраняется в localStorage и не теряется.
   ========================================================================== */

import config from "../config.js";
import { icon } from "../icons.js";
import { toast } from "./toast.js";

const R = config.reviews;
const LOCAL_KEY = "site_reviews";
const LIVE_URL =
    `${R.supabase.url}/rest/v1/reviews?select=id,username,rating,comment,created_at&is_deleted=eq.false&order=created_at.desc`;
const INSERT_URL = `${R.supabase.url}/rest/v1/reviews`;
const AUTH_HEADERS = {
    apikey: R.supabase.anonKey,
    Authorization: `Bearer ${R.supabase.anonKey}`,
};

/* ------------------------------ Утилиты ---------------------------------- */

const esc = (v) =>
    String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const clampRating = (v) => Math.min(5, Math.max(1, Math.round(Number(v) || 5)));

function plural(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "отзыв";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "отзыва";
    return "отзывов";
}

function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    try {
        const day = d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
        return day.replace(/\s*г\.$/, "");
    } catch {
        return d.toLocaleDateString("ru-RU");
    }
}

function starsHtml(rating, withOff = true) {
    const rounded = Math.round(Number(rating) || 0);
    let out = "";
    for (let i = 1; i <= 5; i++) {
        const on = i <= rounded;
        out += icon("star", on || !withOff ? "" : "is-off");
    }
    return out;
}

function timeOf(r) {
    const t = new Date(r.created_at || 0).getTime();
    return Number.isFinite(t) ? t : 0;
}

function normalize(raw) {
    return {
        id: raw.id,
        username: String(raw.username ?? "").trim() || "Гость",
        rating: clampRating(raw.rating),
        comment: raw.comment == null ? "" : String(raw.comment),
        created_at: raw.created_at || new Date().toISOString(),
        __local: Boolean(raw.__local),
    };
}

function mergeReviews(primary, extra) {
    const seenId = new Set();
    const seenKey = new Set();
    const out = [];
    const push = (r) => {
        const id = String(r.id);
        const key = `${r.username}|${r.comment}|${r.created_at}`;
        if (seenId.has(id) || seenKey.has(key)) return;
        seenId.add(id);
        seenKey.add(key);
        out.push(r);
    };
    primary.forEach(push);
    extra.forEach(push);
    return out.sort((a, b) => timeOf(b) - timeOf(a));
}

function readLocal() {
    try {
        const raw = JSON.parse(window.localStorage.getItem(LOCAL_KEY) || "[]");
        if (!Array.isArray(raw)) return [];
        return raw
            .filter((r) => r && typeof r === "object")
            .map((r) => normalize({ ...r, __local: true, id: String(r.id ?? `local-${Date.now()}`).startsWith("local-") ? String(r.id) : `local-${r.id}` }));
    } catch {
        return [];
    }
}

function writeLocal(list) {
    try {
        window.localStorage.setItem(
            LOCAL_KEY,
            JSON.stringify(
                list.map((r) => ({
                    id: r.id,
                    username: r.username,
                    rating: r.rating,
                    comment: r.comment,
                    created_at: r.created_at,
                    __local: true,
                }))
            )
        );
        return true;
    } catch {
        return false;
    }
}

function cardHtml(r, isNew = false) {
    const name = r.username || "Гость";
    const initial = (Array.from(name)[0] || "Г").toUpperCase();
    const date = formatDate(r.created_at);
    const text = (r.comment || "").trim();
    return `
<article class="review-card${isNew ? " is-new is-enter" : ""}" data-review-id="${esc(r.id)}">
    <span class="review-card__quote" aria-hidden="true">“</span>
    <header class="review-card__head">
        <span class="review-card__avatar" aria-hidden="true">${esc(initial)}</span>
        <div class="review-card__who">
            <strong class="review-card__name">${esc(name)}</strong>
            ${date ? `<span class="review-card__date">${esc(date)}</span>` : ""}
        </div>
    </header>
    <span class="review-card__stars" role="img" aria-label="Оценка ${r.rating} из 5">${starsHtml(r.rating)}</span>
    ${text ? `<p class="review-card__text">${esc(text)}</p>` : ""}
    ${r.__local ? `<span class="review-card__badge">${icon("check")}Сохранён на устройстве</span>` : ""}
</article>`;
}

async function fetchWithTimeout(url, options = {}, ms = 7000) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), ms);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        window.clearTimeout(timer);
    }
}

/* --------------------------------- Модуль -------------------------------- */

export function initReviews({ reduced = false } = {}) {
    const list = document.getElementById("reviews-list");
    if (!list) return;

    const avgEl = document.getElementById("reviews-avg");
    const avgStarsEl = document.getElementById("reviews-avg-stars");
    const countEl = document.getElementById("reviews-count");
    const toggleBtn = document.getElementById("reviews-toggle");
    const state = (window.__aqua = window.__aqua || {});
    const meta = (state.reviews = { count: 0, live: false, average: 0, shown: 0 });

    let localReviews = readLocal();
    let all = mergeReviews(R.items.map(normalize), localReviews);
    let visible = Math.max(1, R.initialVisible);
    let expanded = false;
    let liveLoaded = false;
    const newIds = new Set();

    /* ------------------------------ Отрисовка ----------------------------- */

    function updateStats() {
        const n = all.length;
        const avg = n ? all.reduce((sum, r) => sum + r.rating, 0) / n : 0;
        if (avgEl) avgEl.textContent = n ? avg.toFixed(1).replace(".", ",") : "—";
        if (avgStarsEl) avgStarsEl.innerHTML = starsHtml(avg, true);
        if (countEl) countEl.textContent = n ? `${n} ${plural(n)}` : "Пока нет отзывов";
        meta.count = n;
        meta.average = Number(avg.toFixed(2));
    }

    function renderList() {
        const shown = expanded ? all : all.slice(0, visible);
        list.innerHTML = shown.map((r) => cardHtml(r, newIds.has(String(r.id)))).join("");
        newIds.clear();

        if (toggleBtn) {
            const many = all.length > visible;
            toggleBtn.hidden = !many;
            toggleBtn.textContent = expanded ? R.collapse : R.showAll;
            toggleBtn.setAttribute("aria-expanded", String(expanded));
        }
        meta.shown = shown.length;
        updateStats();
        window.dispatchEvent(new CustomEvent("aqua:layout"));
    }

    renderList();

    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            expanded = !expanded;
            renderList();
            if (!expanded) {
                const section = document.getElementById("reviews");
                if (section) section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
            }
        });
    }

    /* --------------------------- Живые отзывы ----------------------------- */

    async function loadLive() {
        try {
            const res = await fetchWithTimeout(LIVE_URL, { headers: AUTH_HEADERS, cache: "no-store" }, 10000);
            if (!res.ok) throw new Error(`Supabase HTTP ${res.status}`);
            const data = await res.json();
            if (Array.isArray(data) && data.length) {
                liveLoaded = true;
                localReviews = readLocal();
                all = mergeReviews(data.map(normalize), localReviews);
                meta.live = true;
                renderList();
            }
        } catch {
            /* тихо остаёмся на статических отзывах из конфига */
        }
    }

    /* ------------------------------ Форма --------------------------------- */

    const formToggle = document.getElementById("review-form-toggle");
    const panel = document.getElementById("review-form-panel");
    const form = document.getElementById("review-form");
    const nameInput = document.getElementById("rv-name");
    const nameErr = document.getElementById("rv-name-err");
    const ratingErr = document.getElementById("rv-rating-err");
    const starsGroup = document.getElementById("rv-stars");
    const commentInput = document.getElementById("rv-comment");
    const submitBtn = document.getElementById("rv-submit");

    let rating = 0;
    let preview = 0;
    let submitting = false;

    const starButtons = starsGroup ? Array.from(starsGroup.querySelectorAll(".stars__btn")) : [];
    const nameField = nameInput ? nameInput.closest(".field") : null;
    const ratingField = ratingErr ? ratingErr.closest(".field") : null;

    function paintStars() {
        const shown = preview || rating;
        starButtons.forEach((btn) => {
            const value = Number(btn.dataset.value);
            btn.classList.toggle("is-active", value <= rating && !preview);
            btn.classList.toggle("is-preview", value <= shown && preview > 0);
            btn.setAttribute("aria-checked", String(value === rating));
            btn.tabIndex = value === (rating || 1) ? 0 : -1;
        });
    }

    function setError(field, errEl, message) {
        if (field) field.classList.add("has-error");
        if (errEl) {
            errEl.textContent = message;
            errEl.hidden = false;
        }
    }

    function clearError(field, errEl) {
        if (field) field.classList.remove("has-error");
        if (errEl) errEl.hidden = true;
    }

    function setFormOpen(open) {
        if (!panel || !formToggle) return;
        panel.classList.toggle("is-open", open);
        formToggle.setAttribute("aria-expanded", String(open));
        if (open && nameInput) {
            window.setTimeout(() => nameInput.focus({ preventScroll: true }), reduced ? 0 : 420);
        }
    }

    if (formToggle && panel) {
        formToggle.addEventListener("click", () => {
            const open = !panel.classList.contains("is-open");
            setFormOpen(open);
        });
    }

    if (starsGroup && starButtons.length) {
        starsGroup.addEventListener("mouseover", (event) => {
            const btn = event.target.closest(".stars__btn");
            if (!btn) return;
            preview = Number(btn.dataset.value);
            paintStars();
        });
        starsGroup.addEventListener("mouseleave", () => {
            preview = 0;
            paintStars();
        });
        starsGroup.addEventListener("focusin", (event) => {
            const btn = event.target.closest(".stars__btn");
            if (!btn) return;
            if (!rating) {
                preview = Number(btn.dataset.value);
                paintStars();
            }
        });
        starsGroup.addEventListener("focusout", () => {
            preview = 0;
            paintStars();
        });
        starsGroup.addEventListener("click", (event) => {
            const btn = event.target.closest(".stars__btn");
            if (!btn) return;
            rating = Number(btn.dataset.value);
            preview = 0;
            paintStars();
            clearError(ratingField, ratingErr);
        });
        starsGroup.addEventListener("keydown", (event) => {
            const keys = ["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "Home", "End"];
            if (!keys.includes(event.key)) return;
            event.preventDefault();
            let next = rating || 1;
            if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(5, next + 1);
            else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(1, next - 1);
            else if (event.key === "Home") next = 1;
            else if (event.key === "End") next = 5;
            rating = next;
            preview = 0;
            paintStars();
            clearError(ratingField, ratingErr);
            const target = starButtons.find((b) => Number(b.dataset.value) === next);
            if (target) target.focus();
        });
        paintStars();
    }

    if (nameInput) {
        nameInput.addEventListener("input", () => {
            if (nameInput.value.trim()) clearError(nameField, nameErr);
        });
    }

    async function getIp() {
        try {
            const res = await fetchWithTimeout("https://api.ipify.org?format=json", {}, 2500);
            if (!res.ok) throw new Error("ipify");
            const data = await res.json();
            return typeof data.ip === "string" && data.ip ? data.ip : "unknown";
        } catch {
            return "unknown";
        }
    }

    function addReview(review, synced) {
        all = [review, ...all.filter((r) => String(r.id) !== String(review.id))];
        newIds.add(String(review.id));
        expanded = false;
        renderList();

        const card = list.querySelector(".review-card.is-new");
        if (card) {
            window.requestAnimationFrame(() => {
                card.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
            });
        }
    }

    if (form) {
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (submitting) return;

            const name = (nameInput ? nameInput.value : "").trim().replace(/\s+/g, " ");
            const comment = (commentInput ? commentInput.value : "").trim();

            let valid = true;
            if (!name) {
                setError(nameField, nameErr, R.errors.name);
                valid = false;
            } else if (name.length > 60) {
                setError(nameField, nameErr, R.errors.nameLong);
                valid = false;
            } else {
                clearError(nameField, nameErr);
            }
            if (!rating) {
                setError(ratingField, ratingErr, R.errors.rating);
                valid = false;
            } else {
                clearError(ratingField, ratingErr);
            }

            if (!valid) {
                if (!name && nameInput) nameInput.focus();
                else if (starButtons[0]) starButtons[0].focus();
                return;
            }

            submitting = true;
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.classList.add("is-loading");
            }

            const ip = await getIp();
            let review = null;
            let synced = false;
            let localFailed = false;

            try {
                const res = await fetchWithTimeout(
                    INSERT_URL,
                    {
                        method: "POST",
                        headers: {
                            ...AUTH_HEADERS,
                            "Content-Type": "application/json",
                            Prefer: "return=representation",
                        },
                        body: JSON.stringify([
                            {
                                username: name,
                                rating,
                                comment: comment || null,
                                user_ip: ip,
                                is_deleted: false,
                            },
                        ]),
                    },
                    12000
                );
                if (res.ok) {
                    let row = null;
                    try {
                        const json = await res.json();
                        row = Array.isArray(json) ? json[0] : json;
                    } catch {
                        row = null;
                    }
                    const base = row && typeof row === "object" ? row : {};
                    review = normalize({
                        id: base.id ?? `${Date.now()}`,
                        username: base.username ?? name,
                        rating: base.rating ?? rating,
                        comment: base.comment ?? comment,
                        created_at: base.created_at ?? new Date().toISOString(),
                    });
                    synced = true;
                }
            } catch {
                /* сеть недоступна — сохраним локально */
            }

            if (!review) {
                const local = normalize({
                    id: `local-${Date.now()}`,
                    username: name,
                    rating,
                    comment,
                    created_at: new Date().toISOString(),
                    __local: true,
                });
                localReviews = [local, ...localReviews.filter((r) => String(r.id) !== String(local.id))];
                localFailed = !writeLocal(localReviews);
                review = local;
            }

            addReview(review, synced);

            /* Сбрасываем форму и сворачиваем панель */
            form.reset();
            rating = 0;
            preview = 0;
            paintStars();
            clearError(nameField, nameErr);
            clearError(ratingField, ratingErr);
            setFormOpen(false);

            submitting = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.classList.remove("is-loading");
            }

            if (localFailed) {
                toast(R.errors.failed, { error: true, duration: 4600 });
            } else if (synced) {
                toast(R.success, { duration: 3200 });
            } else {
                toast(`${R.success} ${R.localSaved}`, { duration: 3600 });
            }
        });
    }

    /* ------------------------- Живая загрузка (фон) ----------------------- */

    loadLive();
}
