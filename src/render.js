/* ==========================================================================
   Сборка разметки лендинга из config.js. Никаких фреймворков — чистые шаблоны.
   ========================================================================== */

import { icon } from "./icons.js";
import logoUrl from "./assets/img/logo.png";

const esc = (v) =>
    String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const phoneHref = (c) => `tel:${c.contacts.phoneRaw}`;

/* ------------------------------- HEADER ---------------------------------- */

function renderHeader(c) {
    const links = c.nav
        .map((n) => `<a class="nav__link" href="#${esc(n.id)}" data-nav-link="${esc(n.id)}">${esc(n.label)}</a>`)
        .join("");

    return `
<header class="header" id="header">
    <span class="header__progress" aria-hidden="true"><span class="header__progress-bar" id="scroll-progress"></span></span>
    <div class="container header__inner">
        <a class="logo" href="#top" aria-label="${esc(c.brand.name)} — наверх">
            <span class="logo__mark"><img src="${logoUrl}" alt="" width="44" height="44" decoding="async"></span>
            <span class="logo__text">
                <strong>${esc(c.brand.name)}</strong>
                <small>${esc(c.brand.tagline)}</small>
            </span>
        </a>
        <nav class="nav" aria-label="Основные разделы">${links}</nav>
        <div class="header__actions">
            <a class="header__phone" href="${phoneHref(c)}">
                ${icon("phone", "header__phone-icon")}
                <span>${esc(c.contacts.phoneDisplay)}</span>
            </a>
            <button class="btn btn--aqua btn--sm header__cta" type="button" data-order="water">
                <span>${esc(c.ui.headerOrder)}</span>${icon("arrowRight")}
            </button>
            <button class="burger" type="button" id="burger" aria-label="${esc(c.ui.menuOpen)}" aria-expanded="false" aria-controls="mobile-menu">
                <span></span><span></span><span></span>
            </button>
        </div>
    </div>
</header>

<div class="mobile-menu" id="mobile-menu" aria-hidden="true">
    <nav class="mobile-menu__nav" aria-label="Мобильное меню">
        ${c.nav
            .map(
                (n, i) => `
        <a class="mobile-menu__link" href="#${esc(n.id)}" style="--i:${i}">
            <span class="mobile-menu__num">0${i + 1}</span>
            <span>${esc(n.label)}</span>
            ${icon("arrowUpRight")}
        </a>`
            )
            .join("")}
    </nav>
    <div class="mobile-menu__foot" style="--i:${c.nav.length}">
        <a class="mobile-menu__phone" href="${phoneHref(c)}">${esc(c.contacts.phoneDisplay)}</a>
        <p class="mobile-menu__hours">${icon("clock")} ${esc(c.contacts.hours)} · ${esc(c.contacts.days.toLowerCase())}</p>
        <div class="mobile-menu__btns">
            <a class="btn btn--tg" href="${esc(c.contacts.telegramUrl)}" target="_blank" rel="noopener">${icon("telegram")}<span>Telegram</span></a>
            <button class="btn btn--aqua" type="button" data-order="water">${esc(c.hero.orderButton)}</button>
        </div>
    </div>
</div>`;
}

/* -------------------------------- HERO ----------------------------------- */

