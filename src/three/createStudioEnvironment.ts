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
  // Warm studio room midtone prevents stark pure-black stripes on mirror champagne-bronze metal
  envScene.background = new THREE.Color(0x3a342e);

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

  // Broad architectural gallery window softbox (front-left)
  addPanel(8.5, 16, [-8.5, 4.5, 7.5], [0, Math.PI * 0.28, 0], 0xfff8ee, 3.6);

  // Warm champagne highlight strip (front-right, creates realistic studio highlight on collar)
  addPanel(4.8, 15, [7.2, 4.0, 8.2], [0, -Math.PI * 0.24, 0], 0xffefd2, 4.0);

  // Warm gold-amber side bounce card
  addPanel(6.5, 12, [10.5, 2.5, 1.5], [0, -Math.PI * 0.48, 0], 0xf0c97a, 2.8);

  // Overhead museum diffused skylight
  addPanel(16, 16, [0, 14, 1], [Math.PI / 2, 0, 0], 0xf8f6f2, 2.6);

  // Rear rim softbox
  addPanel(12, 12, [0, 5.5, -11.5], [0, 0, 0], 0xfff3e0, 3.2);

  // Soft cool fill panel (far left)
  addPanel(8, 12, [-11, 3, -2], [0, Math.PI * 0.46, 0], 0xdce4f0, 2.0);

  // Muted dark espresso-charcoal studio contrast flags (soft natural depth, never harsh black)
  addPanel(3.4, 16, [-2.6, 3.5, 10.5], [0, Math.PI * 0.08, 0], 0x221d18, 1.0);
  addPanel(3.0, 16, [3.0, 3.5, 10.2], [0, -Math.PI * 0.1, 0], 0x241e19, 1.0);
  addPanel(14, 14, [0, -9, 0], [-Math.PI / 2, 0, 0], 0x3b3632, 1.0);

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
