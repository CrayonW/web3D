<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import {
  Color,
  type Material,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Group,
} from "three";
import { useThreeScene } from "../../composables/useThreeScene";
import { useModelLoader } from "../../composables/useModelLoader";
import { createPlaceholderModel } from "../../composables/useThreeScene/createPlaceholder";
import { createRoomEnvironment } from "../../composables/useRoomEnvironment";
import type { MakeupState } from "../../types";

const containerRef = ref<HTMLDivElement | null>(null);
const loading = ref(true);
const errorMsg = ref("");

let scene: ReturnType<typeof useThreeScene>["scene"] | null = null;
let currentModel: Object3D | null = null;
let cleanupResize: (() => void) | null = null;
let _resetCamera: (() => void) | null = null;
let _setAutoRotate: ((v: boolean) => void) | null = null;
let _getAutoRotate: (() => boolean) | null = null;
let _autoFrame: ((target: Object3D, fillRatio?: number) => void) | null = null;
let _zoomIn: (() => boolean) | null = null;
let _zoomOut: (() => boolean) | null = null;
let _canZoomIn: (() => boolean) | null = null;
let _canZoomOut: (() => boolean) | null = null;
let _rotateLeft: (() => void) | null = null;
let _rotateRight: (() => void) | null = null;
let _initAnimation: ((object: Object3D) => void) | null = null;
let _toggleAnimation: (() => boolean) | null = null;
let _setBounceModel: ((obj: Object3D | null) => void) | null = null;
let _alignToFloor: ((target: Object3D) => void) | null = null;
let _createTurntable: (() => Group) | null = null;
let _turntableSpeed: ((speed: number) => void) | null = null;
let _setTurntableSpinning: ((on: boolean) => void) | null = null;
let _setModelRef: ((model: Object3D | null) => void) | null = null;
let _initProceduralAnimation: ((model: Object3D) => void) | null = null;
let _setClickTarget: ((target: Object3D | null) => void) | null = null;
let _setOnModelClick: ((cb: () => void) => void) | null = null;
let _triggerRandomAction: (() => void) | null = null;
let _getAnimationNames: (() => string[]) | null = null;
let _getCurrentAnimationName: (() => string) | null = null;

let turntable: Group | null = null;
let latestAppearance: MakeupState | null = null;

const hasAnimations = ref(false);
const currentAnimName = ref("");

function normalizeName(value: unknown): string {
  return String(value ?? "").toLowerCase();
}

function classifyPart(mesh: Mesh, material: Material): string | null {
  const explicit = mesh.userData.appearancePart;
  if (typeof explicit === "string") return explicit;

  const text = [
    mesh.name,
    mesh.parent?.name,
    material.name,
    mesh.userData.name,
  ].map(normalizeName).join(" ");

  if (/earring|ear|耳环/.test(text)) return "earring";
  if (/necklace|chain|项链/.test(text)) return "necklace";
  if (/lip|mouth|口|唇/.test(text)) return "lip";
  if (/brow|eyebrow|眉/.test(text)) return "brow";
  if (/shadow|eyelid|眼影/.test(text)) return "eyeshadow";
  if (/blush|cheek|腮红|脸颊/.test(text)) return "blush";
  if (/hair|头发|发/.test(text)) return "hair";
  if (/skin|face|head|body|hand|arm|leg|neck|肤|脸|手|臂|腿|颈/.test(text)) {
    return "skin";
  }
  return null;
}