function fallbackBottle() {
    return `
<svg class="scene__fallback-svg scene__fallback-svg--bottle" viewBox="0 0 240 420" aria-hidden="true">
    <defs>
        <linearGradient id="fb-bottle" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#d6f4ff" stop-opacity=".6"/>
            <stop offset=".5" stop-color="#6fdcff" stop-opacity=".25"/>
            <stop offset="1" stop-color="#2e9dff" stop-opacity=".18"/>
        </linearGradient>
        <linearGradient id="fb-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#6fe3ff"/>
            <stop offset=".55" stop-color="#22a7f0"/>
            <stop offset="1" stop-color="#0b5fc7"/>
        </linearGradient>
        <clipPath id="fb-clip">
            <path d="M70 152 C70 130 97 121 104 96 L104 66 L136 66 L136 96 C143 121 170 130 170 152 L170 358 C170 386 150 398 120 398 C90 398 70 386 70 358 Z"/>
        </clipPath>
    </defs>
    <ellipse cx="120" cy="398" rx="78" ry="12" fill="#03101c" opacity=".55"/>
    <rect x="101" y="34" width="38" height="36" rx="9" fill="#1e8fe0"/>
    <rect x="104" y="46" width="32" height="4" rx="2" fill="#7fd0ff" opacity=".55"/>
    <rect x="104" y="56" width="32" height="4" rx="2" fill="#7fd0ff" opacity=".4"/>
    <path d="M70 152 C70 130 97 121 104 96 L104 66 L136 66 L136 96 C143 121 170 130 170 152 L170 358 C170 386 150 398 120 398 C90 398 70 386 70 358 Z" fill="url(#fb-bottle)" stroke="rgba(190,240,255,.65)" stroke-width="2.5"/>
    <g clip-path="url(#fb-clip)">
        <path d="M70 236 C90 222 110 222 130 236 C150 250 162 244 170 234 L170 398 L70 398 Z" fill="url(#fb-water)" opacity=".9"/>
        <ellipse cx="118" cy="236" rx="48" ry="7" fill="#aeefff" opacity=".55"/>
        <circle cx="104" cy="300" r="5" fill="#fff" opacity=".35"/>
        <circle cx="136" cy="330" r="3.5" fill="#fff" opacity=".35"/>
        <circle cx="124" cy="274" r="3" fill="#fff" opacity=".3"/>
        <rect x="82" y="270" width="76" height="62" rx="10" fill="rgba(4,22,40,.6)" stroke="rgba(126,230,255,.35)"/>
        <text x="120" y="294" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="#bfefff">ТЕХНИЧЕСКАЯ</text>
        <text x="120" y="314" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="16" fill="#ffffff">АкваДелив</text>
        <text x="120" y="326" text-anchor="middle" font-family="Arial, sans-serif" font-size="7" letter-spacing="1.4" fill="#9fe6ff">ВОДА · ДОНЕЦК</text>
    </g>
    <rect x="86" y="170" width="9" height="170" rx="4.5" fill="#fff" opacity=".28"/>
    <rect x="152" y="200" width="4" height="90" rx="2" fill="#fff" opacity=".16"/>
</svg>`;
}

function fallbackTank() {
    return `
<svg class="scene__fallback-svg scene__fallback-svg--tank" viewBox="0 0 340 300" aria-hidden="true">
    <defs>
        <linearGradient id="ft-shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#d6f4ff" stop-opacity=".5"/>
            <stop offset=".5" stop-color="#6fdcff" stop-opacity=".2"/>
            <stop offset="1" stop-color="#2e9dff" stop-opacity=".16"/>
        </linearGradient>
        <linearGradient id="ft-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#6fe3ff"/>
            <stop offset="1" stop-color="#0b5fc7"/>
        </linearGradient>
        <clipPath id="ft-clip">
            <path d="M62 96 C62 74 86 70 96 62 L96 52 L178 52 L178 62 C188 70 212 74 212 96 L212 236 C212 252 196 258 137 258 C78 258 62 252 62 236 Z"/>
        </clipPath>
    </defs>
    <ellipse cx="137" cy="276" rx="104" ry="12" fill="#020b15" opacity=".6"/>
    <rect x="40" y="258" width="194" height="12" rx="6" fill="#0d3a5c"/>
    <rect x="44" y="257" width="186" height="3" rx="1.5" fill="#3fd6ff"/>
    <rect x="72" y="244" width="8" height="16" fill="#b9d8ea"/>
    <rect x="194" y="244" width="8" height="16" fill="#b9d8ea"/>
    <path d="M62 96 C62 74 86 70 96 62 L96 52 L178 52 L178 62 C188 70 212 74 212 96 L212 236 C212 252 196 258 137 258 C78 258 62 252 62 236 Z" fill="url(#ft-shell)" stroke="rgba(190,240,255,.6)" stroke-width="2.5"/>
    <g clip-path="url(#ft-clip)">
        <path d="M62 128 C84 116 106 116 128 128 C150 140 176 140 212 122 L212 258 L62 258 Z" fill="url(#ft-water)" opacity=".9"/>
        <ellipse cx="137" cy="128" rx="74" ry="8" fill="#aeefff" opacity=".5"/>
    </g>
    <path d="M62 150 H212 M62 196 H212" stroke="#d6ecf8" stroke-width="4" opacity=".7"/>
    <rect x="100" y="36" width="74" height="22" rx="8" fill="#1e8fe0"/>
    <rect x="124" y="26" width="26" height="14" rx="6" fill="#1e8fe0"/>
    <rect x="210" y="196" width="66" height="10" rx="5" fill="#cfe9f5"/>
    <rect x="266" y="196" width="10" height="66" rx="5" fill="#cfe9f5"/>
    <circle cx="271" cy="192" r="13" fill="none" stroke="#ffb02e" stroke-width="5"/>
</svg>`;
}

