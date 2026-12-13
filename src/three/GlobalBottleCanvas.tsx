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
}

/**
 * Single Persistent WebGL Canvas (<GlobalBottleCanvas>)
 * Powers BOTH:
 *   1. The Lumina 400vh Sticky 3D Stage (floating JAGS & HARIS bottle + orbiting 3D editorial
 *      photography gallery + floating sunlit gold motes + magnetic cap levitation)
 *   2. The 360-degree Interactive Bottle Inspector Modal (studio pedestal inspection)
 */
export function GlobalBottleCanvas({
  activePerfume,
  revealed,
  choreographyRef,
  orbitRef,
  interactiveMode,
  resetSignal,
}: GlobalBottleCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    const knurlNormal = textureLoader.load('/textures/swiss_knurl_normal.png');
    knurlNormal.wrapS = THREE.RepeatWrapping;
    knurlNormal.wrapT = THREE.ClampToEdgeWrapping;
    knurlNormal.repeat.set(2.0, 1.0);

    const knurlRoughness = textureLoader.load('/textures/swiss_knurl_roughness.png');
    knurlRoughness.wrapS = THREE.RepeatWrapping;
    knurlRoughness.wrapT = THREE.ClampToEdgeWrapping;
    knurlRoughness.repeat.set(2.0, 1.0);

    const frostNormal = textureLoader.load('/textures/satin_frost_normal.png');
    frostNormal.wrapS = THREE.RepeatWrapping;
    frostNormal.wrapT = THREE.RepeatWrapping;
    frostNormal.repeat.set(8.0, 8.0);

    const frostRoughness = textureLoader.load('/textures/satin_frost_roughness.png');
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

    const keyLight = new THREE.DirectionalLight(0xfff9ee, 2.2);
    keyLight.position.set(-5.5, 11.0, 9.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf2f6ff, 1.3);
    fillLight.position.set(7.5, 6.5, 8.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffdfaa, 1.9);
    rimLight.position.set(0.0, 5.5, -10.0);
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

    let lastTime = performance.now();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const choreo = choreographyRef.current;
      const isModal = modeRef.current === 'modal';
      const isMobile = window.innerWidth < 1024;
      const isRevealed = revealedRef.current || prefersReducedMotion;

      const desiredPosX = isModal ? (isMobile ? 0 : -2.25) : choreo.posX;
      const desiredPosY = isModal
        ? isMobile
          ? 2.2
          : 0.08
        : isRevealed
        ? choreo.posY
        : choreo.posY - 1.1;
      const desiredCamDist = isModal
        ? isMobile
          ? 30.8
          : 27.6
        : isRevealed
        ? orbitRef.current.presetCamDist ?? choreo.cameraDist
        : choreo.cameraDist + 2.8;
      const desiredLookY = isModal ? 5.05 : orbitRef.current.presetLookY;
      const desiredCapLift = isModal
        ? orbitRef.current.manualCapLift
        : !isRevealed
        ? 0.72
        : Math.max(choreo.capLift, orbitRef.current.manualCapLift);
      const desiredOpacity = isModal
        ? 1
        : isMobile || modeRef.current === 'hidden'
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

      // Always sunlit Lumina porcelain lighting (never turns dark black!)
      assembly.opticalUniforms.uIsDarkTheme.value = 0.0;
      assembly.outerRimUniforms.uIsDarkTheme.value = 0.0;
      assembly.plinthUniforms.uIsDarkTheme.value = 0.0;
      // Weightless floating bottle on the 400vh Lumina stage; marble pedestal in 3D Modal
      assembly.plinthGroup.visible = isModal;
      assembly.shadowMat.opacity = isModal ? 0.36 : 0.28;
      assembly.causticMat.opacity = isModal ? 0.34 : 0.26;

      const timeSec = prefersReducedMotion ? 0 : now * 0.001;
      pointerLightRef.current.currX +=
        (pointerLightRef.current.targetX - pointerLightRef.current.currX) * 0.06;
      pointerLightRef.current.currY +=
        (pointerLightRef.current.targetY - pointerLightRef.current.currY) * 0.06;

      const px = pointerLightRef.current.currX;
      const py = pointerLightRef.current.currY;

      backdrop.moteUniforms.uTime.value = timeSec;
      backdrop.moteUniforms.uIsDark.value = 0.0;
      backdrop.moteUniforms.uOpacity.value = isModal ? 0.75 : currOpacity;
      backdrop.moteUniforms.uPointer.value.set(px, py);
      backdrop.moteUniforms.uStageOffsetX.value = currPosX;

      orbitingGallery.update(
        prefersReducedMotion ? 0 : currScrollProgress,
        timeSec,
        px,
        py,
        !isModal && !isMobile
      );

      keyLight.position.set(-5.5 + px * 3.5, 11.0 + py * 2.0, 9.5);
      assembly.opticalUniforms.uKeyDir.value
        .set(-0.55 + px * 0.28, 0.58 + py * 0.18, 0.62)
        .normalize();
      assembly.plinthUniforms.uKeyDir.value.copy(assembly.opticalUniforms.uKeyDir.value);

      const idleSwayY =
        !orbitRef.current.isDragging && !prefersReducedMotion
          ? Math.sin(timeSec * 0.48) * 0.14
          : 0;
      const floatBobY =
        !isModal && !prefersReducedMotion ? Math.sin(timeSec * 0.9) * 0.09 : 0;

      orbitRef.current.currRotY +=
        (orbitRef.current.targetRotY - orbitRef.current.currRotY) * lerpFactor;
      orbitRef.current.currRotX +=
        (orbitRef.current.targetRotX - orbitRef.current.currRotX) * lerpFactor;

      const totalRotY = orbitRef.current.currRotY + idleSwayY + (isModal ? 0 : choreo.scrollRotY);
      const totalRotX = orbitRef.current.currRotX + (isModal ? 0 : choreo.scrollRotX);

      const capBob =
        !prefersReducedMotion && currCapLift > 0.05
          ? Math.sin(timeSec * 2.0) * 0.055 * Math.min(currCapLift, 1.0)
          : 0;
      assembly.capLiftGroup.position.y = currCapLift + capBob;
      assembly.capLiftGroup.rotation.y = currCapLift * 0.55;

      assembly.stageGroup.position.set(currPosX, currPosY + floatBobY, 0);
      assembly.bottleGroup.rotation.set(totalRotX, totalRotY, 0);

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
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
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

  const zIndexClass = interactiveMode === 'modal' ? 'z-[75]' : 'z-[15] hidden lg:block';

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
