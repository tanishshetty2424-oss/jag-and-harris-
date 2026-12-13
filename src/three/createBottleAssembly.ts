import * as THREE from 'three';
import type { PerfumeProduct } from '../data/perfumes';

/**
 * Pixel-verified physical EUPHORIA bottle dimensions (normalized to R = 2.10, D = 4.20):
 *  - Glass body height: y = 0.00 -> 6.96 (crisp architectural bevel y = 6.60 -> 6.96)
 *  - Lower mirror-gold collar: r = 1.24 (59% body width), y = 6.96 -> 7.89
 *  - Middle 128-diamond knurled overhanging band: r = 1.53 (73% body width), y = 7.89 -> 9.63
 *  - Top recessed mirror-gold crown lip: r = 1.19 (57% body width), y = 9.63 -> 10.05
 *  - Overall height-to-width ratio: 10.05 / 4.20 = 2.393 (matches photo 790/330 = 2.394)
 */
export interface BottleAssemblyHandles {
  stageGroup: THREE.Group;
  bottleGroup: THREE.Group;
  capLiftGroup: THREE.Group;
  plinthGroup: THREE.Group;
  opticalUniforms: Record<string, THREE.IUniform>;
  outerRimUniforms: Record<string, THREE.IUniform>;
  plinthUniforms: Record<string, THREE.IUniform>;
  plinthTrimMat: THREE.MeshStandardMaterial;
  capSmoothMat: THREE.MeshStandardMaterial;
  knurlMat: THREE.MeshStandardMaterial;
  labelMat: THREE.MeshStandardMaterial;
  causticMat: THREE.MeshBasicMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  updateCaustic: (innerRgba: string, midRgba: string, isDark: boolean) => void;
  dispose: () => void;
}