function renderHero(c) {
    const h = c.hero;
    const lines = h.titleLines
        .map((l) =>
            l.strong
                ? `<span class="mask"><span class="hero__line" data-hero-line>${esc(l.text)} <span class="hero__strong">${esc(l.strong)}</span></span></span>`
                : `<span class="mask"><span class="hero__line" data-hero-line>${esc(l.text)}</span></span>`
        )
        .join("");

    const chips = h.features
        .map(
            (f) => `
            <li class="hero__chip">${icon(f.icon)}<span>${esc(f.text)}</span></li>`
        )
        .join("");

    const floats = h.floats
        .map(
            (f, i) => `
            <div class="hero__float hero__float--${i + 1}" data-float="${i + 1}">
                <strong>${esc(f.value)}</strong>
                <span>${esc(f.label)}</span>
            </div>`
        )
        .join("");

    const first = h.slogans[0];

    return `
<section class="hero" id="top" data-section data-nav-theme="dark" aria-labelledby="hero-title">
    <div class="hero__bg" aria-hidden="true">
        <span class="hero__glow hero__glow--a"></span>
        <span class="hero__glow hero__glow--b"></span>
        <span class="hero__dots"></span>
        <span class="hero__rings"></span>
    </div>
    <div class="container hero__grid">
        <div class="hero__content">
            <p class="hero__badge" data-hero="badge"><span class="hero__pulse" aria-hidden="true"></span>${esc(h.badge)}</p>
            <h1 class="hero__title" id="hero-title" aria-label="${esc(h.titleAria)}">${lines}</h1>
            <div class="hero__slogan" data-hero="slogan" aria-live="off">
                <span class="hero__slogan-icon" id="slogan-icon" aria-hidden="true">${esc(first.icon)}</span>
                <span class="hero__slogan-text" id="slogan-text">${esc(first.text)}</span>
                <span class="hero__caret" aria-hidden="true"></span>
            </div>
            <ul class="hero__chips" aria-label="Ключевые преимущества">${chips}</ul>
            <div class="hero__order" data-hero="order">
                <p class="hero__price"><span>${esc(h.pricePrefix)}</span> <strong>${esc(h.priceValue)}</strong></p>
                <div class="hero__cta">
                    <button class="btn btn--aqua btn--lg hero__btn" type="button" data-order="water">
                        <span>${esc(h.orderButton)}</span>${icon("arrowRight")}
                    </button>
                    <div class="hero__phone-wrap">
                        <a class="hero__phone" href="${phoneHref(c)}">${icon("phone")}<span>${esc(c.contacts.phoneDisplay)}</span></a>
                        <span class="hero__phone-hint">${esc(h.phoneHint)}</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="hero__visual" data-hero="visual">
            <div class="scene scene--bottle" data-scene="bottle" role="img" aria-label="3D-бутыль с чистой технической водой АкваДелив">
                <span class="scene__glow" aria-hidden="true"></span>
                <canvas class="scene__canvas" data-canvas aria-hidden="true"></canvas>
                <div class="scene__fallback" aria-hidden="true">${fallbackBottle()}</div>
            </div>
            ${floats}
        </div>
    </div>
</section>`;
}

/* ------------------------------- MARQUEE --------------------------------- */

function renderMarquee(c) {
    const group = c.hero.marquee
        .map((t) => `<span class="marquee__item">${esc(t)}</span><span class="marquee__dot" aria-hidden="true">${icon("droplet")}</span>`)
        .join("");
    return `
<div class="marquee" aria-hidden="true">
    <div class="marquee__track">
        <div class="marquee__group">${group}</div>
        <div class="marquee__group">${group}</div>
    </div>
</div>`;
}

/* ------------------------------- SECTION HEAD ---------------------------- */

function sectionHead({ id, kicker, label, title, sub, center = false }) {
    return `
<header class="sec-head${center ? " sec-head--center" : ""}" data-reveal>
    <p class="sec-label"><span class="sec-label__num">${esc(kicker)}</span><span class="sec-label__line" aria-hidden="true"></span><span>${esc(label)}</span></p>
    <h2 class="sec-title" id="${esc(id)}-title">${esc(title.plain)} <span class="grad">${esc(title.accent)}</span></h2>
    ${sub ? `<p class="sec-sub">${esc(sub)}</p>` : ""}
</header>`;
}

