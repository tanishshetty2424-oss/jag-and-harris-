import * as THREE from 'three';

/**
 * Generates a true High-Dynamic-Range (HDR) studio softbox PMREM environment map.
 * Alternating high-luminance softboxes (intensity 3.5-6.5) with deep negative-fill
 * charcoal studio flags gives mirror-polished gold collars crisp luxury contrast bands
 * and makes 128-facet Swiss diamond knurling sparkle without dull flatness.
 */
export function createLuxuryStudioEnvironment(renderer: THREE.WebGLRenderer): {
  envTexture: THREE.Texture;
  dispose: () => void;
} {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  // Warm sunlit parchment-taupe studio room midtone (gives brushed gold rich warmth, zero black dead zones)
  envScene.background = new THREE.Color(0x524538);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    rot: [number, number, number],
    hex: number,
    intensity: number
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(hex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
    disposableGeos.push(geo);
    disposableMats.push(mat);
  };

  // Bright warm sunlit window softbox (front-right matching hero diagonal sunlight beams)
  addPanel(8.5, 16, [7.6, 5.2, 8.2], [0, -Math.PI * 0.22, 0], 0xfff3e0, 4.2);

  // Broad warm champagne-cream fill diffuser (front-left & center-front)
  addPanel(9.0, 15, [-7.2, 4.2, 8.0], [0, Math.PI * 0.24, 0], 0xf3e5d2, 2.8);

  // Warm antique-gold side bounce card (right side)
  addPanel(7.5, 13, [10.5, 2.8, 1.5], [0, -Math.PI * 0.48, 0], 0xe2be82, 2.6);

  // Overhead warm parchment skylight
  addPanel(16, 16, [0, 14, 1], [Math.PI / 2, 0, 0], 0xfaf2e6, 2.4);

  // Rear warm cream-champagne rim softbox
  addPanel(12, 12, [0, 5.5, -11.5], [0, 0, 0], 0xfae8d0, 3.2);

  // Soft warm taupe fill panel (far left)
  addPanel(8, 12, [-11, 3, -2], [0, Math.PI * 0.46, 0], 0xd9cbbd, 1.9);

  // Slim studio contrast flags (subtle vertical dark-bronze reflections on glossy collar, never drowning woven cap!)
  addPanel(2.0, 16, [-3.4, 3.5, 10.6], [0, Math.PI * 0.10, 0], 0x241a12, 1.0);
  addPanel(1.8, 16, [2.2, 3.5, 10.6], [0, -Math.PI * 0.08, 0], 0x261c14, 1.0);
  addPanel(14, 14, [0, -9, 0], [-Math.PI / 2, 0, 0], 0x45382c, 1.0);

  const rt = pmrem.fromScene(envScene, 0.04);
  const envTexture = rt.texture;

  // Clean up temporary studio scene geometry & generator
  disposableGeos.forEach((g) => g.dispose());
  disposableMats.forEach((m) => m.dispose());
  pmrem.dispose();

  return {
    envTexture,
    dispose: () => {
      rt.dispose();
    },
  };
}
