import * as THREE from 'three';

export interface OrbitingGalleryHandles {
  group: THREE.Group;
  update: (
    scrollProgress: number,
    timeSec: number,
    pointerX: number,
    pointerY: number,
    visible: boolean
  ) => void;
  dispose: () => void;
}

interface GalleryCardSpec {
  url: string;
  width: number;
  height: number;
  // Tight curated cluster around the bottle at scroll = 0 (Hero Beat 1)
  heroPos: [number, number, number];
  heroRotZ: number;
  // Expanded floating scatter as user scrolls through Beats 2 -> 4
  scatterOffset: [number, number, number];
  orbitSpeed: number;
  phase: number;
}

const GALLERY_CARDS: GalleryCardSpec[] = [
  // Upper-left editorial silk ritual
  {
    url: '/images/editorial-ritual.jpg',
    width: 2.35,
    height: 3.05,
    heroPos: [-4.65, 8.25, -2.6],
    heroRotZ: -0.04,
    scatterOffset: [-4.8, 3.6, -1.8],
    orbitSpeed: 0.34,
    phase: 0.2,
  },
  // Upper-right Grasse atelier sanctuary
  {
    url: '/images/atelier-sanctuary.jpg',
    width: 2.85,
    height: 2.25,
    heroPos: [4.85, 8.15, -2.4],
    heroRotZ: 0.035,
    scatterOffset: [4.6, 3.2, -1.4],
    orbitSpeed: 0.29,
    phase: 1.4,
  },
  // Mid-left QAYRA rose-garnet bottle study (expands wide/low so Beat 2 text breathes cleanly)
  {
    url: '/images/bottle-qayra.jpg',
    width: 2.35,
    height: 2.85,
    heroPos: [-4.05, 4.45, -1.65],
    heroRotZ: 0.02,
    scatterOffset: [-6.8, -3.6, 0.8],
    orbitSpeed: 0.41,
    phase: 2.3,
  },
  // Mid-right RÊVE BLANC champagne-ivory study (expands wide/high so Beat 3 text breathes cleanly)
  {
    url: '/images/bottle-albatre.jpg',
    width: 2.35,
    height: 2.85,
    heroPos: [4.05, 4.65, -1.85],
    heroRotZ: -0.025,
    scatterOffset: [6.8, 4.2, 0.6],
    orbitSpeed: 0.37,
    phase: 3.1,
  },
  // Lower-left raw botanical ingredients still life
  {
    url: '/images/campaign-ingredients.jpg',
    width: 2.25,
    height: 2.45,
    heroPos: [-4.55, 1.95, -2.9],
    heroRotZ: -0.03,
    scatterOffset: [-6.4, -3.4, 1.4],
    orbitSpeed: 0.32,
    phase: 4.0,
  },
  // Lower-right LUEUR BLANCHE coastal sapphire study
  {
    url: '/images/bottle-lueur.jpg',
    width: 2.25,
    height: 2.55,
    heroPos: [4.45, 2.05, -2.65],
    heroRotZ: 0.03,
    scatterOffset: [6.4, -3.2, 1.2],
    orbitSpeed: 0.38,
    phase: 4.9,
  },
  // Far-left VELOURS NOIR smoked plum study (peeking cleanly outside mid-left)
  {
    url: '/images/bottle-velours.jpg',
    width: 2.05,
    height: 2.55,
    heroPos: [-6.55, 5.55, -4.4],
    heroRotZ: -0.05,
    scatterOffset: [-5.8, 5.2, -2.4],
    orbitSpeed: 0.27,
    phase: 5.7,
  },
  // Far-right SECRET D'AMOUR emerald botanical study
  {
    url: '/images/bottle-sylve.jpg',
    width: 2.05,
    height: 2.55,
    heroPos: [6.55, 4.45, -4.2],
    heroRotZ: 0.04,
    scatterOffset: [6.2, -4.2, -1.8],
    orbitSpeed: 0.31,
    phase: 0.9,
  },
  // Upper-center distant champagne silk drapery (soft background behind cap halo)
  {
    url: '/images/silk-refraction.jpg',
    width: 2.65,
    height: 2.15,
    heroPos: [0.15, 7.65, -5.2],
    heroRotZ: 0.01,
    scatterOffset: [0.8, 5.2, -3.2],
    orbitSpeed: 0.25,
    phase: 2.8,
  },
];

/**
 * Signature Lumina 3D Orbiting Editorial Photography Cloud.
 * Clusters gracefully around the 3D bottle in Hero Beat 1 (leaving the bottle's
 * hot-stamped front gold foil completely unobstructed), then smoothly scatters
 * outward into airy 3D parallax orbit as the user scrolls down the 400vh stage.
 */
export function createOrbitingGallery(loader: THREE.TextureLoader): OrbitingGalleryHandles {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const meshes: Array<{ mesh: THREE.Mesh; spec: GalleryCardSpec }> = [];

  for (const spec of GALLERY_CARDS) {
    const tex = loader.load(spec.url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    texs.push(tex);

    const geo = new THREE.PlaneGeometry(spec.width, spec.height);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    });
    geos.push(geo);
    mats.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(spec.heroPos[0], spec.heroPos[1], spec.heroPos[2]);
    mesh.rotation.z = spec.heroRotZ;
    mesh.renderOrder = -3;
    group.add(mesh);
    meshes.push({ mesh, spec });
  }

  const update = (
    scrollProgress: number,
    timeSec: number,
    pointerX: number,
    pointerY: number,
    visible: boolean
  ) => {
    group.visible = visible;
    if (!visible) return;

    const p = Math.max(0, Math.min(1, scrollProgress));
    // Smooth eased expansion from clustered Hero ring -> wide floating 3D gallery
    const scatterEase = 1 - Math.pow(1 - Math.min(p * 1.45, 1), 2.4);
    const swirlAngle = p * 0.55;

    for (let i = 0; i < meshes.length; i++) {
      const { mesh, spec } = meshes[i];
      const bobY = Math.sin(timeSec * spec.orbitSpeed + spec.phase) * 0.16;
      const bobX = Math.cos(timeSec * (spec.orbitSpeed * 0.8) + spec.phase) * 0.11;

      const baseX = spec.heroPos[0] + spec.scatterOffset[0] * scatterEase;
      const baseY = spec.heroPos[1] + spec.scatterOffset[1] * scatterEase;
      const baseZ = spec.heroPos[2] + spec.scatterOffset[2] * scatterEase;

      // Gentle orbital sweep around the bottle's Y axis as scroll progresses
      const cosA = Math.cos(swirlAngle * (i % 2 === 0 ? 1 : -0.65));
      const sinA = Math.sin(swirlAngle * (i % 2 === 0 ? 1 : -0.65));
      const rotX = baseX * cosA - baseZ * sinA;
      const rotZ = baseX * sinA + baseZ * cosA;

      mesh.position.set(
        rotX + bobX + pointerX * (0.35 + (i % 3) * 0.14),
        baseY + bobY + pointerY * 0.22,
        rotZ
      );

      // Subtle cinematic tilt toward viewer as planes orbit
      mesh.rotation.y = -rotX * 0.035 + pointerX * 0.08;
      mesh.rotation.x = pointerY * -0.05;
      mesh.rotation.z = spec.heroRotZ + Math.sin(timeSec * 0.35 + spec.phase) * 0.015;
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