/* -------------------------------- ВОДА ----------------------------------- */

function renderWater(c) {
    const w = c.water;

    const stats = w.stats
        .map(
            (s) => `
        <div class="stat" data-reveal>
            <strong class="stat__value"><span data-count="${s.value}">${s.value}</span><span class="stat__unit">${esc(s.unit)}</span></strong>
            <span class="stat__label">${esc(s.label)}</span>
        </div>`
        )
        .join("");

    const cards = w.cards
        .map(
            (card) => `
        <article class="info-card" data-reveal>
            <span class="info-card__icon">${icon(card.icon)}</span>
            <h3 class="info-card__title">${esc(card.title)}</h3>
            <p class="info-card__text">${esc(card.text)}</p>
        </article>`
        )
        .join("");

    const steps = w.steps
        .map(
            (s, i) => `
        <li class="step-card" data-reveal>
            <span class="step-card__num">0${i + 1}</span>
            <h4 class="step-card__title">${esc(s.title)}</h4>
            <p class="step-card__text">${esc(s.text)}</p>
        </li>`
        )
        .join("");

    return `
<section class="section water" id="water" data-section data-nav-theme="light" aria-labelledby="water-title">
    <div class="container">
        ${sectionHead({ id: "water", ...w })}
        <div class="water__stats">${stats}</div>
        <div class="water__cards">${cards}</div>
        <div class="water__note" data-reveal>
            <span class="water__note-icon" aria-hidden="true">${icon("droplet")}</span>
            <p><strong>${esc(w.note.strong1)}</strong>${esc(w.note.text)} <strong>${esc(w.note.strong2)}</strong>${esc(w.note.tail)}</p>
        </div>
        <div class="water__steps">
            <div class="water__steps-head" data-reveal>
                <h3 class="h3">${esc(w.stepsTitle)}</h3>
                <p class="sec-sub sec-sub--sm">${esc(w.stepsSub)}</p>
            </div>
            <ol class="steps-grid">${steps}</ol>
        </div>
    </div>
</section>`;
}

/* -------------------------- БОЧКИ И РЕЗЕРВУАРЫ --------------------------- */

function renderTanks(c) {
    const t = c.tanks;

    const floats = t.floats
        .map(
            (f, i) => `
            <div class="tank-float tank-float--${i + 1}" data-float="${i + 1}">
                <strong>${esc(f.value)}</strong>
                <span>${esc(f.label)}</span>
            </div>`
        )
        .join("");

    const cards = t.cards
        .map(
            (card) => `
        <article class="tank-card" data-reveal>
            <span class="tank-card__icon">${icon(card.icon)}</span>
            <h3 class="tank-card__title">${esc(card.title)}</h3>
            <p class="tank-card__text">${esc(card.text)}</p>
            <ul class="tank-card__list">
                ${card.items.map((it) => `<li>${icon("check")}<span>${esc(it)}</span></li>`).join("")}
            </ul>
        </article>`
        )
        .join("");

    const steps = t.steps
        .map(
            (s, i) => `
        <li class="tank-step" data-reveal>
            <span class="tank-step__num">${i + 1}</span>
            <h4 class="tank-step__title">${esc(s.title)}</h4>
            <p class="tank-step__text">${esc(s.text)}</p>
        </li>`
        )
        .join("");

    return `
<section class="section tanks" id="tanks" data-section data-nav-theme="dark" aria-labelledby="tanks-title">
    <div class="tanks__bg" aria-hidden="true"></div>
    <div class="container">
        ${sectionHead({ id: "tanks", ...t, center: true })}
        <div class="tanks__top">
            <div class="tanks__visual" data-reveal>
                <div class="scene scene--tank" data-scene="tank" role="img" aria-label="3D-модель резервуара с запасом воды">
                    <span class="scene__glow" aria-hidden="true"></span>
                    <canvas class="scene__canvas" data-canvas aria-hidden="true"></canvas>
                    <div class="scene__fallback" aria-hidden="true">${fallbackTank()}</div>
                </div>
                ${floats}
            </div>
            <div class="tanks__problem" data-reveal>
                <h3 class="tanks__problem-title"><span class="tanks__problem-icon">${icon("plug")}</span>${esc(t.problem.title)}</h3>
                ${t.problem.paragraphs
                    .map((p) => `<p>${p.strong ? `<strong>${esc(p.strong)}</strong>` : ""}${esc(p.text)}</p>`)
                    .join("")}
            </div>
        </div>
        <div class="tanks__cards">${cards}</div>
        <ol class="tanks__steps">${steps}</ol>
        <div class="tanks__cta" data-reveal>
            <p>${esc(t.cta.text)}</p>
            <button class="btn btn--aqua btn--lg" type="button" data-order="tank">
                <span>${esc(t.cta.button)}</span>${icon("arrowRight")}
            </button>
        </div>
    </div>
</section>`;
}

