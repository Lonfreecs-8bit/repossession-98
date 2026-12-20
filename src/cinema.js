// Décors des cinématiques (bible "Écran d'accueil & cinématiques") :
// - la cabine d'ascenseur, réelle, derrière les portes du 4e étage (on en sort en jouant) ;
// - l'extérieur de la tour brutaliste de 12 étages sous la pluie (plan 1 de l'introduction).
import * as THREE from 'three';
import { ps1Material } from './ps1.js';
import { box } from './collide.js';
import { canvas, toTexture, grime, rnd, plain } from './textures.js';

// ---------- Cabine ----------
function steelTex() { // inox brossé rayé
  const [c, g] = canvas(64, 128);
  g.fillStyle = '#6E7478'; g.fillRect(0, 0, 64, 128);
  for (let x = 0; x < 64; x++) { g.fillStyle = `rgba(${x % 2 ? 40 : 160},${x % 2 ? 44 : 166},${x % 2 ? 48 : 170},0.12)`; g.fillRect(x, 0, 1, 128); }
  for (let i = 0; i < 30; i++) { // rayures au couteau
    g.fillStyle = 'rgba(200,205,210,0.4)'; let x = rnd() * 64, y = 20 + rnd() * 100;
    for (let k = 0; k < 6 + rnd() * 12; k++) { x += rnd() * 2 - 0.6; y += rnd() * 2 - 1; g.fillRect(x | 0, y | 0, 1, 1); }
  }
  grime(g, 64, 128, 0.4, 0.2);
  return toTexture(c);
}
function panelTex() { // boutonnière : 0 à 12, le 4 allumé
  const [c, g] = canvas(32, 64);
  g.fillStyle = '#5A5E62'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#3A3E42'; g.fillRect(2, 2, 28, 60);
  g.font = 'bold 6px monospace'; g.textAlign = 'center';
  for (let i = 0; i <= 12; i++) {
    const x = 10 + (i % 2) * 12, y = 58 - Math.floor(i / 2) * 8;
    g.fillStyle = i === 4 ? '#E07A1E' : '#1E2024'; g.beginPath(); g.arc(x, y - 2, 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = i === 4 ? '#2A1606' : '#8A8E92'; g.fillText(String(i), x, y);
  }
  return toTexture(c, false);
}
function ceilingTex() { // dalle lumineuse + grille de haut-parleur
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#4A4E50'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#D8D2B8'; g.fillRect(8, 6, 48, 30);
  g.fillStyle = 'rgba(90,80,60,0.5)'; for (let i = 0; i < 8; i++) g.fillRect(10 + rnd() * 44 | 0, 8 + rnd() * 26 | 0, 3, 2); // insectes morts
  g.fillStyle = '#1A1C1E'; g.beginPath(); g.arc(32, 50, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#5A5E62'; for (let y = 43; y < 58; y += 2) for (let x = 25; x < 40; x += 2) g.fillRect(x, y, 1, 1);
  return toTexture(c, false);
}

export function buildCabin(scene, T) {
  const AMB = 0x9a9480;
  const mats = [];
  const M = (tex, extra = {}) => { const m = ps1Material(tex, { zone: 2, ambient: AMB, ao: 0, ...extra }); mats.push(m); return m; };
  const steel = M(steelTex()), floorM = M(plain('#2A2826', 16, 16, 0.6)), ceil = M(ceilingTex(), { tint: 0xffffff });
  const W = 1.2, D = 1.3, H = 2.25;
  const add = (geo, m, x, y, z, ry = 0, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); scene.add(o); return o; };
  add(new THREE.PlaneGeometry(W, D), floorM, 0, 0.002, -D / 2, 0, -Math.PI / 2);
  add(new THREE.PlaneGeometry(W, D), ceil, 0, H, -D / 2, 0, Math.PI / 2);
  add(new THREE.PlaneGeometry(W, H, 2, 4), steel, 0, H / 2, -D);                         // fond
  add(new THREE.PlaneGeometry(D, H, 2, 4), steel, -W / 2, H / 2, -D / 2, Math.PI / 2);   // gauche
  add(new THREE.PlaneGeometry(D, H, 2, 4), steel, W / 2, H / 2, -D / 2, -Math.PI / 2);   // droite
  add(new THREE.PlaneGeometry(0.16, 0.32), M(panelTex()), W / 2 - 0.003, 1.15, -0.25, -Math.PI / 2); // boutons
  add(new THREE.BoxGeometry(0.03, 0.03, 1.1), M(plain('#9A9C98', 8, 8, 0.2)), -W / 2 + 0.05, 0.92, -D / 2); // main courante
  // Portes coulissantes intérieures (face à la caméra quand on regarde vers le couloir)
  const doorTex = steelTex();
  const doorL = add(new THREE.PlaneGeometry(0.6, 2.05, 1, 3), M(doorTex), -0.3, 1.025, -0.03, Math.PI);
  const doorR = add(new THREE.PlaneGeometry(0.6, 2.05, 1, 3), M(doorTex), 0.3, 1.025, -0.03, Math.PI);
  const seam = add(new THREE.PlaneGeometry(0.012, 2.05), M(plain('#101214', 4, 4, 0)), 0, 1.025, -0.031, Math.PI);

  const colliders = [box(-0.8, -0.6, -1.5, 0), box(0.6, 0.8, -1.5, 0), box(-0.8, 0.8, -1.5, -1.3)];
  let open = 0, shake = 0, t = 0, flick = 1;
  return {
    colliders,
    set open(v) { open = v; }, get open() { return open; },
    set shake(v) { shake = v; },
    update(dt) {
      t += dt;
      const e = open * open * (3 - 2 * open); // portes : lent - vite - lent
      doorL.position.x = -0.3 - e * 0.6; doorR.position.x = 0.3 + e * 0.6; seam.visible = e < 0.02;
      flick = shake > 0 && Math.random() < 0.04 ? 0.55 : 1;   // la dalle lumineuse sautille pendant la montée
      for (const m of mats) m.uniforms.uAmbient.value.setHex(AMB).multiplyScalar(flick);
    },
    // secousse de cabine appliquée à la caméra
    jolt(cam) { if (shake > 0) { cam.position.x += (Math.random() - 0.5) * 0.006 * shake; cam.position.y += (Math.random() - 0.5) * 0.008 * shake; } },
  };
}

// ---------- Extérieur : la tour sous la pluie ----------
function facadeTex() { // 12 étages x 8 fenêtres, panneaux de béton, quelques fenêtres jaune sodium ou bleu télé
  const [c, g] = canvas(128, 256);
  g.fillStyle = '#3A3C38'; g.fillRect(0, 0, 128, 256);
  grime(g, 128, 256, 0.8, 0.3);
  const lit = new Set(['3-2', '5-6', '7-1', '8-4', '10-6', '4-4', '11-3', '2-7']);
  for (let f = 0; f < 12; f++) {
    const y = 256 - (f + 1) * 21;
    g.fillStyle = '#2A2C28'; g.fillRect(0, y + 17, 128, 3);               // nez de balcon
    for (let w = 0; w < 8; w++) {
      const x = 4 + w * 15.5, key = `${f}-${w}`;
      let col = '#0E1210';
      if (key === '3-2') col = '#E0A040';                                   // 4e étage, appartement 402 : la seule lueur chaude
      else if (lit.has(key)) col = rnd() < 0.5 ? '#C89A40' : '#5A7CB8';
      g.fillStyle = col; g.fillRect(x | 0, y + 4, 10, 11);
      if (col !== '#0E1210') { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x | 0, y + 4 + (rnd() * 6 | 0), 10, 2); } // store
      g.fillStyle = '#1A1C1A'; g.fillRect((x + 5) | 0, y + 4, 1, 11);
    }
  }
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(20,20,16,0.35)'; g.fillRect(rnd() * 128 | 0, rnd() * 256 | 0, 1, 10 + rnd() * 30 | 0); } // coulures
  return toTexture(c, false);
}
function wetGroundTex() {
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#121412'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(200,150,70,${rnd() * 0.25})`; g.fillRect(rnd() * 64 | 0, rnd() * 64 | 0, 2 + rnd() * 6 | 0, 1); } // reflets sodium
  return toTexture(c);
}

