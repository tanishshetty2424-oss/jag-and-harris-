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
    // Soft directional diffused ambient shadow cast slightly back-left
    const dirGrad = sCtx.createRadialGradient(225, 238, 42, 225, 238, 225);
    dirGrad.addColorStop(0.0, 'rgba(18, 14, 14, 0.34)');
    dirGrad.addColorStop(0.32, 'rgba(20, 16, 16, 0.16)');
    dirGrad.addColorStop(0.65, 'rgba(24, 20, 20, 0.05)');
    dirGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    sCtx.fillStyle = dirGrad;
    sCtx.fillRect(0, 0, 512, 512);

    // Tight grounded contact occlusion directly under the resting glass ring
    const aoGrad = sCtx.createRadialGradient(256, 256, 48, 256, 256, 118);
    aoGrad.addColorStop(0.0, 'rgba(12, 8, 8, 0.42)');
    aoGrad.addColorStop(0.65, 'rgba(16, 12, 12, 0.22)');
    aoGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    sCtx.fillStyle = aoGrad;
    sCtx.fillRect(0, 0, 512, 512);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  disposableTexs.push(shadowTex);

  const shadowGeo = new THREE.PlaneGeometry(6.8, 6.8);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.002, 0);
  stageGroup.add(shadowMesh);
  disposableGeos.push(shadowGeo);
  disposableMats.push(shadowMat);

  // Soft colored caustic light refraction pool transmitted through thick frosted base onto plinth
  const causticCanvas = document.createElement('canvas');
  causticCanvas.width = 512;
  causticCanvas.height = 512;
  const cCtx = causticCanvas.getContext('2d');
  const causticTex = new THREE.CanvasTexture(causticCanvas);
  disposableTexs.push(causticTex);

  const updateCaustic = (innerRgba: string, midRgba: string, isDark: boolean) => {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, 512, 512);
    const grad = cCtx.createRadialGradient(256, 265, 20, 256, 265, 220);
    grad.addColorStop(0.0, innerRgba);
    grad.addColorStop(0.38, midRgba);
    grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.0)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 512, 512);
    causticTex.needsUpdate = true;
    causticMat.opacity = isDark ? 0.72 : 0.85;
  };

  const causticGeo = new THREE.PlaneGeometry(6.2, 6.2);
  const causticMat = new THREE.MeshBasicMaterial({
    map: causticTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const causticMesh = new THREE.Mesh(causticGeo, causticMat);
  causticMesh.rotation.x = -Math.PI / 2;
  causticMesh.position.set(0.08, 0.004, 0.25);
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
    uFrostedGlass: { value: new THREE.Color('#dad6d3') },
    uFrostedEdge: { value: new THREE.Color('#b6b2af') },
    uFrostedTop: { value: new THREE.Color('#eae6e3') },
    uFrostGrainMap: { value: textures.frostRoughness },
    uKeyDir: { value: new THREE.Vector3(-0.55, 0.58, 0.62).normalize() },
    uFillDir: { value: new THREE.Vector3(0.72, 0.35, 0.58).normalize() },
    uBackDir: { value: new THREE.Vector3(0.0, 0.25, -1.0).normalize() },
    uCameraPos: { value: cameraPosition.clone() },
    uSloshX: { value: 0.0 },
    uSloshZ: { value: 0.0 },
    uIsDarkTheme: { value: 0.0 },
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

      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalNormal;
      varying vec2 vUv;

      // Subtle acid-etched micro-crystal hash for genuine tactile frosted glass grain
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
        float edgeFactor = 1.0 - cylFacing; // 0 center -> 1 outer frosted glass edge
        float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 2.4);

        float y = vLocalPos.y;
        float rLocal = length(vLocalPos.xz);

        // Tactile acid-etched sandblast grain (multi-frequency isotropic noise)
        float texGrain = texture2D(uFrostGrainMap, vec2(vUv.x * 10.0, y * 1.4)).r;
        float microCrystal = hash21(floor(vec2(vUv.x * 480.0, y * 115.0)));
        float frostNoise = (texGrain - 0.5) * 0.045 + (microCrystal - 0.5) * 0.018;

        // ---------------------------------------------------------------------
        // A. LUMINOUS VOLUMETRIC BEER-LAMBERT LIQUID COLOR
        // ---------------------------------------------------------------------
        float opticalDepth = 2.0 * pow(cylFacing, 0.68);
        float depthT = smoothstep(0.16, 1.85, opticalDepth);

        vec3 liquidCol = mix(uIlluminatedColor, uTargetColor, depthT * 0.85);
        liquidCol = mix(liquidCol, uDarkColor, pow(depthT, 2.0) * 0.30);
        // Warm sunlit backlit translucency right through the scarlet core (matches reference window light!)
        float centerBackGlow = pow(cylFacing, 1.8) * smoothstep(0.85, 3.4, y) * smoothstep(6.0, 3.0, y);
        liquidCol += uIlluminatedColor * centerBackGlow * 0.36;
        // Subtle darker vertical shadow near inner perimeter where light bends away
        liquidCol = mix(liquidCol, uDeepCore, smoothstep(0.45, 0.80, edgeFactor) * 0.22);

        // Soft diffused dip-tube silhouette softly visible off-center inside the frosted liquid
        float tubeAngle = dot(normalize(vLocalPos.xz + vec2(0.0001)), normalize(vec2(0.18, 0.98)));
        float tubeMask = smoothstep(0.996, 0.9992, tubeAngle) * smoothstep(1.2, 2.0, y) * smoothstep(5.9, 5.4, y);
        liquidCol = mix(liquidCol, liquidCol * 0.86 + vec3(0.06, 0.02, 0.01), tubeMask * 0.25);

        // ---------------------------------------------------------------------
        // B. FROSTED MILKY GLASS BASE & STUDIO AMBIENT TONE
        // ---------------------------------------------------------------------
        // Calibrated frosted satin glass color (luminous cool milky grey-white)
        vec3 baseFrost = mix(uFrostedGlass, uFrostedGlass * 0.82, uIsDarkTheme * 0.65);
        vec3 sideFrost = mix(uFrostedEdge, uFrostedEdge * 0.68, uIsDarkTheme * 0.65);
        vec3 topFrost  = mix(uFrostedTop,  uFrostedTop  * 0.84, uIsDarkTheme * 0.60);

        // Soft vertical satin lighting across the frosted cylinder (broad studio softboxes!)
        float keyWrap = clamp(dot(N, uKeyDir) * 0.5 + 0.5, 0.0, 1.0);
        float fillWrap = clamp(dot(N, uFillDir) * 0.5 + 0.5, 0.0, 1.0);
        float satinLight = 0.76 + 0.22 * pow(keyWrap, 1.2) + 0.14 * pow(fillWrap, 1.5);

        vec3 frostedWallCol = mix(baseFrost, sideFrost, smoothstep(0.32, 0.95, edgeFactor)) * satinLight;

        // ---------------------------------------------------------------------
        // C. VISIBLE 3D GLASS WALL THICKNESS ON LEFT & RIGHT EDGES
        //    (Exactly reproduces the ~13% frosted milky margins in bottle_crop_real.png!)
        // ---------------------------------------------------------------------
        float wallMask = smoothstep(0.56, 0.93, edgeFactor);
        vec3 bodyCol = mix(liquidCol, mix(frostedWallCol, uWarmBleed * 0.72 + frostedWallCol * 0.48, 0.30), wallMask * 0.84);

        // ---------------------------------------------------------------------
        // D. DEEP PARABOLIC U-BOWL LIQUID BOTTOM & THICK FROSTED GLASS BASE
        //    (Measured from bottle_measured_grid.png: graceful deep rounded U-bowl!)
        // ---------------------------------------------------------------------
        float uBowlY = 0.78 + 1.75 * pow(edgeFactor, 1.65);
        float liquidBottomMask = smoothstep(uBowlY - 0.50, uBowlY + 0.45, y);

        // Base frosted glass color with warm scarlet subsurface glow bleeding downward from U-bowl
        float baseProximity = smoothstep(uBowlY - 1.0, uBowlY + 0.18, y);
        vec3 thickBaseCol = mix(frostedWallCol, mix(frostedWallCol, uWarmBleed, 0.42), baseProximity * 0.62);

        // AUTHENTIC BOTTOM RIM TOTAL INTERNAL REFLECTION GLOW (look at bottom of bottle_crop_real.png!)
        float bottomRimGlow = smoothstep(0.30, 0.02, y) * (0.48 + 0.52 * cylFacing);
        thickBaseCol = mix(thickBaseCol, mix(uWarmBleed, uIlluminatedColor, 0.45), bottomRimGlow * 0.56);

        // Subtle darkened resting edge occlusion at y = 0.00 -> 0.08
        float heelContact = smoothstep(0.0, 0.10, y);
        thickBaseCol *= (0.88 + 0.12 * heelContact);

        // Concave bottom punt optical depth (when user tilts bottle upward to view underneath!)
        if (vLocalNormal.y < -0.45) {
          float puntRing = smoothstep(0.45, 1.45, rLocal) * smoothstep(1.95, 1.55, rLocal);
          float puntCenterRed = smoothstep(1.15, 0.15, rLocal);
          thickBaseCol = mix(uFrostedGlass * 0.92, uTargetColor * 0.85, puntCenterRed * 0.72);
          thickBaseCol = mix(thickBaseCol, uFrostedTop * 0.98, puntRing * 0.48);
        }

        vec3 col = mix(thickBaseCol, bodyCol, liquidBottomMask);

        // ---------------------------------------------------------------------
        // E. TOP FROSTED EMPTY AIRSPACE BAND & CAPILLARY LEVEL MENISCUS
        //    (Measured from bottle_measured_grid.png: meniscus at y=5.82, shoulder to y=6.96!)
        // ---------------------------------------------------------------------
        float sloshOffset = vLocalPos.x * uSloshX + vLocalPos.z * uSloshZ;
        float capillaryLift = 0.16 * pow(edgeFactor, 2.2);
        float meniscusY = 5.82 + sloshOffset + capillaryLift;

        float aboveLiquidMask = smoothstep(meniscusY - 0.18, meniscusY + 0.20, y);

        // Narrow central blurred red pump stem reflection inside crisp milky frosted top airspace!
        float stemWidth = exp(-pow(edgeFactor * 9.5, 2.0));
        float stemHeight = smoothstep(6.92, 6.20, y) * smoothstep(5.65, 5.95, y);
        vec3 airspaceCol = mix(frostedWallCol, topFrost * satinLight, smoothstep(5.85, 6.85, y));
        airspaceCol = mix(airspaceCol, mix(uIlluminatedColor, uWarmBleed, 0.35), stemWidth * stemHeight * 0.52);
        // Subtle underside shadow of the mirror-gold collar on the flat shoulder deck
        float collarShadow = smoothstep(1.75, 1.24, rLocal) * smoothstep(6.75, 6.95, y);
        airspaceCol *= (1.0 - collarShadow * 0.30);

        float meniscusHighlight = exp(-pow((y - meniscusY) * 9.0, 2.0)) * (1.0 - wallMask * 0.5);
        vec3 meniscusTint = mix(uIlluminatedColor * 1.15, topFrost, 0.38);

        col = mix(col, airspaceCol, aboveLiquidMask);
        col = mix(col, meniscusTint, meniscusHighlight * 0.22);

        // ---------------------------------------------------------------------
        // F. BROAD ACID-ETCHED SATIN STUDIO HIGHLIGHTS (ZERO GLOSSY PLASTIC DOTS!)
        // ---------------------------------------------------------------------
        // Crisp architectural shoulder bevel catches soft overhead skylight
        float shoulderBevelLight = smoothstep(6.58, 6.92, y) * smoothstep(6.96, 6.86, y) * (0.4 + 0.6 * keyWrap);
        col += vec3(0.14, 0.135, 0.13) * shoulderBevelLight;

        // Broad vertical satin softbox ribbon on left & right cylinder shoulders (roughness ~0.48)
        vec3 H1 = normalize(uKeyDir + V);
        vec3 H2 = normalize(uFillDir + V);
        float satinRibbon1 = pow(max(dot(N, H1), 0.0), 7.5) * 0.13;
        float satinRibbon2 = pow(max(dot(N, H2), 0.0), 9.0) * 0.08;
        col += vec3(1.0, 0.98, 0.96) * (satinRibbon1 + satinRibbon2);

        // Subtle cool Fresnel silhouette edge so frosted bottle separates cleanly on dark AND light backgrounds
        col += mix(vec3(0.08), vec3(0.16), uIsDarkTheme) * fresnel * (0.45 + 0.55 * smoothstep(0.0, 6.8, y));

        // Apply tactile acid-etched micro-sandblast frost grain
        col += vec3(frostNoise);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const bottleMesh = new THREE.Mesh(bottleGeo, bottleOpticalMat);
  bottleMesh.renderOrder = 0;
  bottleGroup.add(bottleMesh);
  disposableMats.push(bottleOpticalMat);

  // Thin outer micro-frosted Fresnel rim accent (zero sharp plastic dots, purely velvety rim depth)
  const outerRimGeo = new THREE.LatheGeometry(bottlePoints, 192);
  outerRimGeo.scale(1.0015, 1.0005, 1.0015);
  disposableGeos.push(outerRimGeo);

  const outerRimUniforms: Record<string, THREE.IUniform> = {
    uCameraPos: { value: cameraPosition.clone() },
    uIsDarkTheme: { value: 0.0 },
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
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(uCameraPos - vWorldPos);
        float rim = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.4);
        vec3 rimCol = mix(vec3(0.95, 0.94, 0.93), vec3(0.85, 0.83, 0.82), uIsDarkTheme);
        gl_FragColor = vec4(rimCol, rim * mix(0.28, 0.36, uIsDarkTheme));
      }
    `,
  });
  const outerRimMesh = new THREE.Mesh(outerRimGeo, outerRimMat);
  outerRimMesh.renderOrder = 1;
  bottleGroup.add(outerRimMesh);
  disposableMats.push(outerRimMat);

  // ---------------------------------------------------------------------------
  // 3. CRISP HOT-STAMPED METALLIC GOLD FOIL DECAL
  //    Spans y = 0.05 -> 6.60 so EUPHORIA sits high near meniscus & Elixir De Parfum sits on frosted base!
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
    emissive: new THREE.Color(0x523c16),
    emissiveMap: textures.initialLabel,
    emissiveIntensity: 0.58,
    transparent: true,
    roughness: 0.24,
    metalness: 0.54,
    envMapIntensity: 1.45,
    depthWrite: false,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.set(0, 3.325, 0);
  labelMesh.renderOrder = 2;
  bottleGroup.add(labelMesh);
  disposableMats.push(labelMat);

  // ---------------------------------------------------------------------------
  // 4. PRECISION CNC-MACHINED THREE-PART METALLIC CAP + REMOVABLE ATOMIZER HEAD!
  //    Collar r=1.24 (y=6.96->7.89) fixed to bottle neck | Inner Atomizer Nozzle
  //    Knurl Over-Cap r=1.53 (y=7.89->9.63) + Crown r=1.19 (y=9.63->10.05) inside capLiftGroup!
  // ---------------------------------------------------------------------------
  const capLiftGroup = new THREE.Group();
  bottleGroup.add(capLiftGroup);

  const capSmoothMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(s.capColor),
    metalness: 1.0,
    roughness: s.capRoughness,
    envMapIntensity: 1.85,
  });
  disposableMats.push(capSmoothMat);

  // 4A. Fixed Lower Mirror-Gold Collar with subtle CNC chamfers + stepped inner atomizer neck
  const collarPoints = [
    new THREE.Vector2(1.18, 6.96),
    new THREE.Vector2(1.23, 6.965),
    new THREE.Vector2(1.24, 6.985),
    new THREE.Vector2(1.24, 7.87),
    new THREE.Vector2(1.23, 7.89),
    new THREE.Vector2(1.06, 7.89),
    new THREE.Vector2(1.06, 7.98),
    new THREE.Vector2(0.72, 7.98),
    new THREE.Vector2(0.72, 8.12),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPoints, 128);
  collarGeo.computeVertexNormals();
  const collarMesh = new THREE.Mesh(collarGeo, capSmoothMat);
  bottleGroup.add(collarMesh);
  disposableGeos.push(collarGeo);

  // 4A-bis. Precision Brushed-Gold Inner Perfume Atomizer Spray Head (revealed when cap lifts!)
  const atomizerPoints = [
    new THREE.Vector2(0.64, 8.12),
    new THREE.Vector2(0.68, 8.14),
    new THREE.Vector2(0.68, 8.84),
    new THREE.Vector2(0.64, 8.88),
    new THREE.Vector2(0.56, 8.89),
    new THREE.Vector2(0.0, 8.89),
  ];
  const atomizerGeo = new THREE.LatheGeometry(atomizerPoints, 96);
  atomizerGeo.computeVertexNormals();
  const atomizerMesh = new THREE.Mesh(atomizerGeo, capSmoothMat);
  bottleGroup.add(atomizerMesh);
  disposableGeos.push(atomizerGeo);

  // Subtle recessed dark-bronze spray mist orifice on the front of the atomizer nozzle
  const orificeRingGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 32);
  const orificeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#231d17'),
    metalness: 0.72,
    roughness: 0.35,
  });
  const orificeMesh = new THREE.Mesh(orificeRingGeo, orificeMat);
  orificeMesh.rotation.x = Math.PI / 2;
  orificeMesh.position.set(0, 8.54, 0.665);
  bottleGroup.add(orificeMesh);
  disposableGeos.push(orificeRingGeo);
  disposableMats.push(orificeMat);

  // 4B. Removable Overhanging Knurled Cap Core (machined underside recess + top shoulder deck)
  const bandCorePoints = [
    new THREE.Vector2(0.84, 7.92),
    new THREE.Vector2(1.22, 7.89),
    new THREE.Vector2(1.50, 7.89),
    new THREE.Vector2(1.53, 7.925), // crisp 45-deg bottom chamfer
    new THREE.Vector2(1.53, 7.94),
    new THREE.Vector2(1.50, 7.94),
    new THREE.Vector2(1.50, 9.58),
    new THREE.Vector2(1.53, 9.58),
    new THREE.Vector2(1.53, 9.595), // crisp 45-deg top chamfer
    new THREE.Vector2(1.50, 9.63),
    new THREE.Vector2(1.18, 9.63),
  ];
  const bandCoreGeo = new THREE.LatheGeometry(bandCorePoints, 128);
  bandCoreGeo.computeVertexNormals();
  const bandCoreMesh = new THREE.Mesh(bandCoreGeo, capSmoothMat);
  capLiftGroup.add(bandCoreMesh);
  disposableGeos.push(bandCoreGeo);

  // 4C. Precision 128-Diamond Swiss Knurled Outer Cylinder Band
  const knurlGeo = new THREE.CylinderGeometry(1.532, 1.532, 1.66, 192, 1, true);
  const knurlMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(s.capColor),
    metalness: 1.0,
    roughness: s.knurlRoughness,
    roughnessMap: textures.knurlRoughness,
    normalMap: textures.knurlNormal,
    normalScale: new THREE.Vector2(2.15, 2.15),
    envMapIntensity: 1.65,
  });
  const knurlMesh = new THREE.Mesh(knurlGeo, knurlMat);
  knurlMesh.position.set(0, 8.76, 0);
  capLiftGroup.add(knurlMesh);
  disposableGeos.push(knurlGeo);
  disposableMats.push(knurlMat);

  // 4D. Top Recessed Mirror-Gold Crown Lip & Flat Top Disc (matching 3.43.09 PM.jpeg!)
  const crownPoints = [
    new THREE.Vector2(1.18, 9.63),
    new THREE.Vector2(1.19, 9.645),
    new THREE.Vector2(1.19, 10.01),
    new THREE.Vector2(1.16, 10.045),
    new THREE.Vector2(1.10, 10.055),
    new THREE.Vector2(0.0, 10.055),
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
