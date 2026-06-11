<script setup lang="ts">
import { computed, ref } from "vue";
import {
  NButton,
  NIcon,
  NInput,
  NProgress,
  NTag,
} from "naive-ui";
import {
  History,
  ImagePlus,
  Link,
  RotateCcw,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-vue-next";
import { useTryOnStore } from "../../store/tryOn";
import type { TryOnProductCategory } from "../../types";

const store = useTryOnStore();
const fileInputRef = ref<HTMLInputElement | null>(null);

const statusText = computed(() => {
  if (store.status === "generating") return `AI生成中 ${store.progress}%`;
  if (store.status === "done") return "预览已更新";
  if (store.status === "error") return store.error ?? "生成失败";
  return "等待生成";
});

function openFilePicker() {
  fileInputRef.value?.click();
}

async function handlePhotoInput(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  if (files.length > 0) await store.addPhotos(files);
  input.value = "";
}

function updateLink(category: TryOnProductCategory, value: string) {
  store.updateProductUrl(category, value);
}
</script>

<template>
  <div class="try-on-panel">
    <div class="panel-header">
      <div>
        <h2>AI试穿</h2>
        <span class="panel-subtitle">{{ statusText }}</span>
      </div>
      <NButton quaternary circle size="tiny" title="重置输入" @click="store.resetInputs()">
        <template #icon>
          <NIcon :component="RotateCcw" size="14" />
        </template>
      </NButton>
    </div>

    <div class="panel-body">
      <section class="section">
        <div class="section-title">
          <NIcon :component="ImagePlus" size="15" />
          <span>本人照片</span>
          <NTag size="tiny" :type="store.photos.length >= 2 ? 'success' : 'warning'">
            {{ store.photos.length }} / 6
          </NTag>
        </div>

        <button class="upload-zone" type="button" @click="openFilePicker">
          <NIcon :component="UploadCloud" size="22" />
          <span>选择照片</span>
        </button>
        <input
          ref="fileInputRef"
          class="file-input"
          type="file"
          accept="image/*"
          multiple
          @change="handlePhotoInput"
        />

        <div v-if="store.photos.length > 0" class="photo-grid">
          <div v-for="photo in store.photos" :key="photo.id" class="photo-item">
            <img :src="photo.dataUrl" :alt="photo.name" />
            <NButton
              class="photo-remove"
              quaternary
              circle
              size="tiny"
              title="移除"
              @click="store.removePhoto(photo.id)"
            >
              <template #icon>
                <NIcon :component="Trash2" size="12" />
              </template>
            </NButton>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-title">
          <NIcon :component="Link" size="15" />
          <span>淘宝商品链接</span>
        </div>

        <div class="link-list">
          <label v-for="item in store.products" :key="item.category" class="link-field">
            <span class="link-label">
              {{ item.label }}
              <NTag v-if="item.required" size="tiny" type="error">必填</NTag>
            </span>
            <NInput
              :value="item.url"
              size="small"
              clearable
              :placeholder="`${item.label}商品链接`"
              @update:value="(value) => updateLink(item.category, value)"
            />
          </label>
        </div>
      </section>

      <section class="generate-section">
        <NButton
          block
          type="primary"
          size="large"
          :loading="store.isGenerating"
          :disabled="!store.canGenerate"
          @click="store.generatePreview()"
        >
          <template #icon>
            <NIcon :component="Sparkles" size="16" />
          </template>
          生成3D穿搭
        </NButton>

        <NProgress
          v-if="store.status === 'generating' || store.status === 'done'"
          type="line"
          :percentage="store.progress"
          :height="8"
          border-radius="4px"
          fill-border-radius="4px"
          color="#f0a1c2"
        />

        <div v-if="store.status === 'error'" class="error-message">
          {{ store.error }}
        </div>
      </section>

      <section v-if="store.history.length > 0" class="section history-section">
        <div class="section-title">
          <NIcon :component="History" size="15" />
          <span>生成记录</span>
        </div>
        <div class="history-list">
          <button
            v-for="item in store.history"
            :key="item.id"
            class="history-item"
            type="button"
            @click="store.loadHistoryItem(item.id)"
          >
            <span class="history-name">{{ item.name }}</span>
            <span class="history-summary">{{ item.productSummary }}</span>
            <NButton
              quaternary
              circle
              size="tiny"
              title="删除"
              @click.stop="store.deleteHistoryItem(item.id)"
            >
              <template #icon>
                <NIcon :component="Trash2" size="12" />
              </template>
            </NButton>
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.try-on-panel {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 20px 12px;
}

.panel-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #3a2a35;
}

.panel-subtitle {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #8a7a85;
}

.panel-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 0 16px 20px;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
  color: #3a2a35;
  font-size: 13px;
  font-weight: 600;
}

.upload-zone {
  height: 74px;
  border: 1px dashed #e8c8d6;
  border-radius: 8px;
  background: #fff8fb;
  color: #d46a9a;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
}

.upload-zone:hover {
  background: #fceef4;
  border-color: #f0a1c2;
}

.file-input {
  display: none;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.photo-item {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 8px;
  background: #faf5f7;
}

.photo-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.photo-remove {
  position: absolute !important;
  top: 4px;
  right: 4px;
  background: rgba(255, 255, 255, 0.82) !important;
}

.link-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.link-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.link-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #5a4a55;
  font-size: 12px;
  font-weight: 600;
}

.generate-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 2px;
}

.error-message {
  border-radius: 8px;
  background: #fff1f1;
  color: #c45a5a;
  font-size: 12px;
  line-height: 1.5;
  padding: 8px 10px;
}

.history-section {
  padding-top: 2px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.history-item {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 2px 8px;
  width: 100%;
  min-height: 52px;
  border: 1px solid #f0e8ed;
  border-radius: 8px;
  background: #fff;
  padding: 8px 8px 8px 10px;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.history-item:hover {
  border-color: #f0a1c2;
  background: #fff8fb;
}

.history-name {
  color: #3a2a35;
  font-size: 13px;
  font-weight: 600;
}

.history-summary {
  grid-column: 1;
  color: #8a7a85;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
