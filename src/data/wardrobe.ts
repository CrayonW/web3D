import type { ModelConfig, PresetOutfit } from "../types";

/**
 * Sample wardrobe catalog.
 *
 * The `path` field points to the expected .glb location under public/models/clothes/.
 * When the actual file doesn't exist yet, ModelViewer silently falls back to the
 * placeholder model while keeping the selection state.
 */

export const clothingItems: ModelConfig[] = [
  // ── Tops ──
  {
    id: "top_01",
    name: "奶油针织衫",
    category: "top",
    path: "models/clothes/top_01.glb",
    photoPath: "photos/top/top_01.svg",
  },
  {
    id: "top_02",
    name: "白色衬衫",
    category: "top",
    path: "models/clothes/top_02.glb",
    photoPath: "photos/top/top_02.svg",
  },
  {
    id: "top_03",
    name: "碎花雪纺衫",
    category: "top",
    path: "models/clothes/top_03.glb",
    photoPath: "photos/top/top_03.svg",
  },
  {
    id: "top_04",
    name: "粉色卫衣",
    category: "top",
    path: "models/clothes/top_04.glb",
    photoPath: "photos/top/top_04.svg",
  },
  {
    id: "top_05",
    name: "黑色吊带",
    category: "top",
    path: "models/clothes/top_05.glb",
    photoPath: "photos/top/top_05.svg",
  },

  // ── Bottoms ──
  {
    id: "bottom_01",
    name: "高腰牛仔裤",
    category: "bottom",
    path: "models/clothes/bottom_01.glb",
    photoPath: "photos/bottom/bottom_01.svg",
  },
  {
    id: "bottom_02",
    name: "A字短裙",
    category: "bottom",
    path: "models/clothes/bottom_02.glb",
    photoPath: "photos/bottom/bottom_02.svg",
  },
  {
    id: "bottom_03",
    name: "阔腿长裤",
    category: "bottom",
    path: "models/clothes/bottom_03.glb",
    photoPath: "photos/bottom/bottom_03.svg",
  },
  {
    id: "bottom_04",
    name: "百褶裙",
    category: "bottom",
    path: "models/clothes/bottom_04.glb",
    photoPath: "photos/bottom/bottom_04.svg",
  },
  {
    id: "bottom_05",
    name: "西装短裤",
    category: "bottom",
    path: "models/clothes/bottom_05.glb",
    photoPath: "photos/bottom/bottom_05.svg",
  },

  // ── Shoes ──
  {
    id: "shoes_01",
    name: "小白鞋",
    category: "shoes",
    path: "models/clothes/shoes_01.glb",
    photoPath: "photos/shoes/shoes_01.svg",
  },
  {
    id: "shoes_02",
    name: "细跟高跟鞋",
    category: "shoes",
    path: "models/clothes/shoes_02.glb",
    photoPath: "photos/shoes/shoes_02.svg",
  },
  {
    id: "shoes_03",
    name: "马丁靴",
    category: "shoes",
    path: "models/clothes/shoes_03.glb",
    photoPath: "photos/shoes/shoes_03.svg",
  },
  {
    id: "shoes_04",
    name: "平底芭蕾鞋",
    category: "shoes",
    path: "models/clothes/shoes_04.glb",
    photoPath: "photos/shoes/shoes_04.svg",
  },
  {
    id: "shoes_05",
    name: "凉拖鞋",
    category: "shoes",
    path: "models/clothes/shoes_05.glb",
    photoPath: "photos/shoes/shoes_05.svg",
  },

  // ── Accessories ──
  {
    id: "acc_01",
    name: "珍珠项链",
    category: "accessories",
    path: "models/clothes/acc_01.glb",
    photoPath: "photos/accessories/acc_01.svg",
  },
  {
    id: "acc_02",
    name: "丝巾",
    category: "accessories",
    path: "models/clothes/acc_02.glb",
    photoPath: "photos/accessories/acc_02.svg",
  },
  {
    id: "acc_03",
    name: "贝雷帽",
    category: "accessories",
    path: "models/clothes/acc_03.glb",
    photoPath: "photos/accessories/acc_03.svg",
  },
  {
    id: "acc_04",
    name: "腰带",
    category: "accessories",
    path: "models/clothes/acc_04.glb",
    photoPath: "photos/accessories/acc_04.svg",
  },
  {
    id: "acc_05",
    name: "耳环",
    category: "accessories",
    path: "models/clothes/acc_05.glb",
    photoPath: "photos/accessories/acc_05.svg",
  },
];

export const presetOutfits: PresetOutfit[] = [
  {
    id: "preset_01",
    name: "休闲周末",
    items: { top: "top_01", bottom: "bottom_01", shoes: "shoes_01" },
  },
  {
    id: "preset_02",
    name: "通勤优雅",
    items: {
      top: "top_02",
      bottom: "bottom_04",
      shoes: "shoes_02",
      accessories: "acc_01",
    },
  },
  {
    id: "preset_03",
    name: "夏日清新",
    items: {
      top: "top_03",
      bottom: "bottom_02",
      shoes: "shoes_04",
      accessories: "acc_02",
    },
  },
  {
    id: "preset_04",
    name: "甜酷女孩",
    items: {
      top: "top_04",
      bottom: "bottom_05",
      shoes: "shoes_03",
      accessories: "acc_03",
    },
  },
  {
    id: "preset_05",
    name: "约会之夜",
    items: {
      top: "top_05",
      bottom: "bottom_02",
      shoes: "shoes_02",
      accessories: "acc_05",
    },
  },
  {
    id: "preset_06",
    name: "舒适居家",
    items: { top: "top_01", bottom: "bottom_03", shoes: "shoes_05" },
  },
  {
    id: "preset_07",
    name: "秋冬温暖",
    items: {
      top: "top_04",
      bottom: "bottom_03",
      shoes: "shoes_03",
      accessories: "acc_04",
    },
  },
  {
    id: "preset_08",
    name: "浪漫约会",
    items: {
      top: "top_03",
      bottom: "bottom_04",
      shoes: "shoes_04",
      accessories: "acc_01",
    },
  },
];

/** Helper: resolve a clothing item by id */
export function getItemById(id: string): ModelConfig | undefined {
  return clothingItems.find((item) => item.id === id);
}

/** Helper: get items by category */
export function getItemsByCategory(
  category: ModelConfig["category"],
): ModelConfig[] {
  return clothingItems.filter((item) => item.category === category);
}

/** Helper: get preset by id */
export function getPresetById(id: string): PresetOutfit | undefined {
  return presetOutfits.find((p) => p.id === id);
}
