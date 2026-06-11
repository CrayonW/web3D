import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { type AnimationClip, type Object3D } from 'three'

export interface LoadProgress {
  loaded: number
  total: number
  percent: number
}

interface CachedModel {
  scene: Object3D
  animations: AnimationClip[]
}

const modelCache = new Map<string, CachedModel>()

export function useModelLoader() {
  const loader = new GLTFLoader()

  function loadModel(
    path: string,
    onProgress?: (p: LoadProgress) => void,
  ): Promise<Object3D> {
    const cached = modelCache.get(path)
    if (cached) {
      const model = clone(cached.scene)
      model.animations = cached.animations
      onProgress?.({ loaded: 1, total: 1, percent: 100 })
      return Promise.resolve(model)
    }

    return new Promise((resolve, reject) => {
      loader.load(
        path,
        (gltf) => {
          gltf.scene.animations = gltf.animations
          modelCache.set(path, {
            scene: gltf.scene,
            animations: gltf.animations,
          })
          const model = clone(gltf.scene)
          model.animations = gltf.animations
          resolve(model)
        },
        (xhr) => {
          if (xhr.total > 0) {
            onProgress?.({
              loaded: xhr.loaded,
              total: xhr.total,
              percent: Math.round((xhr.loaded / xhr.total) * 100),
            })
          }
        },
        (err) => reject(err),
      )
    })
  }

  return { loadModel }
}