export function buildExterior() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a120e); // ciel noir-vert sans étoiles
  const M = (tex, extra = {}) => ps1Material(tex, { zone: 99, ambient: 0x8a8a80, ao: 0, ...extra });
  const facade = M(facadeTex(), { emissive: 0 }), side = M(plain('#2E302C', 16, 16, 0.6));
  const tower = new THREE.Mesh(new THREE.BoxGeometry(18, 36, 12, 1, 6, 1), [side, side, side, side, facade, side]);
  tower.position.set(0, 18, -6); scene.add(tower);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40, 6, 4), M(wetGroundTex(), {}));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 10); scene.add(ground);
  // Lampadaire au sodium
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 7, 5), M(plain('#1A1C1A')));
  pole.position.set(6, 3.5, 5); scene.add(pole);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.4), M(plain('#E0A040'), { emissive: 1, tint: 0xffc070 }));
  lamp.position.set(5.6, 7, 5); scene.add(lamp);

  // Pluie fine : segments qui tombent autour de la caméra
  const N = 500, pos = new Float32Array(N * 6), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([(Math.random() - 0.5) * 16, Math.random() * 14, 2 + Math.random() * 12]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x5a6a62, transparent: true, opacity: 0.6 }));
  scene.add(rain);

  const camera = new THREE.PerspectiveCamera(70, 4 / 3, 0.1, 200);
  let t = 0;
  return {
    scene, camera,
    update(dt) {
      t += dt;
      // contre-plongée écrasante, très lente dérive
      camera.position.set(-2.5 + t * 0.08, 1.3, 9);
      camera.lookAt(0.5, 22 + t * 0.15, -6);
      for (let i = 0; i < N; i++) {
        const s = seeds[i]; s[1] -= dt * 9; if (s[1] < 0) s[1] += 14;
        pos.set([s[0], s[1], s[2], s[0] - 0.05, s[1] - 0.45, s[2]], i * 6);
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
