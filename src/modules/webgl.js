/* ==========================================================================
   Ленивая загрузка и «дирижирование» 3D-сценами:
   - динамический import("three") только после первой отрисовки страницы;
   - сцена резервуара подгружается заранее, при приближении к вьюпорту;
   - рендер останавливается вне экрана и в фоновой вкладке;
   - DPR ограничен (1.75 / 1.5 на мобильных), при медленных кадрах снижается;
   - prefers-reduced-motion → один статичный кадр;
   - нет WebGL или сцена упала → .is-failed и красивая SVG-заглушка.
   ========================================================================== */

const LOADERS = {
    bottle: () => import("../scenes/bottle.js").then((m) => m.createBottleScene),
    tank: () => import("../scenes/tankScene.js").then((m) => m.createTankScene),
};

export function supportsWebGL() {
    try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
        if (!gl) return false;
        const lose = gl.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
        return true;
    } catch {
        return false;
    }
}

function afterPaint(cb) {
    requestAnimationFrame(() => {
        requestAnimationFrame(() => setTimeout(cb, 0));
    });
}

function markFailed(node, info, err) {
    node.classList.remove("is-ready");
    node.classList.add("is-failed");
    if (info) {
        info.ready = false;
        info.fallback = true;
        info.active = false;
        info.error = String((err && err.message) || err || "unknown");
    }
    if (err) console.warn("[АкваДелив] 3D-сцена недоступна, показываем запасную иллюстрацию.", err);
}

export async function initScenes({ reduced = false } = {}) {
    const state = (window.__aqua = window.__aqua || {});
    const webgl = (state.webgl = { supported: false, scenes: {} });
    const nodes = Array.from(document.querySelectorAll("[data-scene]"));
    if (!nodes.length) return;

    const entries = nodes.map((node, index) => {
        const name = node.dataset.scene || `scene-${index}`;
        const info = (webgl.scenes[name] = {
            ready: false,
            active: false,
            fallback: false,
            frames: 0,
            dpr: 0,
        });
        return { node, name, info, index };
    });

    if (!supportsWebGL()) {
        entries.forEach(({ node, info }) => markFailed(node, info, null));
        return;
    }

    webgl.supported = true;
    const isMobile = window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;

    entries.forEach(({ node, name, info, index }) => {
        const boot = () => {
            bootScene(node, name, { reduced, isMobile, info }).catch((err) => markFailed(node, info, err));
        };

        /* Первую (hero) сцену запускаем сразу после первой отрисовки,
           остальные — когда пользователь приблизился к ним по скроллу. */
        const near = index === 0 || isNearViewport(node, 500);
        if (near) {
            afterPaint(boot);
            return;
        }

        if (!("IntersectionObserver" in window)) {
            afterPaint(boot);
            return;
        }
        const loaderObserver = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    loaderObserver.disconnect();
                    afterPaint(boot);
                }
            },
            { rootMargin: "500px 0px" }
        );
        loaderObserver.observe(node);
    });
}

function isNearViewport(node, margin) {
    const rect = node.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    return rect.top < vh + margin && rect.bottom > -margin;
}

async function bootScene(node, name, { reduced, isMobile, info }) {
    const canvas = node.querySelector("[data-canvas]");
    if (!canvas) throw new Error(`Не найден canvas сцены «${name}»`);

    const loader = LOADERS[name];
    if (!loader) throw new Error(`Неизвестная сцена «${name}»`);
    const create = await loader();
    if (typeof create !== "function") throw new Error(`Сцена «${name}» не экспортирует фабрику`);

    const dprCap = isMobile ? 1.5 : 1.75;
    let dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    info.dpr = dpr;

    const controller = create({ canvas, reduced });

    const measure = () => {
        const rect = node.getBoundingClientRect();
        return {
            w: Math.max(1, Math.round(node.clientWidth || rect.width || 1)),
            h: Math.max(1, Math.round(node.clientHeight || rect.height || 1)),
        };
    };

    /* Первичный размер — синхронно, до первого кадра */
    const first = measure();
    controller.resize(first.w, first.h, dpr);

    let destroyed = false;
    let running = false;
    let rafId = 0;
    let last = 0;
    let hasLast = false;
    let visible = true;
    let sampleFrames = 0;
    let sampleTime = 0;
    let adapted = false;

    function destroy() {
        if (destroyed) return;
        destroyed = true;
        running = false;
        info.active = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        resizeObserver.disconnect();
        viewObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        try {
            controller.dispose();
        } catch {
            /* ignore */
        }
    }

    function onContextLost(event) {
        event.preventDefault();
        destroy();
        markFailed(node, info, null);
    }

    function renderFrame(now) {
        rafId = 0;
        if (destroyed) return;

        const dt = hasLast ? Math.min(Math.max((now - last) / 1000, 0), 0.25) : 1 / 60;
        last = now;
        hasLast = true;

        /* Адаптивное качество: если первые ~50 кадров идут медленнее 34 мс — снижаем DPR */
        if (!adapted) {
            sampleFrames++;
            sampleTime += dt;
            if (sampleFrames >= 50) {
                adapted = true;
                const avgMs = (sampleTime / sampleFrames) * 1000;
                if (avgMs > 34 && dpr > 1) {
                    dpr = Math.max(1, dpr - 0.35);
                    info.dpr = Number(dpr.toFixed(2));
                    const { w, h } = measure();
                    controller.resize(w, h, dpr);
                }
            }
        }

        try {
            controller.frame(now / 1000, dt);
        } catch (err) {
            destroy();
            markFailed(node, info, err);
            return;
        }

        info.frames++;
        if (!info.ready) {
            info.ready = true;
            node.classList.add("is-ready");
        }
        if (running) rafId = requestAnimationFrame(renderFrame);
    }

    function renderStatic() {
        try {
            controller.frame(0, 0);
            info.frames++;
            if (!info.ready) {
                info.ready = true;
                node.classList.add("is-ready");
            }
        } catch (err) {
            destroy();
            markFailed(node, info, err);
        }
    }

    function update() {
        if (destroyed) return;
        const shouldRun = visible && !document.hidden && !reduced;
        info.active = shouldRun;
        if (shouldRun && !running) {
            running = true;
            hasLast = false;
            if (!rafId) rafId = requestAnimationFrame(renderFrame);
        } else if (!shouldRun && running) {
            running = false;
            if (rafId) cancelAnimationFrame(rafId);
            rafId = 0;
        }
    }

    function onVisibility() {
        update();
    }

    let lastW = first.w;
    let lastH = first.h;
    const resizeObserver = new ResizeObserver(() => {
        if (destroyed) return;
        const { w, h } = measure();
        /* Наблюдатель срабатывает сразу при подписке с тем же размером — пропускаем */
        if (w === lastW && h === lastH) return;
        lastW = w;
        lastH = h;
        controller.resize(w, h, dpr);
        if (reduced) renderStatic();
    });
    resizeObserver.observe(node);

    const viewObserver = new IntersectionObserver(
        (entries) => {
            const entry = entries[entries.length - 1];
            visible = Boolean(entry && entry.isIntersecting);
            update();
        },
        { threshold: 0.01 }
    );
    viewObserver.observe(node);

    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost, false);

    if (reduced) {
        /* Один статичный кадр: вода уже налита, рябь неподвижна */
        renderStatic();
        info.active = false;
    } else {
        update();
    }
}
