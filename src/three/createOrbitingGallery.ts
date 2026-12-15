import * as THREE from 'three';

export interface OrbitingGalleryHandles {
  group: THREE.Group;
  update: (
    scrollProgress: number,
    timeSec: number,
    pointerX: number,
    pointerY: number,
    visible: boolean,
    viewportAspect?: number,
    stageYOffset?: number
  ) => void;
  dispose: () => void;
}

interface StoryCardSpec {
  url: string;
  width: number;
  height: number;
  // Exact reference hero arrangement flanking & layered behind the centered 3D bottle
  heroPos: [number, number, number];
  heroRotZ: number;
  // Smooth outward scatter as user scrolls through Beats 2 -> 4
  scatterOffset: [number, number, number];
  parallaxDepth: number;
  orbitSpeed: number;
  phase: number;
}

const STORY_CARDS: StoryCardSpec[] = [
  // 1. Upper-Left: Warm sepia chiaroscuro Muse portrait (behind Rose Petals)
  {
    url: './images/story-muse.jpg',
    width: 3.36,
    height: 4.26,
    heroPos: [-4.12, 5.12, -2.05],
    heroRotZ: -0.185,
    scatterOffset: [-9.8, 5.2, -3.2],
    parallaxDepth: 0.38,
    orbitSpeed: 0.30,
    phase: 0.4,
  },
  // 2. Mid-Left Foreground: Macro deep-crimson velvety rose petals (overlapping Muse & Wood)
  {
    url: './images/story-rose-macro.jpg',
    width: 2.94,
    height: 2.54,
    heroPos: [-5.48, 3.16, -1.25],
    heroRotZ: -0.175,
    scatterOffset: [-9.6, -4.4, 0.8],
    parallaxDepth: 0.58,
    orbitSpeed: 0.36,
    phase: 1.8,
  },
  // 3. Lower-Left Background: Smooth directional dark walnut/oud wood grain (tucked behind Rose)
  {
    url: './images/story-oud-wood.jpg',
    width: 3.04,
    height: 2.64,
    heroPos: [-3.54, 1.80, -2.42],
    heroRotZ: 0.135,
    scatterOffset: [-8.2, -5.2, 1.1],
    parallaxDepth: 0.30,
    orbitSpeed: 0.33,
    phase: 3.1,
  },
  // 4. Upper-Right Foreground: Single ornate carved sandstone arched passage
  {
    url: './images/story-archway.jpg',
    width: 3.14,
    height: 3.96,
    heroPos: [4.16, 5.22, -1.35],
    heroRotZ: 0.19,
    scatterOffset: [8.8, 4.6, -1.8],
    parallaxDepth: 0.54,
    orbitSpeed: 0.32,
    phase: 4.4,
  },
  // 5. Lower-Right Background: Darker moody charcoal-sepia desert dunes (tucked behind Archway)
  {
    url: './images/story-dunes.jpg',
    width: 3.16,
    height: 2.74,
    heroPos: [3.72, 2.22, -2.18],
    heroRotZ: -0.135,
    scatterOffset: [8.8, -4.4, 0.9],
    parallaxDepth: 0.32,
    orbitSpeed: 0.28,
    phase: 5.5,
  },
];

/**
 * Generates a realistic soft Gaussian-feathered rectangular drop-shadow texture
 * so editorial cards cast natural studio shadows onto the warm plaster wall & underlying prints.
 */
function createSoftCardShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.shadowColor = 'rgba(18, 10, 5, 0.90)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = 'rgba(18, 10, 5, 0.74)';
    const pad = 58;
    ctx.fillRect(pad, pad, size - pad * 2, size - pad * 2);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const SUNLIT_PRINT_VERTEX = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// Shared studio lighting & real 3D bottle-proximity shadow shader so all 5 archival prints
