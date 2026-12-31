/* ==========================================================================
   3D-сцена №1 — стеклянная бутыль с чистой технической водой «АкваДелив».
   Лёгкая: LatheGeometry + один PMREM-окружение, без теней, transmission и
   постобработки. Реагирует на курсор и скролл, вода «дышит» рябью.
   ========================================================================== */

import * as THREE from "three";
import { clamp, damp, lerp, setupEnvironment, createRippleDisc, updateRipple, smoothProfile } from "./helpers.js";

const BASE_Y = -1.56;
const WATER_BOTTOM = 0.06;
const WATER_TOP = 1.58;
const BUBBLE_COUNT = 16;

/* --------------------------- Текстура этикетки ---------------------------- */

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function drawLabel(canvas) {
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    /* Карточка уже половины развёртки: так текст не «заворачивается» за край бутыли */
    const cx = W / 2;
    const cardX = 302;
    const cardY = 26;
    const cardW = 420;
    const cardH = 460;
    const cardR = 50;

    /* Тень и фон карточки */
    ctx.save();
    ctx.shadowColor = "rgba(0, 8, 20, 0.5)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    roundRect(ctx, cardX, cardY, cardW, cardH, cardR);
    const bg = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
    bg.addColorStop(0, "#0a3a60");
    bg.addColorStop(0.55, "#05223d");
    bg.addColorStop(1, "#03131f");
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    /* Двойная рамка */
    roundRect(ctx, cardX + 3, cardY + 3, cardW - 6, cardH - 6, cardR - 3);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(126, 230, 255, 0.62)";
    ctx.stroke();

    roundRect(ctx, cardX + 18, cardY + 18, cardW - 36, cardH - 36, cardR - 16);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(126, 230, 255, 0.22)";
    ctx.stroke();

    /* Волна внизу карточки */
    ctx.save();
    roundRect(ctx, cardX, cardY, cardW, cardH, cardR);
    ctx.clip();
    const wave = ctx.createLinearGradient(0, cardY + cardH - 120, 0, cardY + cardH);
    wave.addColorStop(0, "rgba(95, 242, 214, 0.06)");
    wave.addColorStop(0.45, "rgba(63, 214, 255, 0.42)");
    wave.addColorStop(1, "rgba(25, 170, 240, 0.92)");
    ctx.fillStyle = wave;
    ctx.beginPath();
    ctx.moveTo(cardX, cardY + cardH - 86);
    ctx.bezierCurveTo(cardX + 120, cardY + cardH - 132, cardX + 250, cardY + cardH - 58, cx + 46, cardY + cardH - 96);
    ctx.bezierCurveTo(cx + 170, cardY + cardH - 136, cardX + cardW - 80, cardY + cardH - 66, cardX + cardW, cardY + cardH - 108);
    ctx.lineTo(cardX + cardW, cardY + cardH);
    ctx.lineTo(cardX, cardY + cardH);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(220, 248, 255, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cardX, cardY + cardH - 86);
    ctx.bezierCurveTo(cardX + 120, cardY + cardH - 132, cardX + 250, cardY + cardH - 58, cx + 46, cardY + cardH - 96);
    ctx.bezierCurveTo(cx + 170, cardY + cardH - 136, cardX + cardW - 80, cardY + cardH - 66, cardX + cardW, cardY + cardH - 108);
    ctx.stroke();
    ctx.restore();

    const setSpacing = (v) => {
        if ("letterSpacing" in ctx) ctx.letterSpacing = v;
    };

    /* Плашка «ТЕХНИЧЕСКАЯ ВОДА» */
    setSpacing("2px");
    ctx.font = '700 19px "Manrope Variable", "Manrope", Arial, sans-serif';
    const pillW = 280;
    const pillH = 42;
    const pillY = 80;
    roundRect(ctx, cx - pillW / 2, pillY, pillW, pillH, 21);
    ctx.fillStyle = "rgba(126, 230, 255, 0.14)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(126, 230, 255, 0.42)";
    ctx.stroke();
    ctx.fillStyle = "#c4f1ff";
    ctx.fillText("ТЕХНИЧЕСКАЯ ВОДА", cx, pillY + pillH / 2 + 1);

    /* Название — подгоняем размер так, чтобы буквы не уходили за изгиб бутыли */
    setSpacing("-1px");
    let titleSize = 46;
    const fitTitle = () => {
        ctx.font = `800 ${titleSize}px "Unbounded Variable", "Unbounded", "Arial Black", Arial, sans-serif`;
        return ctx.measureText("АКВАДЕЛИВ").width;
    };
    while (fitTitle() > 296 && titleSize > 24) titleSize -= 2;
    const titleFill = ctx.createLinearGradient(cx - 150, 0, cx + 150, 0);
    titleFill.addColorStop(0, "#ffffff");
    titleFill.addColorStop(0.55, "#d9f7ff");
    titleFill.addColorStop(1, "#7fe8ff");
    ctx.fillStyle = titleFill;
    ctx.fillText("АКВАДЕЛИВ", cx, 174);

    setSpacing("1.5px");
    ctx.font = '700 17px "Manrope Variable", "Manrope", Arial, sans-serif';
    ctx.fillStyle = "#7ee6ff";
    ctx.fillText("ДОСТАВКА ПО ДОНЕЦКУ", cx, 226);

    /* Разделитель с каплей */
    ctx.strokeStyle = "rgba(126, 230, 255, 0.32)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 128, 260);
    ctx.lineTo(cx - 24, 260);
    ctx.moveTo(cx + 24, 260);
    ctx.lineTo(cx + 128, 260);
    ctx.stroke();
    ctx.fillStyle = "#3fd6ff";
    ctx.beginPath();
    ctx.moveTo(cx, 248);
    ctx.bezierCurveTo(cx + 10, 258, cx + 11, 268, cx, 272);
    ctx.bezierCurveTo(cx - 11, 268, cx - 10, 258, cx, 248);
    ctx.fill();

    setSpacing("0.5px");
    ctx.font = '800 23px "Manrope Variable", "Manrope", Arial, sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.fillText("ОТ 100 Л  ·  ДО 2 М³", cx, 304);

    setSpacing("1.5px");
    ctx.font = '700 15px "Manrope Variable", "Manrope", Arial, sans-serif';
    ctx.fillStyle = "#a9dcf3";
    ctx.fillText("ОПЛАТА ПОСЛЕ ДОСТАВКИ", cx, 340);

    setSpacing("0px");
}

