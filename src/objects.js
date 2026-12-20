// Les 12 objets saisissables (bible de production 02) : marques fictives, reliefs, 6 faces peintes,
// lumière émise et trace spécifique laissée après la saisie.
// Chaque objet est construit dans un groupe dont la base est au sol de l'objet, face avant vers +z local.
import * as THREE from 'three';
import { tex } from './paint.js';
import { rnd } from './textures.js';

// Boîte à 6 faces texturées. f = { front, back, top, bottom, left, right } (left = -x, right = +x)
export function box6(w, h, d, f, M) {
  const s = f.side;
  const m = [M(f.right || s), M(f.left || s), M(f.top || s), M(f.bottom || s), M(f.front || s), M(f.back || s)];
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
}
const put = (g, o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const cyl = (rt, rb, h, seg, m, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m);

// ---------- Textures partagées ----------
const T = {};
function T_() {
  if (T.ready) return T; T.ready = true;
  const plastic = (c, n = 0.4) => tex(32, 32, (P) => P.fill(c).noise(n, 0.12).ao(3, 0.3));
  T.greyPlastic = plastic('#333538'); T.black = plastic('#242426', 0.3); T.blackMetal = plastic('#262729');
  T.rubber = plastic('#141414', 0.2); T.beige = plastic('#A69D8A'); T.yellowWhite = plastic('#BDB7A4', 0.5);
  T.bakelite = plastic('#1C1A18', 0.3); T.metalGrey = plastic('#595C61'); T.galva = tex(32, 32, (P) => P.fill('#7E8286').noise(0.8, 0.2).scratches(8));
  T.gold = tex(32, 32, (P) => P.fill('#8A7548').noise(0.6, 0.25).stains(3, '#5E6A3E', 4));
  T.mahogany = tex(32, 32, (P) => { P.fill('#4D2C1E'); for (let y = 0; y < 32; y += 2) P.rect(0, y, 32, 1, 'rgba(30,14,8,0.35)'); P.noise(0.3, 0.1); });
  T.fauxWood = tex(32, 32, (P) => { P.fill('#593D2B'); for (let y = 0; y < 32; y += 3) P.rect(0, y, 32, 1, 'rgba(30,18,10,0.4)'); });
  T.celadon = tex(32, 32, (P) => { P.fill('#5C7064'); for (let i = 0; i < 24; i++) P.line(rnd() * 32, rnd() * 32, rnd() * 32, rnd() * 32, 'rgba(40,52,44,0.35)'); P.vgrad('rgba(255,255,240,0.15)', 'rgba(0,0,0,0.25)'); });
  T.chrome = tex(32, 32, (P) => { P.fill('#8E9499'); P.rect(4, 0, 5, 32, '#C2C8CC'); P.rect(18, 0, 2, 32, '#B0B8BE'); P.rect(24, 0, 3, 32, '#6E747A'); P.dots(1, 1, 31, 31, 7, '#7A5A40'); });
  T.waterGreen = tex(64, 64, (P) => { P.fill('#5B7A72').noise(0.4, 0.15); for (let i = 0; i < 20; i++) P.rect(rnd() * 64, rnd() < 0.5 ? 0 : 62, 2 + rnd() * 5, 2, '#8A8E8C'); P.ao(4, 0.35); });
  return T;
}

// ---------- Traces (décalques posés après saisie) ----------
const TRACE = {
  tvDust: () => tex(64, 64, (P) => { P.fill('#6A4E36'); P.noise(0.3, 0.1); for (let i = 0; i < 6; i++) P.ao(1, 0); P.g.strokeStyle = '#787670'; P.g.lineWidth = 4; P.g.strokeRect(2, 2, 60, 60); P.noise(0.4, 0.2, 0, 0, 64, 6); }),
  fourDots: () => tex(32, 32, (P) => { P.clear(0, 0, 32, 32); for (const [x, y] of [[5, 5], [27, 5], [5, 27], [27, 27]]) P.circle(x, y, 2.6, '#121212'); }),
  crumbs: () => tex(32, 32, (P) => { P.clear(0, 0, 32, 32); for (let i = 0; i < 60; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 14; P.px(16 + Math.cos(a) * d, 16 + Math.sin(a) * d, rnd() < 0.5 ? '#4A3422' : '#2E2014'); } }),
  grease: () => tex(64, 64, (P) => { P.clear(0, 0, 64, 64); P.g.strokeStyle = 'rgba(138,128,98,0.85)'; P.g.lineWidth = 5; P.g.strokeRect(3, 3, 58, 58); P.stains(4, 'rgba(120,108,70,0.6)', 8, 4, 4, 56, 56); }),
  coffeeRing: () => tex(32, 32, (P) => { P.clear(0, 0, 32, 32); P.ring(16, 16, 11, 'rgba(61,40,28,0.95)', 2.5); P.ring(16, 16, 9, 'rgba(61,40,28,0.35)', 1); }),
  crushedCircle: () => tex(32, 32, (P) => { P.clear(0, 0, 32, 32); P.circle(16, 16, 15, '#6E6557'); P.ring(16, 16, 14, '#4E4638', 2); for (let i = 0; i < 40; i++) P.px(4 + rnd() * 24, 4 + rnd() * 24, '#7A7060'); }),
  dustRect: () => tex(64, 32, (P) => { P.clear(0, 0, 64, 32); P.g.strokeStyle = 'rgba(150,140,120,0.9)'; P.g.lineWidth = 3; P.g.strokeRect(2, 2, 60, 28); P.noise(0.3, 0.2, 0, 0, 64, 4); }),
  thinLine: () => tex(64, 16, (P) => { P.clear(0, 0, 64, 16); P.rect(4, 6, 56, 2, 'rgba(110,100,84,0.9)'); P.rect(38, 2, 18, 10, 'rgba(184,37,30,0.45)'); P.text('SAISI', 47, 10, 'rgba(240,220,200,0.6)', 6); }),
  smallCircle: () => tex(32, 32, (P) => { P.clear(0, 0, 32, 32); P.circle(16, 16, 13, 'rgba(120,96,72,0.9)'); P.ring(16, 16, 13, 'rgba(80,64,50,0.9)', 2); }),
  inkIndent: () => tex(64, 64, (P) => { P.clear(0, 0, 64, 64); for (const [x, y] of [[6, 6], [58, 6], [6, 58], [58, 58]]) { P.circle(x, y, 3.5, '#0E1A12'); P.ring(x, y, 4, '#1A2A1E'); } P.stains(5, '#1C1C21', 3, 16, 16, 32, 20); }),
  ovalWallpaper: () => tex(64, 96, (P) => { // ovale de papier peint floral intact, plus vif, clou rouillé au centre
    P.clear(0, 0, 64, 96); P.g.save(); P.g.beginPath(); P.g.ellipse(32, 48, 30, 45, 0, 0, Math.PI * 2); P.g.clip();
    P.fill('#7A5E3E');
    for (let y = 0; y < 96; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < 64; x += 16) { P.rect(x + 5, y + 3, 6, 10, '#9A6A30'); P.rect(x + 3, y + 5, 10, 6, '#9A6A30'); P.rect(x + 7, y + 7, 2, 2, '#D8A848'); }
    P.g.restore(); P.circle(32, 18, 2, '#5A2E1A'); P.px(32, 18, '#8A4A2A');
  }),
};

// ---------- Les 12 objets ----------
// M(texture, extra) fabrique un matériau PS1 de la bonne pièce.
export const BUILDERS = {
  // TELEVEX C-360 — 38 x 35 x 36
  obj_01_tv(g, M) {
    const t = T_();
    const front = tex(128, 128, (P) => {
      P.fill('#333538').noise(0.4, 0.12);
      P.rect(10, 12, 86, 72, '#1A1C1E');                                   // creux de l'écran
      P.dots(102, 18, 18, 40, 3, '#141516');                               // grille haut-parleur
      for (let i = 0; i < 3; i++) P.rect(102 + i * 7, 96, 5, 7, '#202224');   // 3 boutons poussoirs
      P.rect(102, 96, 5, 7, '#2A2C2E'); P.stains(2, 'rgba(90,80,60,0.5)', 5, 98, 90, 14, 14); // doigts gras autour du Power
      P.text('TELEVEX', 52, 100, 'rgba(160,165,170,0.45)', 8);              // logo argenté effacé
      P.text('C-360', 52, 110, 'rgba(160,165,170,0.3)', 6);
      P.noise(0.6, 0.18, 0, 0, 128, 8); P.ao(5, 0.4);
    });
    const back = tex(64, 64, (P) => { P.fill('#2E3033').noise(0.4, 0.12); P.slots(10, 8, 44, 22, 8, '#141516'); P.rect(18, 38, 28, 10, '#C8A830'); P.text('HAUTE TENSION', 32, 45, '#2A1A08', 4); P.rect(40, 52, 10, 6, '#111'); });
    const top = tex(64, 64, (P) => { P.fill('#3A3C3E').noise(0.9, 0.25); P.ring(32, 34, 14, 'rgba(200,200,190,0.25)', 1); P.circle(28, 8, 4, '#222'); });
    const left = tex(64, 64, (P) => { P.fill('#333538').noise(0.4, 0.12); P.slots(10, 10, 30, 20, 6, '#161718'); P.rect(40, 40, 14, 10, 'rgba(200,190,150,0.5)'); P.rect(46, 40, 8, 10, 'rgba(0,0,0,0.3)'); P.ao(4, 0.4); });
    const right = tex(64, 64, (P) => { P.fill('#333538').noise(0.4, 0.12); P.rect(18, 36, 20, 12, '#1A1C1E'); P.rect(18, 36, 20, 2, '#4A4C4E'); P.ao(4, 0.4); });
    const bottom = tex(32, 32, (P) => { P.fill('#3E3E3A'); for (const [x, y] of [[4, 4], [26, 4], [4, 26], [26, 26]]) P.rect(x, y, 3, 3, '#0E0E0E'); });
    // coque avant + arrière en pyramide tronquée
    put(g, box6(0.38, 0.35, 0.2, { front, back, top, bottom, left, right }, M), 0, 0.175, 0.08);
    const rear = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.16, 4, 1), M(back));
    put(g, rear, 0, 0.165, -0.1, Math.PI / 2, 0, Math.PI / 4).scale.set(1.15, 1, 0.85);
    // écran bombé (neige animée posée par apartment.js)
    const scr = new THREE.Mesh(new THREE.SphereGeometry(0.33, 6, 4, Math.PI / 2 - 0.38, 0.76, Math.PI / 2 - 0.3, 0.6), M(t.black, { emissive: 1, tint: 0xa8c8e0 }));
    scr.position.set(-0.04 + 0.0, 0.19, -0.13); g.add(scr); g.userData.screen = scr;
    // antenne lapin en V tordue
    const ant = M(t.blackMetal);
    put(g, cyl(0.004, 0.006, 0.34, 3, ant), -0.04, 0.5, -0.02, 0, 0, 0.5);
    put(g, cyl(0.004, 0.006, 0.3, 3, ant), 0.05, 0.48, -0.03, 0.15, 0, -0.75);
    put(g, cyl(0.025, 0.03, 0.02, 6, ant), 0, 0.36, -0.03);
    // câble noir qui pend derrière
    put(g, cyl(0.005, 0.005, 0.4, 3, ant), 0.08, 0.05, -0.2, 0.3, 0, 0.2);
    return { trace: { tex: TRACE.tvDust(), w: 0.36, d: 0.32 }, light: true };
  },

  // VIDEONOR V-200 — 36 x 9 x 26, cassette qui dépasse
  obj_02_vcr(g, M) {
    const t = T_();
    const front = tex(64, 16, (P) => {
      P.fill('#242426'); P.rect(3, 4, 22, 6, '#0C0C0E'); P.rect(3, 4, 22, 1, '#3A3A3C');           // trappe cassette
      P.rect(28, 4, 16, 8, '#050805'); P.text('02:', 33, 11, '#52C478', 6); P.text('47', 41, 11, '#3A9A5A', 6); // le 4 un peu plus faible
      for (let i = 0; i < 4; i++) P.rect(47 + i * 4, 6, 3, 3, '#3A3A3C');
      P.text('VIDEONOR', 14, 15, 'rgba(180,180,180,0.4)', 3);
    });
    const back = tex(64, 16, (P) => { P.fill('#202022'); P.circle(12, 8, 2, '#A82018'); P.circle(18, 8, 2, '#D8D4C8'); P.circle(24, 8, 2, '#D8B020'); P.rect(36, 4, 18, 8, '#0E0E0E'); });
    const top = tex(64, 64, (P) => { P.fill('#262628').noise(0.3, 0.1); for (const [x, y] of [[8, 8], [54, 8], [8, 54], [54, 54]]) P.ring(x, y, 3, 'rgba(160,160,160,0.25)'); P.scratches(14, 'rgba(160,160,160,0.25)'); });
    const left = tex(32, 16, (P) => { P.fill('#242426'); P.slots(6, 3, 20, 10, 6, '#101012', true); });
    const right = tex(32, 16, (P) => { P.fill('#242426'); P.rect(24, 0, 8, 6, '#1A1A1C'); P.line(24, 6, 32, 2, '#3A3A3A'); });
    const bottom = tex(32, 32, (P) => P.fill('#4A4A48').noise(0.4, 0.2));
    put(g, box6(0.36, 0.09, 0.26, { front, back, top, bottom, left, right }, M), 0, 0.045, 0);
    const cassette = box6(0.13, 0.012, 0.03, { side: t.black, top: tex(16, 8, (P) => P.fill('#141414').rect(2, 2, 12, 3, '#C8C2B0')) }, M);
    put(g, cassette, -0.09, 0.062, 0.135);
    for (const [x, z] of [[-0.15, 0.1], [0.15, 0.1], [-0.15, -0.1], [0.15, -0.1]]) put(g, cyl(0.008, 0.008, 0.006, 5, M(t.rubber)), x, -0.003, z);
    return { trace: { tex: TRACE.fourDots(), w: 0.34, d: 0.24, transparent: true }, light: true };
  },

  // CALOREX 78 — 24 x 17 x 14 (avant = flanc chromé)
  obj_03_toaster(g, M) {
    const t = T_();
    const flank = (stain) => tex(64, 64, (P) => { P.fill('#8E9499'); P.vgrad('rgba(190,200,210,0.4)', 'rgba(60,70,80,0.3)'); P.rect(8, 0, 6, 64, 'rgba(220,230,240,0.45)'); P.rect(44, 0, 3, 64, 'rgba(90,110,130,0.4)'); P.dots(2, 2, 62, 62, 9, '#7A5A40'); P.text('CALOREX', 32, 36, 'rgba(70,74,78,0.8)', 7); if (stain) P.stains(1, '#5A3A1C', 6, 10, 52, 12, 8); P.ao(3, 0.35); });
    const top = tex(64, 32, (P) => { P.fill('#8E9499'); for (const y of [8, 20]) { P.rect(6, y - 1, 52, 6, '#3A4A6A'); P.rect(8, y, 48, 4, '#0E0E0E'); } P.dots(4, 2, 56, 28, 5, '#3A2A1A'); });
    const sideL = tex(32, 32, (P) => { P.fill('#1C1A18'); P.rect(6, 8, 8, 4, '#3A3632'); P.circle(20, 22, 4, '#2E2A26'); P.ring(20, 22, 4, '#4A4640'); });
    const sideR = tex(32, 32, (P) => { P.fill('#1C1A18'); P.circle(16, 26, 2, '#6A5A40'); });
    const bottom = tex(32, 32, (P) => P.fill('#2A2A2A').rect(4, 4, 24, 10, '#3A3A3A'));
    put(g, box6(0.24, 0.17, 0.14, { front: flank(false), back: flank(true), top, bottom, left: sideL, right: sideR }, M), 0, 0.085, 0);
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.02), M(t.bakelite)), -0.13, 0.11, 0.0);   // levier
    put(g, cyl(0.014, 0.014, 0.012, 6, M(t.bakelite)), -0.127, 0.05, 0.02, 0, 0, Math.PI / 2);          // molette
    for (const [x, z] of [[-0.1, 0.05], [0.1, 0.05], [-0.1, -0.05], [0.1, -0.05]]) put(g, cyl(0.007, 0.007, 0.01, 4, M(t.bakelite)), x, -0.005, z);
    return { trace: { tex: TRACE.crumbs(), w: 0.3, d: 0.22, transparent: true } };
  },

  // THERMOMATIC 700W — 46 x 27 x 32
  obj_04_microwave(g, M) {
    const t = T_();
    const front = tex(128, 64, (P) => {
      P.fill('#BDB7A4').noise(0.5, 0.12);
      P.rect(6, 6, 82, 52, '#7A7462'); P.rect(9, 9, 76, 46, '#0E100E'); P.dots(10, 10, 74, 44, 2, '#1E2220'); // porte vitrée grillagée
      P.ellipse(47, 40, 22, 6, 'rgba(120,130,130,0.35)');                                             // plateau en verre deviné
      P.rect(94, 6, 28, 52, '#ACA690'); P.text('THERMOMATIC', 108, 14, '#4A4438', 4); P.text('700W', 108, 20, '#4A4438', 4);
      P.rect(102, 50, 14, 5, '#8A846E');                                                                 // bouton d'ouverture
      P.stains(5, 'rgba(160,130,60,0.5)', 5, 4, 4, 88, 56);                                              // jaunissement autour de la porte
      P.ao(4, 0.35);
    });
    const back = tex(64, 64, (P) => { P.fill('#8A8E92').noise(0.6, 0.2); P.ring(32, 26, 12, '#3A3E42', 2); P.dots(22, 16, 22, 22, 3, '#2A2E32'); P.rect(14, 46, 36, 10, '#C8C2B0'); P.slots(16, 48, 32, 6, 3, '#555'); });
    const top = tex(64, 64, (P) => { P.fill('#B8B29E').noise(0.8, 0.22); P.ring(30, 32, 16, 'rgba(110,80,40,0.55)', 3); P.stains(3, 'rgba(120,100,60,0.4)', 6); });
    const side = (r) => tex(64, 64, (P) => { P.fill('#BDB7A4').noise(0.5, 0.12); if (!r) P.slots(10, 6, 44, 14, 6, '#5A5648'); else { P.rect(40, 6, 18, 10, '#D8D4C4'); P.text('SAV 1991', 49, 13, '#6A5A40', 4); P.rect(54, 6, 4, 4, '#BDB7A4'); } P.ao(3, 0.3); });
    const bottom = tex(32, 32, (P) => P.fill('#6A665A').slots(4, 6, 24, 20, 5, '#2A2A26'));
    put(g, box6(0.46, 0.27, 0.32, { front, back, top, bottom, left: side(false), right: side(true) }, M), 0, 0.135, 0);
    for (const y of [0.17, 0.11]) put(g, cyl(0.018, 0.018, 0.02, 6, M(T_().yellowWhite)), 0.18, y, 0.165, Math.PI / 2);
    for (const [x, z] of [[-0.2, 0.13], [0.2, 0.13], [-0.2, -0.13], [0.2, -0.13]]) put(g, cyl(0.01, 0.01, 0.01, 4, M(t.rubber)), x, -0.005, z);
    return { trace: { tex: TRACE.grease(), w: 0.44, d: 0.3, transparent: true } };
  },

  // AROMATIX 8 — 18 x 28 x 20
  obj_05_coffee_maker(g, M) {
    const t = T_();
    const body = tex(64, 64, (P) => { P.fill('#A69D8A').noise(0.4, 0.12); P.text('AROMATIX', 32, 10, '#5A5040', 6); P.ao(3, 0.3); });
    const left = tex(32, 64, (P) => { P.fill('#A69D8A'); P.rect(10, 10, 10, 34, 'rgba(200,210,210,0.5)'); for (let i = 0; i < 4; i++) P.text(String(2 + i * 2), 24, 40 - i * 8, '#5A5040', 5); P.stains(3, '#E8E4D8', 2, 10, 30, 10, 14); });
    const right = tex(32, 64, (P) => { P.fill('#A69D8A'); P.rect(12, 52, 8, 5, '#5A1A14'); });
    const top = tex(32, 32, (P) => { P.fill('#9A9280'); P.rect(6, 14, 20, 2, '#6A6252'); });
    const back = tex(32, 64, (P) => { P.fill('#A69D8A'); P.circle(16, 56, 2, '#2A2A2A'); });
    // colonne arrière + couvercle
    put(g, box6(0.18, 0.28, 0.08, { front: body, back, top, left, right, bottom: t.black }, M), 0, 0.14, -0.06);
    put(g, box6(0.18, 0.05, 0.12, { side: tex(16, 16, (P) => P.fill('#A69D8A')), top: tex(16, 16, (P) => P.fill('#9A9280')) }, M), 0, 0.255, 0.04);
    // base + plaque chauffante entartrée
    put(g, box6(0.18, 0.03, 0.12, { side: tex(16, 16, (P) => P.fill('#A69D8A')), top: tex(32, 32, (P) => { P.fill('#2A2622'); P.circle(16, 16, 12, '#3A3632'); P.stains(4, '#D8D4C8', 3); }) }, M), 0, 0.015, 0.04);
    // verseuse en verre sombre avec 3 cm de café froid + anse noire
    const pot = cyl(0.055, 0.06, 0.12, 8, M(tex(32, 32, (P) => { P.fill('#2A2622'); P.vgrad('rgba(80,80,80,0.5)', 'rgba(0,0,0,0)', 0, 0, 32, 18); P.rect(0, 22, 32, 10, '#1F1510'); P.rect(12, 0, 3, 18, 'rgba(160,170,170,0.35)'); })));
    put(g, pot, 0, 0.09, 0.045);
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.03), M(t.bakelite)), 0.07, 0.1, 0.045);
    return { trace: { tex: TRACE.coffeeRing(), w: 0.16, d: 0.16, transparent: true } };
  },

  // LUMINOR H-300 — 28 x 175 x 28
  obj_06_floor_lamp(g, M) {
    const t = T_();
    const metal = M(t.blackMetal);
    const base = cyl(0.13, 0.14, 0.035, 8, M(tex(32, 32, (P) => { P.fill('#262729'); P.scratches(10, 'rgba(160,160,160,0.4)'); })));
    put(g, base, 0, 0.0175, 0);
    put(g, cyl(0.01, 0.01, 1.62, 6, M(tex(16, 64, (P) => { P.fill('#262729'); P.rect(8, 30, 2, 6, '#6A6A6E'); }))), 0, 0.85, 0);
    const bowl = cyl(0.14, 0.03, 0.09, 8, metal, true); put(g, bowl, 0, 1.705, 0);
    const inside = new THREE.Mesh(new THREE.CircleGeometry(0.135, 8), M(tex(32, 32, (P) => { P.fill('#B8B2A0'); P.vgrad('rgba(0,0,0,0)', 'rgba(60,50,40,0.4)'); P.rect(10, 15, 12, 2, '#3A3630'); for (let i = 0; i < 5; i++) P.px(6 + rnd() * 20, 6 + rnd() * 20, '#1A1A1A'); })));
    put(g, inside, 0, 1.72, 0, -Math.PI / 2);
    put(g, cyl(0.004, 0.004, 0.5, 3, metal), 0.1, 0.25, 0.08, 0, 0, 1.2);      // câble
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.035), metal), 0.32, 0.01, 0.12); // variateur à pied
    return { trace: { tex: TRACE.crushedCircle(), w: 0.3, d: 0.3, transparent: true }, collider: [0.15, 0.15] };
  },

  // SONOVOX RC-45 — 36 x 18 x 12
  obj_07_radio(g, M) {
    const t = T_();
    const front = tex(64, 32, (P) => {
      P.fill('#595C61').noise(0.4, 0.12);
      for (const cx of [11, 53]) { P.circle(cx, 19, 9, '#111214'); P.dots(cx - 7, 12, 15, 15, 2, '#3A3C40'); }
      P.rect(23, 12, 18, 14, '#1A1A1C'); P.rect(25, 14, 14, 9, '#3A3226'); P.circle(29, 18, 2, '#D8D4C6'); P.circle(35, 18, 2, '#D8D4C6');
      P.rect(6, 2, 52, 6, '#141210'); P.rect(8, 3, 48, 4, '#6A3A14'); P.slots(9, 3, 46, 4, 12, '#D88A30', true);
      P.text('SONOVOX', 32, 31, 'rgba(200,200,200,0.5)', 4);
    });
    const top = tex(64, 16, (P) => { P.fill('#595C61'); const L = ['PLAY', 'REC', 'REW', 'FF', 'STOP']; L.forEach((s, i) => { P.rect(14 + i * 8, 4, 7, 8, '#2A2C30'); }); P.rect(14, 4, 7, 8, '#3A3C40'); });
    const back = tex(64, 32, (P) => { P.fill('#4E5156'); P.rect(18, 8, 28, 16, '#3A3C40'); P.rect(18, 12, 28, 6, '#C8B88A'); for (const [x, y] of [[4, 4], [60, 4], [4, 28], [60, 28]]) P.px(x, y, '#222'); });
    const left = tex(16, 32, (P) => { P.fill('#595C61'); P.circle(8, 10, 2, '#111'); P.rect(4, 18, 8, 8, '#3A3C40'); });
    const right = tex(16, 32, (P) => { P.fill('#595C61'); P.rect(4, 12, 8, 10, '#3A3C40'); });
    put(g, box6(0.36, 0.18, 0.12, { front, back, top, left, right, bottom: tex(16, 16, (P) => P.fill('#4A4C50').scratches(6)) }, M), 0, 0.09, 0);
    const handle = M(t.black);
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.02), handle), 0, 0.2, -0.03);
    for (const x of [-0.13, 0.13]) put(g, new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.025, 0.02), handle), x, 0.19, -0.03);
    put(g, cyl(0.004, 0.004, 0.3, 3, M(T_().chrome)), 0.02, 0.187, -0.05, 0, 0, Math.PI / 2); // antenne télescopique repliée
    for (const x of [-0.185, 0.185]) put(g, cyl(0.014, 0.014, 0.01, 6, handle), x, 0.12, 0, 0, 0, Math.PI / 2);
    return { trace: { tex: TRACE.dustRect(), w: 0.34, d: 0.1, transparent: true } };
  },

  // Cadre artisanal 1986 — 16 x 21 x 2,5, sur chevalet
  obj_08_photo_frame(g, M) {
    const front = tex(128, 128, (P) => {
      P.fill('#4D2C1E'); for (let i = 0; i < 10; i++) P.rect(i, i, 128 - i * 2, 128 - i * 2, i % 3 ? '#5A3424' : '#3A2014');
      P.rect(14, 14, 100, 100, '#9AA4A8'); P.rect(14, 64, 100, 50, '#6E7A80'); P.rect(14, 60, 100, 6, '#B8C0C2'); // ciel gris / mer de Dieppe
      for (const [x, h, col, w] of [[40, 52, '#5A4438', 12], [62, 56, '#6A3A32', 12], [84, 34, '#4A5A6A', 10]]) { P.rect(x - w / 2, 114 - h, w, h, col); P.circle(x, 108 - h, w / 2.3, '#C4A888'); }
      P.blur(2, 14, 14, 100, 100);
      P.vgrad('rgba(200,170,90,0.25)', 'rgba(0,0,0,0)', 14, 14, 100, 14); P.vgrad('rgba(0,0,0,0)', 'rgba(200,170,90,0.25)', 14, 100, 100, 14); // jauni sur les bords
      P.line(20, 110, 108, 22, 'rgba(255,255,240,0.18)', 6);                                            // reflet diagonal de la vitre
      P.rect(112, 112, 10, 10, '#7A5A40');                                                               // coin écaillé
    });
    const back = tex(64, 64, (P) => { P.fill('#4A4A46'); for (const [x, y] of [[8, 8], [56, 8], [8, 56], [56, 56]]) P.rect(x - 1, y, 3, 1, '#A8A8A8'); P.text('Dieppe Août 86', 32, 34, '#2A3A8A', 6, 'center', 'cursive'); });
    const edge = tex(16, 16, (P) => P.fill('#4D2C1E').noise(0.4, 0.2));
    const f = box6(0.16, 0.21, 0.025, { front, back, side: edge }, M);
    put(g, f, 0, 0.1, 0, -0.18);
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.17, 0.006), M(edge)), 0, 0.085, -0.05, 0.35);  // chevalet
    return { trace: { tex: TRACE.thinLine(), w: 0.18, d: 0.05, transparent: true } };
  },

  // CÉRAMIQUE DU NORD — 20 x 34 x 20
  obj_09_bedside_lamp(g, M) {
    const t = T_();
    const foot = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0], [0.07, 0.0], [0.085, 0.05], [0.075, 0.12], [0.03, 0.17], [0.02, 0.19]].map(([x, y]) => new THREE.Vector2(x, y)), 8), M(t.celadon));
    g.add(foot);
    const shadeTex = tex(64, 32, (P) => { P.fill('#C9B58B'); for (let x = 0; x < 64; x += 4) P.rect(x, 0, 2, 32, 'rgba(120,96,60,0.3)'); P.vgrad('rgba(255,230,160,0.4)', 'rgba(80,60,30,0.2)'); P.stains(1, '#6A4420', 5, 44, 8, 10, 10); for (let x = 0; x < 64; x += 3) P.px(x, 31, '#8A7450'); });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.15, 10, 1, true), M(shadeTex, { emissive: 0.55, tint: 0xffe0b0, side: THREE.DoubleSide }));
    put(g, shade, 0.004, 0.265, 0, 0, 0, 0.05);  // légèrement de travers
    put(g, cyl(0.003, 0.003, 0.3, 3, M(tex(8, 8, (P) => P.fill('#D8D0B0')))), -0.12, 0.01, -0.02, 0, 0, Math.PI / 2);
    put(g, new THREE.Mesh(new THREE.SphereGeometry(0.012, 4, 3), M(tex(8, 8, (P) => P.fill('#E8E0C8')))), -0.26, 0.012, -0.02); // interrupteur olive
    return { trace: { tex: TRACE.smallCircle(), w: 0.14, d: 0.14, transparent: true }, light: true };
  },

  // CHRONOTRON 84 — 15 x 8 x 12
  obj_10_clock_radio(g, M) {
    const t = T_();
    const front = tex(64, 32, (P) => { P.fill('#0E0A0A'); P.rect(2, 2, 60, 28, '#140808'); P.text('02:47', 30, 22, '#FF3A2A', 15); P.circle(56, 8, 1.5, '#C92A2A'); P.vgrad('rgba(255,255,255,0.06)', 'rgba(0,0,0,0)', 0, 0, 64, 10); });
    const top = tex(64, 64, (P) => { P.fill('#593D2B'); for (let y = 0; y < 64; y += 3) P.rect(0, y, 64, 1, 'rgba(30,18,10,0.35)'); P.dots(6, 30, 40, 26, 3, '#1A1210'); P.rect(6, 6, 52, 14, '#A8A8A4'); P.rect(20, 8, 20, 10, '#E8E6E0'); });
    const left = tex(32, 32, (P) => { P.fill('#593D2B'); P.rect(6, 12, 20, 6, '#2A1E14'); P.rect(8, 13, 5, 4, '#C8C8C0'); });
    const right = tex(32, 32, (P) => { P.fill('#593D2B'); P.circle(10, 16, 4, '#2A1E14'); P.circle(22, 16, 4, '#2A1E14'); });
    put(g, box6(0.15, 0.08, 0.12, { front, top, left, right, back: tex(16, 16, (P) => P.fill('#141414')), bottom: tex(16, 16, (P) => P.fill('#141414').rect(4, 4, 8, 6, '#2A2A2A')) }, M), 0, 0.04, 0);
    put(g, cyl(0.003, 0.003, 0.2, 3, M(t.black)), 0.03, 0.02, -0.08, Math.PI / 2 - 0.4);
    return { trace: { tex: TRACE.dustRect(), w: 0.14, d: 0.11, transparent: true }, light: true };
  },

  // TYPOGRAPHIA 32 — 32 x 14 x 30
  obj_11_typewriter(g, M) {
    const t = T_();
    const keys = tex(128, 64, (P) => {
      P.fill('#5B7A72').noise(0.4, 0.12);
      const rows = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN,;:'];
      rows.forEach((r, ri) => [...r].forEach((ch, i) => { const x = 14 + i * 10 + ri * 4, y = 16 + ri * 13; P.circle(x, y, 4.2, '#141414'); P.ring(x, y, 4.2, '#8A8E8C'); P.text(ch, x, y + 2.5, '#E8E4D8', 6); }));
      P.rect(34, 52, 56, 6, '#141414'); P.rect(40, 53, 44, 3, '#3A3A3A'); // barre espace usée
      P.text('TYPOGRAPHIA', 64, 8, '#C8CCD0', 6);
      for (let i = 0; i < 20; i++) P.rect(rnd() * 128, rnd() < 0.5 ? 0 : 62, 2 + rnd() * 4, 2, '#8A8E8C');
    });
    const sideT = (lev) => tex(64, 32, (P) => { P.fill('#5B7A72').noise(0.4, 0.12); P.rect(0, 0, 64, 2, '#8A8E8C'); if (lev) P.rect(4, 4, 18, 4, '#C2C8CC'); P.ao(3, 0.35); });
    const backT = tex(64, 32, (P) => { P.fill('#5B7A72'); P.rect(6, 6, 52, 3, '#141414'); P.text('N° 32-08841', 32, 24, '#3A4A44', 5); });
    const topT = tex(64, 64, (P) => { P.fill('#5B7A72').noise(0.4, 0.12); P.ellipse(32, 30, 24, 10, '#141414'); P.dots(12, 24, 40, 12, 3, '#3A3A3A'); P.stains(3, '#1C1C21', 3, 20, 40, 24, 10); });
    // corps en gradins : socle + clavier incliné + capot
    put(g, box6(0.32, 0.06, 0.3, { front: keys, back: backT, top: topT, left: sideT(true), right: sideT(false), bottom: tex(16, 16, (P) => P.fill('#2A2A2A')) }, M), 0, 0.03, 0);
    const kb = box6(0.3, 0.03, 0.14, { side: t.waterGreen, top: keys }, M); put(g, kb, 0, 0.065, 0.07, 0.35);
    put(g, box6(0.3, 0.05, 0.1, { side: t.waterGreen, top: topT }, M), 0, 0.085, -0.06);
    // chariot cylindrique noir + 2 molettes + levier chromé
    const car = cyl(0.022, 0.022, 0.36, 8, M(t.black)); put(g, car, 0, 0.13, -0.08, 0, 0, Math.PI / 2);
    for (const x of [-0.19, 0.19]) put(g, cyl(0.026, 0.026, 0.016, 8, M(t.black)), x, 0.13, -0.08, 0, 0, Math.PI / 2);
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.008), M(t.chrome)), -0.2, 0.16, -0.06, 0, 0.4, 0.3);
    // feuille A4 engagée et courbée
    const paper = tex(64, 64, (P) => { P.fill('#DCD8CA'); const L = ['Monsieur le Directeur,', 'je vous certifie que', 'je suis'] ; L.forEach((s, i) => P.text(s, 4, 14 + i * 8, '#2A2A30', 5, 'left')); P.rect(28, 30, 5, 5, '#1C1C21'); });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.2, 1, 3), M(paper, { side: THREE.DoubleSide }));
    const pos = sheet.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, -Math.pow((pos.getY(i) + 0.1) / 0.2, 2) * 0.05);
    put(g, sheet, 0, 0.24, -0.09, -0.15);
    return { trace: { tex: TRACE.inkIndent(), w: 0.32, d: 0.3, transparent: true } };
  },

  // Miroir des années 70 — 42 x 62 x 3, cadre ovale mouluré
  obj_12_coat_rack_mirror(g, M) {
    const t = T_();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 4, 14), M(t.gold));
    ring.scale.set(1.05, 1.5, 1); put(g, ring, 0, 0.31, 0.012);
    const mirror = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14), M(tex(64, 96, (P) => {
      P.fill('#7E8A82'); P.vgrad('rgba(200,210,200,0.25)', 'rgba(40,50,44,0.3)');
      P.blur(1); for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, r = 0.75 + rnd() * 0.25; P.px(32 + Math.cos(a) * 30 * r, 48 + Math.sin(a) * 46 * r, '#141614'); }
      P.stains(2, '#101210', 5, 44, 72, 12, 14);
    })));
    mirror.scale.set(1, 1.45, 1); put(g, mirror, 0, 0.31, 0.01);
    const backing = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), M(tex(16, 16, (P) => P.fill('#5A4430'))));
    backing.scale.set(1, 1.45, 1); put(g, backing, 0, 0.31, 0.003, 0, Math.PI);
    return { trace: { tex: TRACE.ovalWallpaper(), w: 0.42, h: 0.62, transparent: true, wall: true } };
  },
};