// & thin paper borders live physically inside the sunlit plaster studio room (zero flat stickers!)
const SUNLIT_PRINT_FRAGMENT = `
  uniform sampler2D uMap;
  uniform vec3 uBaseColor;
  uniform float uUseMap;
  uniform float uOpacity;
  uniform float uBottleShadowStrength;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec3 col = uUseMap > 0.5 ? texture2D(uMap, vUv).rgb : uBaseColor;

    // 1. Unified upper-right diagonal studio window light falloff across the collage
    float rightSun = smoothstep(-5.8, 5.2, vWorldPos.x * 0.78 + vWorldPos.y * 0.42);
    // Subtle diagonal sunbeam ribbons matching the plaster wall shafts
    float diagPerp = vWorldPos.x * 0.42 + vWorldPos.y * 0.55;
    float sunShaft = exp(-pow((diagPerp - 4.1) / 1.15, 2.0)) * 0.65
                   + exp(-pow((diagPerp - 6.3) / 1.25, 2.0)) * 0.85;
    float rightEnv = smoothstep(-0.5, 4.5, vWorldPos.x);
    vec3 roomTint = mix(vec3(0.91, 0.88, 0.85), vec3(1.04, 1.01, 0.96), rightSun);
    col *= roomTint;
    col += vec3(0.11, 0.095, 0.075) * sunShaft * rightEnv;

    // 2. Real 3D bottle proximity shadow cast downward-left onto prints tucked directly behind bottle!
    float bx = max(0.0, abs(vWorldPos.x + 0.36) - 1.98);
    float by = max(0.0, abs(vWorldPos.y - 4.25) - 4.55);
    float bottleAO = exp(-(bx * bx * 0.85 + by * by * 0.42)) * uBottleShadowStrength;
    // Also subtle contact shadow right along the bottle's right edge where Dunes tucks behind
    float rx = max(0.0, abs(vWorldPos.x - 1.92) - 0.55);
    float rightAO = exp(-(rx * rx * 1.4 + by * by * 0.42)) * 0.48 * uBottleShadowStrength;
    float totalAO = clamp(bottleAO * 0.44 + rightAO * 0.30, 0.0, 0.54);
    col *= (1.0 - totalAO);

    // 3. Subtle warm archival print tone harmonization
    col = mix(col, col * vec3(1.02, 0.99, 0.95), 0.35);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

/**
 * Five Story-Driven Archival Editorial Print Cards (Warm Sepia Muse, Crimson Velvet Rose Petals,
 * Smooth Directional Wood Grain, Ornate Arched Passage, Moody Twilight Dunes) rendered with
 * unified diagonal studio lighting, real bottle-proximity ambient shadows, thin warm-parchment
 * paper borders, and soft realistic feathered cast shadows behind the live 3D bottle.
 */
export function createOrbitingGallery(loader: THREE.TextureLoader): OrbitingGalleryHandles {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const cards: Array<{ pivot: THREE.Group; spec: StoryCardSpec }> = [];
  const printUniforms: Array<Record<string, THREE.IUniform>> = [];

  const dummyWhiteTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  dummyWhiteTex.needsUpdate = true;
  texs.push(dummyWhiteTex);

  const borderUniforms: Record<string, THREE.IUniform> = {
    uMap: { value: dummyWhiteTex },
    // Pass raw sRGB values directly since ShaderMaterial outputs sRGB without colorspace transform
    uBaseColor: { value: new THREE.Vector3(0.90, 0.855, 0.796) },
    uUseMap: { value: 0.0 },
    uOpacity: { value: 0.94 },
    uBottleShadowStrength: { value: 1.0 },
  };
  const borderMat = new THREE.ShaderMaterial({
    uniforms: borderUniforms,
    vertexShader: SUNLIT_PRINT_VERTEX,
    fragmentShader: SUNLIT_PRINT_FRAGMENT,
    transparent: true,
    side: THREE.DoubleSide,
  });
  mats.push(borderMat);
  printUniforms.push(borderUniforms);

  const softShadowTex = createSoftCardShadowTexture();
  texs.push(softShadowTex);

  const shadowMat = new THREE.MeshBasicMaterial({
    map: softShadowTex,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  mats.push(shadowMat);

  for (const spec of STORY_CARDS) {
    const pivot = new THREE.Group();
    pivot.position.set(spec.heroPos[0], spec.heroPos[1], spec.heroPos[2]);
    pivot.rotation.z = spec.heroRotZ;

    // Wide, soft realistic feathered drop shadow cast down-left away from upper-right sunlight
    const shadowGeo = new THREE.PlaneGeometry(spec.width * 1.62, spec.height * 1.62);
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(-0.28, -0.34, -0.065);
    shadowMesh.renderOrder = -6;
    pivot.add(shadowMesh);
    geos.push(shadowGeo);

    // Subtle thin warm-parchment archival print border (shaded by same room light & bottle AO!)
    const borderGeo = new THREE.PlaneGeometry(spec.width + 0.056, spec.height + 0.056);
    const borderMesh = new THREE.Mesh(borderGeo, borderMat);
    borderMesh.position.set(0, 0, -0.015);
    borderMesh.renderOrder = -4;
    pivot.add(borderMesh);
    geos.push(borderGeo);

    // High-resolution story photograph plane with sunlit studio lighting & bottle AO
    const tex = loader.load(spec.url);
    // Keep NoColorSpace so sRGB photo gamma passes cleanly through custom ShaderMaterial without double darkening
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = 8;
    texs.push(tex);

    const cardUniforms: Record<string, THREE.IUniform> = {
      uMap: { value: tex },
      uBaseColor: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
      uUseMap: { value: 1.0 },
      uOpacity: { value: 0.99 },
      uBottleShadowStrength: { value: 1.0 },
    };
    const photoGeo = new THREE.PlaneGeometry(spec.width, spec.height);
    const photoMat = new THREE.ShaderMaterial({
      uniforms: cardUniforms,
      vertexShader: SUNLIT_PRINT_VERTEX,
      fragmentShader: SUNLIT_PRINT_FRAGMENT,
      transparent: true,
      side: THREE.DoubleSide,
    });
    geos.push(photoGeo);
    mats.push(photoMat);
    printUniforms.push(cardUniforms);

    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.renderOrder = -3;
    pivot.add(photoMesh);

    group.add(pivot);
    cards.push({ pivot, spec });
  }

  const update = (
    scrollProgress: number,
    timeSec: number,
    pointerX: number,
    pointerY: number,
    visible: boolean,
    viewportAspect = 1.6,
    stageYOffset = 0
  ) => {
    const p = Math.max(0, Math.min(1, scrollProgress));
    // Fade cards smoothly away as Hero exits
    const cardFade = Math.max(0, Math.min(1, 1 - (p - 0.10) / 0.22));
    group.visible = visible && cardFade > 0.01;
    if (!group.visible) return;

    // On portrait phones/tablets, gently tuck the 5 archival prints inward & track vertical bottle placement
    // while keeping desktop (>= 1.1 aspect) 100% pixel-identical!
    const compact = Math.max(0, Math.min(1, (1.1 - viewportAspect) / 0.65));
    const xSpread = 1 - 0.30 * compact;
    const cardScale = 1 - 0.17 * compact;

    const bottleShadowFade = Math.max(0, 1 - p * 4.5);
    shadowMat.opacity = 0.95 * cardFade;
    for (let j = 0; j < printUniforms.length; j++) {
      printUniforms[j].uOpacity.value = (j === 0 ? 0.94 : 0.99) * cardFade;
      printUniforms[j].uBottleShadowStrength.value = bottleShadowFade;
    }

    const scatterEase = 1 - Math.pow(1 - Math.min(p * 1.8, 1), 2.3);
    const swirlAngle = p * 0.42;

    for (let i = 0; i < cards.length; i++) {
      const { pivot, spec } = cards[i];
      const bobY = Math.sin(timeSec * spec.orbitSpeed + spec.phase) * 0.1;
      const bobX = Math.cos(timeSec * (spec.orbitSpeed * 0.8) + spec.phase) * 0.07;

      const baseX = spec.heroPos[0] * xSpread + spec.scatterOffset[0] * scatterEase;
      const baseY = spec.heroPos[1] + stageYOffset + spec.scatterOffset[1] * scatterEase;
      const baseZ = spec.heroPos[2] + spec.scatterOffset[2] * scatterEase;

      const cosA = Math.cos(swirlAngle * (i % 2 === 0 ? 1 : -0.7));
      const sinA = Math.sin(swirlAngle * (i % 2 === 0 ? 1 : -0.7));
      const rotX = baseX * cosA - baseZ * sinA;
      const rotZ = baseX * sinA + baseZ * cosA;

      pivot.position.set(
        rotX + bobX + pointerX * spec.parallaxDepth,
        baseY + bobY + pointerY * (spec.parallaxDepth * 0.55),
        rotZ
      );
      pivot.scale.setScalar(cardScale);

      pivot.rotation.y = -rotX * 0.025 + pointerX * 0.075;
      pivot.rotation.x = pointerY * -0.05;
      pivot.rotation.z = spec.heroRotZ + Math.sin(timeSec * 0.3 + spec.phase) * 0.012;
    }
  };

  return {
    group,
    update,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
