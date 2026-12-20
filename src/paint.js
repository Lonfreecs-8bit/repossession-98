// Boîte à outils de peinture de textures "à la main" (façon Vagrant Story) :
// ombres de contact (AO) peintes, usure, rayures, texte d'étiquette, tout en pixels nets.
import * as THREE from 'three';
import { rnd } from './textures.js';

export function tex(w, h, paint, repeat = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const P = painter(g, w, h);
  paint(P, g);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function painter(g, W, H) {
  const P = {
    W, H, g,
    fill(c) { g.fillStyle = c; g.fillRect(0, 0, W, H); return P; },
    rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); return P; },
    px(x, y, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); return P; },
    circle(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); return P; },
    ring(x, y, r, c, w = 1) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); return P; },
    ellipse(x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); return P; },
    line(x0, y0, x1, y1, c, w = 1) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); return P; },
    text(s, x, y, c, size = 7, align = 'center', font = 'monospace') { g.fillStyle = c; g.font = `bold ${size}px ${font}`; g.textAlign = align; g.fillText(s, x, y); return P; },
    // grain : variations de valeur pixel par pixel
    noise(amount = 0.5, strength = 0.18, x0 = 0, y0 = 0, w = W, h = H) {
      for (let i = 0; i < w * h * amount; i++) {
        const v = rnd() < 0.5 ? 0 : 255;
        g.fillStyle = `rgba(${v},${v},${v},${rnd() * strength})`; g.fillRect(x0 + (rnd() * w) | 0, y0 + (rnd() * h) | 0, 1, 1);
      }
      return P;
    },
    // ombre de contact peinte le long des bords (AO)
    ao(size = 6, strength = 0.45, sides = 'tblr') {
      for (let i = 0; i < size; i++) {
        const a = strength * (1 - i / size) ** 1.6;
        g.fillStyle = `rgba(10,8,6,${a})`;
        if (sides.includes('t')) g.fillRect(0, i, W, 1);
        if (sides.includes('b')) g.fillRect(0, H - 1 - i, W, 1);
        if (sides.includes('l')) g.fillRect(i, 0, 1, H);
        if (sides.includes('r')) g.fillRect(W - 1 - i, 0, 1, H);
      }
      return P;
    },
    // dégradé vertical (lumière peinte)
    vgrad(c0, c1, x = 0, y = 0, w = W, h = H) {
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
      g.fillStyle = gr; g.fillRect(x, y, w, h); return P;
    },
    hgrad(c0, c1, x = 0, y = 0, w = W, h = H) {
      const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
      g.fillStyle = gr; g.fillRect(x, y, w, h); return P;
    },
    scratches(n, c = 'rgba(220,220,210,0.35)', x0 = 0, y0 = 0, w = W, h = H) {
      for (let i = 0; i < n; i++) {
        let x = x0 + rnd() * w, y = y0 + rnd() * h; const dx = rnd() * 2 - 1, dy = rnd() * 0.6 - 0.3;
        for (let k = 0; k < 3 + rnd() * 9; k++) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); x += dx; y += dy; }
      }
      return P;
    },
    stains(n, c, r = 5, x0 = 0, y0 = 0, w = W, h = H) {
      for (let i = 0; i < n; i++) {
        const cx = x0 + rnd() * w, cy = y0 + rnd() * h, rr = r * (0.5 + rnd());
        for (let k = 0; k < rr * rr * 1.5; k++) {
          const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * rr;
          g.globalAlpha = 0.5 * (1 - d / rr); g.fillStyle = c; g.fillRect((cx + Math.cos(a) * d) | 0, (cy + Math.sin(a) * d) | 0, 1, 1);
        }
      }
      g.globalAlpha = 1; return P;
    },
    // grille de points (haut-parleurs, aérations)
    dots(x, y, w, h, step, c) { for (let yy = y; yy < y + h; yy += step) for (let xx = x; xx < x + w; xx += step) P.px(xx, yy, c); return P; },
    slots(x, y, w, h, n, c, vertical = false) {
      for (let i = 0; i < n; i++) vertical ? P.rect(x + i * (w / n), y, 1, h, c) : P.rect(x, y + i * (h / n), w, 1, c);
      return P;
    },
    // flou de boîte (le filtre canvas n'existe pas partout sur iPad)
    blur(passes = 1, x0 = 0, y0 = 0, w = W, h = H) {
      for (let p = 0; p < passes; p++) {
        const src = g.getImageData(x0, y0, w, h), dst = g.createImageData(w, h), a = src.data, b = dst.data;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          let r = 0, gg = 0, bb = 0, al = 0, n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = Math.min(w - 1, Math.max(0, x + dx)), yy = Math.min(h - 1, Math.max(0, y + dy)), i = (yy * w + xx) * 4;
            r += a[i]; gg += a[i + 1]; bb += a[i + 2]; al += a[i + 3]; n++;
          }
          const o = (y * w + x) * 4; b[o] = r / n; b[o + 1] = gg / n; b[o + 2] = bb / n; b[o + 3] = al / n;
        }
        g.putImageData(dst, x0, y0);
      }
      return P;
    },
    clear(x, y, w, h) { g.clearRect(x, y, w, h); return P; },
  };
  return P;
}
