import { ref, computed, readonly } from "vue";
import type { OutfitSelection } from "../../store/wardrobe";

// ── Types ──
export type GenerationStatus =
  | "idle"
  | "queued"
  | "generating"
  | "done"
  | "error";

export interface GenerationState {
  status: GenerationStatus;
  progress: number; // 0–100
  error: string | null;
  /** The selection that was most recently generated */
  lastSelection: OutfitSelection | null;
  /** Cached path to the generated .glb model */
  resultPath: string | null;
}

// ── Constants ──
const CACHE_PREFIX = "web3d-gen-cache-";
const MAX_CACHE_ENTRIES = 10;
const STORAGE_KEY_CACHE_INDEX = "web3d-gen-cache-index";

// ── Generation API placeholder ──
// TODO: Replace with real AI API call when backend is ready.
// Expected real API shape:
//   POST /api/generate-3d
//   Body: { photos: { top?: string, bottom?: string, shoes?: string, accessories?: string }, baseModel: string }
//   Response: { modelUrl: string } (the generated .glb path)
async function callGenerateAPI(
  _selection: OutfitSelection,
  onProgress?: (pct: number) => void,
): Promise<string> {
  // ── Placeholder: simulate a 5-second "generation" ──
  const totalSteps = 20;
  const stepMs = 250; // 20 * 250ms = 5s total

  for (let i = 1; i <= totalSteps; i++) {
    await new Promise((resolve) => setTimeout(resolve, stepMs));
    onProgress?.(Math.round((i / totalSteps) * 100));
  }

  // Return a placeholder path – the real API would return a URL
  // pointing to the generated .glb file.
  return "models/base-model/model.glb"; // TODO: replace with real API response
}

// ── Cache helpers ──
function cacheKey(selection: OutfitSelection): string {
  const parts = [
    selection.top ?? "_",
    selection.bottom ?? "_",
    selection.shoes ?? "_",
    selection.accessories ?? "_",
  ];
  return CACHE_PREFIX + parts.join("-");
}

function loadCacheIndex(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CACHE_INDEX);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCacheIndex(keys: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY_CACHE_INDEX, JSON.stringify(keys));
  } catch {
    /* ignore */
  }
}

function addToCacheIndex(key: string) {
  const index = loadCacheIndex();
  // Remove existing entry if present (move to front)
  const filtered = index.filter((k) => k !== key);
  filtered.unshift(key);
  // Trim to max
  if (filtered.length > MAX_CACHE_ENTRIES) {
    const removed = filtered.splice(MAX_CACHE_ENTRIES);
    removed.forEach((k) => {
      try { localStorage.removeItem(k); } catch { /* ignore */ }
    });
  }
  saveCacheIndex(filtered);
}

function readCache(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeCache(key: string, path: string) {
  try {
    localStorage.setItem(key, path);
    addToCacheIndex(key);
  } catch {
    /* ignore */
  }
}

// ── Composable ──
export function useAIGeneration() {
  const state = ref<GenerationState>({
    status: "idle",
    progress: 0,
    error: null,
    lastSelection: null,
    resultPath: null,
  });

  const isBusy = computed(
    () => state.value.status === "generating" || state.value.status === "queued",
  );

  /** Deterministic cache key for a given selection */
  function getCacheKey(selection: OutfitSelection): string {
    return cacheKey(selection);
  }

  /** Check if a selection has a cached result */
  function isCached(selection: OutfitSelection): boolean {
    return readCache(cacheKey(selection)) !== null;
  }

  /** Get cached model path for a selection, or null */
  function getCachedPath(selection: OutfitSelection): string | null {
    return readCache(cacheKey(selection));
  }

  /**
   * Start 3D model generation for the given selection.
   * - If already generating, shows a "请等待" toast and returns false.
   * - If cached, loads immediately.
   * - Otherwise, starts generation with progress tracking.
   */
  async function generate(selection: OutfitSelection): Promise<boolean> {
    // Guard: already busy
    if (isBusy.value) {
      // Consumer should show "请等待" message
      return false;
    }

    // Check cache first
    const key = cacheKey(selection);
    const cached = readCache(key);
    if (cached) {
      state.value = {
        status: "done",
        progress: 100,
        error: null,
        lastSelection: selection,
        resultPath: cached,
      };
      return true;
    }

    // Start generation
    state.value = {
      status: "generating",
      progress: 0,
      error: null,
      lastSelection: selection,
      resultPath: null,
    };

    try {
      const resultPath = await callGenerateAPI(selection, (pct) => {
        state.value.progress = pct;
      });

      // Cache result
      writeCache(key, resultPath);

      state.value = {
        status: "done",
        progress: 100,
        error: null,
        lastSelection: selection,
        resultPath,
      };
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "生成失败，请重试";
      state.value = {
        status: "error",
        progress: 0,
        error: message,
        lastSelection: selection,
        resultPath: null,
      };
      return false;
    }
  }

  /** Reset generation state to idle */
  function reset() {
    state.value = {
      status: "idle",
      progress: 0,
      error: null,
      lastSelection: null,
      resultPath: null,
    };
  }

  return {
    state: readonly(state),
    isBusy,
    generate,
    reset,
    getCacheKey,
    isCached,
    getCachedPath,
  };
}