/* -------------------------------- АКЦИЯ ---------------------------------- */

function renderPromo(c) {
    const p = c.promo;
    return `
<section class="section promo" id="promo" aria-labelledby="promo-title">
    <div class="container">
        <div class="promo__card" data-reveal>
            <span class="promo__orb promo__orb--a" aria-hidden="true"></span>
            <span class="promo__orb promo__orb--b" aria-hidden="true"></span>
            <span class="promo__watermark" aria-hidden="true">−15%</span>
            <div class="promo__content">
                <span class="promo__label">${esc(p.label)}</span>
                <h2 class="promo__title" id="promo-title">${esc(p.titlePlain)} <em>${esc(p.titleAccent)}</em> ${esc(p.titleTail)}</h2>
                <p class="promo__sub">${esc(p.sub)}</p>
                <button class="btn btn--amber btn--lg promo__btn" type="button" data-order="promo">
                    <span>${esc(p.button)}</span>${icon("arrowRight")}
                </button>
                <p class="promo__note">${esc(p.note)}</p>
            </div>
            <div class="promo__timer-wrap">
                <p class="promo__timer-label">${icon("clock")}<span>До конца предложения</span></p>
                <div class="promo__timer" id="countdown" role="timer" aria-label="До конца акции осталось">
                    <div class="promo__unit"><span class="promo__num" id="cd-hours">00</span><small>часов</small></div>
                    <span class="promo__sep" aria-hidden="true">:</span>
                    <div class="promo__unit"><span class="promo__num" id="cd-minutes">00</span><small>минут</small></div>
                    <span class="promo__sep" aria-hidden="true">:</span>
                    <div class="promo__unit"><span class="promo__num" id="cd-seconds">00</span><small>секунд</small></div>
                </div>
            </div>
        </div>
    </div>
</section>`;
}

/* ----------------------------- ГРУЗОПЕРЕВОЗКИ ---------------------------- */

function renderCargo(c) {
    const g = c.cargo;

    const routes = g.routes
        .map(
            (r) => `
            <li>
                <button class="route" type="button" data-order="route" data-route="${esc(r.modalTitle || r.label)}" data-price="${esc(r.price)}">
                    <span class="route__name">${esc(r.label)}</span>
                    <span class="route__meta"><strong>${esc(r.price)}</strong>${icon("arrowRight", "route__arrow")}</span>
                </button>
            </li>`
        )
        .join("");

    const prices = g.cityPrices
        .map(
            (p) => `
            <li class="city-list__price">
                <span>${esc(p.label)}</span>
                <strong>${esc(p.value)}</strong>
            </li>`
        )
        .join("");

    const items = g.cityItems
        .map(
            (it) => `
            <li class="city-list__item">${icon("check")}<span>${esc(it)}</span></li>`
        )
        .join("");

    return `
<section class="section cargo" id="cargo" data-section data-nav-theme="light" aria-labelledby="cargo-title">
    <div class="container">
        ${sectionHead({ id: "cargo", ...g, center: true })}
        <div class="cargo__grid">
            <article class="cargo-card cargo-card--intercity" data-reveal>
                <header class="cargo-card__head">
                    <span class="cargo-card__icon">${icon("truck")}</span>
                    <h3 class="cargo-card__title">${esc(g.intercityTitle)} <small>${esc(g.intercityNote)}</small></h3>
                </header>
                <ul class="routes">${routes}</ul>
                <p class="cargo-card__hint">${icon("route")}<span>${esc(g.hint)}</span></p>
            </article>
            <article class="cargo-card cargo-card--city" data-reveal>
                <header class="cargo-card__head">
                    <span class="cargo-card__icon">${icon("building")}</span>
                    <h3 class="cargo-card__title">${esc(g.cityTitle)} <small>${esc(g.cityNote)}</small></h3>
                </header>
                <ul class="city-list">
                    ${prices}${items}
                </ul>
                <div class="cargo-card__art" aria-hidden="true">
                    <svg viewBox="0 0 420 96" preserveAspectRatio="none">
                        <path d="M6 74 C70 74 70 26 140 26 C210 26 210 70 280 70 C340 70 352 40 414 40" fill="none" stroke="rgba(25,194,240,.35)" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>
                        <circle cx="8" cy="74" r="7" fill="#19c2f0"/>
                        <circle cx="140" cy="26" r="5" fill="#0b6fd6" opacity=".55"/>
                        <circle cx="280" cy="70" r="5" fill="#0b6fd6" opacity=".55"/>
                        <circle cx="412" cy="40" r="8" fill="#ffb02e"/>
                    </svg>
                </div>
            </article>
        </div>
        <div class="cargo__cta" data-reveal>
            <button class="btn btn--dark btn--lg" type="button" data-order="cargo">
                ${icon("truck")}<span>${esc(g.button)}</span>
            </button>
        </div>
    </div>
</section>`;
}

