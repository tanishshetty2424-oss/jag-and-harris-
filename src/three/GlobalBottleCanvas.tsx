import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { PerfumeProduct } from '../data/perfumes';
import { getBottleLabelTexture, disposeLabelTextures } from './createLabelTexture';
import { createLuxuryStudioEnvironment } from './createStudioEnvironment';
import { createBottleAssembly } from './createBottleAssembly';
import { createHeroBackdropShader } from './createHeroBackdrop';
import { createOrbitingGallery } from './createOrbitingGallery';

export interface BottleChoreographyState {
  posX: number;
  posY: number;
  scrollRotY: number;
  scrollRotX: number;
  cameraDist: number;
  capLift: number;
  scrollProgress: number;
  opacity: number;
}

export interface BottleOrbitRef {
  isDragging: boolean;
  prevX: number;
  prevY: number;
  targetRotY: number;
  targetRotX: number;
  currRotY: number;
  currRotX: number;
  sloshX: number;
  sloshZ: number;
  sloshVelX: number;
  sloshVelZ: number;
  manualCapLift: number;
  presetCamDist: number | null;
  presetLookY: number;
}

interface GlobalBottleCanvasProps {
  activePerfume: PerfumeProduct;
  revealed: boolean;
  choreographyRef: React.MutableRefObject<BottleChoreographyState>;
  orbitRef: React.MutableRefObject<BottleOrbitRef>;
  interactiveMode: 'stage' | 'modal' | 'hidden';
  resetSignal: number;
  onReady?: () => void;
}

/**
 * Single Persistent WebGL Canvas (<GlobalBottleCanvas>)
 * Powers BOTH:
 *   1. The 100vh Sunlit Stone 3D Hero (floating Jag & Harry's bottle + orbiting 3D editorial
 *      photography gallery + sunlit studio motes + magnetic cap entrance)
 *   2. The 360-degree Interactive Bottle Inspector Modal (studio pedestal inspection)
 */
