import {
  Group,
  Mesh,
  MeshStandardMaterial,
  BoxGeometry,
  CylinderGeometry,
  SphereGeometry,
} from 'three'

const ROOM_W = 6
const ROOM_D = 6
const ROOM_H = 3.5
const WALL_T = 0.12

export function createRoomEnvironment(): Group {
  const room = new Group()
  room.name = 'room-environment'

  // ── Materials ──
  const wallMat = new MeshStandardMaterial({ color: 0xf5eee6, roughness: 0.85, metalness: 0 })
  const backWallMat = new MeshStandardMaterial({ color: 0xf1e9e0, roughness: 0.85, metalness: 0 })
  const floorMat = new MeshStandardMaterial({ color: 0xede4d8, roughness: 0.9, metalness: 0 })
  const ceilingMat = new MeshStandardMaterial({ color: 0xfcfafa, roughness: 0.9, metalness: 0 })

  // ═══════════════════════════════════
  // Floor
  // ═══════════════════════════════════
  const floor = new Mesh(
    new BoxGeometry(ROOM_W - WALL_T * 2, 0.04, ROOM_D - WALL_T * 2),
    floorMat,
  )
  floor.position.set(0, -0.02, 0)
  floor.receiveShadow = true
  room.add(floor)

  // ═══════════════════════════════════
  // Walls
  // ═══════════════════════════════════
  const bw = new Mesh(new BoxGeometry(ROOM_W - WALL_T * 2, ROOM_H, WALL_T), backWallMat)
  bw.position.set(0, ROOM_H / 2, -(ROOM_D - WALL_T) / 2)
  bw.receiveShadow = true
  room.add(bw)

  const lw = new Mesh(new BoxGeometry(WALL_T, ROOM_H, ROOM_D - WALL_T), wallMat)
  lw.position.set(-(ROOM_W - WALL_T) / 2, ROOM_H / 2, 0)
  lw.receiveShadow = true
  room.add(lw)

  const rw = new Mesh(new BoxGeometry(WALL_T, ROOM_H, ROOM_D - WALL_T), wallMat)
  rw.position.set((ROOM_W - WALL_T) / 2, ROOM_H / 2, 0)
  rw.receiveShadow = true
  room.add(rw)

  // ═══════════════════════════════════
  // Ceiling
  // ═══════════════════════════════════
  const cl = new Mesh(new BoxGeometry(ROOM_W - WALL_T * 2, 0.03, ROOM_D - WALL_T * 2), ceilingMat)
  cl.position.set(0, ROOM_H, 0)
  room.add(cl)

  // ═══════════════════════════════════
  // 衣橱 —— 右墙靠后
  // ═══════════════════════════════════
  buildWardrobe(room)

  // ═══════════════════════════════════
  // 化妆台 + 镜柜 —— 左墙靠后
  // ═══════════════════════════════════
  buildVanity(room)

  // ═══════════════════════════════════
  // 前景小化妆桌（前偏右，但要小心不要遮挡视线）
  // ═══════════════════════════════════
  buildForegroundTable(room)

  // ═══════════════════════════════════
  // 后墙装饰画
  // ═══════════════════════════════════
  const frameMat = new MeshStandardMaterial({ color: 0xe8ddd0, roughness: 0.5, metalness: 0.1 })
  const picMat = new MeshStandardMaterial({ color: 0xe8cad4, roughness: 0.35, metalness: 0 })
  const fz = -(ROOM_D - WALL_T) / 2 + WALL_T / 2 + 0.01
  const frame = new Mesh(new BoxGeometry(0.3, 0.35, 0.02), frameMat)
  frame.position.set(-0.5, 1.4, fz)
  room.add(frame)
  const pic = new Mesh(new BoxGeometry(0.25, 0.3, 0.012), picMat)
  pic.position.set(-0.5, 1.4, fz + 0.016)
  room.add(pic)

  return room
}