/* ------------------------------- ОТЗЫВЫ ---------------------------------- */

function renderReviews(c) {
    const r = c.reviews;
    const avg = r.items.length
        ? (r.items.reduce((s, x) => s + Number(x.rating || 0), 0) / r.items.length).toFixed(1).replace(".", ",")
        : "0";

    return `
<section class="section reviews" id="reviews" data-section data-nav-theme="light" aria-labelledby="reviews-title">
    <div class="container">
        <div class="reviews__head">
            ${sectionHead({ id: "reviews", ...r })}
            <div class="reviews__score" data-reveal aria-label="Средняя оценка">
                <strong class="reviews__score-num" id="reviews-avg">${esc(avg)}</strong>
                <div class="reviews__score-meta">
                    <span class="stars stars--static" id="reviews-avg-stars" aria-hidden="true">${icon("star").repeat(5)}</span>
                    <span class="reviews__score-count" id="reviews-count">${r.items.length} отзывов</span>
                </div>
            </div>
        </div>
        <div class="reviews__list" id="reviews-list" aria-live="polite"></div>
        <div class="reviews__more">
            <button class="btn btn--outline" type="button" id="reviews-toggle" hidden>${esc(r.showAll)}</button>
        </div>
        <div class="review-form-wrap" data-reveal>
            <button class="btn btn--outline review-form-toggle" type="button" id="review-form-toggle" aria-expanded="false" aria-controls="review-form-panel">
                ${icon("plus")}<span>${esc(r.formToggle)}</span>
            </button>
            <div class="review-form-panel" id="review-form-panel">
                <div class="review-form-panel__inner">
                    <div class="review-form">
                        <h3 class="review-form__title">${esc(r.formTitle)}</h3>
                        <form id="review-form" novalidate autocomplete="off">
                            <div class="field">
                                <label class="field__label" for="rv-name">${esc(r.nameLabel)}</label>
                                <input class="field__input" id="rv-name" name="name" type="text" maxlength="60" autocomplete="name" placeholder="${esc(r.namePlaceholder)}" aria-describedby="rv-name-err">
                                <p class="field__error" id="rv-name-err" role="alert" hidden>${esc(r.errors.name)}</p>
                            </div>
                            <div class="field">
                                <span class="field__label" id="rv-rating-label">${esc(r.ratingLabel)}</span>
                                <div class="stars stars--picker" id="rv-stars" role="radiogroup" aria-labelledby="rv-rating-label">
                                    ${[1, 2, 3, 4, 5]
                                        .map(
                                            (n) =>
                                                `<button class="stars__btn" type="button" role="radio" aria-checked="false" aria-label="${n} ${n === 1 ? "звезда" : n < 5 ? "звезды" : "звёзд"}" data-value="${n}" tabindex="${n === 1 ? "0" : "-1"}">${icon("star")}</button>`
                                        )
                                        .join("")}
                                </div>
                                <p class="field__error" id="rv-rating-err" role="alert" hidden>${esc(r.errors.rating)}</p>
                            </div>
                            <div class="field">
                                <label class="field__label" for="rv-comment">${esc(r.commentLabel)} <small>${esc(r.commentOptional)}</small></label>
                                <textarea class="field__input field__input--area" id="rv-comment" name="comment" rows="3" maxlength="600" placeholder="${esc(r.commentPlaceholder)}"></textarea>
                            </div>
                            <button class="btn btn--aqua review-form__submit" type="submit" id="rv-submit">
                                <span class="btn__label">${esc(r.submit)}</span>${icon("arrowRight")}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>`;
}

