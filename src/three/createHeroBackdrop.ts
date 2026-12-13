import * as THREE from 'three';

export interface HeroBackdropHandles {
  group: THREE.Group;
  moteUniforms: Record<string, THREE.IUniform>;
  dispose: () => void;
}

/**
 * Floating Sunlit Champagne-Gold Dust Motes (THREE.Points).
 * Renders transparently inside the single persistent <GlobalBottleCanvas> around the 3D bottle
 * so the colossal JAGS & HARIS architectural display typography sits cleanly BEHIND the bottle
 * in true 3D foreground/background depth.
 */
export function createHeroBackdropShader(): HeroBackdropHandles {
  const group = new THREE.Group();

  const MOTE_COUNT = 56;
  const positions = new Float32Array(MOTE_COUNT * 3);
  const scales = new Float32Array(MOTE_COUNT);
  const phases = new Float32Array(MOTE_COUNT);

  for (let i = 0; i < MOTE_COUNT; i++) {
    const f1 = (i * 0.6180339887) % 1;
    const f2 = (i * 0.3819660113 + 0.17) % 1;
    const f3 = (i * 0.7548776662 + 0.41) % 1;
    positions[i * 3 + 0] = (f1 - 0.5) * 16.5;
    positions[i * 3 + 1] = f2 * 11.8 - 0.6;
    positions[i * 3 + 2] = (f3 - 0.5) * 7.8 - 0.8;
    scales[i] = 0.55 + (((i * 19) % 11) / 11) * 1.15;
    phases[i] = f3 * Math.PI * 2.0;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  moteGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  moteGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const moteUniforms: Record<string, THREE.IUniform> = {
    uTime: { value: 0 },
    uOpacity: { value: 1 },
    uIsDark: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uStageOffsetX: { value: 0 },
    uPixelRatio: { value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2) },
  };

  const moteMat = new THREE.ShaderMaterial({
    uniforms: moteUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    vertexShader: `
      attribute float aScale;
      attribute float aPhase;

      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uStageOffsetX;
      uniform float uPixelRatio;

      varying float vAlpha;

      void main() {
        vec3 pos = position;
        pos.x += uStageOffsetX * 0.65;

        float driftY = mod(pos.y + uTime * (0.14 + aScale * 0.06) + 1.0, 12.2) - 0.8;
        pos.y = driftY;
        pos.x += sin(uTime * 0.42 + aPhase) * 0.36 + uPointer.x * (0.45 + pos.z * 0.08);
        pos.y += uPointer.y * 0.25;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = (28.0 * aScale * uPixelRatio) / max(-mvPosition.z, 1.0);

        float edgeFade = smoothstep(-0.6, 1.8, pos.y) * smoothstep(11.2, 8.2, pos.y);
        float twinkle = 0.56 + 0.44 * sin(uTime * 1.15 + aPhase * 3.1);
        vAlpha = edgeFade * twinkle;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uIsDark;
      varying float vAlpha;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float core = exp(-dist * dist * 16.0);
        vec3 lightMote = vec3(0.76, 0.58, 0.28);
        vec3 darkMote = vec3(0.90, 0.76, 0.46);
        vec3 col = mix(lightMote, darkMote, uIsDark);
        float alpha = core * vAlpha * uOpacity * mix(0.42, 0.52, uIsDark);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const motePoints = new THREE.Points(moteGeo, moteMat);
  motePoints.renderOrder = 3;
  group.add(motePoints);

  return {
    group,
    moteUniforms,
    dispose: () => {
      moteGeo.dispose();
      moteMat.dispose();
    },
  };
}