// ═══════════════════════════════════════════
// 衣橱 —— 右墙靠后，双开门、打开，内有挂衣
// ═══════════════════════════════════════════
function buildWardrobe(room: Group) {
  const woodMat = new MeshStandardMaterial({ color: 0x8b7355, roughness: 0.5, metalness: 0.03 })
  const doorMat = new MeshStandardMaterial({ color: 0xd5c8b8, roughness: 0.45, metalness: 0.02 })
  const accentMat = new MeshStandardMaterial({ color: 0xc8b898, roughness: 0.5, metalness: 0.05 })
  const handleMat = new MeshStandardMaterial({ color: 0xb89650, roughness: 0.25, metalness: 0.7 })
  const clothMat1 = new MeshStandardMaterial({ color: 0xf5f0e8, roughness: 0.6, metalness: 0 })
  const clothMat2 = new MeshStandardMaterial({ color: 0xe8ddd0, roughness: 0.6, metalness: 0 })
  const clothMat3 = new MeshStandardMaterial({ color: 0xdcccb4, roughness: 0.6, metalness: 0 })

  const w = 1.2, h = 2.4, d = 0.45
  const wx = (ROOM_W - WALL_T) / 2 - d / 2
  const wz = -(ROOM_D - WALL_T) / 2 + w / 2 + 0.2

  // Body
  const body = new Mesh(new BoxGeometry(d, h, w), woodMat)
  body.position.set(wx, h / 2, wz)
  body.castShadow = true; body.receiveShadow = true
  room.add(body)

  // Top trim
  const topTrim = new Mesh(new BoxGeometry(d + 0.02, 0.025, w + 0.02), woodMat)
  topTrim.position.set(wx, h + 0.03, wz)
  room.add(topTrim)

  // Bottom trim
  const botTrim = new Mesh(new BoxGeometry(d + 0.02, 0.025, w + 0.02), woodMat)
  botTrim.position.set(wx, 0.012, wz)
  room.add(botTrim)

  // Open doors (rotate outward, each side)
  const doorW = w * 0.48, doorH = h * 0.85, doorT = 0.02
  for (const side of [-1, 1]) {
    const dz = side * (doorW + 0.01) / 2
    const dx = wx - d / 2 + doorT / 2
    const door = new Mesh(new BoxGeometry(doorT, doorH, doorW), doorMat)
    door.position.set(dx, doorH / 2 + 0.1, wz + dz)
    door.rotation.y = side * 0.45 // opened outward
    door.castShadow = true
    room.add(door)

    // Inner accent panel
    const inset = new Mesh(new BoxGeometry(doorT * 0.4, doorH * 0.7, doorW * 0.7), accentMat)
    inset.position.set(dx, doorH / 2 + 0.1, wz + dz)
    room.add(inset)

    // Handle
    const handle = new Mesh(new CylinderGeometry(0.01, 0.01, 0.05, 8), handleMat)
    handle.rotation.y = Math.PI / 2
    handle.position.set(dx + 0.005, doorH * 0.4 + 0.1, wz + dz - doorW * 0.35)
    room.add(handle)
  }

  // Hanging clothes inside
  for (const zoff of [-0.1, 0, 0.1]) {
    const cloth = new Mesh(new BoxGeometry(0.025, 0.45, 0.05), [clothMat1, clothMat2, clothMat3][Math.round(zoff / 0.1) + 1])
    cloth.position.set(wx + 0.01, h * 0.48, wz + zoff)
    room.add(cloth)
  }
}