/* --------------------------------- FAQ ----------------------------------- */

function renderFaq(c) {
    const f = c.faq;
    const items = f.items
        .map(
            (it, i) => `
        <div class="faq__item${i === 0 ? " is-open" : ""}" data-reveal>
            <h3 class="faq__heading">
                <button class="faq__q" type="button" id="faq-q-${i}" aria-expanded="${i === 0 ? "true" : "false"}" aria-controls="faq-a-${i}">
                    <span class="faq__num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
                    <span class="faq__q-text">${esc(it.q)}</span>
                    <span class="faq__icon" aria-hidden="true">${icon("plus")}</span>
                </button>
            </h3>
            <div class="faq__a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}">
                <div class="faq__a-inner"><p>${esc(it.a)}</p></div>
            </div>
        </div>`
        )
        .join("");

    return `
<section class="section faq" id="faq" data-section data-nav-theme="light" aria-labelledby="faq-title">
    <div class="container">
        ${sectionHead({ id: "faq", ...f, center: true })}
        <div class="faq__list">${items}</div>
    </div>
</section>`;
}

/* ---------------------------- ФИНАЛЬНЫЙ CTA ------------------------------ */

function renderCta(c) {
    const t = c.cta;
    return `
<section class="cta" id="contacts" data-section data-nav-theme="dark" aria-labelledby="cta-title">
    <div class="cta__bg" aria-hidden="true"><span class="cta__glow cta__glow--a"></span><span class="cta__glow cta__glow--b"></span></div>
    <div class="container cta__inner">
        <p class="sec-label sec-label--dark" data-reveal><span class="sec-label__num">06</span><span class="sec-label__line" aria-hidden="true"></span><span>${esc(t.label)}</span></p>
        <h2 class="cta__title" id="cta-title" data-reveal>${esc(t.titlePlain)} <span class="grad grad--dark">${esc(t.titleAccent)}</span></h2>
        <p class="cta__text" data-reveal>${esc(t.text)}</p>
        <a class="cta__phone" href="${phoneHref(c)}" data-reveal>${esc(c.contacts.phoneDisplay)}</a>
        <div class="cta__actions" data-reveal>
            <button class="btn btn--aqua btn--lg" type="button" data-order="water"><span>${esc(t.orderButton)}</span>${icon("arrowRight")}</button>
            <a class="btn btn--tg btn--lg" href="${esc(c.contacts.telegramUrl)}" target="_blank" rel="noopener">${icon("telegram")}<span>${esc(t.telegramButton)}</span></a>
        </div>
        <ul class="cta__perks" data-reveal>
            ${t.perks.map((p) => `<li>${icon("check")}<span>${esc(p)}</span></li>`).join("")}
        </ul>
        <p class="cta__hours" data-reveal>${icon("clock")}<span>${esc(c.contacts.hours)} · ${esc(c.contacts.days.toLowerCase())}</span></p>
    </div>
</section>`;
}

/* -------------------------------- ПОДВАЛ --------------------------------- */

function renderFooter(c) {
    return `
<footer class="footer">
    <div class="container footer__inner">
        <div class="footer__brand">
            <a class="logo" href="#top" aria-label="${esc(c.brand.name)} — наверх">
                <span class="logo__mark"><img src="${logoUrl}" alt="" width="44" height="44" decoding="async"></span>
                <span class="logo__text"><strong>${esc(c.brand.name)}</strong><small>${esc(c.brand.tagline)}</small></span>
            </a>
            <p class="footer__desc">${esc(c.footer.description)}</p>
        </div>
        <nav class="footer__nav" aria-label="Разделы сайта">
            <p class="footer__title">Разделы</p>
            ${c.nav.map((n) => `<a href="#${esc(n.id)}">${esc(n.label)}</a>`).join("")}
        </nav>
        <div class="footer__contacts">
            <p class="footer__title">Контакты</p>
            <a class="footer__phone" href="${phoneHref(c)}">${esc(c.contacts.phoneDisplay)}</a>
            <div class="footer__socials">
                <a class="social social--tg" href="${esc(c.contacts.telegramUrl)}" target="_blank" rel="noopener" aria-label="Telegram ${esc(c.contacts.telegramHandle)}" title="Telegram ${esc(c.contacts.telegramHandle)}">${icon("telegram")}</a>
                <button class="social social--vk" type="button" data-vk-soon aria-label="${esc(c.footer.vkLabel)}" title="${esc(c.footer.vkLabel)}">${icon("vk")}</button>
                <a class="social social--support" href="${esc(c.contacts.supportUrl)}" target="_blank" rel="noopener" aria-label="${esc(c.footer.supportLabel)} ${esc(c.contacts.supportHandle)}" title="${esc(c.footer.supportLabel)} ${esc(c.contacts.supportHandle)}">${icon("headset")}</a>
            </div>
            <p class="footer__hours">${icon("clock")}<span>${esc(c.contacts.hours)}</span></p>
        </div>
    </div>
    <div class="container footer__bottom">
        <p>${esc(c.footer.copyright)}</p>
        <a class="footer__up" href="#top">${icon("arrowUp")}<span>${esc(c.footer.up)}</span></a>
    </div>
</footer>`;
}

