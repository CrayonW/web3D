<script setup lang="ts">
import { ref, computed } from "vue";
import {
  NButton,
  NIcon,
  NButtonGroup,
  NEmpty,
  NSpin,
  NTag,
  NModal,
  NInput,
} from "naive-ui";
import {
  Heart,
  RotateCcw,
  Shirt,
  Shirt as BottomIcon,
  Footprints,
  Gem,
  Grid3X3,
  Trash2,
  Pencil,
  Bookmark,
  Sparkles,
} from "lucide-vue-next";
import { useWardrobeStore } from "../../store/wardrobe";
import { clothingItems, presetOutfits } from "../../data/wardrobe";
import type { ModelConfig } from "../../types";

const store = useWardrobeStore();

// ── Category tabs for single mode ──
const categoryTabs = [
  { key: "top" as const, label: "上衣", icon: Shirt },
  { key: "bottom" as const, label: "下装", icon: BottomIcon },
  { key: "shoes" as const, label: "鞋子", icon: Footprints },
  { key: "accessories" as const, label: "配饰", icon: Gem },
];

const activeCategory = ref<ModelConfig["category"]>("top");

const currentItems = computed(() => {
  return clothingItems.filter((item) => item.category === activeCategory.value);
});

// ── Preset mode ──
const activePresetCard = ref<string | null>(null);

function handleApplyPreset(presetId: string) {
  activePresetCard.value = presetId;
  store.applyPreset(presetId);
}

// ── Save outfit modal ──
const showSaveModal = ref(false);
const saveName = ref("");

function handleSave() {
  store.saveCurrentOutfit(saveName.value || undefined);
  saveName.value = "";
  showSaveModal.value = false;
}

// ── Rename outfit modal ──
const showRenameModal = ref(false);
const renameTargetId = ref<string | null>(null);
const renameName = ref("");

function openRenameModal(outfitId: string, currentName: string) {
  renameTargetId.value = outfitId;
  renameName.value = currentName;
  showRenameModal.value = true;
}

function handleRename() {
  if (renameTargetId.value && renameName.value.trim()) {
    store.renameSavedOutfit(renameTargetId.value, renameName.value.trim());
  }
  showRenameModal.value = false;
  renameTargetId.value = null;
  renameName.value = "";
}

// ── Helper: resolve saved outfit item IDs → names ──
function getOutfitItemNames(selection: typeof store.selection): string[] {
  const names: string[] = [];
  for (const cat of ["top", "bottom", "shoes", "accessories"] as const) {
    const id = selection[cat];
    if (id) {
      const found = clothingItems.find((item) => item.id === id);
      if (found) names.push(found.name);
    }
  }
  return names;
}

// ── Generate 3D button handler ──
function handleGenerate3D() {
  store.generate3D();
}
</script>