export function GlobalBottleCanvas({
  activePerfume,
  revealed,
  choreographyRef,
  orbitRef,
  interactiveMode,
  resetSignal,
  onReady,
}: GlobalBottleCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const perfumeRef = useRef<PerfumeProduct>(activePerfume);
  const revealedRef = useRef<boolean>(revealed);
  const modeRef = useRef(interactiveMode);
  const pointerLightRef = useRef({ targetX: 0, targetY: 0, currX: 0, currY: 0 });
  const applyPerfumeRef = useRef<((p: PerfumeProduct) => void) | null>(null);

  useEffect(() => {
    perfumeRef.current = activePerfume;
    applyPerfumeRef.current?.(activePerfume);
    orbitRef.current.sloshVelX += 0.34;
  }, [activePerfume, orbitRef]);

  useEffect(() => {
    if (revealed && !revealedRef.current) {
      orbitRef.current.sloshVelX += 0.34;
      orbitRef.current.sloshVelZ += 0.14;
    }
    revealedRef.current = revealed;
  }, [revealed, orbitRef]);

  useEffect(() => {
    modeRef.current = interactiveMode;
    if (interactiveMode === 'modal') {
      orbitRef.current.targetRotY = 0;
      orbitRef.current.targetRotX = 0.04;
    }
  }, [interactiveMode, orbitRef]);

  useEffect(() => {
    if (resetSignal > 0) {
      orbitRef.current.targetRotY = 0;
      orbitRef.current.targetRotX = 0.02;
      orbitRef.current.manualCapLift = 0;
      orbitRef.current.presetCamDist = null;
      orbitRef.current.presetLookY = 5.05;
      orbitRef.current.sloshVelX += 0.25;
    }
  }, [resetSignal, orbitRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const textureLoader = new THREE.TextureLoader();

    const knurlNormal = textureLoader.load('./textures/swiss_knurl_normal.png');
    knurlNormal.wrapS = THREE.RepeatWrapping;
    knurlNormal.wrapT = THREE.RepeatWrapping;
    knurlNormal.repeat.set(3.8, 1.85);

    const knurlRoughness = textureLoader.load('./textures/swiss_knurl_roughness.png');
    knurlRoughness.wrapS = THREE.RepeatWrapping;
    knurlRoughness.wrapT = THREE.RepeatWrapping;
    knurlRoughness.repeat.set(3.8, 1.85);

    const frostNormal = textureLoader.load('./textures/satin_frost_normal.png');
    frostNormal.wrapS = THREE.RepeatWrapping;
    frostNormal.wrapT = THREE.RepeatWrapping;
    frostNormal.repeat.set(8.0, 8.0);

    const frostRoughness = textureLoader.load('./textures/satin_frost_roughness.png');
    frostRoughness.wrapS = THREE.RepeatWrapping;
    frostRoughness.wrapT = THREE.RepeatWrapping;
    frostRoughness.repeat.set(8.0, 8.0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const studioEnv = createLuxuryStudioEnvironment(renderer);

    const scene = new THREE.Scene();
    scene.environment = studioEnv.envTexture;

    const camera = new THREE.PerspectiveCamera(
      28,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 5.15, 29.0);
    camera.lookAt(0, 5.05, 0);

    const keyLight = new THREE.DirectionalLight(0xfff1d8, 2.95);
    keyLight.position.set(8.6, 12.0, 9.4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe8d7c2, 0.82);
    fillLight.position.set(-7.2, 5.2, 8.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe0b5, 2.35);
    rimLight.position.set(2.4, 6.4, -9.8);
    scene.add(rimLight);

    const backdrop = createHeroBackdropShader();
    scene.add(backdrop.group);

    const orbitingGallery = createOrbitingGallery(textureLoader);
    scene.add(orbitingGallery.group);

    const assembly = createBottleAssembly(
      perfumeRef.current,
      {
        knurlNormal,
        knurlRoughness,
        frostNormal,
        frostRoughness,
        initialLabel: getBottleLabelTexture(perfumeRef.current, textureLoader),
      },
      camera.position
    );
    scene.add(assembly.stageGroup);

    const initialShader = perfumeRef.current.shader;
    const targetColors = {
      targetColor: new THREE.Color(initialShader.targetColor),
      illuminatedColor: new THREE.Color(initialShader.illuminatedColor),
      darkColor: new THREE.Color(initialShader.darkColor),
      deepCore: new THREE.Color(initialShader.deepCore),
      warmBleed: new THREE.Color(initialShader.warmBleed),
      capColor: new THREE.Color(initialShader.capColor),
      capRoughness: initialShader.capRoughness,
      knurlRoughness: initialShader.knurlRoughness,
    };

    applyPerfumeRef.current = (perfume: PerfumeProduct) => {
      targetColors.targetColor.set(perfume.shader.targetColor);
      targetColors.illuminatedColor.set(perfume.shader.illuminatedColor);
      targetColors.darkColor.set(perfume.shader.darkColor);
      targetColors.deepCore.set(perfume.shader.deepCore);
      targetColors.warmBleed.set(perfume.shader.warmBleed);
      targetColors.capColor.set(perfume.shader.capColor);
      targetColors.capRoughness = perfume.shader.capRoughness;
      targetColors.knurlRoughness = perfume.shader.knurlRoughness;

      const nextLabel = getBottleLabelTexture(perfume, textureLoader);
      assembly.labelMat.map = nextLabel;
      assembly.labelMat.emissiveMap = nextLabel;
      assembly.labelMat.needsUpdate = true;
      assembly.updateCaustic(
        perfume.shader.causticRgbaInner,
        perfume.shader.causticRgbaMid,
        false
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerLightRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerLightRef.current.targetY = -((e.clientY / window.innerHeight) * 2 - 1);

      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.prevX;
      const dy = e.clientY - orbitRef.current.prevY;
      orbitRef.current.prevX = e.clientX;
      orbitRef.current.prevY = e.clientY;

      orbitRef.current.targetRotY += dx * 0.0085;
      orbitRef.current.targetRotX = Math.max(
        -0.46,
        Math.min(0.46, orbitRef.current.targetRotX + dy * 0.0055)
      );

      if (!prefersReducedMotion) {
        orbitRef.current.sloshVelX += dx * 0.0022;
        orbitRef.current.sloshVelZ += dy * 0.0018;
      }
    };

    const onPointerUp = () => {
      orbitRef.current.isDragging = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const pr = Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h);
      backdrop.moteUniforms.uPixelRatio.value = pr;
    };
    window.addEventListener('resize', onResize);

    let lastScrollY = window.scrollY;
    const onScrollSlosh = () => {
      const currScrollY = window.scrollY;
      const dy = currScrollY - lastScrollY;
      lastScrollY = currScrollY;
      if (!prefersReducedMotion && Math.abs(dy) > 1) {
        orbitRef.current.sloshVelZ += Math.max(-0.32, Math.min(0.32, dy * 0.0022));
        orbitRef.current.sloshVelX += Math.max(-0.22, Math.min(0.22, dy * 0.0014));
      }
    };
    window.addEventListener('scroll', onScrollSlosh, { passive: true });

    let currPosX = choreographyRef.current.posX;
    let currPosY = prefersReducedMotion
      ? choreographyRef.current.posY
      : choreographyRef.current.posY - 1.1;
    let currCamDist = prefersReducedMotion
      ? choreographyRef.current.cameraDist
      : choreographyRef.current.cameraDist + 2.8;
    let currLookY = 5.05;
    let currCapLift = prefersReducedMotion ? 0 : 0.72;
    let currOpacity = choreographyRef.current.opacity;
    let currScrollProgress = 0;
    let currHoverGlow = 0;

    let lastTime = performance.now();
    let rafId = 0;
    let renderedFrames = 0;
    let didSignalReady = false;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const choreo = choreographyRef.current;
      const isModal = modeRef.current === 'modal';
      const vw = window.innerWidth;
      const vh = Math.max(window.innerHeight, 1);
      const aspect = vw / vh;
      const isMobile = vw < 1024;
      const isRevealed = revealedRef.current || prefersReducedMotion;

      // Continuous aspect-aware responsive framing:
      //   Desktop (>= 1024px): keeps exact studio framing at <= 16:9, and compensates for CSS
      //   object-cover vertical cropping on wider laptop/ultrawide windows so the bottle stays
      //   physically grounded right on hero-stone-stage.jpg's travertine rock contact shadow.
      //   Mobile & Tablet (< 1024px): exact inverse perspective projection locking the 3D bottle's
      //   frosted glass foot & real contact shadow flush onto the 66.5% sunlit travertine rock plateau.
      const portraitFactor = Math.max(0, Math.min(1, (1.12 - aspect) / 0.66));
      const responsiveCamDist = isMobile
        ? choreo.cameraDist + portraitFactor * 13.4
        : choreo.cameraDist;
      const tanHalfFov = 0.249328; // tan(28deg / 2)
      const mobileTargetCenterScreenY = 0.660;
      const scrollDeltaY = choreo.posY - -0.28;
      const mobileAnchoredPosY =
        orbitRef.current.presetLookY -
        (mobileTargetCenterScreenY - 0.5) * 2 * responsiveCamDist * tanHalfFov +
        scrollDeltaY;
      const heroImgAspect = 1344 / 756; // Natural 16:9 ratio of hero-stone-stage.jpg
      const baseDesktopRockY = 0.772;
      const desktopRockDrift =
        aspect > heroImgAspect
          ? (baseDesktopRockY - 0.5) * (Math.min(aspect, 2.28) / heroImgAspect - 1)
          : 0;
      const desktopAnchoredPosY =
        choreo.posY - desktopRockDrift * 2 * responsiveCamDist * tanHalfFov;
      const responsivePosY = isMobile ? mobileAnchoredPosY : desktopAnchoredPosY;

      const desiredPosX = isModal ? (isMobile ? 0 : -2.25) : choreo.posX;
      const desiredPosY = isModal
        ? isMobile
          ? 2.2
          : 0.08
        : isRevealed
        ? responsivePosY
        : responsivePosY - 1.1;
      const desiredCamDist = isModal
        ? isMobile
          ? 30.8
          : 27.6
        : isRevealed
        ? orbitRef.current.presetCamDist ?? responsiveCamDist
        : responsiveCamDist + 2.8;
      const desiredLookY = isModal ? 5.05 : orbitRef.current.presetLookY;
      const desiredCapLift = isModal
        ? orbitRef.current.manualCapLift
        : !isRevealed
        ? 0.72
        : Math.max(choreo.capLift, orbitRef.current.manualCapLift);
      const desiredOpacity = isModal
        ? 1
        : modeRef.current === 'hidden'
        ? 0
        : choreo.opacity;

      const lerpFactor = prefersReducedMotion ? 1.0 : 0.072;
      currPosX += (desiredPosX - currPosX) * lerpFactor;
      currPosY += (desiredPosY - currPosY) * lerpFactor;
      currCamDist += (desiredCamDist - currCamDist) * lerpFactor;
      currLookY += (desiredLookY - currLookY) * lerpFactor;
      currCapLift += (desiredCapLift - currCapLift) * (prefersReducedMotion ? 1.0 : 0.068);
      currOpacity += (desiredOpacity - currOpacity) * 0.14;
      currScrollProgress += (choreo.scrollProgress - currScrollProgress) * lerpFactor;

      if (containerRef.current) {
        containerRef.current.style.opacity = currOpacity.toFixed(3);
        containerRef.current.style.visibility = currOpacity < 0.015 ? 'hidden' : 'visible';
      }

      if (currOpacity < 0.015) return;

      // Warm sunlit stone stage calibration: rich grounded shadow + burgundy caustic glow on rock
      assembly.opticalUniforms.uIsDarkTheme.value = isModal ? 0.0 : 0.36;
      assembly.outerRimUniforms.uIsDarkTheme.value = isModal ? 0.0 : 0.36;
      assembly.plinthUniforms.uIsDarkTheme.value = 0.0;
      // On Hero stage, bottle rests directly on the photographic rugged chiseled travertine rock
      assembly.plinthGroup.visible = isModal;
      assembly.shadowMat.opacity = isModal ? 0.38 : 0.90;
      assembly.causticMat.opacity = isModal ? 0.34 : 0.78;

      const timeSec = prefersReducedMotion ? 0 : now * 0.001;
      pointerLightRef.current.currX +=
        (pointerLightRef.current.targetX - pointerLightRef.current.currX) * 0.06;
      pointerLightRef.current.currY +=
        (pointerLightRef.current.targetY - pointerLightRef.current.currY) * 0.06;

      const px = pointerLightRef.current.currX;
      const py = pointerLightRef.current.currY;

      // Gentle hover tilt & warm rim/refraction glow when pointer hovers over centered Hero bottle
      const rawHover =
        !isModal &&
        !isMobile &&
        currScrollProgress < 0.22 &&
        Math.abs(pointerLightRef.current.targetX) < 0.21 &&
        pointerLightRef.current.targetY > -0.62 &&
        pointerLightRef.current.targetY < 0.48
          ? 1
          : 0;
      currHoverGlow += (rawHover - currHoverGlow) * (prefersReducedMotion ? 1.0 : 0.075);
      assembly.opticalUniforms.uHoverGlow.value = currHoverGlow;
      assembly.outerRimUniforms.uHoverGlow.value = currHoverGlow;
      rimLight.intensity = 2.1 + currHoverGlow * 1.1;

      // Keep Hero Act I subtle air motes clean; zero 3D floating particles during scroll Beats 2-4
      const scrollMoteFade = Math.max(0, 1 - currScrollProgress * 8.0);
      backdrop.moteUniforms.uTime.value = timeSec;
      backdrop.moteUniforms.uIsDark.value = isModal ? 0.0 : 0.85;
      backdrop.moteUniforms.uOpacity.value = isModal ? 0.75 : currOpacity * scrollMoteFade;
      backdrop.moteUniforms.uPointer.value.set(px, py);
      backdrop.moteUniforms.uStageOffsetX.value = currPosX;

      orbitingGallery.update(
        prefersReducedMotion ? 0 : currScrollProgress,
        timeSec,
        px,
        py,
        !isModal,
        aspect,
        currPosY + 0.28
      );

      // Diagonal golden sunlight key from upper-right matching the hero stone wall shafts
      keyLight.position.set(6.8 + px * 3.2, 11.5 + py * 1.8, 9.2);
      assembly.opticalUniforms.uKeyDir.value
        .set(0.56 + px * 0.24, 0.62 + py * 0.16, 0.56)
        .normalize();
      assembly.plinthUniforms.uKeyDir.value.copy(assembly.opticalUniforms.uKeyDir.value);

      const idleSwayY =
        !orbitRef.current.isDragging && !prefersReducedMotion
          ? Math.sin(timeSec * 0.44) * 0.08
          : 0;
      // Subtle pointer-reactive bottle tilt (intensifies gently when hovering directly over the bottle)
      const hoverTiltY = !isModal && !prefersReducedMotion ? px * (0.10 + currHoverGlow * 0.15) : 0;
      const hoverTiltX = !isModal && !prefersReducedMotion ? py * -(0.048 + currHoverGlow * 0.065) : 0;
      const hoverTiltZ = !isModal && !prefersReducedMotion ? px * -(0.025 * currHoverGlow) : 0;
      const hoverScale = !isModal && !prefersReducedMotion ? 1 + currHoverGlow * 0.012 : 1;
      const floatBobY =
        !isModal && !prefersReducedMotion && currScrollProgress > 0.12
          ? Math.sin(timeSec * 0.9) * 0.08 * Math.min(currScrollProgress * 3, 1)
          : 0;

      orbitRef.current.currRotY +=
        (orbitRef.current.targetRotY - orbitRef.current.currRotY) * lerpFactor;
      orbitRef.current.currRotX +=
        (orbitRef.current.targetRotX - orbitRef.current.currRotX) * lerpFactor;

      const totalRotY =
        orbitRef.current.currRotY + idleSwayY + hoverTiltY + (isModal ? 0 : choreo.scrollRotY);
      const totalRotX =
        orbitRef.current.currRotX + hoverTiltX + (isModal ? 0 : choreo.scrollRotX);

      const capBob =
        !prefersReducedMotion && currCapLift > 0.05
          ? Math.sin(timeSec * 2.0) * 0.055 * Math.min(currCapLift, 1.0)
          : 0;
      assembly.capLiftGroup.position.y = currCapLift + capBob;
      assembly.capLiftGroup.rotation.y = currCapLift * 0.55;

      assembly.stageGroup.position.set(currPosX, currPosY + floatBobY, 0);
      assembly.bottleGroup.rotation.set(totalRotX, totalRotY, hoverTiltZ);
      assembly.bottleGroup.scale.setScalar(hoverScale);

      camera.position.set(0, currLookY + 0.1, currCamDist);
      camera.lookAt(0, currLookY, 0);
      assembly.opticalUniforms.uCameraPos.value.copy(camera.position);
      assembly.outerRimUniforms.uCameraPos.value.copy(camera.position);
      assembly.plinthUniforms.uCameraPos.value.copy(camera.position);

      if (!prefersReducedMotion) {
        const springK = 26.0;
        const damping = 3.8;
        orbitRef.current.sloshVelX +=
          (-springK * orbitRef.current.sloshX - damping * orbitRef.current.sloshVelX) * dt;
        orbitRef.current.sloshVelZ +=
          (-springK * orbitRef.current.sloshZ - damping * orbitRef.current.sloshVelZ) * dt;
        orbitRef.current.sloshX += orbitRef.current.sloshVelX * dt;
        orbitRef.current.sloshZ += orbitRef.current.sloshVelZ * dt;
      } else {
        orbitRef.current.sloshX = 0;
        orbitRef.current.sloshZ = 0;
      }

      assembly.opticalUniforms.uSloshX.value = orbitRef.current.sloshX;
      assembly.opticalUniforms.uSloshZ.value = orbitRef.current.sloshZ;

      const colorLerp = prefersReducedMotion ? 1.0 : 0.08;
      assembly.opticalUniforms.uTargetColor.value.lerp(targetColors.targetColor, colorLerp);
      assembly.plinthUniforms.uAccentColor.value.copy(assembly.opticalUniforms.uTargetColor.value);
      assembly.opticalUniforms.uIlluminatedColor.value.lerp(
        targetColors.illuminatedColor,
        colorLerp
      );
      assembly.opticalUniforms.uDarkColor.value.lerp(targetColors.darkColor, colorLerp);
      assembly.opticalUniforms.uDeepCore.value.lerp(targetColors.deepCore, colorLerp);
      assembly.opticalUniforms.uWarmBleed.value.lerp(targetColors.warmBleed, colorLerp);
      assembly.capSmoothMat.color.lerp(targetColors.capColor, colorLerp);
      assembly.knurlMat.color.lerp(targetColors.capColor, colorLerp);
      assembly.capSmoothMat.roughness +=
        (targetColors.capRoughness - assembly.capSmoothMat.roughness) * colorLerp;
      assembly.knurlMat.roughness +=
        (targetColors.knurlRoughness - assembly.knurlMat.roughness) * colorLerp;

      renderer.render(scene, camera);

      if (!didSignalReady) {
        renderedFrames += 1;
        if (renderedFrames >= 2) {
          didSignalReady = true;
          onReadyRef.current?.();
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScrollSlosh);

      orbitingGallery.dispose();
      backdrop.dispose();
      assembly.dispose();
      studioEnv.dispose();
      knurlNormal.dispose();
      knurlRoughness.dispose();
      frostNormal.dispose();
      frostRoughness.dispose();
      disposeLabelTextures();
      renderer.dispose();
    };
  }, [choreographyRef, orbitRef]);

  const zIndexClass = interactiveMode === 'modal' ? 'z-[75]' : 'z-[15]';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none ${zIndexClass}`}
      style={{ transition: 'opacity 180ms ease-out' }}
    >
      <canvas ref={canvasRef} className="w-full h-full block pointer-events-none" />
    </div>
  );
}

export default GlobalBottleCanvas;
