import {
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  CylinderGeometry,
  BoxGeometry,
} from 'three'

const skinMat = new MeshStandardMaterial({ color: 0xfbe9d7, roughness: 0.55, metalness: 0.02 })
const hairMat = new MeshStandardMaterial({ color: 0x2a1a0e, roughness: 0.7, metalness: 0.0 })
const eyeWhiteMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 })
const irisMat = new MeshStandardMaterial({ color: 0x3a2218, roughness: 0.1 })
const lipMat = new MeshStandardMaterial({ color: 0xe8a0a0, roughness: 0.4 })
const topMat = new MeshStandardMaterial({ color: 0xf0ece8, roughness: 0.3, metalness: 0.05 })
const leggingMat = new MeshStandardMaterial({ color: 0xa09890, roughness: 0.4, metalness: 0.02 })
const blushMat = new MeshStandardMaterial({ color: 0xf0a0a8, roughness: 0.65, transparent: true, opacity: 0.35 })
const shadowMat = new MeshStandardMaterial({ color: 0xc58aa3, roughness: 0.72, transparent: true, opacity: 0.35 })
const browMat = new MeshStandardMaterial({ color: 0x4a3024, roughness: 0.75, transparent: true, opacity: 0.72 })
const pearlMat = new MeshStandardMaterial({ color: 0xfff4ea, roughness: 0.18, metalness: 0.02 })
const silverMat = new MeshStandardMaterial({ color: 0xd8d8de, roughness: 0.18, metalness: 0.55 })

function tag(mesh: Mesh, part: string) {
  mesh.name = `placeholder_${part}`
  mesh.userData.appearancePart = part
  return mesh
}

