// Meubles, fenêtre, éléments muraux et petits objets de vie (bible de production 03).
// Ombres de contact peintes dans les textures ; chaque meuble reste sous ~180 triangles.
import * as THREE from 'three';
import { tex } from './paint.js';
import { box6 } from './objects.js';
import { rnd } from './textures.js';

const put = (g, o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const cyl = (rt, rb, h, seg, m) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const bx = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

// ---------- Textures ----------
export const FT = {};
export function furnTex() {
  if (FT.ready) return FT; FT.ready = true;
  FT.velvet = tex(64, 64, (P) => { P.fill('#5C3D2E'); for (let x = 0; x < 64; x += 3) P.rect(x, 0, 1, 64, 'rgba(30,16,10,0.4)'); P.noise(0.4, 0.1); P.ao(5, 0.35); }, true);
  FT.velvetWorn = tex(64, 64, (P) => { P.fill('#6E4C3A'); for (let x = 0; x < 64; x += 3) P.rect(x, 0, 1, 64, 'rgba(30,16,10,0.25)'); P.stains(3, 'rgba(160,120,90,0.4)', 10); P.ao(8, 0.45); });
  FT.plaid = tex(32, 32, (P) => { P.fill('#5A2A22'); for (let i = 0; i < 32; i += 8) { P.rect(i, 0, 3, 32, 'rgba(30,60,40,0.7)'); P.rect(0, i, 32, 3, 'rgba(30,60,40,0.7)'); P.rect(i + 5, 0, 1, 32, '#B89A50'); } }, true);
  FT.woodFoot = tex(8, 8, (P) => P.fill('#3A2618'));
  FT.oak = tex(64, 64, (P) => { P.fill('#4A3525'); for (let y = 0; y < 64; y += 2) P.rect(0, y, 64, 1, `rgba(30,18,10,${0.2 + rnd() * 0.25})`); P.ring(20, 22, 7, 'rgba(210,200,180,0.45)'); P.ring(44, 40, 6, 'rgba(210,200,180,0.35)'); P.scratches(10, 'rgba(160,130,100,0.4)'); P.ao(3, 0.35); });
  FT.walnutFormica = tex(64, 64, (P) => { P.fill('#523A28'); for (let y = 0; y < 64; y += 3) P.rect(0, y, 64, 1, 'rgba(30,18,10,0.3)'); P.noise(0.3, 0.1); P.ao(3, 0.35); });
  FT.tvStandFront = tex(64, 64, (P) => { P.fill('#523A28'); P.rect(4, 4, 56, 24, '#120C08'); P.ao(0); P.rect(4, 32, 27, 28, '#4A3424'); P.rect(33, 32, 27, 28, '#4A3424'); P.rect(26, 44, 3, 6, '#1A1A1A'); P.rect(35, 44, 3, 6, '#1A1A1A'); P.rect(0, 0, 3, 64, '#141414'); P.rect(0, 0, 6, 3, '#523A28'); P.ao(3, 0.4); });
  FT.buffetFront = tex(128, 64, (P) => {
    P.fill('#3D281D');
    P.rect(4, 4, 58, 12, '#33211A'); P.rect(66, 4, 58, 12, '#33211A');                             // 2 tiroirs
    for (let i = 0; i < 3; i++) { const x = 4 + i * 41; P.rect(x, 20, 38, 40, '#33211A'); P.g.strokeStyle = '#5A4030'; P.g.strokeRect(x + 4, 24, 30, 32); } // 3 portes moulurées
    P.scratches(8, 'rgba(180,160,120,0.5)', 56, 6, 16, 10);                                         // traces de clés
    P.vgrad('rgba(255,240,200,0.06)', 'rgba(0,0,0,0.2)'); P.ao(3, 0.4);
  });
  FT.darkWood = tex(32, 32, (P) => { P.fill('#3D281D'); for (let y = 0; y < 32; y += 2) P.rect(0, y, 32, 1, 'rgba(20,10,6,0.3)'); });
  FT.doily = tex(64, 32, (P) => { P.clear(0, 0, 64, 32); P.ellipse(32, 16, 30, 14, '#D8D2C0'); for (let i = 0; i < 70; i++) P.clear((rnd() * 64) | 0, (rnd() * 32) | 0, 1, 1); for (let a = 0; a < 6.28; a += 0.4) P.circle(32 + Math.cos(a) * 26, 16 + Math.sin(a) * 11, 1.5, 'rgba(0,0,0,0)'); });
  FT.brass = tex(8, 8, (P) => P.fill('#A88A40').rect(1, 1, 3, 3, '#D8B860'));
  FT.counterTop = tex(128, 32, (P) => { P.fill('#B8AE8E'); P.dots(1, 1, 127, 31, 3, 'rgba(70,60,40,0.5)'); P.noise(0.4, 0.1); P.rect(60, 4, 46, 24, '#2A2C2E'); P.rect(60, 4, 46, 2, '#1A1A1A'); P.rect(60, 26, 46, 2, '#1A1A1A'); P.rect(104, 4, 2, 24, '#1A1A1A'); P.rect(60, 4, 2, 24, '#1A1A1A'); });
  FT.kitchenCab = tex(64, 32, (P) => { P.fill('#C8C2AE'); for (let x = 0; x < 64; x += 21) { P.rect(x, 0, 1, 32, '#6E6A5A'); P.rect(x + 16, 4, 2, 8, '#8A8676'); } P.vgrad('rgba(0,0,0,0)', 'rgba(60,50,30,0.3)'); P.ao(3, 0.35); });
  FT.sinkInside = tex(32, 32, (P) => { P.fill('#6E7072'); P.vgrad('rgba(200,200,200,0.3)', 'rgba(0,0,0,0.3)'); P.circle(16, 16, 3, '#1A1A1A'); });
  FT.chrome = tex(8, 8, (P) => P.fill('#9AA0A4').rect(2, 0, 2, 8, '#D0D6DA'));
  FT.fridgeFront = tex(64, 128, (P) => { P.fill('#C8C2A0'); P.vgrad('rgba(255,250,230,0.1)', 'rgba(120,100,40,0.25)'); P.rect(4, 4, 56, 120, 'rgba(0,0,0,0)'); P.rect(52, 20, 4, 30, '#A0A6AA'); P.rect(10, 30, 10, 12, '#B83A2A'); P.text('BIÈRE', 15, 38, '#E8E0C8', 4); P.rect(24, 60, 14, 10, '#2A5A8A'); P.text('GARAGE', 31, 67, '#E8E0C8', 3); P.ao(4, 0.35); });
  FT.fridgeSide = tex(32, 64, (P) => { P.fill('#C2BC9A'); P.ao(3, 0.3); });
  FT.backsplash = tex(128, 128, (P) => { P.fill('#3A3C3A'); for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) P.rect(x + 1, y + 1, 30, 30, rnd() < 0.5 ? '#D0CCC0' : '#C8C4B6'); P.line(34, 36, 50, 58, '#4A4A46'); P.line(98, 70, 110, 92, '#4A4A46'); P.noise(0.4, 0.12); }, true);
  FT.duvet = tex(64, 64, (P) => { P.fill('#4A5663'); for (let x = 0; x < 64; x += 4) P.rect(x, 0, 1, 64, 'rgba(160,170,180,0.3)'); for (let i = 0; i < 12; i++) { const y = rnd() * 64; P.rect(0, y, 64, 2, 'rgba(20,24,30,0.35)'); P.rect(0, y + 2, 64, 1, 'rgba(200,210,220,0.15)'); } }, true);
  FT.sheet = tex(64, 64, (P) => { P.fill('#B8AE96'); for (let i = 0; i < 16; i++) { const y = rnd() * 64, x = rnd() * 30; P.rect(x, y, 20 + rnd() * 20, 1, 'rgba(90,80,60,0.4)'); P.rect(x, y + 1, 20 + rnd() * 20, 1, 'rgba(230,220,200,0.3)'); } P.ao(4, 0.3); });
  FT.pillow = tex(32, 32, (P) => { P.fill('#C0B8A2'); P.ellipse(16, 16, 9, 6, 'rgba(70,60,40,0.4)'); P.ao(4, 0.35); });
  FT.bedWood = tex(32, 32, (P) => { P.fill('#5A3E28'); for (let y = 0; y < 32; y += 2) P.rect(0, y, 32, 1, 'rgba(30,18,10,0.35)'); });
  FT.greyBeige = tex(64, 64, (P) => { P.fill('#7D7668'); P.noise(0.5, 0.15); for (let i = 0; i < 20; i++) P.rect(rnd() * 64, rnd() < 0.5 ? 0 : 61, 3 + rnd() * 6, 3, '#5A4A3A'); P.ao(3, 0.35); });
  FT.deskDrawers = tex(32, 64, (P) => { P.fill('#7D7668'); for (let i = 0; i < 3; i++) { P.rect(2, 2 + i * 21, 28, 19, '#746D60'); P.rect(12, 9 + i * 21, 8, 3, '#3A3A36'); } P.ao(3, 0.35); });
  FT.deskPad = tex(32, 32, (P) => { P.fill('#2E3E30'); P.noise(0.6, 0.2); P.stains(3, 'rgba(10,14,10,0.6)', 5); P.ao(2, 0.4); });
  FT.straw = tex(16, 16, (P) => { P.fill('#B89A5A'); for (let i = 0; i < 16; i += 2) { P.rect(0, i, 16, 1, '#8A7040'); P.rect(i, 0, 1, 16, 'rgba(120,96,50,0.5)'); } });
  FT.doorWhite = tex(64, 128, (P) => { P.fill('#A8A498'); P.rect(8, 10, 48, 50, '#9E9A8E'); P.rect(8, 68, 48, 50, '#9E9A8E'); P.stains(4, 'rgba(90,80,60,0.25)', 8); P.rect(52, 62, 6, 3, '#8A8E92'); P.ao(3, 0.3); });
  FT.radiator = tex(64, 32, (P) => { P.fill('#C8C4B4'); for (let x = 0; x < 64; x += 5) { P.rect(x, 0, 1, 32, '#6A6858'); P.rect(x + 2, 0, 1, 32, '#E0DCCC'); } for (let i = 0; i < 12; i++) P.rect(rnd() * 64, rnd() * 32, 2, 2, '#5A4A3A'); P.ao(3, 0.4); });
  FT.curtain = tex(32, 64, (P) => { P.fill('#6B5238'); for (let x = 0; x < 32; x += 4) P.rect(x, 0, 2, 64, 'rgba(30,20,10,0.4)'); P.noise(0.5, 0.12); P.vgrad('rgba(0,0,0,0)', 'rgba(20,12,6,0.4)'); }, true);
  FT.frameWhite = tex(16, 16, (P) => { P.fill('#B8B4A4'); P.noise(0.6, 0.2); });
  FT.socket = tex(16, 16, (P) => { P.clear(0, 0, 16, 16); P.circle(8, 8, 7, '#C8C0A4'); P.circle(8, 8, 5, '#B0A88C'); P.circle(6, 8, 1, '#111'); P.circle(10, 8, 1, '#111'); });
  FT.switchSq = tex(16, 16, (P) => { P.fill('#C8BC8A'); P.rect(5, 4, 6, 8, '#B0A470'); P.rect(5, 4, 6, 2, '#E0D4A0'); });
  FT.intercom = tex(32, 64, (P) => { P.fill('#B8B09A'); P.rect(4, 4, 24, 26, '#A49C86'); P.dots(8, 8, 16, 10, 2, '#3A3630'); P.rect(6, 36, 20, 6, '#4A4438'); P.text('PORTIER', 16, 56, '#5A5244', 5); P.ao(2, 0.3); });
  FT.raincoat = tex(32, 64, (P) => { P.fill('#A89A72'); for (let x = 0; x < 32; x += 6) P.rect(x, 10, 2, 54, 'rgba(60,50,30,0.35)'); P.rect(14, 0, 4, 64, 'rgba(60,50,30,0.3)'); P.circle(11, 24, 1.5, '#3A3020'); P.circle(11, 36, 1.5, '#3A3020'); P.ao(3, 0.35); });
  FT.calendar = tex(64, 96, (P) => {
    P.fill('#E0DACA'); P.rect(0, 0, 64, 44, '#8A9AA0');
    P.ellipse(32, 30, 14, 11, '#B89870'); P.circle(25, 20, 5, '#B89870'); P.circle(39, 20, 5, '#B89870'); P.circle(27, 28, 1.5, '#1A1A1A'); P.circle(37, 28, 1.5, '#1A1A1A'); // chaton délavé
    P.vgrad('rgba(230,230,220,0.35)', 'rgba(230,230,220,0.1)', 0, 0, 64, 44);
    P.text('LES POSTES', 32, 52, '#2A3A6A', 6); P.text('AOÛT 1997', 32, 62, '#A8261E', 8);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) P.rect(4 + c * 8.3, 66 + r * 7, 7, 6, '#D0C8B4');
  });
  FT.dishes = tex(16, 16, (P) => { P.fill('#D8D4C6'); P.ring(8, 8, 5, '#A8A498'); P.stains(2, '#7A5A30', 3); });
  FT.glassAsh = tex(32, 32, (P) => { P.fill('#5A6A66'); P.circle(16, 16, 11, '#3A4442'); P.circle(16, 16, 9, '#6A6A66'); for (const [x, y] of [[12, 14], [19, 18], [15, 20]]) { P.rect(x, y, 5, 2, '#E8E0CC'); P.rect(x + 4, y, 1, 2, '#8A6A40'); } });
  FT.newspaper = tex(64, 32, (P) => { P.fill('#C8BC98'); for (let i = 0; i < 6; i++) P.rect(2, 2 + i * 5, 60, 1, '#8A8068'); P.rect(0, 14, 64, 2, '#6A5A3A'); P.text('1997', 50, 10, '#3A3428', 6); });
  FT.glasses = tex(16, 8, (P) => P.fill('#A88A48'));
  FT.water = tex(16, 16, (P) => { P.fill('#7A8E92'); P.vgrad('rgba(200,220,230,0.4)', 'rgba(60,80,90,0.3)'); P.rect(0, 0, 16, 7, '#4A5A5E'); });
  FT.coaster = tex(16, 16, (P) => { P.fill('#B83A2A'); P.circle(8, 8, 5, '#E8D8B0'); P.text('Ricard?', 8, 10, '#B83A2A', 3); });
  FT.shoes = tex(16, 16, (P) => { P.fill('#141210'); P.rect(2, 2, 6, 4, '#3A3632'); });
  FT.cord = tex(8, 8, (P) => P.fill('#D8D0B8'));
  FT.damp = tex(64, 64, (P) => { P.clear(0, 0, 64, 64); P.stains(5, 'rgba(90,64,36,0.7)', 14, 0, 0, 40, 40); P.stains(3, 'rgba(70,50,30,0.8)', 6, 0, 0, 24, 24); });
  FT.frameGhost = tex(32, 32, (P) => { P.fill('#C8BC9A'); P.ao(3, 0.25); P.px(16, 2, '#3A3A3A'); });
  FT.peel = tex(32, 32, (P) => { P.clear(0, 0, 32, 32); P.g.fillStyle = '#6E6450'; P.g.beginPath(); P.g.moveTo(32, 0); P.g.lineTo(32, 26); P.g.lineTo(10, 0); P.g.fill(); P.g.fillStyle = '#9A8A68'; P.g.beginPath(); P.g.moveTo(10, 0); P.g.lineTo(32, 26); P.g.lineTo(20, 14); P.g.fill(); });
  FT.baseboard = tex(64, 8, (P) => { P.fill('#3A281A'); P.rect(0, 0, 64, 1, '#5A4030'); P.scratches(6, 'rgba(160,130,100,0.6)'); }, true);
  return FT;
}