<template>
  <div class="wardrobe">
    <div class="wardrobe-header">
      <h2>衣橱</h2>
    </div>

    <!-- Mode Toggle -->
    <div class="mode-toggle">
      <NButtonGroup size="small" class="mode-group">
        <NButton
          :type="store.mode === 'single' ? 'primary' : 'default'"
          :secondary="store.mode !== 'single'"
          size="tiny"
          @click="store.setMode('single')"
        >
          独立搭配
        </NButton>
        <NButton
          :type="store.mode === 'preset' ? 'primary' : 'default'"
          :secondary="store.mode !== 'preset'"
          size="tiny"
          @click="store.setMode('preset')"
        >
          套装预设
        </NButton>
      </NButtonGroup>
      <NButton
        v-if="!store.isEmpty"
        quaternary
        circle
        size="tiny"
        title="清除搭配"
        @click="store.clearSelection()"
      >
        <template #icon>
          <NIcon :component="RotateCcw" size="14" />
        </template>
      </NButton>
    </div>

    <!-- Content Area -->
    <div class="wardrobe-body">
      <!-- Loading state skeleton removed in favor of inline spinner -->

      <!-- ── Single Mode ── -->
      <template v-if="store.mode === 'single'">
        <!-- Category tabs -->
        <div class="category-tabs">
          <button
            v-for="tab in categoryTabs"
            :key="tab.key"
            :class="['cat-tab', { active: activeCategory === tab.key }]"
            @click="activeCategory = tab.key"
          >
            <NIcon :component="tab.icon" size="14" />
            <span>{{ tab.label }}</span>
          </button>
        </div>

        <!-- Item grid -->
        <div class="item-grid">
          <div
            v-for="item in currentItems"
            :key="item.id"
            :class="['item-card', { selected: store.isSelected(item.id) }]"
            @click="store.selectItem(item.id)"
          >
            <div class="item-thumb">
              <NSpin :show="store.isItemLoading(item.id)" size="small">
                <img
                  :src="item.photoPath"
                  :alt="item.name"
                  class="item-photo"
                  loading="lazy"
                  @error="(e) => { (e.target as HTMLImageElement).src = '' }"
                />
              </NSpin>
            </div>
            <span class="item-name">{{ item.name }}</span>
          </div>
        </div>

        <!-- Empty state if no items for category -->
        <NEmpty
          v-if="currentItems.length === 0"
          description="该分类暂无服装"
          size="small"
          class="empty-state"
        />
      </template>

      <!-- ── Preset Mode ── -->
      <template v-else>
        <div class="preset-grid">
          <div
            v-for="preset in presetOutfits"
            :key="preset.id"
            :class="[
              'preset-card',
              { active: store.activePresetId === preset.id },
            ]"
            @click="handleApplyPreset(preset.id)"
          >
            <div class="preset-thumb">
              <div class="preset-icon">
                <NIcon :component="Grid3X3" size="24" />
              </div>
              <div class="preset-items-preview">
                <span v-if="preset.items.top" class="preview-tag top-tag"
                  >T</span
                >
                <span v-if="preset.items.bottom" class="preview-tag bottom-tag"
                  >B</span
                >
                <span v-if="preset.items.shoes" class="preview-tag shoes-tag"
                  >S</span
                >
                <span
                  v-if="preset.items.accessories"
                  class="preview-tag acc-tag"
                  >A</span
                >
              </div>
            </div>
            <div class="preset-info">
              <span class="preset-name">{{ preset.name }}</span>
              <span
                v-if="store.activePresetId === preset.id"
                class="preset-badge"
                >使用中</span
              >
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- ── Saved Outfits Section ── -->
    <div v-if="store.savedOutfits.length > 0" class="saved-section">
      <div class="saved-header">
        <h3 class="saved-title">我的收藏</h3>
        <span class="saved-count">{{ store.savedOutfits.length }} / 20</span>
      </div>
      <div class="saved-list">
        <div
          v-for="outfit in store.savedOutfits"
          :key="outfit.id"
          class="saved-item"
          @click="store.loadSavedOutfit(outfit.id)"
        >
          <div class="saved-item-thumb">
            <NIcon :component="Bookmark" size="18" />
          </div>
          <div class="saved-item-info">
            <span class="saved-item-name">{{ outfit.name }}</span>
            <span class="saved-item-items">
              {{ getOutfitItemNames(outfit.selection).join(" · ") || "（空搭配）" }}
            </span>
          </div>
          <div class="saved-item-actions">
            <NButton
              quaternary
              circle
              size="tiny"
              title="重命名"
              @click.stop="openRenameModal(outfit.id, outfit.name)"
            >
              <template #icon>
                <NIcon :component="Pencil" size="12" />
              </template>
            </NButton>
            <NButton
              quaternary
              circle
              size="tiny"
              title="删除"
              @click.stop="store.deleteSavedOutfit(outfit.id)"
            >
              <template #icon>
                <NIcon :component="Trash2" size="12" />
              </template>
            </NButton>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Footer: Current Selection Summary ── -->
    <div v-if="!store.isEmpty" class="wardrobe-footer">
      <div class="selection-summary">
        <div class="summary-title">当前搭配</div>
        <div class="summary-items">
          <NTag
            v-for="detail in store.currentOutfitDetails"
            :key="detail.category"
            v-show="detail.item"
            :closable="store.mode === 'single'"
            size="tiny"
            :type="store.mode === 'single' ? 'default' : 'primary'"
            @close="store.removeCategory(detail.category)"
          >
            {{ detail.item?.name }}
          </NTag>
        </div>
      </div>
      <!-- Save button only in single mode -->
      <template v-if="store.mode === 'single'">
        <NButton
          :disabled="store.isEmpty"
          size="tiny"
          type="primary"
          secondary
          @click="showSaveModal = true"
        >
          <template #icon>
            <NIcon :component="Heart" size="14" />
          </template>
          收藏搭配
        </NButton>
        <NButton
          :disabled="store.isEmpty"
          :loading="store.isGenerating"
          size="tiny"
          type="primary"
          @click="handleGenerate3D"
        >
          <template #icon>
            <NIcon :component="Sparkles" size="14" />
          </template>
          生成3D
        </NButton>
      </template>
    </div>

    <!-- ── Save Modal ── -->
    <NModal
      v-model:show="showSaveModal"
      title="收藏搭配"
      preset="card"
      :style="{ maxWidth: '360px' }"
      :mask-closable="true"
    >
      <NInput
        v-model:value="saveName"
        placeholder="搭配名称（可选）"
        clearable
        @keyup.enter="handleSave"
      />
      <template #footer>
        <NButton type="primary" secondary @click="handleSave">保存</NButton>
      </template>
    </NModal>

    <!-- ── Rename Modal ── -->
    <NModal
      v-model:show="showRenameModal"
      title="重命名搭配"
      preset="card"
      :style="{ maxWidth: '360px' }"
      :mask-closable="true"
    >
      <NInput
        v-model:value="renameName"
        placeholder="新的搭配名称"
        clearable
        @keyup.enter="handleRename"
      />
      <template #footer>
        <NButton type="primary" secondary @click="handleRename">确定</NButton>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.wardrobe {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* ── Header ── */
.wardrobe-header {
  padding: 20px 20px 12px;
}

.wardrobe-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #3a2a35;
}

