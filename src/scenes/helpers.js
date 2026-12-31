/* ==========================================================================
   Общие лёгкие помощники для 3D-сцен (без шейдеров и постобработки)
   ========================================================================== */

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Кадронезависимое сглаживание: k — «скорость» отклика */
export const damp = (current, target, k, dt) => lerp(current, target, 1 - Math.exp(-k * dt));

/**
 * Мягкое студийное окружение через PMREM + RoomEnvironment.
 * Даёт красивые блики на «стекле» без тяжёлых HDR-текстур.
 */
export function setupEnvironment(renderer, scene, intensity = 1) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const target = pmrem.fromScene(envScene, 0.035);
    scene.environment = target.texture;
    if ("environmentIntensity" in scene) scene.environmentIntensity = intensity;
    if (typeof envScene.dispose === "function") envScene.dispose();
    pmrem.dispose();
    return target;
}

/**
 * Круглый «диск воды» с полярной сеткой — на нём дёшево считается рябь.
 */
export function createRippleDisc(radius, rings = 8, sectors = 36) {
    const positions = [0, 0, 0];
    const uvs = [0.5, 0.5];
    const indices = [];

    for (let i = 1; i <= rings; i++) {
        const r = i / rings;
        for (let j = 0; j < sectors; j++) {
            const a = (j / sectors) * Math.PI * 2;
            positions.push(Math.cos(a) * r * radius, 0, Math.sin(a) * r * radius);
            uvs.push(0.5 + Math.cos(a) * r * 0.5, 0.5 + Math.sin(a) * r * 0.5);
        }
    }

    for (let j = 0; j < sectors; j++) {
        indices.push(0, 1 + j, 1 + ((j + 1) % sectors));
    }

    for (let i = 1; i < rings; i++) {
        const a0 = 1 + (i - 1) * sectors;
        const b0 = 1 + i * sectors;
        for (let j = 0; j < sectors; j++) {
            const j1 = (j + 1) % sectors;
            indices.push(a0 + j, b0 + j, b0 + j1, a0 + j, b0 + j1, a0 + j1);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const disc = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ visible: false }));
    disc.userData.radius = radius;
    disc.userData.rings = rings;
    disc.userData.sectors = sectors;
    return disc;
}

/** Анимировать рябь на диске. time — секунды, amp — амплитуда (0 = статика). */
export function updateRipple(disc, time, amp = 1) {
    const attr = disc.geometry.attributes.position;
    const arr = attr.array;
    for (let i = 0; i < arr.length; i += 3) {
        const x = arr[i];
        const z = arr[i + 2];
        const d = Math.sqrt(x * x + z * z);
        arr[i + 1] =
            amp *
            (Math.sin(d * 7.6 - time * 2.3) * 0.024 + Math.sin(x * 5.4 + time * 1.5) * 0.012 * Math.cos(z * 4.3 + time * 0.7));
    }
    attr.needsUpdate = true;
    disc.geometry.computeVertexNormals();
}

/** Плавная кривая для профиля бутыли (Catmull-Rom по 2D-точкам). */
export function smoothProfile(points, divisions = 6) {
    const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return curve.getPoints(points.length * divisions + 2);
}