function writableMaterials(mesh: Mesh): Material[] {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  if (!mesh.userData.appearanceMaterialsCloned) {
    const cloned = materials.map((material) => material.clone());
    mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
    mesh.userData.appearanceMaterialsCloned = true;
    return cloned;
  }
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

function paintMaterial(
  material: Material,
  color: string,
  options: { roughness?: number; metalness?: number; opacity?: number } = {},
) {
  if ("color" in material && material.color instanceof Color) {
    material.color.set(color);
  }
  if (material instanceof MeshStandardMaterial) {
    if (typeof options.roughness === "number") material.roughness = options.roughness;
    if (typeof options.metalness === "number") material.metalness = options.metalness;
  }
  if (typeof options.opacity === "number") {
    material.transparent = options.opacity < 1;
    material.opacity = options.opacity;
    material.depthWrite = options.opacity >= 1;
  }
  material.needsUpdate = true;
}

function applyHairStyle(mesh: Mesh, part: string, style: MakeupState["hairStyle"]) {
  if (!part.startsWith("hair")) return;
  mesh.visible = true;
  if (part === "hair_side") {
    mesh.scale.y = style === "long" ? 1.8 : style === "updo" ? 0.72 : 1.2;
    mesh.position.y = style === "long" ? 1.61 : 1.69;
  }
  if (part === "hair_bangs") {
    mesh.visible = style !== "updo";
  }
  if (part === "hair" && style === "updo") {
    mesh.scale.y = Math.max(mesh.scale.y, 1.12);
  }
}

function applyAppearance(next: MakeupState) {
  latestAppearance = { ...next };
  if (!currentModel) return;

  currentModel.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const materials = writableMaterials(object);

    for (const material of materials) {
      const part = classifyPart(object, material);
      if (!part) continue;

      if (part === "skin") {
        paintMaterial(material, next.skinColor, {
          roughness: next.skinRoughness,
          metalness: Math.min(next.skinGlow * 0.12, 0.08),
        });
      } else if (part === "lip") {
        const roughness =
          next.lipstickFinish === "matte"
            ? 0.78
            : next.lipstickFinish === "glossy"
              ? 0.16
              : 0.38;
        paintMaterial(material, next.lipstickColor, {
          roughness: Math.max(0.08, roughness - next.lipstickGloss * 0.18),
          metalness: next.lipstickGloss * 0.05,
        });
      } else if (part === "eyeshadow") {
        paintMaterial(material, next.eyeshadowColor, {
          roughness: 0.72,
          opacity: next.eyeshadowIntensity,
        });
      } else if (part === "blush") {
        paintMaterial(material, next.blushColor, {
          roughness: 0.76,
          opacity: next.blushIntensity,
        });
      } else if (part === "brow") {
        paintMaterial(material, next.browColor, {
          roughness: 0.82,
          opacity: next.browIntensity,
        });
      } else if (part.startsWith("hair")) {
        paintMaterial(material, next.hairColor, { roughness: 0.68 });
        applyHairStyle(object, part, next.hairStyle);
      } else if (part === "earring" || part.startsWith("earring_")) {
        const wanted = next.earrings;
        const visible =
          wanted !== "none" &&
          (part === "earring" || part.endsWith(`_${wanted}`));
        object.visible = visible;
      } else if (part === "necklace" || part.startsWith("necklace_")) {
        const wanted = next.necklace;
        const visible =
          wanted !== "none" &&
          (part === "necklace" || part.endsWith(`_${wanted}`));
        object.visible = visible;
      }
    }
  });
}

function handleModelClick() {
  _triggerRandomAction?.();
}

async function setModel(path?: string, silent = false) {
  if (!scene) return;
  loading.value = true;
  errorMsg.value = "";
  if (currentModel) {
    _setBounceModel?.(null);
    _setModelRef?.(null);
    if (turntable) {
      turntable.remove(currentModel);
    } else {
      scene.remove(currentModel);
    }
    currentModel = null;
  }
  if (!path) {
    currentModel = createPlaceholderModel();
    _alignToFloor?.(currentModel);
    if (turntable) {
      turntable.add(currentModel);
    } else {
      scene.add(currentModel);
    }
    _setModelRef?.(currentModel);
    _setBounceModel?.(currentModel);
    _initProceduralAnimation?.(currentModel);
    _autoFrame?.(currentModel, 0.95);
    _setBounceModel?.(currentModel);
    loading.value = false;
    if (latestAppearance) applyAppearance(latestAppearance);
    return;
  }
  try {
    const { loadModel } = useModelLoader();
    currentModel = await loadModel(path);
    _alignToFloor?.(currentModel);
    if (turntable) {
      turntable.add(currentModel);
    } else {
      scene.add(currentModel);
    }
    _setModelRef?.(currentModel);
    _initProceduralAnimation?.(currentModel);
    _autoFrame?.(currentModel, 0.95);
    _initAnimation?.(currentModel);
    _setBounceModel?.(currentModel);
    // Track animation state for UI
    const animNames = _getAnimationNames?.() ?? [];
    hasAnimations.value = animNames.length > 0;
    currentAnimName.value = _getCurrentAnimationName?.() ?? "";
    if (latestAppearance) applyAppearance(latestAppearance);
  } catch {
    if (!silent) errorMsg.value = `模型加载失败：${path}`;
    currentModel = createPlaceholderModel();
    _alignToFloor?.(currentModel);
    if (turntable) {
      turntable.add(currentModel);
    } else {
      scene.add(currentModel);
    }
    _setModelRef?.(currentModel);
    _initProceduralAnimation?.(currentModel);
    _autoFrame?.(currentModel, 0.95);
    _setBounceModel?.(currentModel);
    // No GLTF animations for placeholder — procedural breathe/sway only
    hasAnimations.value = false;
    currentAnimName.value = "";
    if (latestAppearance) applyAppearance(latestAppearance);
  } finally {
    loading.value = false;
  }
}

