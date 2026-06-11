import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import { useMessage } from "naive-ui";
import { clothingItems, presetOutfits, getItemById } from "../data/wardrobe";
import type { ModelConfig } from "../types";

// ── Constants ──
const STORAGE_KEY = "web3d-saved-outfits";
const MAX_SAVED_OUTFITS = 20;

// ── Generation constants ──
const GEN_CACHE_PREFIX = "web3d-gen-";
const GEN_CACHE_INDEX_KEY = "web3d-gen-cache-index";
const MAX_GEN_CACHE_ENTRIES = 10;

export interface OutfitSelection {
  top: string | null;
  bottom: string | null;
  shoes: string | null;
  accessories: string | null;
}

export interface SavedOutfit {
  id: string;
  name: string;
  selection: OutfitSelection;
}

export type WardrobeMode = "single" | "preset";

/** Load saved outfits from localStorage (safe parse) */
function loadFromStorage(): SavedOutfit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (o: unknown) =>
        typeof o === "object" &&
        o !== null &&
        typeof (o as SavedOutfit).id === "string" &&
        typeof (o as SavedOutfit).name === "string" &&
        typeof (o as SavedOutfit).selection === "object",
    ) as SavedOutfit[];
  } catch {
    return [];
  }
}

/** Write outfits to localStorage */
function saveToStorage(outfits: SavedOutfit[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(outfits));
  } catch {
    // localStorage full or disabled – silently ignore
  }
}

// ── Generation cache helpers ──
function genCacheKey(selection: OutfitSelection): string {
  const parts = [
    selection.top ?? "_",
    selection.bottom ?? "_",
    selection.shoes ?? "_",
    selection.accessories ?? "_",
  ];
  return GEN_CACHE_PREFIX + parts.join("-");
}

