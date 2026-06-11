export interface ModelConfig {
  id: string
  name: string
  category: 'top' | 'bottom' | 'shoes' | 'accessories'
  /** .glb model path (for 3D rendering) */
  path: string
  /** Clothing photo for wardrobe display */
  photoPath: string
  thumbnail?: string
}

export interface PresetOutfit {
  id: string
  name: string
  thumbnail?: string
  items: {
    top?: string
    bottom?: string
    shoes?: string
    accessories?: string
  }
}

export type MakeupFinish = 'matte' | 'satin' | 'glossy'

export type HairStyle = 'bob' | 'long' | 'updo'

export type FaceAccessory = 'none' | 'pearl' | 'silver'

export interface MakeupState {
  lipstickColor: string
  lipstickGloss: number
  lipstickFinish: MakeupFinish
  eyeshadowColor: string
  eyeshadowIntensity: number
  blushColor: string
  blushIntensity: number
  browColor: string
  browIntensity: number
  skinColor: string
  skinRoughness: number
  skinGlow: number
  hairColor: string
  hairStyle: HairStyle
  earrings: FaceAccessory
  necklace: FaceAccessory
}

export type TryOnProductCategory = 'top' | 'bottom' | 'shoes' | 'accessories'

export interface TryOnPhoto {
  id: string
  name: string
  dataUrl: string
}

export interface TryOnProductLink {
  category: TryOnProductCategory
  label: string
  url: string
  required: boolean
}

export interface TryOnGenerationInput {
  photos: TryOnPhoto[]
  products: TryOnProductLink[]
}

export interface TryOnHistoryItem {
  id: string
  name: string
  createdAt: string
  modelPath: string
  productSummary: string
}
