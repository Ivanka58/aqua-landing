/* ==========================================================================
   3D-сцена №2 — резервуар для воды на подставке с трубой и краном.
   При появлении в кадре резервуар плавно наполняется водой, затем уровень
   «дышит». Лёгкая геометрия, без теней и постобработки.
   ========================================================================== */

import * as THREE from "three";
import { clamp, damp, lerp, setupEnvironment, createRippleDisc, updateRipple, smoothProfile } from "./helpers.js";

const WATER_BOTTOM = -0.7;
const WATER_MAX_Y = 1.0;
const TARGET_LEVEL = 0.82;
const START_LEVEL = 0.1;
const BUBBLE_COUNT = 18;

export function createTankScene({ canvas, reduced = false }) {
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 45);
    const envTarget = setupEnvironment(renderer, scene, 0.9);

    /* Свет */
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3, 5.5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4fdcff, 3.2);
    rimLight.position.set(-5.5, 2.2, -3);
    scene.add(rimLight);

    const warmLight = new THREE.PointLight(0xffc55a, 24, 18, 2);
    warmLight.position.set(0.5, 0.4, 4.2);
    scene.add(warmLight);

    const aquaLight = new THREE.PointLight(0x3fd6ff, 20, 18, 2);
    aquaLight.position.set(4.2, -0.6, 3.4);
    scene.add(aquaLight);

    const group = new THREE.Group();
    scene.add(group);

    /* ------------------------------ Материалы ----------------------------- */

    const shellMat = new THREE.MeshPhysicalMaterial({
        color: 0xb9e8ff,
        roughness: 0.2,
        metalness: 0.0,
        transparent: true,
        opacity: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.35,
        side: THREE.DoubleSide,
        depthWrite: false,
    });

    const waterMat = new THREE.MeshPhysicalMaterial({
        color: 0x17b0ee,
        roughness: 0.09,
        metalness: 0.0,
        transparent: true,
        opacity: 0.8,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.1,
        side: THREE.DoubleSide,
        depthWrite: false,
    });

    const steelMat = new THREE.MeshStandardMaterial({
        color: 0xa9cadf,
        roughness: 0.3,
        metalness: 0.72,
        envMapIntensity: 1.15,
    });

    const standMat = new THREE.MeshStandardMaterial({
        color: 0x2a5f86,
        roughness: 0.4,
        metalness: 0.55,
        envMapIntensity: 1.0,
    });

    const blueMat = new THREE.MeshPhysicalMaterial({
        color: 0x1675e0,
        roughness: 0.32,
        metalness: 0.25,
        clearcoat: 0.7,
        clearcoatRoughness: 0.25,
        envMapIntensity: 1.05,
    });

    const amberMat = new THREE.MeshStandardMaterial({
        color: 0xffb02e,
        roughness: 0.3,
        metalness: 0.35,
        envMapIntensity: 1.25,
    });

    /* --------------------------- Корпус резервуара ------------------------ */

    const shellPts = [
        [0.001, -0.74],
        [0.42, -0.72],
        [0.72, -0.66],
        [0.9, -0.56],
        [0.98, -0.44],
        [1.0, -0.3],
        [1.0, 1.0],
        ...smoothProfile(
            [
                [1.0, 1.0],
                [0.975, 1.16],
                [0.9, 1.3],
                [0.76, 1.41],
                [0.56, 1.48],
                [0.36, 1.51],
            ],
            4
        ).slice(1),
        [0.34, 1.53],
        [0.34, 1.7],
        [0.39, 1.72],
        [0.39, 1.76],
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const shell = new THREE.Mesh(new THREE.LatheGeometry(shellPts, 52), shellMat);
    shell.renderOrder = 4;
    group.add(shell);

    /* Рёбра жёсткости */
    const ribGeo = new THREE.TorusGeometry(1.012, 0.024, 8, 56);
    [-0.14, 0.26, 0.66].forEach((y) => {
        const rib = new THREE.Mesh(ribGeo, steelMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.y = y;
        group.add(rib);
    });
    const topRib = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.022, 8, 56), steelMat);
    topRib.rotation.x = Math.PI / 2;
    topRib.position.y = 1.05;
    group.add(topRib);

    /* Крышка люка */
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.15, 40), blueMat);
    lid.position.y = 1.78;
    group.add(lid);
    const lidKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.07, 28), amberMat);
    lidKnob.position.y = 1.89;
    group.add(lidKnob);

    /* ------------------------------- Вода --------------------------------- */

    const waterPts = [
        [0.001, -0.7],
        [0.4, -0.68],
        [0.67, -0.625],
        [0.84, -0.53],
        [0.91, -0.42],
        [0.93, -0.3],
        [0.93, WATER_MAX_Y],
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const water = new THREE.Mesh(new THREE.LatheGeometry(waterPts, 44), waterMat);
    water.renderOrder = 1;
    group.add(water);

    const disc = createRippleDisc(0.915, 9, 38);
    disc.material = new THREE.MeshPhysicalMaterial({
        color: 0x63ddff,
        roughness: 0.06,
        metalness: 0.0,
        transparent: true,
        opacity: 0.86,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.35,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
    disc.renderOrder = 2;
    group.add(disc);

    /* Пузырьки внутри воды */
    const bubbleGeo = new THREE.SphereGeometry(1, 8, 6);
    const bubbleMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.15,
        metalness: 0.0,
        transparent: true,
        opacity: 0.5,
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
        const angle = (i / BUBBLE_COUNT) * Math.PI * 2 + i * 1.3;
        const radius = Math.sqrt(((i * 47) % 100) / 100) * 0.66;
        bubbleData.push({
            x: Math.cos(angle) * radius,
            z: Math.sin(angle) * radius,
            y: lerp(0.05, 0.62, ((i * 61) % 100) / 100),
            speed: lerp(0.1, 0.3, ((i * 31) % 100) / 100),
            size: lerp(0.024, 0.058, ((i * 67) % 100) / 100),
            phase: i * 1.7,
            drift: lerp(0.015, 0.05, ((i * 43) % 100) / 100),
        });
    }

    /* ----------------------------- Подставка ------------------------------ */

    const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.14, 2.24), standMat);
    baseFrame.position.y = -0.81;
    group.add(baseFrame);

    const legGeo = new THREE.BoxGeometry(0.18, 0.46, 0.18);
    [
        [-0.9, -0.9],
        [0.9, -0.9],
        [-0.9, 0.9],
        [0.9, 0.9],
    ].forEach(([x, z]) => {
        const leg = new THREE.Mesh(legGeo, standMat);
        leg.position.set(x, -1.11, z);
        group.add(leg);
    });

    const barGeoX = new THREE.BoxGeometry(1.98, 0.09, 0.1);
    [-0.9, 0.9].forEach((z) => {
        const bar = new THREE.Mesh(barGeoX, steelMat);
        bar.position.set(0, -1.12, z);
        group.add(bar);
    });
    const barGeoZ = new THREE.BoxGeometry(0.1, 0.09, 1.98);
    [-0.9, 0.9].forEach((x) => {
        const bar = new THREE.Mesh(barGeoZ, steelMat);
        bar.position.set(x, -1.04, 0);
        group.add(bar);
    });

    /* --------------------------- Труба с краном --------------------------- */

    const pipeY = -0.34;
    const pipeX = 2.02;

    const pipeH = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.16, 20), steelMat);
    pipeH.rotation.z = Math.PI / 2;
    pipeH.position.set(1.45, pipeY, 0);
    group.add(pipeH);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), steelMat);
    elbow.position.set(pipeX, pipeY, 0);
    group.add(elbow);

    const pipeV = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.62, 20), steelMat);
    pipeV.position.set(pipeX, pipeY - 0.31, 0);
    group.add(pipeV);

    const outlet = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.022, 8, 22), steelMat);
    outlet.rotation.x = Math.PI / 2;
    outlet.position.set(pipeX, pipeY - 0.625, 0);
    group.add(outlet);

    /* Капля на носике */
    const drop = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 14, 10),
        new THREE.MeshPhysicalMaterial({
            color: 0x5fe0ff,
            roughness: 0.05,
            metalness: 0.0,
            clearcoat: 1,
            envMapIntensity: 1.4,
        })
    );
    drop.position.set(pipeX, pipeY - 0.69, 0);
    drop.scale.set(1, 1.25, 1);
    group.add(drop);

    /* Корпус крана и шток */
    const valveX = 1.56;
    const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.23, 20), steelMat);
    valveBody.position.set(valveX, pipeY, 0);
    group.add(valveBody);

    const valveCap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 10), steelMat);
    valveCap.position.set(valveX, pipeY + 0.115, 0);
    group.add(valveCap);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.16, 12), steelMat);
    stem.position.set(valveX, pipeY + 0.16, 0);
    group.add(stem);

    /* Колесо крана (крутится) */
    const wheel = new THREE.Group();
    wheel.position.set(valveX, pipeY + 0.255, 0);
    group.add(wheel);

    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.034, 10, 30), amberMat);
    wheelRing.rotation.x = Math.PI / 2;
    wheel.add(wheelRing);

    const spokeGeo = new THREE.BoxGeometry(0.32, 0.028, 0.028);
    const spokeA = new THREE.Mesh(spokeGeo, amberMat);
    const spokeB = new THREE.Mesh(spokeGeo, amberMat);
    spokeB.rotation.y = Math.PI / 2;
    wheel.add(spokeA, spokeB);

    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), amberMat);
    hub.position.y = 0.01;
    wheel.add(hub);

    /* ------------------------- Управление и кадры ------------------------- */

    let disposed = false;
    let elapsed = 0;
    let level = reduced ? TARGET_LEVEL : START_LEVEL;
    let yaw = -0.52;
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
        const distH = 3.5 / 0.85 / (2 * tanHalf);
        const distW = 3.05 / camera.aspect / (2 * tanHalf);
        const dist = Math.max(distH, distW);
        camera.position.set(0.42, 0.34, dist);
        camera.lookAt(0.42, 0.27, 0);
        camera.updateProjectionMatrix();
    }

    function frame(time, dt) {
        if (disposed) return;
        const step = reduced ? 0 : Math.min(Math.max(dt, 0), 0.05);

        if (!reduced) {
            elapsed += step;
            pointer.x = damp(pointer.x, pointer.tx, 3, step);
            pointer.y = damp(pointer.y, pointer.ty, 3, step);

            const p = clamp(elapsed / 2.1, 0, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            level = lerp(START_LEVEL, TARGET_LEVEL, eased) + (p >= 1 ? Math.sin(elapsed * 0.9) * 0.012 : 0);
            level = clamp(level, 0.02, 1);
        }

        /* Уровень воды: масштабируем тело воды вокруг дна */
        const waterTop = WATER_BOTTOM + (WATER_MAX_Y - WATER_BOTTOM) * level;
        water.scale.y = level;
        water.position.y = WATER_BOTTOM * (1 - level);
        disc.position.y = waterTop;

        updateRipple(disc, reduced ? 0 : elapsed, reduced ? 0 : 0.8);

        /* Пузырьки не поднимаются выше текущего уровня воды */
        for (let i = 0; i < BUBBLE_COUNT; i++) {
            const b = bubbleData[i];
            const ceiling = waterTop - 0.06;
            const floor = 0.03;
            if (!reduced) {
                b.y += b.speed * step;
                if (b.y > ceiling || b.y > 0.72) b.y = floor + ((i * 13 + elapsed * 7) % 10) * 0.012;
            }
            const y = clamp(b.y, floor, Math.max(floor, ceiling));
            const wobble = reduced ? 0 : Math.sin(elapsed * 1.2 + b.phase) * b.drift;
            const wobbleZ = reduced ? 0 : Math.cos(elapsed * 0.95 + b.phase) * b.drift;
            dummy.position.set(b.x + wobble, y, b.z + wobbleZ);
            dummy.scale.setScalar(b.size);
            dummy.updateMatrix();
            bubbles.setMatrixAt(i, dummy.matrix);
        }
        bubbles.instanceMatrix.needsUpdate = true;

        /* Лёгкое покачивание резервуара и вращение колеса крана */
        const targetYaw = reduced ? -0.52 : -0.52 + pointer.x * 0.32 + Math.sin(elapsed * 0.35) * 0.08;
        yaw = reduced ? targetYaw : damp(yaw, targetYaw, 3, step);
        group.rotation.y = yaw;
        group.rotation.x = reduced ? 0.03 : 0.03 + pointer.y * 0.05;
        wheel.rotation.y = reduced ? 0.5 : elapsed * 0.55;

        renderer.render(scene, camera);
    }

    function dispose() {
        if (disposed) return;
        disposed = true;
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("blur", onPointerReset);
        document.removeEventListener("pointerleave", onPointerReset);

        const seen = new Set();
        group.traverse((obj) => {
            if (!obj || seen.has(obj)) return;
            seen.add(obj);
            if (obj.geometry) obj.geometry.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
            mats.forEach((m) => {
                Object.values(m).forEach((v) => {
                    if (v && v.isTexture) v.dispose();
                });
                m.dispose();
            });
        });
        envTarget.dispose();
        scene.environment = null;
        renderer.dispose();
    }

    return { resize, frame, dispose };
}
