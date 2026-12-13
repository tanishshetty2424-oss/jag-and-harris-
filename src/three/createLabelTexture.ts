import * as THREE from 'three';
import type { PerfumeProduct } from '../data/perfumes';

const textureCache = new Map<string, THREE.Texture>();

/**
 * Dynamically renders a razor-sharp 2048x2048 hot-stamped metallic gold/silver foil decal
 * in unified Cormorant Garamond for every JAGS & HARIS signature bottle.
 * Keeps width strictly within the flat-facing front arc (<= 1060px of 2048px) so even long names
 * like SECRET D'AMOUR, LUEUR BLANCHE, and VELOURS NOIR sit centered with zero cylindrical edge clipping.
 */
export function getBottleLabelTexture(
  perfume: PerfumeProduct,
  _loader: THREE.TextureLoader
): THREE.Texture {
  const cached = textureCache.get(perfume.id);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 2048, 2048);
    ctx.textBaseline = 'top';

    const drawTrackedText = (
      text: string,
      y: number,
      baseSize: number,
      weight: string,
      italic: boolean,
      baseTracking: number,
      scaleY: number,
      maxWidth: number,
      fillPrimary: string,
      fillEdge: string,
      fillHi: string
    ) => {
      ctx.save();
      let size = baseSize;
      let tracking = baseTracking;
      const chars = Array.from(text);

      const measureTotal = (s: number, tr: number) => {
        ctx.font = `${italic ? 'italic ' : ''}${weight} ${s}px "Cormorant Garamond", Georgia, serif`;
        const w = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0);
        return w + tr * Math.max(0, chars.length - 1);
      };

      let totalWidth = measureTotal(size, tracking);
      while (totalWidth > maxWidth && size > 56) {
        size -= 5;
        tracking = Math.max(4, tracking * 0.94);
        totalWidth = measureTotal(size, tracking);
      }

      ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px "Cormorant Garamond", Georgia, serif`;
      let cursorX = (2048 - totalWidth) / 2;

      ctx.translate(0, y);
      ctx.scale(1, scaleY);

      // Subtle vertical metallic sheen gradient across the hot-stamped foil
      const foilGrad = ctx.createLinearGradient(0, 0, 0, size);
      foilGrad.addColorStop(0, fillHi);
      foilGrad.addColorStop(0.42, fillPrimary);
      foilGrad.addColorStop(0.78, fillHi);
      foilGrad.addColorStop(1, fillPrimary);

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const chW = ctx.measureText(ch).width;
        ctx.fillStyle = fillEdge;
        ctx.fillText(ch, cursorX + 2.5, 2.5);
        ctx.fillStyle = fillHi;
        ctx.fillText(ch, cursorX - 1.2, -1.2);
        ctx.fillStyle = foilGrad;
        ctx.fillText(ch, cursorX, 0);
        cursorX += chW + tracking;
      }
      ctx.restore();
    };

    // Main hot-stamped perfume title centered strictly inside front camera arc
    drawTrackedText(
      perfume.name,
      500,
      192,
      '600',
      false,
      12,
      1.16,
      1040,
      perfume.shader.foilPrimary,
      perfume.shader.foilEdge,
      perfume.shader.foilHighlight
    );

    // Calligraphic house signature tucked gracefully below title
    drawTrackedText(
      'Jags & Haris',
      748,
      102,
      '500',
      true,
      4,
      1.04,
      780,
      perfume.shader.foilPrimary,
      perfume.shader.foilEdge,
      perfume.shader.foilHighlight
    );

    // Lower fragrance edition subtitle resting on the milky frosted heel
    drawTrackedText(
      perfume.subtitle,
      1792,
      118,
      '500',
      false,
      7,
      1.04,
      960,
      perfume.shader.foilPrimary,
      perfume.shader.foilEdge,
      perfume.shader.foilHighlight
    );
  }

  const canvasTex = new THREE.CanvasTexture(canvas);
  canvasTex.wrapS = THREE.ClampToEdgeWrapping;
  canvasTex.wrapT = THREE.ClampToEdgeWrapping;
  canvasTex.colorSpace = THREE.SRGBColorSpace;
  canvasTex.anisotropy = 8;
  canvasTex.needsUpdate = true;
  textureCache.set(perfume.id, canvasTex);
  return canvasTex;
}

export function disposeLabelTextures(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}
