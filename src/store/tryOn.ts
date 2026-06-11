import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import type {
  TryOnGenerationInput,
  TryOnHistoryItem,
  TryOnPhoto,
  TryOnProductCategory,
  TryOnProductLink,
} from "../types";

const LINKS_STORAGE_KEY = "web3d-tryon-product-links";
const HISTORY_STORAGE_KEY = "web3d-tryon-history";
const MAX_PHOTOS = 6;
const MIN_PHOTOS = 2;
const MAX_HISTORY = 12;

type TryOnStatus = "idle" | "generating" | "done" | "error";

const defaultProducts: TryOnProductLink[] = [
  { category: "top", label: "上衣", url: "", required: true },
  { category: "bottom", label: "裤子/下装", url: "", required: true },
  { category: "shoes", label: "鞋子", url: "", required: false },
  { category: "accessories", label: "配饰", url: "", required: false },
];

function readProductLinks(): TryOnProductLink[] {
  try {
    const raw = localStorage.getItem(LINKS_STORAGE_KEY);
    if (!raw) return defaultProducts.map((item) => ({ ...item }));
    const parsed = JSON.parse(raw) as Partial<TryOnProductLink>[];
    return defaultProducts.map((fallback) => {
      const found = parsed.find((item) => item.category === fallback.category);
      return { ...fallback, url: typeof found?.url === "string" ? found.url : "" };
    });
  } catch {
    return defaultProducts.map((item) => ({ ...item }));
  }
}

function readHistory(): TryOnHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function isValidProductUrl(value: string): boolean {
  if (!value.trim()) return false;
  try {
    const url = new URL(value.trim());
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function fileToDataUrl(file: File): Promise<TryOnPhoto> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("照片读取失败"));
        return;
      }
      resolve({
        id: `photo_${Date.now()}_${Math.random().toString(16).slice(2)}`,
        name: file.name,
        dataUrl: reader.result,
      });
    };
    reader.onerror = () => reject(new Error("照片读取失败"));
    reader.readAsDataURL(file);
  });
}

async function callTryOnAPI(
  _input: TryOnGenerationInput,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const totalSteps = 24;
  const stepMs = 180;
  for (let i = 1; i <= totalSteps; i++) {
    await new Promise((resolve) => setTimeout(resolve, stepMs));
    onProgress?.(Math.round((i / totalSteps) * 100));
  }
  return "models/base-model/model.glb";
}

export const useTryOnStore = defineStore("tryOn", () => {
  const photos = ref<TryOnPhoto[]>([]);
  const products = ref<TryOnProductLink[]>(readProductLinks());
  const status = ref<TryOnStatus>("idle");
  const progress = ref(0);
  const error = ref<string | null>(null);
  const generatedModelPath = ref<string | null>(null);
  const history = ref<TryOnHistoryItem[]>(readHistory());

  watch(
    products,
    (next) => {
      try {
        localStorage.setItem(LINKS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // localStorage unavailable or full.
      }
    },
    { deep: true },
  );

  watch(
    history,
    (next) => {
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // localStorage unavailable or full.
      }
    },
    { deep: true },
  );

  const isGenerating = computed(() => status.value === "generating");

  const activeProducts = computed(() =>
    products.value.filter((item) => item.url.trim().length > 0),
  );

  const missingRequired = computed(() =>
    products.value.filter((item) => item.required && !isValidProductUrl(item.url)),
  );

  const canGenerate = computed(
    () =>
      photos.value.length >= MIN_PHOTOS &&
      missingRequired.value.length === 0 &&
      !isGenerating.value,
  );

  const productSummary = computed(() => {
    const names = activeProducts.value.map((item) => item.label);
    return names.length > 0 ? names.join(" · ") : "未选择商品";
  });

  async function addPhotos(files: File[]) {
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    const remaining = Math.max(MAX_PHOTOS - photos.value.length, 0);
    const nextFiles = imageFiles.slice(0, remaining);
    const nextPhotos = await Promise.all(nextFiles.map(fileToDataUrl));
    photos.value = [...photos.value, ...nextPhotos];
  }

  function removePhoto(id: string) {
    photos.value = photos.value.filter((photo) => photo.id !== id);
  }

  function updateProductUrl(category: TryOnProductCategory, url: string) {
    const target = products.value.find((item) => item.category === category);
    if (target) target.url = url;
  }

  function resetInputs() {
    photos.value = [];
    products.value = defaultProducts.map((item) => ({ ...item }));
    status.value = "idle";
    progress.value = 0;
    error.value = null;
    generatedModelPath.value = null;
  }

  function loadHistoryItem(id: string) {
    const item = history.value.find((entry) => entry.id === id);
    if (!item) return;
    generatedModelPath.value = item.modelPath;
    status.value = "done";
    progress.value = 100;
    error.value = null;
  }

  function deleteHistoryItem(id: string) {
    history.value = history.value.filter((entry) => entry.id !== id);
  }

  async function generatePreview() {
    if (isGenerating.value) return false;
    if (photos.value.length < MIN_PHOTOS) {
      error.value = `请至少上传 ${MIN_PHOTOS} 张本人照片`;
      status.value = "error";
      return false;
    }
    if (missingRequired.value.length > 0) {
      error.value = `请补充${missingRequired.value.map((item) => item.label).join("、")}链接`;
      status.value = "error";
      return false;
    }

    status.value = "generating";
    progress.value = 0;
    error.value = null;
    generatedModelPath.value = null;

    try {
      const modelPath = await callTryOnAPI(
        {
          photos: photos.value,
          products: activeProducts.value,
        },
        (pct) => {
          progress.value = pct;
        },
      );

      generatedModelPath.value = modelPath;
      status.value = "done";
      progress.value = 100;
      history.value = [
        {
          id: `tryon_${Date.now()}`,
          name: `AI试穿 #${history.value.length + 1}`,
          createdAt: new Date().toISOString(),
          modelPath,
          productSummary: productSummary.value,
        },
        ...history.value,
      ].slice(0, MAX_HISTORY);
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : "生成失败，请稍后重试";
      status.value = "error";
      progress.value = 0;
      return false;
    }
  }

  return {
    photos,
    products,
    status,
    progress,
    error,
    generatedModelPath,
    history,
    isGenerating,
    activeProducts,
    missingRequired,
    canGenerate,
    productSummary,
    addPhotos,
    removePhoto,
    updateProductUrl,
    resetInputs,
    loadHistoryItem,
    deleteHistoryItem,
    generatePreview,
  };
});
