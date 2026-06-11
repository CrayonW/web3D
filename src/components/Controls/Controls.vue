<script setup lang="ts">
import { computed } from "vue";
import { NButton, NIcon, NButtonGroup, NSlider } from "naive-ui";
import {
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Shirt,
  Play,
  Pause,
  Disc3,
  Sparkles,
} from "lucide-vue-next";

const props = defineProps<{
  canZoomIn: boolean;
  canZoomOut: boolean;
  isSpinning: boolean;
  spinSpeed: number;
  hasAnimations: boolean;
  currentAnimName: string;
}>();

const emit = defineEmits<{
  "reset-camera": [];
  "zoom-in": [];
  "zoom-out": [];
  "rotate-left": [];
  "rotate-right": [];
  "toggle-pose": [];
  "toggle-spinning": [];
  "update-spin-speed": [speed: number];
}>();

const spinIconColor = computed(() => (props.isSpinning ? "#f0a1c2" : "#999"));

const poseIconColor = computed(() =>
  props.hasAnimations ? "#f0a1c2" : "#999",
);
</script>

<template>
  <div class="controls">
    <div class="controls-group">
      <NButtonGroup size="small">
        <NButton
          quaternary
          circle
          title="重置视角"
          @click="emit('reset-camera')"
        >
          <template #icon><NIcon :component="Maximize2" /></template>
        </NButton>
        <NButton
          quaternary
          circle
          title="放大"
          :disabled="!canZoomIn"
          @click="emit('zoom-in')"
        >
          <template #icon><NIcon :component="ZoomIn" /></template>
        </NButton>
        <NButton
          quaternary
          circle
          title="缩小"
          :disabled="!canZoomOut"
          @click="emit('zoom-out')"
        >
          <template #icon><NIcon :component="ZoomOut" /></template>
        </NButton>
      </NButtonGroup>

      <div class="divider" />

      <NButtonGroup size="small">
        <NButton
          quaternary
          circle
          :title="isSpinning ? '暂停旋转' : '开始旋转'"
          @click="emit('toggle-spinning')"
        >
          <template #icon>
            <NIcon
              :component="isSpinning ? Pause : Play"
              :color="spinIconColor"
            />
          </template>
        </NButton>
      </NButtonGroup>

      <div class="speed-slider-wrap">
        <NIcon :component="Disc3" size="14" :color="spinIconColor" />
        <NSlider
          class="speed-slider"
          :value="spinSpeed"
          :min="0.1"
          :max="2.0"
          :step="0.05"
          @update:value="(v: number) => emit('update-spin-speed', v)"
        />
      </div>

      <div class="divider" />

      <NButtonGroup size="small">
        <NButton
          quaternary
          circle
          title="向左旋转"
          @click="emit('rotate-left')"
        >
          <template #icon><NIcon :component="RotateCcw" /></template>
        </NButton>
        <NButton
          quaternary
          circle
          title="向右旋转"
          @click="emit('rotate-right')"
        >
          <template #icon><NIcon :component="RotateCw" /></template>
        </NButton>
      </NButtonGroup>

      <div class="divider" />

      <NButtonGroup size="small">
        <NButton
          quaternary
          circle
          :title="props.hasAnimations ? '切换动作' : '点击模型触发随机效果'"
          @click="emit('toggle-pose')"
        >
          <template #icon>
            <NIcon
              :component="props.hasAnimations ? Shirt : Sparkles"
              :color="poseIconColor"
            />
          </template>
        </NButton>
      </NButtonGroup>
      <span
        v-if="props.hasAnimations && props.currentAnimName"
        class="anim-label"
      >
        {{ props.currentAnimName }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.controls {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border-radius: 16px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06);
  user-select: none;
}
.controls-group {
  display: flex;
  align-items: center;
  gap: 6px;
}
.controls-group :deep(.n-button--disabled) {
  opacity: 0.35;
}
.divider {
  width: 1px;
  height: 20px;
  background: #e8e0e4;
  flex-shrink: 0;
}
.speed-slider-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100px;
}
.speed-slider {
  flex: 1;
}
.speed-slider :deep(.n-slider-rail) {
  height: 3px;
}
.speed-slider :deep(.n-slider-fill) {
  background: #f0a1c2;
}
.speed-slider :deep(.n-slider-handle) {
  width: 12px;
  height: 12px;
  background: #fff;
  border: 2px solid #f0a1c2;
}
.anim-label {
  font-size: 11px;
  color: #f0a1c2;
  font-weight: 500;
  white-space: nowrap;
  max-width: 72px;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