export function createBottleAssembly(
  initialPerfume: PerfumeProduct,
  textures: {
    knurlNormal: THREE.Texture;
    knurlRoughness: THREE.Texture;
    frostNormal: THREE.Texture;
    frostRoughness: THREE.Texture;
    initialLabel: THREE.Texture;
  },
  cameraPosition: THREE.Vector3
): BottleAssemblyHandles {
  const stageGroup = new THREE.Group();
  const bottleGroup = new THREE.Group();
  stageGroup.add(bottleGroup);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];

  // ---------------------------------------------------------------------------
  // 0. ARCHITECTURAL HONED STONE GALLERY PLINTH (BOTTOM-TO-TOP OUTWARD NORMALS!)
  //    Custom Honed Basalt / Parisian Limestone Shader (Zero Overhead Sky Glare)
  // ---------------------------------------------------------------------------
  const plinthPoints = [
    new THREE.Vector2(0.0, -1.35),
    new THREE.Vector2(3.45, -1.35),
    new THREE.Vector2(3.58, -1.28),
    new THREE.Vector2(3.58, -0.12),
    new THREE.Vector2(3.53, -0.04), // crisp honed upper chamfer bevel
    new THREE.Vector2(3.42, -0.002),
    new THREE.Vector2(0.0, -0.002),
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPoints, 128);
  plinthGeo.computeVertexNormals();

  const plinthUniforms: Record<string, THREE.IUniform> = {
    uIsDarkTheme: { value: 0.0 },
    uAccentColor: { value: new THREE.Color(initialPerfume.shader.targetColor) },
    uKeyDir: { value: new THREE.Vector3(-0.55, 0.58, 0.62).normalize() },
    uCameraPos: { value: cameraPosition.clone() },
  };

  const plinthMat = new THREE.ShaderMaterial({
    uniforms: plinthUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uIsDarkTheme;
      uniform vec3 uAccentColor;
      uniform vec3 uKeyDir;
      uniform vec3 uCameraPos;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float stoneNoise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(uCameraPos - vWorldPos);
        vec3 L = normalize(uKeyDir);
        vec3 R = normalize(vec3(0.65, 0.32, 0.68));

        float topMask = smoothstep(0.68, 0.96, N.y);
        float bevelMask = smoothstep(0.14, 0.56, N.y) * smoothstep(0.96, 0.62, N.y);
        float sideMask = 1.0 - smoothstep(0.08, 0.45, N.y);

        // Subtle organic honed stone mineral veining & micro-grain (travertine / emperador marble)
        float vein = stoneNoise(vec3(vLocalPos.x * 2.6, vLocalPos.y * 14.0, vLocalPos.z * 2.6));
        float grain = stoneNoise(vLocalPos * 11.5) * 0.55 + stoneNoise(vLocalPos * 31.0) * 0.45;
        float mineral = (grain - 0.5) * 0.032 + (vein - 0.5) * 0.028;

        float ndl = max(dot(N, L), 0.0);
        float ndr = max(dot(N, R), 0.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);

        // Directional softbox falloff across top & cylindrical drum
        float r = length(vLocalPos.xz);
        float topKeyGrad = clamp(0.5 - vLocalPos.x * 0.085 + vLocalPos.z * 0.045, 0.0, 1.0);

        // Physically grounded contact shadow & soft cast shadow directly beneath bottle foot
        float footAO = smoothstep(2.38, 1.72, r) * topMask;
        float castDist = length(vLocalPos.xz - vec2(0.38, -0.28));
        float castShadow = smoothstep(2.72, 1.45, castDist) * topMask;

        // Warm refracted liquid caustic glow exiting the thick frosted heel onto the stone top
        float causticRing = exp(-pow((r - 2.15) / 0.72, 2.0)) * topMask;
        float causticBias = smoothstep(-1.8, 2.0, vLocalPos.z + vLocalPos.x * 0.22);
        float caustic = causticRing * (0.45 + 0.55 * causticBias);

        // Soft recessed groove ambient occlusion right around the gold inlay band (y = -0.22)
        float trimGroove = exp(-pow((vLocalPos.y + 0.22) / 0.042, 2.0)) * sideMask;

        // Convert linear Three.js Color uniform to sRGB to match calibrated stone tones
        vec3 accentSrgb = pow(max(uAccentColor, vec3(0.0)), vec3(1.0 / 2.2));

        // ---------------- MINERAL PAVILION: HONED VERDE ALPI SLATE MARBLE ----------------
        vec3 darkTop = mix(vec3(0.088, 0.142, 0.136), vec3(0.132, 0.198, 0.190), topKeyGrad);
        darkTop += mineral * 0.56;
        darkTop *= (1.0 - footAO * 0.58 - castShadow * 0.24);
        // Subtle chalk-pearl liquid caustic reflection on dark mineral slate stone
        vec3 darkCaustic = mix(accentSrgb, vec3(0.82, 0.78, 0.72), 0.34);
        darkTop += darkCaustic * caustic * 0.22;
        darkTop += vec3(0.024, 0.032, 0.030) * fresnel * topMask;

        vec3 darkSide = mix(vec3(0.058, 0.098, 0.094), vec3(0.118, 0.178, 0.172), ndl * 0.78 + ndr * 0.22);
        darkSide += mineral * 0.44;
        // Soft celadon-pearl rim bounce on curved dark mineral stone side
        darkSide += vec3(0.048, 0.062, 0.058) * pow(ndr, 3.0) * sideMask;
        darkSide *= (1.0 - trimGroove * 0.50);

        vec3 darkCol = mix(darkSide, darkTop, topMask);
        darkCol += mix(vec3(0.14, 0.18, 0.17), vec3(0.28, 0.26, 0.22), 0.45) * bevelMask * (0.40 + 0.60 * ndl);

        // ---------------- FLAGSHIP DEFAULT: HONED PARISIAN CREAM TRAVERTINE ----------------
        vec3 lightTop = mix(vec3(0.875, 0.842, 0.790), vec3(0.932, 0.906, 0.864), topKeyGrad);
        lightTop += mineral * 0.74;
        lightTop *= (1.0 - footAO * 0.27 - castShadow * 0.11);
        // Delicate warm liquid tint refracting softly onto cream travertine around the heel
        vec3 lightCausticTint = mix(lightTop, accentSrgb * 0.48 + vec3(0.54, 0.49, 0.43), 0.32);
        lightTop = mix(lightTop, lightCausticTint, caustic * 0.42);

        vec3 lightSide = mix(vec3(0.768, 0.730, 0.674), vec3(0.872, 0.838, 0.786), ndl * 0.72 + ndr * 0.28);
        lightSide += mineral * 0.62;
        lightSide *= (1.0 - trimGroove * 0.24);

        vec3 lightCol = mix(lightSide, lightTop, topMask);
        // Sculpted warm ivory chamfer highlight on honed travertine
        lightCol += vec3(0.062, 0.056, 0.044) * bevelMask * (0.45 + 0.55 * ndl);

        vec3 finalCol = mix(lightCol, darkCol, uIsDarkTheme);

        // Subtle 8-bit anti-banding dither
        float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        finalCol += (dither - 0.5) * 0.005;

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
  const plinthGroup = new THREE.Group();
  stageGroup.add(plinthGroup);

  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.renderOrder = -2;
  plinthGroup.add(plinthMesh);
  disposableGeos.push(plinthGeo);
  disposableMats.push(plinthMat);

  // Subtle recessed brushed champagne-bronze inlay hairline around stone plinth
  const trimGeo = new THREE.TorusGeometry(3.586, 0.015, 12, 128);
  const plinthTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c2a468'),
    metalness: 0.94,
    roughness: 0.24,
    envMapIntensity: 1.35,
  });
  const trimMesh = new THREE.Mesh(trimGeo, plinthTrimMat);
  trimMesh.rotation.x = Math.PI / 2;
  trimMesh.position.y = -0.22;
  trimMesh.renderOrder = -1;
  plinthGroup.add(trimMesh);
  disposableGeos.push(trimGeo);
  disposableMats.push(plinthTrimMat);

  // ---------------------------------------------------------------------------
  // 1. PHOTOREALISTIC PROCEDURAL CONTACT SHADOW + LUMINOUS CAUSTIC REFRACTION
  //    (Zero jagged grey shadow polygons!)
  // ---------------------------------------------------------------------------
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 512;
  shadowCanvas.height = 512;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    sCtx.clearRect(0, 0, 512, 512);
    // Soft directional diffused ambient shadow cast slightly back-left from upper-right sunlight
    const dirGrad = sCtx.createRadialGradient(222, 240, 40, 222, 240, 232);
    dirGrad.addColorStop(0.0, 'rgba(14, 9, 7, 0.56)');
    dirGrad.addColorStop(0.32, 'rgba(18, 12, 9, 0.28)');
    dirGrad.addColorStop(0.65, 'rgba(20, 14, 10, 0.09)');
    dirGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    sCtx.fillStyle = dirGrad;
    sCtx.fillRect(0, 0, 512, 512);

    // Clear, crisp grounded contact occlusion directly under the resting glass foot
    const aoGrad = sCtx.createRadialGradient(256, 256, 36, 256, 256, 134);
    aoGrad.addColorStop(0.0, 'rgba(8, 5, 4, 0.88)');
    aoGrad.addColorStop(0.55, 'rgba(12, 7, 5, 0.58)');
    aoGrad.addColorStop(0.84, 'rgba(16, 10, 8, 0.20)');
    aoGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    sCtx.fillStyle = aoGrad;
    sCtx.fillRect(0, 0, 512, 512);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  disposableTexs.push(shadowTex);

  const shadowGeo = new THREE.PlaneGeometry(7.6, 10.4);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(-0.08, 0.002, 0.14);
  stageGroup.add(shadowMesh);
  disposableGeos.push(shadowGeo);
  disposableMats.push(shadowMat);

  // Soft colored caustic light refraction pool transmitted through thick frosted base onto rugged stone
  const causticCanvas = document.createElement('canvas');
  causticCanvas.width = 512;
  causticCanvas.height = 512;
  const cCtx = causticCanvas.getContext('2d');
  const causticTex = new THREE.CanvasTexture(causticCanvas);
  disposableTexs.push(causticTex);

  const updateCaustic = (innerRgba: string, midRgba: string, isDark: boolean) => {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, 512, 512);
    const grad = cCtx.createRadialGradient(256, 268, 16, 256, 268, 224);
    grad.addColorStop(0.0, innerRgba);
    grad.addColorStop(0.45, midRgba);
    grad.addColorStop(0.80, 'rgba(0, 0, 0, 0.0)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 512, 512);
    causticTex.needsUpdate = true;
    causticMat.opacity = isDark ? 0.72 : 0.92;
  };

  const causticGeo = new THREE.PlaneGeometry(6.8, 9.2);
  const causticMat = new THREE.MeshBasicMaterial({
    map: causticTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const causticMesh = new THREE.Mesh(causticGeo, causticMat);
  causticMesh.rotation.x = -Math.PI / 2;
  causticMesh.position.set(0.24, 0.004, 1.35);
  stageGroup.add(causticMesh);
  disposableGeos.push(causticGeo);
  disposableMats.push(causticMat);
  updateCaustic(
    initialPerfume.shader.causticRgbaInner,
    initialPerfume.shader.causticRgbaMid,
    false
  );

  // ---------------------------------------------------------------------------
  // 2. EXACT PIXEL-MEASURED FROSTED GLASS BOTTLE GEOMETRY (192 SUBDIVISIONS)
  //    Sharp architectural shoulder bevel + concave frosted bottom punt!
  // ---------------------------------------------------------------------------
  const bottlePoints = [
    // Concave bottom punt (seen in 3.43.08 PM.jpeg)
    new THREE.Vector2(0.0, 0.24),
    new THREE.Vector2(0.48, 0.23),
    new THREE.Vector2(0.95, 0.19),
    new THREE.Vector2(1.42, 0.09),
    new THREE.Vector2(1.86, 0.0),  // resting ring at y = 0.00
    new THREE.Vector2(1.98, 0.02),
    new THREE.Vector2(2.06, 0.09),
    new THREE.Vector2(2.1, 0.2),   // crisp heel fillet
    // Dead-straight vertical cylindrical glass body
    new THREE.Vector2(2.1, 1.4),
    new THREE.Vector2(2.1, 3.5),
    new THREE.Vector2(2.1, 5.5),
    new THREE.Vector2(2.1, 6.58),  // straight wall ends high at y = 6.58
    // Tight architectural shoulder bevel (30px in photo -> 0.38 units)
    new THREE.Vector2(2.08, 6.7),
    new THREE.Vector2(2.02, 6.81),
    new THREE.Vector2(1.92, 6.89),
    new THREE.Vector2(1.76, 6.94),
    new THREE.Vector2(1.48, 6.96), // flat architectural shoulder deck
    new THREE.Vector2(1.22, 6.96), // meets gold collar cleanly
    new THREE.Vector2(1.18, 7.25), // internal glass neck inside collar
    new THREE.Vector2(0.0, 7.25),
  ];

  const bottleGeo = new THREE.LatheGeometry(bottlePoints, 192);
  bottleGeo.computeVertexNormals();
  disposableGeos.push(bottleGeo);

  // Physically calibrated Acid-Etched Satin Frosted Glass + Internal Volumetric Liquid Shader
  // Reproduces ALL 7 optical properties of the real physical bottle photograph:
  //  1) Thick milky translucent frosted glass side walls (~13% edge diffusion)
  //  2) Distinct frosted milky airspace above meniscus (y = 5.82 -> 6.96) with internal blurred red pump stem
  //  3) Capillary-curved dynamic level meniscus with live spring-damper momentum slosh
  //  4) Luminous Beer-Lambert scarlet elixir core (#961409 / #C62812 / #6D0B04)
  //  5) Deep graceful U-bowl liquid cavity nestled inside thick milky frosted glass base
  //  6) Luminous crimson-coral total internal reflection ring along bottom glass heel
  //  7) Velvety acid-etched micro-frost grain & broad satin softbox sheen (ZERO plastic specular dots!)
  const s = initialPerfume.shader;
  const opticalUniforms: Record<string, THREE.IUniform> = {
    uTargetColor: { value: new THREE.Color(s.targetColor) },
    uIlluminatedColor: { value: new THREE.Color(s.illuminatedColor) },
    uDarkColor: { value: new THREE.Color(s.darkColor) },
    uDeepCore: { value: new THREE.Color(s.deepCore) },
    uWarmBleed: { value: new THREE.Color(s.warmBleed) },
    uFrostedGlass: { value: new THREE.Color('#cab9ac') },
    uFrostedEdge: { value: new THREE.Color('#9f8d80') },
    uFrostedTop: { value: new THREE.Color('#d7c7ba') },
    uFrostGrainMap: { value: textures.frostRoughness },
    uKeyDir: { value: new THREE.Vector3(0.56, 0.62, 0.56).normalize() },
    uFillDir: { value: new THREE.Vector3(-0.68, 0.34, 0.62).normalize() },
    uBackDir: { value: new THREE.Vector3(0.0, 0.25, -1.0).normalize() },
    uCameraPos: { value: cameraPosition.clone() },
    uSloshX: { value: 0.0 },
    uSloshZ: { value: 0.0 },
    uIsDarkTheme: { value: 0.0 },
    uHoverGlow: { value: 0.0 },
  };

  const bottleOpticalMat = new THREE.ShaderMaterial({
    uniforms: opticalUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalNormal;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vLocalPos = position;
        vLocalNormal = normalize(normal);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uTargetColor;
      uniform vec3 uIlluminatedColor;
      uniform vec3 uDarkColor;
      uniform vec3 uDeepCore;
      uniform vec3 uWarmBleed;
      uniform vec3 uFrostedGlass;
      uniform vec3 uFrostedEdge;
      uniform vec3 uFrostedTop;
      uniform sampler2D uFrostGrainMap;
      uniform vec3 uKeyDir;
      uniform vec3 uFillDir;
      uniform vec3 uBackDir;
      uniform vec3 uCameraPos;
      uniform float uSloshX;
      uniform float uSloshZ;
      uniform float uIsDarkTheme;
      uniform float uHoverGlow;

      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalNormal;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(uCameraPos - vWorldPos);

        // Horizontal cylindrical facing angle (0 at silhouette edge, 1 dead center)
        vec3 horizN = normalize(vec3(N.x, 0.0, N.z) + vec3(0.0001));
        vec3 horizV = normalize(vec3(V.x, 0.0, V.z) + vec3(0.0001));
        float cylFacing = clamp(abs(dot(horizN, horizV)), 0.0, 1.0);
        float edgeFactor = 1.0 - cylFacing;
        float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 2.5);

        float y = vLocalPos.y;
        float rLocal = length(vLocalPos.xz);

        // Fine acid-etched sandblast frost micro-grain
        float texGrain = texture2D(uFrostGrainMap, vec2(vUv.x * 11.0, y * 1.5)).r;
        float microCrystal = hash21(floor(vec2(vUv.x * 520.0, y * 124.0)));
        float frostNoise = (texGrain - 0.5) * 0.036 + (microCrystal - 0.5) * 0.015;

        // ---------------------------------------------------------------------
        // A. LUMINOUS VELVETY RUBY-BURGUNDY VOLUMETRIC LIQUID (ZERO MURKY BLACK TOP!)
        // ---------------------------------------------------------------------
        float opticalDepth = 2.0 * pow(cylFacing, 0.70);
        float depthT = smoothstep(0.14, 1.85, opticalDepth);

        // Rich velvety burgundy core with glowing luminous ruby translucency throughout the full height
        vec3 liquidCol = mix(uIlluminatedColor, uTargetColor, depthT * 0.64);
        liquidCol = mix(liquidCol, uDarkColor, smoothstep(0.46, 0.92, edgeFactor) * 0.36);

        // Luminous backlit studio glow right through the burgundy heart (matches bright wall glow behind bottle!)
        float centerBackGlow = pow(cylFacing, 1.65) * smoothstep(0.45, 2.7, y) * smoothstep(6.2, 2.2, y);
        liquidCol += uIlluminatedColor * centerBackGlow * (0.64 + 0.32 * uHoverGlow);

        // Subtle shadowed glass refraction along outer inner rim (deep rich wine, never black mud)
        liquidCol = mix(liquidCol, uDeepCore, smoothstep(0.64, 0.92, edgeFactor) * 0.28);

        // Subtle sunlit right-side internal liquid warmth catching diagonal upper-right window light
        float rightWarmth = smoothstep(-0.15, 0.85, N.x) * smoothstep(1.0, 5.8, y);
        liquidCol += uIlluminatedColor * rightWarmth * 0.14;

        // Barely perceptible diffused internal dip-tube trace
        float tubeAngle = dot(normalize(vLocalPos.xz + vec2(0.0001)), normalize(vec2(0.16, 0.98)));
        float tubeMask = smoothstep(0.9965, 0.9993, tubeAngle) * smoothstep(1.1, 2.0, y) * smoothstep(6.0, 5.4, y);
        liquidCol = mix(liquidCol, liquidCol * 0.91 + vec3(0.04, 0.015, 0.01), tubeMask * 0.16);

        // ---------------------------------------------------------------------
        // B. LUMINOUS WARM CHAMPAGNE-BEIGE FROSTED BOROSILICATE GLASS BASE
        // ---------------------------------------------------------------------
        vec3 baseFrost = mix(uFrostedGlass, uFrostedGlass * 0.92, uIsDarkTheme * 0.36);
        vec3 sideFrost = mix(uFrostedEdge, uFrostedEdge * 0.88, uIsDarkTheme * 0.36);
        vec3 topFrost  = mix(uFrostedTop,  uFrostedTop  * 0.94, uIsDarkTheme * 0.32);

        float keyWrap = clamp(dot(N, uKeyDir) * 0.5 + 0.5, 0.0, 1.0);
        float fillWrap = clamp(dot(N, uFillDir) * 0.5 + 0.5, 0.0, 1.0);
        // Sculpted directional studio falloff from upper-right sunlight down into soft warm shade on left
        float satinLight = 0.64 + 0.38 * pow(keyWrap, 1.35) + 0.08 * pow(fillWrap, 1.5);

        vec3 frostedWallCol = mix(baseFrost, sideFrost, smoothstep(0.30, 0.94, edgeFactor)) * satinLight;

        // ---------------------------------------------------------------------
        // C. AUTHENTIC TRANSLUCENT FROSTED GLASS SIDE MARGINS (~11% LUMINOUS EDGES!)
        // ---------------------------------------------------------------------
        float wallMask = smoothstep(0.56, 0.94, edgeFactor);
        vec3 tintedWall = mix(frostedWallCol, uWarmBleed * 0.52 + frostedWallCol * 0.56, 0.38);
        vec3 bodyCol = mix(liquidCol, tintedWall, wallMask * 0.72);

        // ---------------------------------------------------------------------
        // D. GRACEFUL U-BOWL LIQUID BASE & TRANSLUCENT SUNLIT FROSTED GLASS HEEL
        // ---------------------------------------------------------------------
        float uBowlY = 0.58 + 1.48 * pow(edgeFactor, 1.72);
        float liquidBottomMask = smoothstep(uBowlY - 0.54, uBowlY + 0.52, y);

        // Translucent frosted glass base catching warm stone light bounce + ruby subsurface bleed
        float baseProximity = smoothstep(uBowlY - 0.92, uBowlY + 0.25, y);
        vec3 thickBaseCol = mix(frostedWallCol * 0.96, mix(frostedWallCol * 0.72, uWarmBleed, 0.48), baseProximity * 0.72);

        // Warm sunlit travertine rock bounce along lower frosted heel + ruby internal refraction
        float stoneBounce = smoothstep(0.45, 0.04, y) * (0.45 + 0.55 * cylFacing);
        thickBaseCol = mix(thickBaseCol, mix(vec3(0.86, 0.78, 0.70), uWarmBleed, 0.38), stoneBounce * 0.48);

        // Grounded crisp resting contact rim shadow where glass touches rugged stone (y = 0.00 -> 0.10)
        float heelContact = smoothstep(0.0, 0.11, y);
        thickBaseCol *= (0.70 + 0.30 * heelContact);

        if (vLocalNormal.y < -0.45) {
          float puntRing = smoothstep(0.45, 1.45, rLocal) * smoothstep(1.95, 1.55, rLocal);
          float puntCenterRed = smoothstep(1.15, 0.15, rLocal);
          thickBaseCol = mix(uFrostedGlass * 0.86, uTargetColor * 0.85, puntCenterRed * 0.74);
          thickBaseCol = mix(thickBaseCol, uFrostedTop * 0.94, puntRing * 0.42);
        }

        vec3 col = mix(thickBaseCol, bodyCol, liquidBottomMask);

        // ---------------------------------------------------------------------
        // E. TRANSLUCENT SUNLIT FROSTED SHOULDER & SOFT FEATHERED MENISCUS
        // ---------------------------------------------------------------------
        float sloshOffset = vLocalPos.x * uSloshX + vLocalPos.z * uSloshZ;
        float capillaryLift = 0.11 * pow(edgeFactor, 2.1);
        float meniscusY = 6.18 + sloshOffset + capillaryLift;

        float aboveLiquidMask = smoothstep(meniscusY - 0.44, meniscusY + 0.32, y);

        // Translucent frosted shoulder glowing softly with ruby bounce below & warm window light above
        float shoulderBleed = smoothstep(6.92, meniscusY - 0.12, y);
        vec3 airspaceCol = mix(frostedWallCol * 0.94, topFrost * satinLight * 0.96, smoothstep(6.14, 6.88, y));
        airspaceCol = mix(airspaceCol, mix(airspaceCol, uWarmBleed * 0.72 + vec3(0.18, 0.07, 0.05), 0.46), shoulderBleed * 0.60);

        // Soft diffused underside shadow of the antique-gold collar on flat top shoulder deck
        float collarShadow = smoothstep(1.82, 1.24, rLocal) * smoothstep(6.70, 6.95, y);
        airspaceCol *= (1.0 - collarShadow * 0.42);

        float meniscusHighlight = exp(-pow((y - meniscusY) * 5.8, 2.0)) * (1.0 - wallMask * 0.55);
        vec3 meniscusTint = mix(uWarmBleed * 1.0, topFrost * 0.92, 0.38);

        col = mix(col, airspaceCol, aboveLiquidMask);
        col = mix(col, meniscusTint, meniscusHighlight * 0.15);

        // ---------------------------------------------------------------------
        // F. PHOTOREALISTIC SUNLIT STUDIO SPECULAR RIBBONS & WARM RIM LIGHT
        // ---------------------------------------------------------------------
        // Luminous sunlit highlight curving over the right frosted shoulder bevel (matches upper-right sun!)
        float rightShoulderBias = smoothstep(-0.20, 0.88, N.x * 0.9 + 0.15);
        float shoulderBevelLight = smoothstep(6.50, 6.90, y) * smoothstep(6.96, 6.82, y) * (0.28 + 0.72 * rightShoulderBias);
        col += vec3(0.24, 0.205, 0.17) * shoulderBevelLight;

        // Crisp-yet-satin vertical window reflection ribbon running down the right frosted cylinder curve
        vec3 H1 = normalize(uKeyDir + V);
        vec3 H2 = normalize(uFillDir + V);
        float satinRibbon1 = pow(max(dot(N, H1), 0.0), 12.0) * (0.19 + 0.10 * uHoverGlow);
        float satinRibbon2 = pow(max(dot(N, H2), 0.0), 14.0) * 0.08;
        col += vec3(1.0, 0.94, 0.86) * satinRibbon1 + vec3(0.92, 0.86, 0.80) * satinRibbon2;

        // Warm golden-cream rim light hugging the right silhouette & upper edge
        float rightRimBias = smoothstep(-0.25, 0.85, N.x * 0.85 + N.y * 0.35);
        vec3 warmRimColor = vec3(0.98, 0.90, 0.78);
        col += warmRimColor * fresnel * (0.14 + 0.26 * rightRimBias + 0.22 * uHoverGlow) * (0.55 + 0.45 * smoothstep(0.0, 6.8, y));

        // Tactile acid-etched frost micro-grain
        col += vec3(frostNoise);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const bottleMesh = new THREE.Mesh(bottleGeo, bottleOpticalMat);
  bottleMesh.renderOrder = 0;
  bottleGroup.add(bottleMesh);
  disposableMats.push(bottleOpticalMat);

  // Subtle warm champagne-cream outer rim sheen (intensifies gently on bottle hover)
  const outerRimGeo = new THREE.LatheGeometry(bottlePoints, 192);
  outerRimGeo.scale(1.0015, 1.0005, 1.0015);
  disposableGeos.push(outerRimGeo);

  const outerRimUniforms: Record<string, THREE.IUniform> = {
    uCameraPos: { value: cameraPosition.clone() },
    uIsDarkTheme: { value: 0.0 },
    uHoverGlow: { value: 0.0 },
  };
  const outerRimMat = new THREE.ShaderMaterial({
    uniforms: outerRimUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uCameraPos;
      uniform float uIsDarkTheme;
      uniform float uHoverGlow;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(uCameraPos - vWorldPos);
        float rim = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.2);
        vec3 rimCol = mix(vec3(0.95, 0.89, 0.80), vec3(0.96, 0.87, 0.74), uIsDarkTheme);
        gl_FragColor = vec4(rimCol, rim * (mix(0.20, 0.28, uIsDarkTheme) + 0.22 * uHoverGlow));
      }
    `,
  });
  const outerRimMesh = new THREE.Mesh(outerRimGeo, outerRimMat);
  outerRimMesh.renderOrder = 1;
  bottleGroup.add(outerRimMesh);
  disposableMats.push(outerRimMat);

  // ---------------------------------------------------------------------------
  // 3. CRISP HOT-STAMPED CHAMPAGNE-GOLD FOIL DECAL
  // ---------------------------------------------------------------------------
  const arcAngle = Math.PI * 0.72;
  const labelGeo = new THREE.CylinderGeometry(
    2.106,
    2.106,
    6.55,
    192,
    1,
    true,
    -arcAngle / 2,
    arcAngle
  );
  disposableGeos.push(labelGeo);

  const labelMat = new THREE.MeshStandardMaterial({
    map: textures.initialLabel,
    emissive: new THREE.Color(0x523f24),
    emissiveMap: textures.initialLabel,
    emissiveIntensity: 0.48,
    transparent: true,
    roughness: 0.28,
    metalness: 0.46,
    envMapIntensity: 1.25,
    depthWrite: false,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.set(0, 3.325, 0);
  labelMesh.renderOrder = 2;
  bottleGroup.add(labelMesh);
  disposableMats.push(labelMat);

  // ---------------------------------------------------------------------------
  // 4. REFINED ANTIQUE-GOLD CAP & SHORTER PROPORTIONED NECK COLLAR
  //    Collar r=1.24 (y=6.96->7.56, compact & balanced!) | Inner Atomizer Nozzle
  //    Fine Woven-Mesh Over-Cap r=1.545 (y=7.56->9.18) + Crown r=1.22 (y=9.18->9.52)
  // ---------------------------------------------------------------------------
  const capLiftGroup = new THREE.Group();
  bottleGroup.add(capLiftGroup);

  const capSmoothMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(s.capColor),
    metalness: 0.96,
    roughness: s.capRoughness,
    envMapIntensity: 1.48,
  });
  disposableMats.push(capSmoothMat);

  // 4A. Shorter, Better-Proportioned Antique-Gold Collar + Stepped Inner Atomizer Neck
  const collarPoints = [
    new THREE.Vector2(1.18, 6.96),
    new THREE.Vector2(1.23, 6.965),
    new THREE.Vector2(1.24, 6.985),
    new THREE.Vector2(1.24, 7.54),
    new THREE.Vector2(1.225, 7.56),
    new THREE.Vector2(1.06, 7.56),
    new THREE.Vector2(1.06, 7.64),
    new THREE.Vector2(0.72, 7.64),
    new THREE.Vector2(0.72, 7.76),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPoints, 128);
  collarGeo.computeVertexNormals();
  const collarMesh = new THREE.Mesh(collarGeo, capSmoothMat);
  bottleGroup.add(collarMesh);
  disposableGeos.push(collarGeo);

  // 4A-bis. Precision Brushed-Gold Inner Perfume Atomizer Spray Head (revealed when cap lifts!)
  const atomizerPoints = [
    new THREE.Vector2(0.64, 7.76),
    new THREE.Vector2(0.68, 7.78),
    new THREE.Vector2(0.68, 8.44),
    new THREE.Vector2(0.64, 8.48),
    new THREE.Vector2(0.56, 8.49),
    new THREE.Vector2(0.0, 8.49),
  ];
  const atomizerGeo = new THREE.LatheGeometry(atomizerPoints, 96);
  atomizerGeo.computeVertexNormals();
  const atomizerMesh = new THREE.Mesh(atomizerGeo, capSmoothMat);
  bottleGroup.add(atomizerMesh);
  disposableGeos.push(atomizerGeo);

  // Subtle recessed dark-bronze spray mist orifice on the front of the atomizer nozzle
  const orificeRingGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.06, 32);
  const orificeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#231d17'),
    metalness: 0.72,
    roughness: 0.35,
  });
  const orificeMesh = new THREE.Mesh(orificeRingGeo, orificeMat);
  orificeMesh.rotation.x = Math.PI / 2;
  orificeMesh.position.set(0, 8.14, 0.665);
  bottleGroup.add(orificeMesh);
  disposableGeos.push(orificeRingGeo);
  disposableMats.push(orificeMat);

  // 4B. Sleek Overhanging Antique-Gold Woven Cap Core (flush micro-bevel lips — zero chunky smooth bands!)
  const bandCorePoints = [
    new THREE.Vector2(0.84, 7.58),
    new THREE.Vector2(1.20, 7.55),
    new THREE.Vector2(1.46, 7.55),
    new THREE.Vector2(1.485, 7.575),
    new THREE.Vector2(1.465, 7.59),
    new THREE.Vector2(1.465, 9.20),
    new THREE.Vector2(1.485, 9.215),
    new THREE.Vector2(1.46, 9.24),
    new THREE.Vector2(1.18, 9.24),
  ];
  const bandCoreGeo = new THREE.LatheGeometry(bandCorePoints, 128);
  bandCoreGeo.computeVertexNormals();
  const bandCoreMesh = new THREE.Mesh(bandCoreGeo, capSmoothMat);
  capLiftGroup.add(bandCoreMesh);
  disposableGeos.push(bandCoreGeo);

  // 4C. Tactile Fine Woven Antique-Gold Mesh Cylinder Band (warm brushed gold — ZERO dark mirror bars!)
  const meshSize = 512;
  const weaveAlbedoCanvas = document.createElement('canvas');
  weaveAlbedoCanvas.width = meshSize;
  weaveAlbedoCanvas.height = meshSize;
  const wCtx = weaveAlbedoCanvas.getContext('2d');

  const weaveBumpCanvas = document.createElement('canvas');
  weaveBumpCanvas.width = meshSize;
  weaveBumpCanvas.height = meshSize;
  const bCtx = weaveBumpCanvas.getContext('2d');

  const weaveRoughCanvas = document.createElement('canvas');
  weaveRoughCanvas.width = meshSize;
  weaveRoughCanvas.height = meshSize;
  const rCtx = weaveRoughCanvas.getContext('2d');

  if (wCtx && bCtx && rCtx) {
    const cells = 18;
    const step = meshSize / cells;
    // Rich antique bronze-tinted recessed weave valleys for crisp sculptural 3D texture
    wCtx.fillStyle = '#4e4842';
    wCtx.fillRect(0, 0, meshSize, meshSize);
    bCtx.fillStyle = '#1a1a1a';
    bCtx.fillRect(0, 0, meshSize, meshSize);
    rCtx.fillStyle = '#d0d0d0';
    rCtx.fillRect(0, 0, meshSize, meshSize);

    for (let row = -2; row <= cells * 2 + 2; row++) {
      for (let col = -1; col <= cells + 1; col++) {
        const cx = (col + (row % 2 === 0 ? 0.5 : 0)) * step;
        const cy = row * (step * 0.5);
        const rx = step * 0.46;
        const ry = step * 0.46;

        // Luminous raised woven diamond facet catching directional studio sunlight cleanly
        const grad = wCtx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
        grad.addColorStop(0.0, '#ffffff');
        grad.addColorStop(0.48, '#f0ece4');
        grad.addColorStop(0.84, '#b8b0a4');
        grad.addColorStop(1.0, '#867e72');
        wCtx.fillStyle = grad;
        wCtx.beginPath();
        wCtx.moveTo(cx, cy - ry);
        wCtx.lineTo(cx + rx, cy);
        wCtx.lineTo(cx, cy + ry);
        wCtx.lineTo(cx - rx, cy);
        wCtx.closePath();
        wCtx.fill();

        // Crisp woven highlight micro-crown on each diamond
        wCtx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        wCtx.beginPath();
        wCtx.moveTo(cx, cy - ry * 0.48);
        wCtx.lineTo(cx + rx * 0.44, cy - ry * 0.04);
        wCtx.lineTo(cx, cy + ry * 0.16);
        wCtx.lineTo(cx - rx * 0.44, cy - ry * 0.04);
        wCtx.closePath();
        wCtx.fill();

        const bGrad = bCtx.createRadialGradient(cx, cy, 1, cx, cy, rx);
        bGrad.addColorStop(0.0, '#ffffff');
        bGrad.addColorStop(0.62, '#b4b4b4');
        bGrad.addColorStop(1.0, '#262626');
        bCtx.fillStyle = bGrad;
        bCtx.beginPath();
        bCtx.moveTo(cx, cy - ry);
        bCtx.lineTo(cx + rx, cy);
        bCtx.lineTo(cx, cy + ry);
        bCtx.lineTo(cx - rx, cy);
        bCtx.closePath();
        bCtx.fill();

        rCtx.fillStyle = '#707070';
        rCtx.beginPath();
        rCtx.moveTo(cx, cy - ry * 0.85);
        rCtx.lineTo(cx + rx * 0.85, cy);
        rCtx.lineTo(cx, cy + ry * 0.85);
        rCtx.lineTo(cx - rx * 0.85, cy);
        rCtx.closePath();
        rCtx.fill();
      }
    }
  }

  const weaveAlbedoTex = new THREE.CanvasTexture(weaveAlbedoCanvas);
  weaveAlbedoTex.wrapS = THREE.RepeatWrapping;
  weaveAlbedoTex.wrapT = THREE.RepeatWrapping;
  weaveAlbedoTex.repeat.set(3.6, 1.35);
  weaveAlbedoTex.colorSpace = THREE.SRGBColorSpace;
  weaveAlbedoTex.anisotropy = 16;
  disposableTexs.push(weaveAlbedoTex);

  const weaveBumpTex = new THREE.CanvasTexture(weaveBumpCanvas);
  weaveBumpTex.wrapS = THREE.RepeatWrapping;
  weaveBumpTex.wrapT = THREE.RepeatWrapping;
  weaveBumpTex.repeat.set(3.6, 1.35);
  weaveBumpTex.anisotropy = 16;
  disposableTexs.push(weaveBumpTex);

  const weaveRoughTex = new THREE.CanvasTexture(weaveRoughCanvas);
  weaveRoughTex.wrapS = THREE.RepeatWrapping;
  weaveRoughTex.wrapT = THREE.RepeatWrapping;
  weaveRoughTex.repeat.set(3.6, 1.35);
  weaveRoughTex.anisotropy = 16;
  disposableTexs.push(weaveRoughTex);

  const knurlGeo = new THREE.CylinderGeometry(1.488, 1.488, 1.64, 192, 1, true);
  const knurlMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(s.capColor),
    map: weaveAlbedoTex,
    bumpMap: weaveBumpTex,
    bumpScale: 0.13,
    metalness: 0.48,
    roughness: s.knurlRoughness,
    roughnessMap: weaveRoughTex,
    envMapIntensity: 1.05,
  });
  const knurlMesh = new THREE.Mesh(knurlGeo, knurlMat);
  knurlMesh.position.set(0, 8.395, 0);
  capLiftGroup.add(knurlMesh);
  disposableGeos.push(knurlGeo);
  disposableMats.push(knurlMat);

  // 4D. Sleek Compact Recessed Antique-Gold Crown Lip & Flat Top Disc
  const crownPoints = [
    new THREE.Vector2(1.16, 9.24),
    new THREE.Vector2(1.18, 9.255),
    new THREE.Vector2(1.18, 9.52),
    new THREE.Vector2(1.15, 9.545),
    new THREE.Vector2(1.08, 9.555),
    new THREE.Vector2(0.0, 9.555),
  ];
  const crownGeo = new THREE.LatheGeometry(crownPoints, 128);
  crownGeo.computeVertexNormals();
  const crownMesh = new THREE.Mesh(crownGeo, capSmoothMat);
  capLiftGroup.add(crownMesh);
  disposableGeos.push(crownGeo);

  return {
    stageGroup,
    bottleGroup,
    capLiftGroup,
    plinthGroup,
    opticalUniforms,
    outerRimUniforms,
    plinthUniforms,
    plinthTrimMat,
    capSmoothMat,
    knurlMat,
    labelMat,
    causticMat,
    shadowMat,
    updateCaustic,
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
    },
  };
}
