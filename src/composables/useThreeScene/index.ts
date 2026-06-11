import { type Ref, shallowRef } from "vue";
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  AmbientLight,
  DirectionalLight,
  HemisphereLight,
  Color,
  Box3,
  Vector3,
  Vector2,
  AnimationMixer,
  AnimationClip,
  NumberKeyframeTrack,
  Clock,
  Group,
  Mesh,
  MeshStandardMaterial,
  CylinderGeometry,
  Fog,
  Raycaster,
  type Object3D,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export function useThreeScene(container: Ref<HTMLDivElement | null>) {
  const scene = new Scene();
  scene.background = new Color(0xf0e8de);
  scene.fog = new Fog(0xf0e8de, 1.5, 3.5);

  const camera = new PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0.5, 1.1, 2.5);
  camera.lookAt(0, 0.85, 0);

  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = 1;
  renderer.toneMapping = 4;
  renderer.toneMappingExposure = 0.9;

  // ── Warm ambient lighting ──
  const ambient = new AmbientLight(0xffe8d0, 0.4);
  scene.add(ambient);

  // Golden hour hemisphere
  const hemisphere = new HemisphereLight(0xffe0b0, 0xd4b890, 0.6);
  scene.add(hemisphere);

  // Main warm directional light (from above-right, sunset angle)
  const mainLight = new DirectionalLight(0xffd8a0, 1.8);
  mainLight.position.set(2, 4, 3);
  mainLight.castShadow = true;
  mainLight.shadow.camera.left = -3;
  mainLight.shadow.camera.right = 3;
  mainLight.shadow.camera.top = 3;
  mainLight.shadow.camera.bottom = -1;
  mainLight.shadow.camera.near = 1;
  mainLight.shadow.camera.far = 8;
  mainLight.shadow.mapSize.width = 2048;
  mainLight.shadow.mapSize.height = 2048;
  mainLight.shadow.bias = -0.001;
  scene.add(mainLight);

  // Warm fill from left
  const fillLight = new DirectionalLight(0xffc8a0, 0.5);
  fillLight.position.set(-2, 2, 1);
  scene.add(fillLight);

  // Rim light from back-right (cool accent)
  const rimLight = new DirectionalLight(0xd0e0f0, 0.3);
  rimLight.position.set(1, 1.5, -3);
  scene.add(rimLight);

  // ═══════════════════════════════════
  // Turntable / Glowing platform
  // ═══════════════════════════════════
  let _turntable: Group | null = null;
  let _turntableSpeed = 0.5;
  let _isSpinning = false;
  let _turntableAngle = 0;

  function setTurntableSpeed(speed: number) {
    _turntableSpeed = Math.max(0, speed);
  }
  function getTurntableSpeed(): number {
    return _turntableSpeed;
  }
  function setTurntableSpinning(on: boolean) {
    _isSpinning = on;
  }
  function isTurntableSpinning(): boolean {
    return _isSpinning;
  }
  function setModelRef() {
    _turntableAngle = 0;
  }

  function initProceduralAnimation(model: Object3D) {
    // Breathing: slight y-offset oscillation on the whole model
    const breatheTrack = new NumberKeyframeTrack(
      ".position[y]",
      [0, 1.5, 3],
      [0, 0.003, 0],
    );
    const breatheClip = new AnimationClip("breathe", 3, [breatheTrack]);

    // Sway: micro-rotation on Z
    const swayTrack = new NumberKeyframeTrack(
      ".rotation[z]",
      [0, 1.2, 2.4],
      [0, 0.15, 0],
    );
    const swayClip = new AnimationClip("sway", 2.4, [swayTrack]);

    mixer = new AnimationMixer(model);
    mixer.clipAction(breatheClip).play();
    mixer.clipAction(swayClip).play();
  }

  function createTurntable(): Group {
    const group = new Group();
    group.name = "turntable";
    group.position.y = 0;
    _turntable = group;
    _turntableSpeed = 0.5;
    _isSpinning = false;
    _turntableAngle = 0;

    // ── Disc (圆柱体，厚度适中) ──
    const discRadius = 0.08;

    const discGeo = new CylinderGeometry(discRadius, discRadius, 0.03, 56);
    const discMat = new MeshStandardMaterial({
      color: 0x3a3530,
      roughness: 0.5,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const disc = new Mesh(discGeo, discMat);
    disc.position.y = 0.015;
    group.add(disc);

    return group;
  }

  let controls: OrbitControls | null = null;
  let animationId: number | null = null;
  const _box = new Box3();
  const _center = new Vector3();
  const _size = new Vector3();

  let _bounceModel: Object3D | null = null;
  const _originalScale = new Vector3(1, 1, 1);
  let _jellyStart = -1;
  let _wasNearLimit = false;

  function setBounceModel(obj: Object3D | null) {
    _bounceModel = obj;
    _jellyStart = -1;
    _wasNearLimit = false;
    if (obj) _originalScale.copy(obj.scale);
  }

  function autoFrame(target: Object3D, fillRatio = 0.75) {
    _box.setFromObject(target);
    _box.getCenter(_center);
    _box.getSize(_size);

    const fovRad = (camera.fov * Math.PI) / 180;
    const dist = _size.y / 2 / Math.tan(fovRad / 2) / fillRatio;
    const offset = Math.max(dist, _size.y * 0.5);

    camera.position.set(_center.x + 0.3, _center.y + 0.2, _center.z + offset);
    controls?.target.copy(_center);

    if (controls) {
      const xzRadius = Math.sqrt(_size.x * _size.x + _size.z * _size.z) * 0.5;
      controls.minDistance = Math.max(offset * 0.15, xzRadius * 1.5);
      controls.minDistance = Math.max(controls.minDistance, 0.3);
      controls.maxDistance = offset / 0.28;
      controls.update();
    }

    _lastFrame = { center: _center.clone(), offset };
  }

  let _lastFrame: { center: Vector3; offset: number } | null = null;
  let mixer: AnimationMixer | null = null;
  const clock = new Clock();

  function alignToFloor(target: Object3D) {
    _box.setFromObject(target);
    const minY = _box.min.y;
    // 脚底对齐到 y=0.03（圆盘顶面高度）
    target.position.y -= minY - 0.03;
    _box.setFromObject(target);
  }

  function _triggerJelly() {
    _jellyStart = clock.getElapsedTime();
  }

  function zoomIn() {
    if (!controls) return false;
    const dir = new Vector3()
      .copy(controls.target)
      .sub(camera.position)
      .normalize();
    const dist = camera.position.distanceTo(controls.target);
    const step = Math.max(dist * 0.15, 0.05);
    if (dist - step > controls.minDistance) {
      camera.position.addScaledVector(dir, step);
      controls.update();
      const newDist = dist - step;
      const nextStep = Math.max(newDist * 0.15, 0.05);
      if (newDist - nextStep <= controls.minDistance) _triggerJelly();
      return true;
    }
    _triggerJelly();
    return false;
  }

  function zoomOut() {
    if (!controls) return false;
    const dir = new Vector3()
      .copy(controls.target)
      .sub(camera.position)
      .normalize();
    const dist = camera.position.distanceTo(controls.target);
    const step = Math.max(dist * 0.15, 0.05);
    if (dist + step < controls.maxDistance) {
      camera.position.addScaledVector(dir, -step);
      controls.update();
      const newDist = dist + step;
      const nextStep = Math.max(newDist * 0.15, 0.05);
      if (newDist + nextStep >= controls.maxDistance) _triggerJelly();
      return true;
    }
    _triggerJelly();
    return false;
  }

  function canZoomIn(): boolean {
    if (!controls) return false;
    const dist = camera.position.distanceTo(controls.target);
    const step = Math.max(dist * 0.15, 0.05);
    return dist - step > controls.minDistance;
  }

  function canZoomOut(): boolean {
    if (!controls) return false;
    const dist = camera.position.distanceTo(controls.target);
    const step = Math.max(dist * 0.15, 0.05);
    return dist + step < controls.maxDistance;
  }

  function rotateLeft(angle = Math.PI / 8) {
    controls?.rotateLeft(angle);
    controls?.update();
  }
  function rotateRight(angle = Math.PI / 8) {
    rotateLeft(-angle);
  }

  function initAnimation(object: Object3D) {
    const clips = object.animations;
    if (!clips || clips.length === 0) {
      mixer = null;
      _animNames.value = [];
      _currentAnimName.value = "";
      return;
    }
    _animNames.value = clips.map(
      (c) => c.name || "动作 " + (clips.indexOf(c) + 1),
    );
    mixer = new AnimationMixer(object);
    const action = mixer.clipAction(clips[0]);
    action.play();
    _currentClipIdx = 0;
    _currentAnimName.value = _animNames.value[0];
  }

  function stopAnimation() {
    if (mixer) {
      mixer.stopAllAction();
      mixer = null;
    }
    _currentClipIdx = -1;
    _currentAnimName.value = "";
  }

  // ── Reactive animation state (for UI feedback) ──
  const _animNames = shallowRef<string[]>([]);
  const _currentAnimName = shallowRef("");

  function getAnimationNames(): string[] {
    return _animNames.value;
  }
  function getCurrentAnimationName(): string {
    return _currentAnimName.value;
  }

  /**
   * Toggle to next animation clip with cross-fade transition (4.5).
   * Cycles through all clips, wrapping around.
   */
  function toggleAnimation(): boolean {
    if (!mixer) return false;
    const root = mixer.getRoot();
    if (!("animations" in root)) return false;
    const clips = (root as Object3D).animations;
    if (!clips || clips.length === 0) return false;

    const currentIdx =
      typeof _currentClipIdx === "number" ? _currentClipIdx : -1;
    const nextIdx = (currentIdx + 1) % clips.length;

    const nextAction = mixer.clipAction(clips[nextIdx]);
    nextAction.reset();

    if (currentIdx >= 0 && currentIdx < clips.length) {
      // Cross-fade from current to next over 0.3s
      const prevAction = mixer.clipAction(clips[currentIdx]);
      prevAction.fadeOut(0.3);
    }
    nextAction.fadeIn(0.3);
    nextAction.play();

    _currentClipIdx = nextIdx;
    _currentAnimName.value = _animNames.value[nextIdx] || "";
    return true;
  }

  let _currentClipIdx: number | undefined;

  // ── Raycaster click interaction (4.4) ──
  const raycaster = new Raycaster();
  const _pointer = new Vector2();
  let _clickTarget: Object3D | null = null;
  let _onModelClick: (() => void) | null = null;

  function setClickTarget(target: Object3D | null) {
    _clickTarget = target;
  }

  function setOnModelClick(callback: () => void) {
    _onModelClick = callback;
  }

  /** Random click actions */
  function triggerRandomAction() {
    const actions = ["jelly", "cycleAnim", "spinBurst"] as const;
    const pick = actions[Math.floor(Math.random() * actions.length)];
    switch (pick) {
      case "jelly":
        _triggerJelly();
        break;
      case "cycleAnim":
        toggleAnimation();
        break;
      case "spinBurst":
        if (_turntable && !_isSpinning) {
          // Brief rotation burst
          _turntableAngle += 0.5;
          _turntable.rotation.y = _turntableAngle;
        }
        _triggerJelly();
        break;
    }
  }

  function init() {
    const el = container.value;
    if (!el) return;

    const w = el.clientWidth;
    const h = el.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    el.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.85, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = true;
    controls.zoomSpeed = 1.2;
    controls.enablePan = true;
    controls.panSpeed = 0.3;
    controls.minDistance = 0.4;
    controls.maxDistance = 6;
    controls.maxPolarAngle = Math.PI / 2.2;

    // ── Canvas click → raycast against model ──
    function _handleCanvasClick(event: MouseEvent) {
      if (!_clickTarget) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const intersects = raycaster.intersectObjects(
        _clickTarget.children,
        true,
      );
      if (intersects.length > 0) {
        _onModelClick?.();
      }
    }
    renderer.domElement.addEventListener("click", _handleCanvasClick);

    let lastW = w;
    let lastH = h;
    let resizeRaf: number | null = null;

    function animate() {
      animationId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      mixer?.update(delta);

      const el = container.value;
      if (el) {
        const cw = el.clientWidth;
        const ch = el.clientHeight;
        if (cw !== lastW || ch !== lastH) {
          lastW = cw;
          lastH = ch;
          camera.aspect = cw / ch;
          camera.updateProjectionMatrix();
          renderer.domElement.style.width = cw + "px";
          renderer.domElement.style.height = ch + "px";
          if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
          resizeRaf = requestAnimationFrame(() => {
            resizeRaf = null;
            if (cw > 0 && ch > 0) {
              renderer.setSize(cw, ch);
              controls?.update();
              renderer.render(scene, camera);
            }
          });
        }
      }

      // Jelly bounce
      if (controls) {
        const dist = camera.position.distanceTo(controls.target);
        const eps = controls.minDistance * 0.02;
        const isAtMin = dist <= controls.minDistance + eps;
        const isAtMax = dist >= controls.maxDistance - eps;
        const isNear = isAtMin || isAtMax;
        if (isNear && !_wasNearLimit) _jellyStart = clock.getElapsedTime();
        _wasNearLimit = isNear;
      }

      if (_jellyStart > 0 && _bounceModel) {
        const elapsed = clock.getElapsedTime() - _jellyStart;
        if (elapsed < 0.6) {
          const fadeIn = 1 - Math.exp(-elapsed * 12);
          const decay = Math.exp(-elapsed * 5);
          const s = 1 - Math.sin(elapsed * 18) * 0.05 * fadeIn * decay;
          _bounceModel.scale.set(s, s, s);
        } else {
          _jellyStart = -1;
          _bounceModel.scale.copy(_originalScale);
        }
      }

      // ── Turntable ──
      if (_turntable) {
        if (_isSpinning) {
          _turntableAngle += delta * _turntableSpeed;
          _turntable.rotation.y = _turntableAngle;
        }
      }

      controls?.update();
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
    };
  }

  function dispose() {
    if (animationId !== null) cancelAnimationFrame(animationId);
    controls?.dispose();
    renderer.dispose();
    const el = container.value;
    if (el && renderer.domElement.parentElement === el) {
      el.removeChild(renderer.domElement);
    }
  }

  function resetCamera() {
    if (_lastFrame) {
      const { center, offset } = _lastFrame;
      camera.position.set(center.x + 0.3, center.y + 0.2, center.z + offset);
      controls?.target.copy(center);
      controls?.update();
    }
  }

  function setAutoRotate(on: boolean) {
    if (controls) controls.autoRotate = on;
  }
  function getAutoRotate(): boolean {
    return controls?.autoRotate ?? false;
  }

  return {
    scene,
    camera,
    renderer,
    init,
    dispose,
    autoFrame,
    resetCamera,
    setAutoRotate,
    getAutoRotate,
    zoomIn,
    zoomOut,
    canZoomIn,
    canZoomOut,
    rotateLeft,
    rotateRight,
    initAnimation,
    stopAnimation,
    toggleAnimation,
    getAnimationNames,
    getCurrentAnimationName,
    setBounceModel,
    alignToFloor,
    initProceduralAnimation,
    createTurntable,
    setModelRef,
    setTurntableSpeed,
    getTurntableSpeed,
    setTurntableSpinning,
    isTurntableSpinning,
    setClickTarget,
    setOnModelClick,
    triggerRandomAction,
  };
}