// ---------- Meubles (face avant vers +z local, base au sol) ----------
export const FURN = {
  // Canapé 2 places 165 x 82 x 85 : coussin droit affaissé, accoudoirs cylindriques, plaid sur l'accoudoir gauche
  sofa(g, M) {
    const t = furnTex(), v = M(t.velvet), vw = M(t.velvetWorn), wood = M(t.woodFoot);
    put(g, bx(1.45, 0.22, 0.75, v), 0, 0.2, 0);                                     // caisson
    put(g, bx(0.7, 0.14, 0.62, v), -0.36, 0.38, 0.05);                              // coussin gauche
    put(g, bx(0.7, 0.11, 0.62, vw), 0.36, 0.365, 0.05, 0, 0, 0.02);                 // coussin droit affaissé, râpé
    put(g, bx(1.45, 0.42, 0.16, v), 0, 0.5, -0.31);                                 // dos
    put(g, bx(0.7, 0.34, 0.12, v), -0.36, 0.6, -0.2, -0.22);                        // coussins de dossier inclinés
    put(g, bx(0.7, 0.34, 0.12, v), 0.36, 0.58, -0.2, -0.26);
    for (const x of [-0.77, 0.77]) put(g, cyl(0.1, 0.1, 0.8, 6, v), x, 0.48, 0.0, Math.PI / 2);   // accoudoirs arrondis
    for (const x of [-0.77, 0.77]) put(g, bx(0.12, 0.38, 0.8, v), x, 0.28, 0.0);
    for (const [x, z] of [[-0.7, 0.3], [0.7, 0.3], [-0.7, -0.3], [0.7, -0.3]]) put(g, cyl(0.025, 0.02, 0.09, 4, wood), x, 0.045, z);
    put(g, bx(0.22, 0.06, 0.5, M(t.plaid)), -0.77, 0.6, 0.02, 0, 0, 0.05);          // plaid plié
  },
  // Table basse 95 x 42 x 55 : plateau biseauté, étagère à revues, pieds compas évasés
  coffeeTable(g, M) {
    const t = furnTex(), oak = M(t.oak);
    put(g, bx(0.95, 0.035, 0.55, oak), 0, 0.4, 0);
    put(g, bx(0.91, 0.02, 0.51, oak), 0, 0.375, 0);                                  // biseau
    put(g, bx(0.82, 0.018, 0.45, oak), 0, 0.12, 0);                                 // étagère
    for (const [x, z] of [[-0.42, 0.22], [0.42, 0.22], [-0.42, -0.22], [0.42, -0.22]]) put(g, cyl(0.016, 0.012, 0.4, 4, oak), x * 1.02, 0.19, z * 1.02, z > 0 ? 0.08 : -0.08, 0, x > 0 ? -0.08 : 0.08);
  },
  // Meuble TV formica 75 x 65 x 42 : niche ouverte (magnétoscope), 2 portes basses, roulettes
  tvStand(g, M) {
    const t = furnTex(), f = M(t.walnutFormica), black = M(furnTex().shoes);
    put(g, box6(0.75, 0.04, 0.42, { side: t.walnutFormica }, M), 0, 0.63, 0);       // plateau
    put(g, box6(0.75, 0.04, 0.42, { side: t.walnutFormica }, M), 0, 0.32, 0);       // fond de niche
    put(g, box6(0.75, 0.3, 0.42, { front: tex(64, 32, (P) => { P.fill('#4A3424'); P.rect(32, 0, 1, 32, '#2A1A10'); P.rect(26, 12, 3, 6, '#1A1A1A'); P.rect(35, 12, 3, 6, '#1A1A1A'); P.ao(3, 0.4); P.rect(0, 0, 3, 32, '#141414'); }), side: t.walnutFormica }, M), 0, 0.17, 0);
    for (const x of [-0.355, 0.355]) put(g, bx(0.04, 0.27, 0.42, f), x, 0.475, 0);    // montants de la niche
    put(g, bx(0.71, 0.27, 0.02, M(tex(8, 8, (P) => P.fill('#120C08')))), 0, 0.475, -0.2); // fond sombre
    for (const [x, z] of [[-0.33, 0.17], [0.33, 0.17], [-0.33, -0.17], [0.33, -0.17]]) put(g, cyl(0.018, 0.018, 0.02, 5, black), x, 0.01, z, 0, 0, Math.PI / 2);
  },
  // Buffet bas 140 x 88 x 45 : 3 portes moulurées, 2 tiroirs, poignées laiton en relief, napperon
  buffet(g, M) {
    const t = furnTex();
    put(g, box6(1.4, 0.84, 0.45, { front: t.buffetFront, side: t.darkWood }, M), 0, 0.44, 0);
    put(g, bx(1.44, 0.04, 0.48, M(t.darkWood)), 0, 0.88, 0);
    for (const x of [-0.35, 0.35]) put(g, bx(0.06, 0.015, 0.02, M(t.brass)), x, 0.74, 0.235);       // tiroirs
    for (const x of [-0.5, -0.04, 0.42]) put(g, bx(0.015, 0.05, 0.02, M(t.brass)), x, 0.42, 0.235);   // portes
    const doily = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.36), M(t.doily));
    doily.material.transparent = false; put(g, doily, 0.15, 0.902, 0.02, -Math.PI / 2);
    for (const [x, z] of [[-0.65, 0.18], [0.65, 0.18], [-0.65, -0.18], [0.65, -0.18]]) put(g, bx(0.04, 0.04, 0.04, M(t.darkWood)), x, 0.02, z);
  },
  // Kitchenette 210 : frigo top 110 cm à gauche, plan moucheté, évier inox, robinet col-de-cygne
  kitchen(g, M) {
    const t = furnTex();
    put(g, box6(0.55, 1.1, 0.6, { front: t.fridgeFront, side: t.fridgeSide, top: t.fridgeSide }, M), -0.825, 0.55, 0);
    put(g, bx(0.025, 0.25, 0.03, M(t.chrome)), -0.6, 0.75, 0.31);                  // poignée chromée
    put(g, box6(1.65, 0.84, 0.58, { front: t.kitchenCab, side: t.kitchenCab }, M), 0.275, 0.42, 0.01);
    put(g, box6(1.67, 0.04, 0.62, { top: t.counterTop, side: tex(16, 4, (P) => P.fill('#8A8270')) }, M), 0.275, 0.86, 0);
    const sink = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), M(t.sinkInside)); put(g, sink, 0.33, 0.8, 0.02, -Math.PI / 2);
    const chrome = M(t.chrome);
    put(g, cyl(0.012, 0.012, 0.3, 5, chrome), 0.33, 1.03, -0.22);                    // robinet
    put(g, cyl(0.01, 0.01, 0.18, 5, chrome), 0.33, 1.15, -0.14, Math.PI / 2 - 0.3);  // col-de-cygne
    put(g, cyl(0.02, 0.02, 0.03, 5, chrome), 0.27, 0.9, -0.24);
  },
  // Lit 1 place 100 x 95 x 195 : tête de lit à barreaux, couette froissée rabattue, oreiller creusé
  bed(g, M) {
    const t = furnTex(), wood = M(t.bedWood);
    put(g, bx(1.0, 0.25, 1.95, wood), 0, 0.2, 0);                                  // cadre
    put(g, box6(0.96, 0.2, 1.9, { side: tex(16, 16, (P) => P.fill('#8E867A').ao(2, 0.3)), top: t.sheet }, M), 0, 0.42, 0);
    // couette froissée rabattue (plis en géométrie douce)
    const dg = new THREE.PlaneGeometry(0.98, 1.2, 4, 8), p = dg.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 14 + p.getX(i) * 3) * 0.02 + Math.abs(p.getX(i)) * -0.08);
    dg.computeVertexNormals();
    put(g, new THREE.Mesh(dg, M(t.duvet)), 0, 0.555, 0.32, -Math.PI / 2);
    put(g, bx(0.98, 0.09, 0.22, M(t.duvet)), 0, 0.57, -0.3, 0.2);                  // le rabat
    const pillow = new THREE.SphereGeometry(0.3, 6, 3); pillow.scale(1, 0.22, 0.55);
    put(g, new THREE.Mesh(pillow, M(t.pillow)), 0, 0.57, -0.8);
    // tête de lit à barreaux
    for (const x of [-0.48, 0.48]) put(g, bx(0.05, 0.95, 0.05, wood), x, 0.475, -0.97);
    put(g, bx(1.0, 0.06, 0.05, wood), 0, 0.92, -0.97); put(g, bx(1.0, 0.05, 0.05, wood), 0, 0.6, -0.97);
    for (let i = -3; i <= 3; i++) put(g, cyl(0.012, 0.012, 0.3, 4, wood), i * 0.12, 0.76, -0.97);
  },
  // Bureau de fortune 105 x 74 x 55 : caisson 3 tiroirs à droite, sous-main vert, chaise paillée de biais
  desk(g, M) {
    const t = furnTex(), gb = M(t.greyBeige);
    put(g, bx(1.05, 0.035, 0.55, gb), 0, 0.72, 0);
    put(g, box6(0.38, 0.7, 0.5, { front: t.deskDrawers, side: t.greyBeige }, M), 0.31, 0.35, 0);
    for (const [x, z] of [[-0.48, 0.23], [-0.48, -0.23]]) put(g, bx(0.04, 0.7, 0.04, gb), x, 0.35, z);
    put(g, bx(0.5, 0.004, 0.36, M(t.deskPad)), -0.15, 0.74, 0.02);
  },
  chair(g, M) {
    const t = furnTex(), w = M(t.bedWood);
    put(g, bx(0.42, 0.04, 0.4, M(t.straw)), 0, 0.45, 0);
    for (const [x, z] of [[-0.18, 0.17], [0.18, 0.17], [-0.18, -0.17], [0.18, -0.17]]) put(g, cyl(0.016, 0.016, 0.45, 4, w), x, 0.225, z);
    for (const x of [-0.18, 0.18]) put(g, cyl(0.016, 0.016, 0.5, 4, w), x, 0.7, -0.17);
    put(g, bx(0.38, 0.06, 0.02, w), 0, 0.88, -0.17); put(g, bx(0.38, 0.04, 0.02, w), 0, 0.72, -0.17);
  },
  // Radiateur en fonte, n éléments
  radiator(g, M, n) {
    const t = furnTex(), m = M(t.radiator), w = n * 0.07;
    put(g, box6(w, 0.6, 0.09, { side: t.radiator }, M), 0, 0.42, 0);
    for (let i = 0; i < n; i++) put(g, bx(0.05, 0.62, 0.11, m), -w / 2 + 0.035 + i * 0.07, 0.42, 0);
    for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) put(g, cyl(0.012, 0.012, 0.12, 4, m), x, 0.06, 0);
  },
};

// Porte de chambre en bois creux 4 cm, blanc cassé, poignée alu piquée
export function bedroomDoor(M) {
  const t = furnTex(), g = new THREE.Group();
  put(g, box6(0.85, 2.0, 0.04, { front: t.doorWhite, back: t.doorWhite, side: t.frameWhite }, M), -0.425, 1.0, 0);
  const alu = M(tex(8, 8, (P) => P.fill('#8A8E92').noise(1, 0.4)));
  for (const z of [0.035, -0.035]) put(g, bx(0.1, 0.02, 0.025, alu), -0.74, 0.98, z);
  return g;
}
