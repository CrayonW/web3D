<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from "vue";
import { NConfigProvider, NMessageProvider, NButton, NIcon } from "naive-ui";
import { Maximize, Minimize } from "lucide-vue-next";
import { useWardrobeStore } from "./store/wardrobe";
import { useMakeupStore } from "./store/makeup";
import { getItemById } from "./data/wardrobe";
import ModelViewer from "./components/ModelViewer/ModelViewer.vue";
import Wardrobe from "./components/Wardrobe/Wardrobe.vue";
import Controls from "./components/Controls/Controls.vue";
import MakeupPanel from "./components/MakeupPanel/MakeupPanel.vue";

const themeOverrides = {
  common: {
    primaryColor: "#f0a1c2",
    primaryColorHover: "#e885b0",
    primaryColorPressed: "#d46a9a",
    primaryColorSuppl: "#f0a1c2",
    bodyColor: "#faf5f7",
    cardColor: "#ffffff",
    modalColor: "#ffffff",
    textColorBase: "#3a2a35",
    textColor1: "#3a2a35",
    textColor2: "#5a4a55",
    textColor3: "#8a7a85",
    borderRadius: "10px",
  },
};

const modelViewerRef = ref<InstanceType<typeof ModelViewer> | null>(null);
const canZoomIn = ref(true);
const canZoomOut = ref(true);
const isSpinning = ref(false);
const spinSpeed = ref(0.5);
const hasAnimations = ref(false);
const currentAnimName = ref("");

const activeTab = ref("wardrobe");
const tabs = [
  { name: "wardrobe", label: "衣橱", placeholder: "" },
  { name: "makeup", label: "妆容", placeholder: "口红 · 眼影 · 腮红 · 眉毛" },
  { name: "hair", label: "发型", placeholder: "发色 · 发型切换" },
  { name: "skin", label: "皮肤", placeholder: "肤色 · 光泽度 · 粗糙度" },
  { name: "accessories", label: "面部装饰", placeholder: "耳环 · 项链 · 贴饰" },
];

const sidebarWidth = ref(320);
const isResizing = ref(false);
const isFullscreen = ref(false);

function onResizeStart(e: MouseEvent) {
  isResizing.value = true;
  document.body.style.cursor = "col-resize";
  document.body.style.userSelect = "none";
  document.addEventListener("mousemove", onResizeMove);
  document.addEventListener("mouseup", onResizeEnd);
  e.preventDefault();
}

function onResizeMove(e: MouseEvent) {
  if (!isResizing.value) return;
  const newWidth = window.innerWidth - e.clientX;
  sidebarWidth.value = Math.min(Math.max(newWidth, 200), 500);
}

function onResizeEnd() {
  isResizing.value = false;
  document.body.style.cursor = "";
  document.body.style.userSelect = "";
  document.removeEventListener("mousemove", onResizeMove);
  document.removeEventListener("mouseup", onResizeEnd);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement;
}

let pollRaf: number | null = null;

function pollZoomState() {
  if (modelViewerRef.value) {
    canZoomIn.value = modelViewerRef.value.canZoomIn();
    canZoomOut.value = modelViewerRef.value.canZoomOut();
    hasAnimations.value = modelViewerRef.value.hasAnimations;
    currentAnimName.value = modelViewerRef.value.currentAnimName;
  }
  pollRaf = requestAnimationFrame(pollZoomState);
}

onMounted(() => {
  document.addEventListener("fullscreenchange", onFullscreenChange);
  pollRaf = requestAnimationFrame(pollZoomState);
  modelViewerRef.value?.applyAppearance(makeupStore.state);
});

onUnmounted(() => {
  document.removeEventListener("fullscreenchange", onFullscreenChange);
  if (pollRaf !== null) cancelAnimationFrame(pollRaf);
});

function handleResetCamera() {
  modelViewerRef.value?.resetCamera();
  canZoomIn.value = modelViewerRef.value?.canZoomIn() ?? false;
  canZoomOut.value = modelViewerRef.value?.canZoomOut() ?? false;
}

function handleZoomIn() {
  modelViewerRef.value?.zoomIn();
  canZoomIn.value = modelViewerRef.value?.canZoomIn() ?? false;
  canZoomOut.value = modelViewerRef.value?.canZoomOut() ?? false;
}

function handleZoomOut() {
  modelViewerRef.value?.zoomOut();
  canZoomIn.value = modelViewerRef.value?.canZoomIn() ?? false;
  canZoomOut.value = modelViewerRef.value?.canZoomOut() ?? false;
}

function handleRotateLeft() {
  modelViewerRef.value?.rotateLeft();
}

function handleRotateRight() {
  modelViewerRef.value?.rotateRight();
}

function handleTogglePose() {
  modelViewerRef.value?.toggleAnimation();
}

// ── Turntable handlers ──
function handleToggleSpinning() {
  modelViewerRef.value?.toggleSpinning();
  isSpinning.value = modelViewerRef.value?.isSpinning ?? false;
}

function handleUpdateSpinSpeed(speed: number) {
  spinSpeed.value = speed;
  modelViewerRef.value?.setTurntableSpeed(speed);
}

// ── Wardrobe → Model Viewer bridge ──
const wardrobeStore = useWardrobeStore();
const makeupStore = useMakeupStore();

/**
 * Derive the primary model path from the current store selection.
 * In single mode, returns the path of the most recently selected item.
 * In preset mode, returns the path of the top item (or first non-null).
 * Returns undefined if nothing is selected (will fall back to placeholder).
 */