// ═══════════════════════════════════════════
// 化妆台 —— 左墙，木质柜 + 大理石台面 + 镜 + 化妆品
// ═══════════════════════════════════════════
function buildVanity(room: Group) {
  const marbleMat = new MeshStandardMaterial({ color: 0xf8f4f0, roughness: 0.3, metalness: 0.08 })
  const woodMat = new MeshStandardMaterial({ color: 0xd0c4b4, roughness: 0.55, metalness: 0.05 })
  const mirrorMat = new MeshStandardMaterial({ color: 0xc8dce8, roughness: 0.08, metalness: 0.3 })
  const mirrorFrameMat = new MeshStandardMaterial({ color: 0xe8ddd0, roughness: 0.5, metalness: 0.1 })
  const goldMat = new MeshStandardMaterial({ color: 0xc8a060, roughness: 0.25, metalness: 0.75 })
  const glassMat = new MeshStandardMaterial({ color: 0xe8f0f4, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.4 })

  const lx = -(ROOM_W - WALL_T) / 2 + 0.3
  const z = -(ROOM_D - WALL_T) / 2 + 1.1

  // Cabinet
  const cabinet = new Mesh(new BoxGeometry(0.6, 0.55, 0.3), woodMat)
  cabinet.position.set(lx, 0.275, z)
  cabinet.castShadow = true; cabinet.receiveShadow = true
  room.add(cabinet)

  // Marble top
  const top = new Mesh(new BoxGeometry(0.65, 0.025, 0.35), marbleMat)
  top.position.set(lx, 0.57, z)
  room.add(top)

  // Mirror
  const mirror = new Mesh(
    new SphereGeometry(0.2, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mirrorMat,
  )
  mirror.scale.set(1, 1, 0.35)
  mirror.position.set(lx, 1.1, z - 0.16)
  room.add(mirror)

  // Mirror frame
  const frameMesh = new Mesh(new CylinderGeometry(0.22, 0.22, 0.02, 28), mirrorFrameMat)
  frameMesh.scale.set(1, 1, 0.35)
  frameMesh.position.set(lx, 1.1, z - 0.18)
  room.add(frameMesh)

  // Cosmetics on top
  // Lipstick 1
  const lipstick1 = new Mesh(new CylinderGeometry(0.01, 0.012, 0.04, 8), goldMat)
  lipstick1.position.set(lx - 0.08, 0.615, z + 0.06)
  room.add(lipstick1)
  const lipstick1Top = new Mesh(new CylinderGeometry(0.008, 0.01, 0.015, 8), new MeshStandardMaterial({ color: 0xd4586a, roughness: 0.3 }))
  lipstick1Top.position.set(lx - 0.08, 0.642, z + 0.06)
  room.add(lipstick1Top)

  // Lipstick 2
  const lipstick2 = new Mesh(new CylinderGeometry(0.01, 0.012, 0.04, 8), goldMat)
  lipstick2.position.set(lx - 0.04, 0.615, z + 0.06)
  room.add(lipstick2)
  const lipstick2Top = new Mesh(new CylinderGeometry(0.008, 0.01, 0.015, 8), new MeshStandardMaterial({ color: 0xe06078, roughness: 0.3 }))
  lipstick2Top.position.set(lx - 0.04, 0.642, z + 0.06)
  room.add(lipstick2Top)

  // Compact powder
  const compact = new Mesh(new CylinderGeometry(0.028, 0.028, 0.01, 16), new MeshStandardMaterial({ color: 0xe0d8d0, roughness: 0.4 }))
  compact.position.set(lx + 0.05, 0.595, z + 0.05)
  room.add(compact)

  // Blush brush
  const brushHandle = new Mesh(new CylinderGeometry(0.005, 0.008, 0.08, 8), woodMat)
  brushHandle.position.set(lx + 0.08, 0.625, z - 0.02)
  brushHandle.rotation.x = 0.3
  room.add(brushHandle)
  const brushHead = new Mesh(new CylinderGeometry(0.015, 0.005, 0.02, 8), new MeshStandardMaterial({ color: 0xf5d0d8, roughness: 0.8 }))
  brushHead.position.set(lx + 0.08, 0.67, z - 0.03)
  brushHead.rotation.x = 0.3
  room.add(brushHead)

  // Glass display cabinet with necklaces (on right side of vanity)
  const glassCabinet = new Mesh(new BoxGeometry(0.12, 0.2, 0.18), glassMat)
  glassCabinet.position.set(lx + 0.25, 0.3, z + 0.05)
  room.add(glassCabinet)
  const cabinetBase = new Mesh(new BoxGeometry(0.14, 0.02, 0.2), woodMat)
  cabinetBase.position.set(lx + 0.25, 0.21, z + 0.05)
  room.add(cabinetBase)

  // Necklaces inside cabinet (simple rings on stands)
  const necklaceMat1 = new MeshStandardMaterial({ color: 0xe8d8a0, roughness: 0.2, metalness: 0.8 })
  const necklaceMat2 = new MeshStandardMaterial({ color: 0xd0e0e8, roughness: 0.2, metalness: 0.8 })
  const necklaceMat3 = new MeshStandardMaterial({ color: 0xe8e8d0, roughness: 0.2, metalness: 0.5 })
  for (let i = 0; i < 3; i++) {
    const stand = new Mesh(new CylinderGeometry(0.015, 0.02, 0.06, 8), new MeshStandardMaterial({ color: 0xe8e0d8 }))
    stand.position.set(lx + 0.25, 0.25, z + 0.05 + (i - 1) * 0.05)
    room.add(stand)
    const jewel = new Mesh(new SphereGeometry(0.015, 8, 8), [necklaceMat1, necklaceMat2, necklaceMat3][i])
    jewel.position.set(lx + 0.25, 0.28, z + 0.05 + (i - 1) * 0.05)
    room.add(jewel)
  }
}

// ═══════════════════════════════════════════
// 前景小化妆桌 —— 右下角
// ═══════════════════════════════════════════
function buildForegroundTable(room: Group) {
  const woodMat = new MeshStandardMaterial({ color: 0xd0c4b4, roughness: 0.55, metalness: 0.05 })
  const goldMat = new MeshStandardMaterial({ color: 0xc8a060, roughness: 0.25, metalness: 0.75 })

  const tx = (ROOM_W - WALL_T) / 2 - 0.2
  const tz = (ROOM_D - WALL_T) / 2 - 0.15

  // Table top (low coffee-table height)
  const top = new Mesh(new BoxGeometry(0.35, 0.025, 0.25), woodMat)
  top.position.set(tx, 0.34, tz)
  room.add(top)

  // Legs
  for (const dx of [-0.14, 0.14]) {
    for (const dz of [-0.1, 0.1]) {
      const leg = new Mesh(new CylinderGeometry(0.008, 0.01, 0.3, 8), woodMat)
      leg.position.set(tx + dx, 0.15, tz + dz)
      room.add(leg)
    }
  }

  // Cosmetics on table
  // Lipstick row
  const lipColors = [0xd4586a, 0xe06078, 0xe87888, 0xf08898]
  for (let i = 0; i < 4; i++) {
    const lip = new Mesh(new CylinderGeometry(0.008, 0.01, 0.035, 8), goldMat)
    lip.position.set(tx - 0.08 + i * 0.04, 0.375, tz + 0.05)
    room.add(lip)
    const lipTop = new Mesh(new CylinderGeometry(0.006, 0.008, 0.012, 8), new MeshStandardMaterial({ color: lipColors[i], roughness: 0.3 }))
    lipTop.position.set(tx - 0.08 + i * 0.04, 0.398, tz + 0.05)
    room.add(lipTop)
  }

  // Compact powder
  const compact = new Mesh(new CylinderGeometry(0.025, 0.025, 0.008, 14), new MeshStandardMaterial({ color: 0xf0e8e0, roughness: 0.4 }))
  compact.position.set(tx + 0.06, 0.372, tz + 0.03)
  room.add(compact)

  // Small bottle (perfume)
  const bottle = new Mesh(new CylinderGeometry(0.015, 0.018, 0.05, 10), new MeshStandardMaterial({ color: 0xe8d8f0, roughness: 0.25, metalness: 0.1 }))
  bottle.position.set(tx - 0.02, 0.386, tz - 0.04)
  room.add(bottle)
  const bottleCap = new Mesh(new CylinderGeometry(0.008, 0.012, 0.025, 8), goldMat)
  bottleCap.position.set(tx - 0.02, 0.423, tz - 0.04)
  room.add(bottleCap)
}