export function createPlaceholderModel(): Group {
  const group = new Group()

  // ── Head ──
  const head = tag(new Mesh(new SphereGeometry(0.135, 32, 28), skinMat), 'skin')
  head.position.set(0, 1.70, 0)
  group.add(head)

  // Eyes
  const eyeGeo = new SphereGeometry(0.022, 12, 12)
  const le = tag(new Mesh(eyeGeo, eyeWhiteMat), 'eye')
  le.position.set(-0.048, 1.72, 0.12)
  group.add(le)
  const re = tag(new Mesh(eyeGeo, eyeWhiteMat), 'eye')
  re.position.set(0.048, 1.72, 0.12)
  group.add(re)

  // Iris
  const irisGeo = new SphereGeometry(0.014, 8, 8)
  const li = tag(new Mesh(irisGeo, irisMat), 'iris')
  li.position.set(-0.045, 1.72, 0.135)
  group.add(li)
  const ri = tag(new Mesh(irisGeo, irisMat), 'iris')
  ri.position.set(0.051, 1.72, 0.135)
  group.add(ri)

  // Mouth (slight smile - small sphere squashed)
  const mouth = tag(new Mesh(new SphereGeometry(0.01, 8, 6), lipMat), 'lip')
  mouth.scale.set(1.8, 0.7, 0.5)
  mouth.position.set(0, 1.645, 0.132)
  group.add(mouth)

  for (const side of [-1, 1]) {
    const cheek = tag(new Mesh(new SphereGeometry(0.021, 14, 10), blushMat), 'blush')
    cheek.position.set(side * 0.072, 1.675, 0.127)
    cheek.scale.set(1.45, 0.72, 0.28)
    group.add(cheek)

    const shadow = tag(new Mesh(new SphereGeometry(0.018, 12, 8), shadowMat), 'eyeshadow')
    shadow.position.set(side * 0.048, 1.735, 0.133)
    shadow.scale.set(1.45, 0.45, 0.24)
    group.add(shadow)

    const brow = tag(new Mesh(new BoxGeometry(0.052, 0.006, 0.006), browMat), 'brow')
    brow.position.set(side * 0.05, 1.756, 0.135)
    brow.rotation.z = side * -0.08
    group.add(brow)
  }

  // ── Hair (black-brown bob with bangs) ──
  // Main hair volume
  const hairBack = tag(new Mesh(new SphereGeometry(0.145, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.7), hairMat), 'hair')
  hairBack.position.set(0, 1.715, -0.005)
  hairBack.scale.set(1, 1.05, 0.95)
  group.add(hairBack)

  // Hair top
  const hairTop = tag(new Mesh(new SphereGeometry(0.14, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat), 'hair')
  hairTop.position.set(0, 1.78, 0.01)
  hairTop.scale.set(1.02, 0.6, 0.9)
  group.add(hairTop)

  // Side hair (bob shape)
  for (const side of [-1, 1]) {
    const sideHair = tag(new Mesh(new SphereGeometry(0.06, 14, 14), hairMat), 'hair_side')
    sideHair.position.set(side * 0.14, 1.69, 0.02)
    sideHair.scale.set(1, 1.2, 0.8)
    group.add(sideHair)
  }

  // Bangs (front fringe)
  const bangs = tag(new Mesh(new SphereGeometry(0.14, 20, 10, 0, Math.PI * 1.6, 0, Math.PI / 8), hairMat), 'hair_bangs')
  bangs.position.set(0, 1.78, 0.08)
  bangs.scale.set(1, 1, 0.55)
  group.add(bangs)

  // ── Neck ──
  const neck = tag(new Mesh(new CylinderGeometry(0.04, 0.048, 0.1, 14), skinMat), 'skin')
  neck.position.set(0, 1.52, 0)
  group.add(neck)

  // ── Shoulders ──
  const shoulderGeo = new SphereGeometry(0.065, 14, 14)
  const ls = tag(new Mesh(shoulderGeo, skinMat), 'skin')
  ls.position.set(-0.23, 1.46, 0)
  group.add(ls)
  const rs = tag(new Mesh(shoulderGeo, skinMat), 'skin')
  rs.position.set(0.23, 1.46, 0)
  group.add(rs)

  // ── Torso (white long-sleeve top) ──
  const torso = tag(new Mesh(new CylinderGeometry(0.18, 0.22, 0.45, 20), topMat), 'cloth')
  torso.position.set(0, 1.22, 0)
  group.add(torso)

  // ── Waist ──
  const waist = tag(new Mesh(new CylinderGeometry(0.15, 0.18, 0.15, 20), topMat), 'cloth')
  waist.position.set(0, 0.98, 0)
  group.add(waist)

  // ── Hips (leggings) ──
  const hips = tag(new Mesh(new CylinderGeometry(0.19, 0.22, 0.2, 20), leggingMat), 'cloth')
  hips.position.set(0, 0.80, 0)
  group.add(hips)

  // ── Upper arms ──
  const uaGeo = new CylinderGeometry(0.035, 0.042, 0.26, 12)
  const lua = tag(new Mesh(uaGeo, topMat), 'cloth')
  lua.position.set(-0.26, 1.28, 0.02)
  lua.rotation.z = 0.15
  group.add(lua)
  const rua = tag(new Mesh(uaGeo, topMat), 'cloth')
  rua.position.set(0.26, 1.28, 0.02)
  rua.rotation.z = -0.15
  group.add(rua)

  // ── Forearms (bare skin) ──
  const faGeo = new CylinderGeometry(0.028, 0.035, 0.25, 12)
  const lfa = tag(new Mesh(faGeo, skinMat), 'skin')
  lfa.position.set(-0.27, 1.05, 0.06)
  lfa.rotation.z = 0.08
  group.add(lfa)
  const rfa = tag(new Mesh(faGeo, skinMat), 'skin')
  rfa.position.set(0.27, 1.05, 0.06)
  rfa.rotation.z = -0.08
  group.add(rfa)

  // ── Hands ──
  const handGeo = new SphereGeometry(0.032, 10, 10)
  const lh = tag(new Mesh(handGeo, skinMat), 'skin')
  lh.position.set(-0.26, 0.82, 0.1)
  group.add(lh)
  const rh = tag(new Mesh(handGeo, skinMat), 'skin')
  rh.position.set(0.26, 0.82, 0.1)
  group.add(rh)

  // ── Thighs (leggings) ──
  const thighGeo = new CylinderGeometry(0.085, 0.09, 0.35, 14)
  const lt = tag(new Mesh(thighGeo, leggingMat), 'cloth')
  lt.position.set(-0.09, 0.52, 0)
  group.add(lt)
  const rt = tag(new Mesh(thighGeo, leggingMat), 'cloth')
  rt.position.set(0.09, 0.52, 0)
  group.add(rt)

  // ── Calves (leggings) ──
  const calfGeo = new CylinderGeometry(0.065, 0.075, 0.35, 14)
  const lc = tag(new Mesh(calfGeo, leggingMat), 'cloth')
  lc.position.set(-0.09, 0.18, 0)
  group.add(lc)
  const rc = tag(new Mesh(calfGeo, leggingMat), 'cloth')
  rc.position.set(0.09, 0.18, 0)
  group.add(rc)

  // ── Bare feet ──
  const footMat = skinMat
  const lf = tag(new Mesh(new BoxGeometry(0.065, 0.035, 0.13), footMat), 'skin')
  lf.position.set(-0.09, 0.015, 0.03)
  lf.rotation.x = -0.12
  group.add(lf)
  const rf = tag(new Mesh(new BoxGeometry(0.065, 0.035, 0.13), footMat), 'skin')
  rf.position.set(0.09, 0.015, 0.03)
  rf.rotation.x = -0.12
  group.add(rf)

  for (const side of [-1, 1]) {
    const pearl = tag(new Mesh(new SphereGeometry(0.018, 14, 14), pearlMat), 'earring_pearl')
    pearl.position.set(side * 0.142, 1.645, 0.075)
    group.add(pearl)

    const silver = tag(new Mesh(new SphereGeometry(0.017, 14, 14), silverMat), 'earring_silver')
    silver.position.set(side * 0.142, 1.645, 0.075)
    group.add(silver)
  }

  const necklacePearl = tag(new Mesh(new SphereGeometry(0.018, 18, 10), pearlMat), 'necklace_pearl')
  necklacePearl.position.set(0, 1.47, 0.13)
  necklacePearl.scale.set(4.2, 0.55, 0.4)
  group.add(necklacePearl)

  const necklaceSilver = tag(new Mesh(new SphereGeometry(0.016, 18, 10), silverMat), 'necklace_silver')
  necklaceSilver.position.set(0, 1.47, 0.13)
  necklaceSilver.scale.set(4, 0.42, 0.35)
  group.add(necklaceSilver)

  // Small adjustment: model stands from y=0 to ~1.84, alignToFloor will handle exact floor contact
  return group
}
