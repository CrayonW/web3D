import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import type {
  FaceAccessory,
  HairStyle,
  MakeupFinish,
  MakeupState,
} from "../types";

const STORAGE_KEY = "web3d-makeup-state";
const CUSTOM_PRESETS_KEY = "web3d-makeup-custom-presets";

export interface MakeupPreset {
  id: string;
  name: string;
  state: MakeupState;
}

const defaultState: MakeupState = {
  lipstickColor: "#d96c86",
  lipstickGloss: 0.38,
  lipstickFinish: "satin",
  eyeshadowColor: "#c58aa3",
  eyeshadowIntensity: 0.35,
  blushColor: "#f0a0a8",
  blushIntensity: 0.32,
  browColor: "#4a3024",
  browIntensity: 0.72,
  skinColor: "#f5d7c4",
  skinRoughness: 0.52,
  skinGlow: 0.2,
  hairColor: "#2a1a0e",
  hairStyle: "bob",
  earrings: "pearl",
  necklace: "none",
};

function normalizeState(value: unknown): MakeupState {
  if (!value || typeof value !== "object") return { ...defaultState };
  return { ...defaultState, ...(value as Partial<MakeupState>) };
}

function loadState(): MakeupState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : { ...defaultState };
  } catch {
    return { ...defaultState };
  }
}

function loadCustomPresets(): MakeupPreset[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (preset: unknown) =>
        typeof preset === "object" &&
        preset !== null &&
        typeof (preset as MakeupPreset).id === "string" &&
        typeof (preset as MakeupPreset).name === "string",
    ) as MakeupPreset[];
  } catch {
    return [];
  }
}

export const builtInMakeupPresets: MakeupPreset[] = [
  {
    id: "daily",
    name: "日常温柔",
    state: {
      ...defaultState,
      lipstickColor: "#d9798d",
      eyeshadowColor: "#c79aa7",
      blushColor: "#efa1a0",
      hairColor: "#342116",
      earrings: "pearl",
    },
  },
  {
    id: "date",
    name: "约会粉调",
    state: {
      ...defaultState,
      lipstickColor: "#e75f8d",
      lipstickGloss: 0.66,
      lipstickFinish: "glossy",
      eyeshadowColor: "#d28ab1",
      eyeshadowIntensity: 0.52,
      blushIntensity: 0.48,
      necklace: "pearl",
    },
  },
  {
    id: "evening",
    name: "晚宴质感",
    state: {
      ...defaultState,
      lipstickColor: "#9d3147",
      lipstickGloss: 0.22,
      lipstickFinish: "matte",
      eyeshadowColor: "#725060",
      eyeshadowIntensity: 0.64,
      blushColor: "#c06f78",
      browIntensity: 0.88,
      hairColor: "#16100d",
      hairStyle: "updo",
      earrings: "silver",
      necklace: "silver",
    },
  },
];

export const useMakeupStore = defineStore("makeup", () => {
  const state = ref<MakeupState>(loadState());
  const customPresets = ref<MakeupPreset[]>(loadCustomPresets());

  watch(
    state,
    (next) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // localStorage unavailable or full.
      }
    },
    { deep: true },
  );

  watch(
    customPresets,
    (next) => {
      try {
        localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(next));
      } catch {
        // localStorage unavailable or full.
      }
    },
    { deep: true },
  );

  const presets = computed(() => [...builtInMakeupPresets, ...customPresets.value]);

  function patch(next: Partial<MakeupState>) {
    state.value = { ...state.value, ...next };
  }

  function setLipstickFinish(finish: MakeupFinish) {
    patch({ lipstickFinish: finish });
  }

  function setHairStyle(hairStyle: HairStyle) {
    patch({ hairStyle });
  }

  function setEarrings(earrings: FaceAccessory) {
    patch({ earrings });
  }

  function setNecklace(necklace: FaceAccessory) {
    patch({ necklace });
  }

  function reset() {
    state.value = { ...defaultState };
  }

  function applyPreset(id: string) {
    const preset = presets.value.find((item) => item.id === id);
    if (preset) state.value = { ...preset.state };
  }

  function saveCustomPreset(name?: string) {
    if (customPresets.value.length >= 12) return false;
    const presetName = name?.trim() || `妆造 #${customPresets.value.length + 1}`;
    customPresets.value.push({
      id: `makeup_${Date.now()}`,
      name: presetName,
      state: { ...state.value },
    });
    return true;
  }

  function deleteCustomPreset(id: string) {
    customPresets.value = customPresets.value.filter((preset) => preset.id !== id);
  }

  return {
    state,
    presets,
    customPresets,
    patch,
    setLipstickFinish,
    setHairStyle,
    setEarrings,
    setNecklace,
    reset,
    applyPreset,
    saveCustomPreset,
    deleteCustomPreset,
  };
});