function makeLabelTexture(renderer) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    drawLabel(canvas);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    /* Когда вариативные шрифты догрузятся — перерисуем этикетку */
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            drawLabel(canvas);
            texture.needsUpdate = true;
        });
    }
    return texture;
}

/* ------------------------------ Сцена ------------------------------------ */

export function createBottleScene({ canvas, reduced = false }) {
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);

    const envTarget = setupEnvironment(renderer, scene, 0.95);

    /* Свет: ключевой, холодный контровой, тёплый и аква-заполняющий акценты */
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(3.5, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4fdcff, 3.0);
    rimLight.position.set(-5, 2.5, -3.5);
    scene.add(rimLight);

    const warmLight = new THREE.PointLight(0xffc55a, 22, 16, 2);
    warmLight.position.set(3.4, -1.4, 3.4);
    scene.add(warmLight);

    const aquaLight = new THREE.PointLight(0x3fd6ff, 16, 16, 2);
    aquaLight.position.set(-3.2, -0.8, 3.2);
    scene.add(aquaLight);

    /* Группа бутыли: низ на BASE_Y, верх ручки крышки ~BASE_Y + 3.13 */
    const group = new THREE.Group();
    group.position.set(0, BASE_Y, 0);
    scene.add(group);

    /* --- Стеклянный корпус --- */
    const glassPts = [
        [0.001, 0.0],
        [0.5, 0.0],
        [0.68, 0.025],
        [0.775, 0.08],
        [0.812, 0.165],
        [0.82, 0.28],
        [0.82, 1.42],
        ...smoothProfile(
            [
                [0.82, 1.42],
                [0.8, 1.58],
                [0.74, 1.72],
                [0.63, 1.84],
                [0.5, 1.94],
                [0.425, 2.02],
                [0.4, 2.12],
            ],
            4
        ).slice(1),
        [0.4, 2.36],
        [0.42, 2.39],
        [0.455, 2.42],
        [0.455, 2.48],
        [0.43, 2.51],
        [0.34, 2.52],
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const glassGeo = new THREE.LatheGeometry(glassPts, 48);
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x8fdcff,
        roughness: 0.06,
        metalness: 0.0,
        transparent: true,
        opacity: 0.24,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.65,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.renderOrder = 4;
    group.add(glass);

    /* --- Вода внутри --- */
    const waterPts = [
        [0.001, 0.035],
        [0.5, 0.035],
        [0.67, 0.065],
        [0.75, 0.13],
        [0.785, 0.25],
        [0.795, 0.42],
        [0.795, WATER_TOP],
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const waterGeo = new THREE.LatheGeometry(waterPts, 40);
    const waterMat = new THREE.MeshPhysicalMaterial({
        color: 0x0f98e4,
        roughness: 0.08,
        metalness: 0.0,
        transparent: true,
        opacity: 0.84,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.15,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.renderOrder = 1;
    group.add(water);

    /* --- Анимированная поверхность воды --- */
    const disc = createRippleDisc(0.772, 8, 36);
    disc.material = new THREE.MeshPhysicalMaterial({
        color: 0x3fcffa,
        roughness: 0.06,
        metalness: 0.0,
        transparent: true,
        opacity: 0.9,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.35,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
    disc.position.y = WATER_TOP;
    disc.renderOrder = 2;
    group.add(disc);

    /* --- Пузырьки (один InstancedMesh = один draw call) --- */
    const bubbleGeo = new THREE.SphereGeometry(1, 8, 6);
    const bubbleMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.15,
        metalness: 0.0,
        transparent: true,
        opacity: 0.52,
        envMapIntensity: 1.6,
        depthWrite: false,
    });
    const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLE_COUNT);
    bubbles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bubbles.renderOrder = 3;
    bubbles.frustumCulled = false;
    group.add(bubbles);

    const bubbleData = [];
    for (let i = 0; i < BUBBLE_COUNT; i++) {
        const angle = (i / BUBBLE_COUNT) * Math.PI * 2 + i * 0.7;
        const radius = Math.sqrt(((i * 37) % 100) / 100) * 0.5;
        bubbleData.push({
            x: Math.cos(angle) * radius,
            z: Math.sin(angle) * radius,
            y: lerp(0.12, WATER_TOP - 0.05, ((i * 53) % 100) / 100),
            speed: lerp(0.11, 0.32, ((i * 29) % 100) / 100),
            size: lerp(0.018, 0.046, ((i * 71) % 100) / 100),
            phase: i * 1.9,
            drift: lerp(0.012, 0.045, ((i * 41) % 100) / 100),
        });
    }

    /* --- Крышка с ручкой --- */
    const capMat = new THREE.MeshPhysicalMaterial({
        color: 0x1675e0,
        roughness: 0.34,
        metalness: 0.25,
        clearcoat: 0.7,
        clearcoatRoughness: 0.25,
        envMapIntensity: 1.05,
    });
    const capAccentMat = new THREE.MeshStandardMaterial({
        color: 0x5fe6ff,
        roughness: 0.25,
        metalness: 0.45,
        envMapIntensity: 1.25,
    });

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.505, 0.32, 44), capMat);
    cap.position.y = 2.66;
    group.add(cap);

    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.5, 0.075, 44), capMat);
    capTop.position.y = 2.855;
    group.add(capTop);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 10, 28, Math.PI), capMat);
    handle.position.y = 2.87;
    group.add(handle);

    const accentRing = new THREE.Mesh(new THREE.TorusGeometry(0.508, 0.028, 8, 44), capAccentMat);
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 2.535;
    group.add(accentRing);

    const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.495, 0.016, 8, 44), capAccentMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = 2.815;
    group.add(topRing);

    /* --- Этикетка --- */
    const labelTexture = makeLabelTexture(renderer);
    const labelMat = new THREE.MeshStandardMaterial({
        map: labelTexture,
        roughness: 0.42,
        metalness: 0.08,
        envMapIntensity: 0.65,
        transparent: true,
        depthWrite: false,
    });
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.829, 0.829, 1.04, 56, 1, true), labelMat);
    label.position.y = 0.9;
    label.rotation.y = Math.PI;
    label.renderOrder = 5;
    group.add(label);

    /* ------------------------- Управление и кадры ------------------------- */

    let disposed = false;
    let yaw = 0.16;
    let pitch = 0.05;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const dummy = new THREE.Object3D();

    function onPointerMove(e) {
        if (reduced) return;
        pointer.tx = clamp((e.clientX / (window.innerWidth || 1)) * 2 - 1, -1, 1);
        pointer.ty = clamp((e.clientY / (window.innerHeight || 1)) * 2 - 1, -1, 1);
    }
    function onPointerReset() {
        pointer.tx = 0;
        pointer.ty = 0;
    }

    if (!reduced) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("blur", onPointerReset);
        document.addEventListener("pointerleave", onPointerReset, { passive: true });
    }

    function resize(w, h, nextDpr) {
        const width = Math.max(1, Math.floor(w));
        const height = Math.max(1, Math.floor(h));
        renderer.setPixelRatio(nextDpr || 1);
        renderer.setSize(width, height, false);

        camera.aspect = width / height;
        const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distH = 3.56 / 0.84 / (2 * tanHalf);
        const distW = 2.55 / camera.aspect / (2 * tanHalf);
        const dist = Math.max(distH, distW);
        camera.position.set(0, 0.08, dist);
        camera.lookAt(0, 0.0, 0);
        camera.updateProjectionMatrix();
    }

    function frame(time, dt) {
        if (disposed) return;
        const step = reduced ? 0 : Math.min(Math.max(dt, 0), 0.05);

        if (!reduced) {
            pointer.x = damp(pointer.x, pointer.tx, 3.2, step);
            pointer.y = damp(pointer.y, pointer.ty, 3.2, step);
        }

        const scroll = reduced ? 0 : clamp((window.scrollY || 0) / (window.innerHeight || 1), 0, 1);
        const targetYaw =
            reduced ? 0.16 : 0.16 + pointer.x * 0.55 + scroll * 0.85 + Math.sin(time * 0.45) * 0.06;
        const targetPitch =
            reduced ? 0.05 : 0.05 + pointer.y * 0.2 + scroll * 0.12 + Math.sin(time * 0.6 + 1) * 0.02;

        yaw = reduced ? targetYaw : damp(yaw, targetYaw, 4.5, step);
        pitch = reduced ? targetPitch : damp(pitch, targetPitch, 4.5, step);

        group.rotation.set(pitch, yaw, -0.07);
        group.position.y = BASE_Y + (reduced ? 0 : Math.sin(time * 0.8) * 0.045);

        updateRipple(disc, reduced ? 0 : time, reduced ? 0 : 1);

        for (let i = 0; i < BUBBLE_COUNT; i++) {
            const b = bubbleData[i];
            if (!reduced) {
                b.y += b.speed * step;
                if (b.y > WATER_TOP - 0.03) b.y = 0.1;
            }
            const wobble = reduced ? 0 : Math.sin(time * 1.3 + b.phase) * b.drift;
            const wobbleZ = reduced ? 0 : Math.cos(time * 1.05 + b.phase) * b.drift;
            dummy.position.set(b.x + wobble, b.y, b.z + wobbleZ);
            dummy.scale.setScalar(b.size);
            dummy.updateMatrix();
            bubbles.setMatrixAt(i, dummy.matrix);
        }
        bubbles.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
    }

    function dispose() {
        if (disposed) return;
        disposed = true;
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("blur", onPointerReset);
        document.removeEventListener("pointerleave", onPointerReset);

        const seen = new Set();
        const release = (obj) => {
            if (!obj || seen.has(obj)) return;
            seen.add(obj);
            if (obj.geometry) obj.geometry.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
            mats.forEach((m) => {
                Object.values(m).forEach((v) => {
                    if (v && v.isTexture && v !== labelTexture) v.dispose();
                });
                m.dispose();
            });
        };
        group.traverse(release);
        labelTexture.dispose();
        envTarget.dispose();
        scene.environment = null;
        renderer.dispose();
    }

    return { resize, frame, dispose };
}