function getSelectedModelPath(): string | undefined {
  const sel = wardrobeStore.selection;
  // Priority: top > shoes > accessories > bottom (best visual impact for preview)
  const priority: (keyof typeof sel)[] = [
    "top",
    "shoes",
    "accessories",
    "bottom",
  ];
  for (const key of priority) {
    const id = sel[key];
    if (id) {
      const item = getItemById(id);
      if (item) return item.path;
    }
  }
  return undefined;
}

// Watch store selection changes and sync to 3D model
watch(
  () => wardrobeStore.selection,
  async () => {
    const path = getSelectedModelPath();
    await modelViewerRef.value?.setModel(path, true);
    modelViewerRef.value?.applyAppearance(makeupStore.state);
  },
  { deep: true },
);

// Watch generation result → load generated 3D model
watch(
  () => wardrobeStore.genResultPath,
  async (path) => {
    if (path && wardrobeStore.genStatus === "done") {
      await modelViewerRef.value?.setModel(path, false);
      modelViewerRef.value?.applyAppearance(makeupStore.state);
    }
  },
);

watch(
  () => makeupStore.state,
  (state) => {
    modelViewerRef.value?.applyAppearance(state);
  },
  { deep: true, immediate: true },
);
</script>

<template>
  <NConfigProvider :theme-overrides="themeOverrides">
    <NMessageProvider>
      <div class="app-layout">
        <main class="scene-area">
          <n-button
            class="fullscreen-btn"
            quaternary
            circle
            :title="isFullscreen ? '退出全屏' : '全屏展示'"
            @click="toggleFullscreen"
          >
            <template #icon>
              <n-icon :component="isFullscreen ? Minimize : Maximize" />
            </template>
          </n-button>
          <ModelViewer ref="modelViewerRef" />
          <Controls
            :can-zoom-in="canZoomIn"
            :can-zoom-out="canZoomOut"
            :is-spinning="isSpinning"
            :spin-speed="spinSpeed"
            :has-animations="hasAnimations"
            :current-anim-name="currentAnimName"
            @reset-camera="handleResetCamera"
            @zoom-in="handleZoomIn"
            @zoom-out="handleZoomOut"
            @rotate-left="handleRotateLeft"
            @rotate-right="handleRotateRight"
            @toggle-pose="handleTogglePose"
            @toggle-spinning="handleToggleSpinning"
            @update-spin-speed="handleUpdateSpinSpeed"
          />
        </main>
        <div class="resize-handle" @mousedown="onResizeStart" />
        <aside class="wardrobe-area" :style="{ width: sidebarWidth + 'px' }">
          <div class="sidebar-nav">
            <button
              v-for="t in tabs"
              :key="t.name"
              :class="['sidebar-nav-btn', { active: activeTab === t.name }]"
              @click="activeTab = t.name"
            >
              {{ t.label }}
            </button>
          </div>
          <div class="sidebar-content">
            <Wardrobe v-if="activeTab === 'wardrobe'" />
            <MakeupPanel v-else :section="activeTab" />
          </div>
        </aside>
      </div>
    </NMessageProvider>
  </NConfigProvider>
</template>

<style>
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html,
body,
#app {
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
    Arial, "Noto Sans SC", sans-serif;
}
.n-config-provider,
.n-message-provider {
  width: 100%;
  height: 100%;
}
</style>

<style scoped>
.app-layout {
  display: flex;
  width: 100%;
  height: 100%;
}
.scene-area {
  flex: 1;
  position: relative;
  overflow: hidden;
  background: #faf5f7;
}
.fullscreen-btn {
  position: absolute !important;
  top: 16px;
  right: 16px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.7) !important;
  backdrop-filter: blur(8px);
  transition: background 0.2s ease;
}
.fullscreen-btn:hover {
  background: rgba(255, 255, 255, 0.95) !important;
}
.resize-handle {
  width: 4px;
  cursor: col-resize;
  background: transparent;
  transition: background 0.15s ease;
  flex-shrink: 0;
  position: relative;
  z-index: 5;
}
.resize-handle:hover,
.resize-handle:active {
  background: #f0a1c2;
}
.wardrobe-area {
  width: 320px;
  height: 100%;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex-shrink: 0;
}
.sidebar-nav {
  display: flex;
  padding: 20px 16px 0;
  gap: 4px;
  flex-shrink: 0;
}
.sidebar-nav-btn {
  flex: 1;
  border: none;
  background: transparent;
  padding: 8px 0;
  font-size: 12px;
  font-weight: 500;
  color: #8a7a85;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s ease;
  font-family: inherit;
  text-align: center;
  white-space: nowrap;
}
.sidebar-nav-btn:hover {
  background: #faf5f7;
  color: #5a4a55;
}
.sidebar-nav-btn.active {
  background: #fceef4;
  color: #e885b0;
  font-weight: 600;
}
.sidebar-content {
  flex: 1;
  overflow-y: auto;
}
.tab-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #bbb0b8;
  font-size: 13px;
  text-align: center;
  line-height: 1.8;
}

@media (max-width: 720px) {
  .app-layout {
    flex-direction: column;
  }

  .scene-area {
    min-height: 0;
    flex: 1 1 56vh;
  }

  .resize-handle {
    display: none;
  }

  .wardrobe-area {
    width: 100% !important;
    height: 44vh;
    border-top: 1px solid #f0e8ed;
  }

  .sidebar-nav {
    overflow-x: auto;
    padding: 12px 12px 0;
  }

  .sidebar-nav-btn {
    flex: 0 0 auto;
    min-width: 72px;
    padding: 8px 10px;
  }

  .fullscreen-btn {
    top: 10px;
    right: 10px;
  }
}
</style>