function loadGenCacheIndex(): string[] {
  try {
    const raw = localStorage.getItem(GEN_CACHE_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGenCacheIndex(keys: string[]) {
  try {
    localStorage.setItem(GEN_CACHE_INDEX_KEY, JSON.stringify(keys));
  } catch { /* ignore */ }
}

function addToGenCacheIndex(key: string) {
  const index = loadGenCacheIndex();
  const filtered = index.filter((k) => k !== key);
  filtered.unshift(key);
  if (filtered.length > MAX_GEN_CACHE_ENTRIES) {
    const removed = filtered.splice(MAX_GEN_CACHE_ENTRIES);
    removed.forEach((k) => {
      try { localStorage.removeItem(k); } catch { /* ignore */ }
    });
  }
  saveGenCacheIndex(filtered);
}

// ── Placeholder AI API (TODO: replace with real API) ──
async function callGenerateAPI(
  _selection: OutfitSelection,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const totalSteps = 20;
  const stepMs = 250;
  for (let i = 1; i <= totalSteps; i++) {
    await new Promise((r) => setTimeout(r, stepMs));
    onProgress?.(Math.round((i / totalSteps) * 100));
  }
  return "models/base-model/model.glb";
}

export const useWardrobeStore = defineStore("wardrobe", () => {
  // ── State ──
  const mode = ref<WardrobeMode>("single");
  const selection = ref<OutfitSelection>({
    top: null,
    bottom: null,
    shoes: null,
    accessories: null,
  });
  const activePresetId = ref<string | null>(null);
  const savedOutfits = ref<SavedOutfit[]>(loadFromStorage());
  const loadingItems = ref<Set<string>>(new Set());

  // ── Generation state ──
  const genStatus = ref<"idle" | "generating" | "done" | "error">("idle");
  const genProgress = ref(0);
  const genError = ref<string | null>(null);
  const genResultPath = ref<string | null>(null);
  let genAbortController: AbortController | null = null;

  // Naive UI message toast (try-catch for safe fallback outside app context)
  let message: ReturnType<typeof useMessage> | null = null;
  try { message = useMessage(); } catch { /* not in app context */ }

  // ── Persist saved outfits to localStorage on every change ──
  watch(
    savedOutfits,
    (outfits) => {
      saveToStorage(outfits);
    },
    { deep: true },
  );

  // ── Getters ──

  /** All items for the currently active category tab (in single mode) */
  const itemsByCategory = computed(() => {
    return (category: ModelConfig["category"]) =>
      clothingItems.filter((item) => item.category === category);
  });

  /** Currently selected outfit details (resolved from selection ids) */
  const currentOutfitDetails = computed(() => {
    const details: {
      category: ModelConfig["category"];
      item: ModelConfig | undefined;
    }[] = [];
    for (const category of ["top", "bottom", "shoes", "accessories"] as const) {
      const id = selection.value[category];
      if (id) {
        details.push({ category, item: getItemById(id) });
      } else {
        details.push({ category, item: undefined });
      }
    }
    return details;
  });

  /** Whether the current selection is empty */
  const isEmpty = computed(() => {
    return Object.values(selection.value).every((v) => v === null);
  });

  /** Selected count */
  const selectedCount = computed(() => {
    return Object.values(selection.value).filter((v) => v !== null).length;
  });

  /** Currently applied preset outfit details */
  const activePreset = computed(() => {
    if (!activePresetId.value) return null;
    return presetOutfits.find((p) => p.id === activePresetId.value) ?? null;
  });

  // ── Actions ──

  /** Set mode: single (独立搭配) or preset (套装预设) */
  function setMode(newMode: WardrobeMode) {
    mode.value = newMode;
    if (newMode === "single") {
      activePresetId.value = null;
    }
  }

  /** Select/deselect a single clothing item */
  function selectItem(itemId: string) {
    const item = getItemById(itemId);
    if (!item) return;

    const category = item.category;
    // Toggle: if already selected, deselect
    if (selection.value[category] === itemId) {
      selection.value[category] = null;
    } else {
      selection.value[category] = itemId;
    }
    // Clear preset mode when manually selecting
    activePresetId.value = null;
  }

  /** Check if a given item id is currently selected */
  function isSelected(itemId: string): boolean {
    const item = getItemById(itemId);
    if (!item) return false;
    return selection.value[item.category] === itemId;
  }

  /** Apply a preset outfit */
  function applyPreset(presetId: string) {
    const preset = presetOutfits.find((p) => p.id === presetId);
    if (!preset) return;

    mode.value = "preset";
    activePresetId.value = presetId;
    selection.value = {
      top: preset.items.top ?? null,
      bottom: preset.items.bottom ?? null,
      shoes: preset.items.shoes ?? null,
      accessories: preset.items.accessories ?? null,
    };
  }

  /** Clear all current selections */
  function clearSelection() {
    selection.value = {
      top: null,
      bottom: null,
      shoes: null,
      accessories: null,
    };
    activePresetId.value = null;
  }

  /** Remove a specific category from selection */
  function removeCategory(category: keyof OutfitSelection) {
    selection.value[category] = null;
  }

  /** Save current outfit to collection. Returns false when limit reached. */
  function saveCurrentOutfit(name?: string): boolean {
    if (isEmpty.value) return false;

    if (savedOutfits.value.length >= MAX_SAVED_OUTFITS) {
      message?.warning(`最多收藏 ${MAX_SAVED_OUTFITS} 套搭配哦～`);
      return false;
    }

    const outfitName = name || `搭配 #${savedOutfits.value.length + 1}`;
    const saved: SavedOutfit = {
      id: `saved_${Date.now()}`,
      name: outfitName,
      selection: { ...selection.value },
    };
    savedOutfits.value.push(saved);
    message?.success(`「${outfitName}」已收藏`);
    return true;
  }

  /** Delete a saved outfit */
  function deleteSavedOutfit(id: string) {
    savedOutfits.value = savedOutfits.value.filter((o) => o.id !== id);
  }

  /** Load a saved outfit */
  function loadSavedOutfit(id: string) {
    const outfit = savedOutfits.value.find((o) => o.id === id);
    if (!outfit) return;

    mode.value = "single";
    selection.value = { ...outfit.selection };
    activePresetId.value = null;
  }

  /** Rename a saved outfit */
  function renameSavedOutfit(id: string, newName: string) {
    const outfit = savedOutfits.value.find((o) => o.id === id);
    if (outfit) outfit.name = newName;
  }

  /** Track loading state for an item */
  function setItemLoading(itemId: string, loading: boolean) {
    if (loading) {
      loadingItems.value.add(itemId);
    } else {
      loadingItems.value.delete(itemId);
    }
  }

  function isItemLoading(itemId: string): boolean {
    return loadingItems.value.has(itemId);
  }

  // ── Generation actions ──

  const isGenerating = computed(() => genStatus.value === "generating");

  /** Start 3D model generation for the current selection */
  async function generate3D(): Promise<void> {
    if (isEmpty.value) return;
    if (genStatus.value === "generating") {
      message?.warning("请等待当前生成完成～");
      return;
    }

    const key = genCacheKey(selection.value);

    // Check cache
    const cached = localStorage.getItem(key);
    if (cached) {
      genResultPath.value = cached;
      genStatus.value = "done";
      genProgress.value = 100;
      message?.success("已加载缓存的3D模型");
      return;
    }

    genStatus.value = "generating";
    genProgress.value = 0;
    genError.value = null;
    genResultPath.value = null;

    try {
      const path = await callGenerateAPI(selection.value, (pct) => {
        genProgress.value = pct;
      });

      localStorage.setItem(key, path);
      addToGenCacheIndex(key);

      genResultPath.value = path;
      genStatus.value = "done";
      genProgress.value = 100;
      message?.success("3D模型生成完成！");
    } catch (err) {
      genError.value = err instanceof Error ? err.message : "生成失败，请重试";
      genStatus.value = "error";
      message?.error(genError.value!);
    }
  }

  /** Reset generation state */
  function resetGeneration() {
    genAbortController?.abort();
    genAbortController = null;
    genStatus.value = "idle";
    genProgress.value = 0;
    genError.value = null;
    genResultPath.value = null;
  }

  return {
    // State
    mode,
    selection,
    activePresetId,
    savedOutfits,
    loadingItems,
    // Generation state
    genStatus,
    genProgress,
    genError,
    genResultPath,
    // Getters
    itemsByCategory,
    currentOutfitDetails,
    isEmpty,
    selectedCount,
    activePreset,
    isGenerating,
    // Actions
    setMode,
    selectItem,
    isSelected,
    applyPreset,
    clearSelection,
    removeCategory,
    saveCurrentOutfit,
    deleteSavedOutfit,
    loadSavedOutfit,
    renameSavedOutfit,
    setItemLoading,
    isItemLoading,
    generate3D,
    resetGeneration,
  };
});