function resetCamera() {
  _resetCamera?.();
}
function setAutoRotate(v: boolean) {
  _setAutoRotate?.(v);
}
function getAutoRotate(): boolean {
  return _getAutoRotate?.() ?? false;
}
function zoomIn() {
  _zoomIn?.();
}
function zoomOut() {
  _zoomOut?.();
}
function canZoomIn(): boolean {
  return _canZoomIn?.() ?? false;
}
function canZoomOut(): boolean {
  return _canZoomOut?.() ?? false;
}
function rotateLeft() {
  _rotateLeft?.();
}
function rotateRight() {
  _rotateRight?.();
}
function toggleAnimation(): boolean {
  return _toggleAnimation?.() ?? false;
}

// ── Turntable controls ──
const isSpinning = ref(false);
const spinSpeed = ref(0.5);

function setTurntableSpeed(speed: number) {
  spinSpeed.value = speed;
  _turntableSpeed?.(speed);
}
function getSpinSpeed(): number {
  return spinSpeed.value;
}
function toggleSpinning() {
  const next = !isSpinning.value;
  isSpinning.value = next;
  _setTurntableSpinning?.(next);
}

defineExpose({
  setModel,
  resetCamera,
  setAutoRotate,
  getAutoRotate,
  zoomIn,
  zoomOut,
  canZoomIn,
  canZoomOut,
  rotateLeft,
  rotateRight,
  toggleAnimation,
  isSpinning,
  spinSpeed,
  setTurntableSpeed,
  getSpinSpeed,
  toggleSpinning,
  hasAnimations,
  currentAnimName,
  applyAppearance,
});

onMounted(async () => {
  const ctx = useThreeScene(containerRef);
  scene = ctx.scene;
  cleanupResize = ctx.init() ?? null;

  _resetCamera = ctx.resetCamera;
  _setAutoRotate = ctx.setAutoRotate;
  _getAutoRotate = ctx.getAutoRotate;
  _autoFrame = ctx.autoFrame;
  _zoomIn = ctx.zoomIn;
  _zoomOut = ctx.zoomOut;
  _canZoomIn = ctx.canZoomIn;
  _canZoomOut = ctx.canZoomOut;
  _rotateLeft = ctx.rotateLeft;
  _rotateRight = ctx.rotateRight;
  _initAnimation = ctx.initAnimation;
  _toggleAnimation = ctx.toggleAnimation;
  _setBounceModel = ctx.setBounceModel;
  _alignToFloor = ctx.alignToFloor;
  _createTurntable = ctx.createTurntable;
  _setModelRef = ctx.setModelRef;
  _turntableSpeed = ctx.setTurntableSpeed;
  _setTurntableSpinning = ctx.setTurntableSpinning;
  _initProceduralAnimation = ctx.initProceduralAnimation;
  _setClickTarget = ctx.setClickTarget;
  _setOnModelClick = ctx.setOnModelClick;
  _triggerRandomAction = ctx.triggerRandomAction;
  _getAnimationNames = ctx.getAnimationNames;
  _getCurrentAnimationName = ctx.getCurrentAnimationName;

  // Create turntable and add to scene
  turntable = _createTurntable();
  scene.add(turntable);

  // Wire up click interaction: raycast against turntable children (the model)
  _setClickTarget(turntable);
  _setOnModelClick(handleModelClick);

  // Add room environment (static background)
  const room = createRoomEnvironment();
  scene.add(room);

  await setModel("models/base-model/model.glb", true);
});

onUnmounted(() => {
  cleanupResize?.();
});
</script>

<template>
  <div class="model-viewer">
    <div ref="containerRef" class="viewport" />
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner" />
      <p>加载模型中...</p>
    </div>
    <div v-if="errorMsg && !loading" class="error-toast">
      {{ errorMsg }}
    </div>
  </div>
</template>

<style scoped>
.model-viewer {
  width: 100%;
  height: 100%;
  position: relative;
}
.viewport {
  display: block;
  width: 100%;
  height: 100%;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #bbb0b8;
  font-size: 14px;
  pointer-events: none;
}
.loading-spinner {
  width: 28px;
  height: 28px;
  border: 2px solid #f0e8ed;
  border-top-color: #f0a1c2;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.error-toast {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #fcc;
  border-radius: 8px;
  font-size: 13px;
  color: #c66;
}
</style>