/* ── Mode Toggle ── */
.mode-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 12px;
  gap: 8px;
}

.mode-group {
  display: flex;
}

.mode-group :deep(.n-button) {
  font-size: 12px;
  padding: 0 14px;
}

/* ── Body ── */
.wardrobe-body {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px 12px;
}

.empty-state {
  padding: 40px 0;
}

/* ── Category Tabs (Single Mode) ── */
.category-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0e8ed;
}

.cat-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 7px 0;
  border: none;
  background: transparent;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  color: #8a7a85;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.cat-tab:hover {
  background: #faf5f7;
  color: #5a4a55;
}

.cat-tab.active {
  background: #fceef4;
  color: #e885b0;
  font-weight: 600;
}

/* ── Item Grid (Single Mode) ── */
.item-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.item-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 8px;
  background: #faf8f9;
  border: 1.5px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.item-card:hover {
  background: #faf5f7;
  border-color: #f0e0e8;
  transform: translateY(-1px);
}

.item-card.selected {
  background: #fceef4;
  border-color: #f0a1c2;
  box-shadow: 0 2px 8px rgba(240, 161, 194, 0.15);
}

.item-thumb {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.item-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
}

.item-name {
  font-size: 12px;
  color: #3a2a35;
  text-align: center;
  line-height: 1.3;
  font-weight: 500;
}

.item-card.selected .item-name {
  color: #d46a9a;
  font-weight: 600;
}

/* ── Preset Grid ── */
.preset-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preset-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #faf8f9;
  border: 1.5px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.preset-card:hover {
  background: #faf5f7;
  border-color: #f0e0e8;
}

.preset-card.active {
  background: #fceef4;
  border-color: #f0a1c2;
  box-shadow: 0 2px 8px rgba(240, 161, 194, 0.15);
}

.preset-thumb {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  flex-shrink: 0;
}

.preset-icon {
  color: #bbb0b8;
  line-height: 1;
}

.preset-items-preview {
  display: flex;
  gap: 2px;
}

.preview-tag {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 8px;
  font-weight: 700;
  color: #fff;
}

.top-tag {
  background: #f0a1c2;
}
.bottom-tag {
  background: #8ab8d4;
}
.shoes-tag {
  background: #c8a890;
}
.acc-tag {
  background: #d4b8d0;
}

.preset-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.preset-name {
  font-size: 14px;
  font-weight: 600;
  color: #3a2a35;
}

.preset-badge {
  font-size: 11px;
  color: #f0a1c2;
  font-weight: 500;
}

.preset-card.active .preset-name {
  color: #d46a9a;
}

/* ── Footer ── */
.wardrobe-footer {
  padding: 12px 16px 16px;
  border-top: 1px solid #f0e8ed;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.selection-summary {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.summary-title {
  font-size: 11px;
  font-weight: 600;
  color: #8a7a85;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.summary-items {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

/* ── Saved Outfits Section ── */
.saved-section {
  border-top: 1px solid #f0e8ed;
  padding: 12px 16px;
  max-height: 220px;
  overflow-y: auto;
}

.saved-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.saved-title {
  font-size: 13px;
  font-weight: 600;
  color: #3a2a35;
  margin: 0;
}

.saved-count {
  font-size: 11px;
  color: #bbb0b8;
  font-weight: 500;
}

.saved-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.saved-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #faf5f7;
  cursor: pointer;
  transition: all 0.15s ease;
}

.saved-item:hover {
  background: #f5eaef;
}

.saved-item-thumb {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f0a1c2;
  flex-shrink: 0;
}

.saved-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.saved-item-name {
  font-size: 13px;
  font-weight: 500;
  color: #3a2a35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.saved-item-items {
  font-size: 11px;
  color: #8a7a85;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.saved-item-actions {
  display: flex;
  gap: 2px;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.saved-item:hover .saved-item-actions {
  opacity: 1;
}
</style>