/* --------------------------- ПЛАВАЮЩИЕ ЭЛЕМЕНТЫ -------------------------- */

function renderFloating(c) {
    return `
<button class="support" id="support" type="button" aria-label="${esc(c.footer.supportLabel)}: ${esc(c.contacts.supportHandle)}">
    <span class="support__bubble" id="support-bubble">${esc(c.ui.supportBubble)}</span>
    <span class="support__icon">${icon("headset")}</span>
</button>

<div class="mobile-bar" role="group" aria-label="Быстрая связь">
    <a class="mobile-bar__btn mobile-bar__btn--call" href="${phoneHref(c)}">${icon("phone")}<span>${esc(c.ui.mobileCall)}</span></a>
    <button class="mobile-bar__btn mobile-bar__btn--order" type="button" data-order="water">${icon("droplet")}<span>${esc(c.ui.mobileOrder)}</span></button>
    <a class="mobile-bar__btn mobile-bar__btn--tg" href="${esc(c.contacts.telegramUrl)}" target="_blank" rel="noopener" aria-label="${esc(c.ui.mobileTelegram)}">${icon("telegram")}</a>
</div>`;
}

/* --------------------------- МОДАЛКА ЗАКАЗА ------------------------------ */

function renderModal(c) {
    const o = c.orders.water;
    return `
<dialog class="order-modal" id="order-modal" aria-labelledby="order-title" aria-describedby="order-text">
    <div class="order-modal__card">
        <span class="order-modal__glow" aria-hidden="true"></span>
        <button class="order-modal__close" type="button" data-modal-close aria-label="${esc(c.ui.modalClose)}">${icon("close")}</button>
        <span class="order-modal__label" id="order-label">${esc(o.label)}</span>
        <h3 class="order-modal__title" id="order-title">${esc(o.title)}</h3>
        <p class="order-modal__text" id="order-text">${esc(o.text)}</p>
        <div class="order-modal__options">
            <a class="order-opt order-opt--tg" href="${esc(c.contacts.telegramUrl)}" target="_blank" rel="noopener">
                <span class="order-opt__icon">${icon("telegram")}</span>
                <span class="order-opt__body"><strong>${esc(c.ui.tgOptionTitle)}</strong><small>${esc(c.contacts.telegramHandle)} ${esc(c.ui.tgOptionNote)}</small></span>
                ${icon("arrowUpRight", "order-opt__arrow")}
            </a>
            <a class="order-opt order-opt--call" href="${phoneHref(c)}">
                <span class="order-opt__icon">${icon("phone")}</span>
                <span class="order-opt__body"><strong>${esc(c.contacts.phoneDisplay)}</strong><small>${esc(c.ui.callOptionNote)}</small></span>
                ${icon("arrowUpRight", "order-opt__arrow")}
            </a>
        </div>
        <button class="order-modal__copy" type="button" id="copy-phone" data-phone="${esc(c.contacts.phoneDisplay)}">${icon("copy")}<span>${esc(c.ui.copyPhone)}</span></button>
        <p class="order-modal__hours">${icon("clock")}<span>${esc(c.ui.modalHours)}</span></p>
    </div>
</dialog>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

/* ------------------------------ ВСЯ СТРАНИЦА ----------------------------- */

export function renderApp(root, c) {
    root.innerHTML = `
${renderHeader(c)}
<main id="main">
${renderHero(c)}
${renderMarquee(c)}
${renderWater(c)}
${renderTanks(c)}
${renderPromo(c)}
${renderCargo(c)}
${renderReviews(c)}
${renderFaq(c)}
${renderCta(c)}
</main>
${renderFooter(c)}
${renderFloating(c)}
${renderModal(c)}`;
}
