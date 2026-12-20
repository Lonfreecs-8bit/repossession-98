// Appartement 402 : entrée, salon-cuisine, chambre (bibles étape 3 + production 02 et 03).
// Coordonnées locales : x = profondeur depuis la porte (0 = face intérieure du mur du couloir),
// z = latéral, z = 0 au centre de la porte. Le tout est décalé en (OX, 0, OZ) dans le monde.
import * as THREE from 'three';
import { ps1Material, shared } from './ps1.js';
import { box } from './collide.js';
import { W, DOOR402 } from './corridor.js';
import { tex } from './paint.js';
import { BUILDERS, box6 } from './objects.js';
import { FURN, furnTex, bedroomDoor } from './furniture.js';
import { rnd } from './textures.js';

export const OX = W / 2 + 0.15, OZ = DOOR402.z;
const H = 2.30;
const AMB = 1.9; // les teintes d'ambiance de la bible servent de base, un peu remontées pour rester lisibles

export const OBJECTS = [
  { id: 'obj_01_tv', name: 'Téléviseur Cathodique 36cm', frf: 850, eur: 180 },
  { id: 'obj_02_vcr', name: 'Magnétoscope VHS', frf: 420, eur: 95 },
  { id: 'obj_03_toaster', name: 'Grille-pain Chromé', frf: 110, eur: 30 },
  { id: 'obj_04_microwave', name: 'Four Micro-ondes', frf: 380, eur: 85 },
  { id: 'obj_05_coffee_maker', name: 'Cafetière Filtre', frf: 85, eur: 25 },
  { id: 'obj_06_floor_lamp', name: 'Lampe Halogène', frf: 190, eur: 45 },
  { id: 'obj_07_radio', name: 'Poste Radio K7', frf: 240, eur: 60 },
  { id: 'obj_08_photo_frame', name: 'Cadre Photo de Famille', frf: 15, eur: 5 },
  { id: 'obj_09_bedside_lamp', name: 'Lampe de Chevet', frf: 95, eur: 35 },
  { id: 'obj_10_clock_radio', name: 'Radio-Réveil Digital', frf: 60, eur: 20 },
  { id: 'obj_11_typewriter', name: 'Machine à Écrire Portable', frf: 310, eur: 160 },
  { id: 'obj_12_coat_rack_mirror', name: "Miroir d'Entrée Ovale", frf: 130, eur: 80 },
];

const ROOMS = {
  entry: { ambient: 0x2e2a22, zone: 1 },
  living: { ambient: 0x2b2d36, zone: 1 },
  bedroom: { ambient: 0x1f1d26, zone: 1 },
};
function amb(hex, k = AMB) { return new THREE.Color(hex).multiplyScalar(k).getHex(); }

// ---------- Murs 128 px tuilables (~100 px par mètre) ----------
function wallTextures() {
  return {
    // Entrée : floral géométrique 1978 brun/ocre, répétition 25 x 25 cm (4 x 4 motifs par tuile de 1 m)
    floral: tex(128, 128, (P) => {
      P.fill('#6E5A44');
      for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) {
        P.rect(x + 12, y + 4, 8, 24, '#4A3B2C'); P.rect(x + 4, y + 12, 24, 8, '#4A3B2C');
        P.rect(x + 13, y + 13, 6, 6, '#9A7A44'); P.rect(x + 15, y + 15, 2, 2, '#C8A050');
        P.rect(x, y, 2, 2, '#584634'); P.rect(x + 30, y + 30, 2, 2, '#584634');
      }
      P.noise(0.6, 0.12); P.stains(3, 'rgba(60,40,20,0.35)', 14);
    }, true),
    // Salon : crème texturé, motif vertical fin 8 cm, jauni par le tabac
    cream: tex(128, 128, (P) => {
      P.fill('#8C7D6B');
      for (let x = 0; x < 128; x += 8) { P.rect(x, 0, 1, 128, 'rgba(70,58,40,0.35)'); P.rect(x + 4, 0, 1, 128, 'rgba(200,190,160,0.2)'); }
      P.noise(0.5, 0.1); P.vgrad('rgba(120,90,30,0.25)', 'rgba(0,0,0,0)', 0, 0, 128, 40);
    }, true),
    // Chambre : peinture mate bleu-gris passé
    blue: tex(128, 128, (P) => { P.fill('#3D4652'); P.noise(0.8, 0.08); P.stains(4, 'rgba(30,34,40,0.35)', 20); }, true),
    plaster: tex(64, 64, (P) => { P.fill('#7E786A'); P.noise(0.9, 0.12); P.stains(2, 'rgba(90,70,40,0.4)', 12); }, true),
    linoParquet: tex(128, 128, (P) => {
      for (let y = 0; y < 128; y += 16) { const off = (y / 16) % 2 ? 0 : 48; for (let x = -off; x < 128; x += 96) { P.rect(x, y, 96, 16, ['#5A3E28', '#614430', '#553A26'][(x + y) % 3 | 0]); P.rect(x, y + 15, 96, 1, '#3A2818'); P.rect(x + 95, y, 1, 16, '#3A2818'); } }
      P.noise(0.5, 0.12); P.stains(2, 'rgba(30,20,10,0.4)', 18);
    }, true),
    carpet: tex(128, 128, (P) => { P.fill('#7E7260'); P.noise(2.2, 0.16); P.stains(4, 'rgba(70,58,40,0.5)', 14); }, true),
    tile: tex(128, 128, (P) => { P.fill('#5E5C56'); for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) P.rect(x + 1, y + 1, 31, 31, ['#C9C6BA', '#C2BFB2', '#BDB9AC'][((x + y) / 32) % 3]); P.line(40, 44, 58, 60, '#4A4842'); P.noise(0.5, 0.15); P.stains(4, 'rgba(60,50,30,0.3)', 10); }, true),
    laminate: tex(128, 128, (P) => { for (let x = 0; x < 128; x += 21) { P.rect(x, 0, 21, 128, ['#7A5A3A', '#715334', '#7E5E3E'][(x / 21) % 3 | 0]); P.rect(x + 20, 0, 1, 128, '#4A341E'); P.rect(x, (x * 5) % 128, 21, 1, '#4A341E'); } P.noise(0.4, 0.1); }, true),
  };
}

export function buildApartment(scene, T, A) {
  const WT = wallTextures();
  const FT = furnTex();
  const root = new THREE.Group(); root.position.set(OX, 0, OZ); scene.add(root);
  const colliders = [], occluders = [];
  const L = (x0, x1, z0, z1) => box(x0 + OX, x1 + OX, z0 + OZ, z1 + OZ);
  const roomMats = { entry: [], living: [], bedroom: [] };
  const mat = (tx, room, extra = {}) => {
    const m = ps1Material(tx, { zone: ROOMS[room].zone, ambient: amb(ROOMS[room].ambient), ao: 0, ...extra });
    if (!extra.emissive) roomMats[room].push(m);
    return m;
  };
  const Mof = (room) => (tx, extra) => mat(tx, room, extra);

  function plane(w, h, tx, room, rep = [1, 1], off = [0, 0], extra) {
    const g = new THREE.PlaneGeometry(w, h, Math.max(1, Math.round(w / 0.5)), Math.max(1, Math.round(h / 0.5)));
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rep[0] + off[0], uv.getY(i) * rep[1] + off[1]);
    return new THREE.Mesh(g, mat(tx, room, extra));
  }
  const add = (o, x, y, z, ry = 0, rx = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0); root.add(o); return o; };

  // Pièce : sol, plafond, murs tournés vers l'intérieur avec ouvertures {a, b, top, bottom}, plinthes de 10 cm
  function room(name, x0, x1, z0, z1, floorTex, floorPeriod, wallTex, wallPeriod, openings = {}) {
    const fw = x1 - x0, fd = z1 - z0;
    const fl = plane(fw, fd, floorTex, name, [fw / floorPeriod, fd / floorPeriod]);
    fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); root.add(fl); occluders.push(fl);
    const ce = plane(fw, fd, WT.plaster, name, [fw / 1.2, fd / 1.2]);
    ce.rotation.x = Math.PI / 2; ce.position.set((x0 + x1) / 2, H, (z0 + z1) / 2); root.add(ce);
    const sides = {
      S: { a: x0, b: x1, rot: 0, at: (c, y, e = 0) => [c, y, z0 + e] },
      N: { a: x0, b: x1, rot: Math.PI, at: (c, y, e = 0) => [c, y, z1 - e] },
      W: { a: z0, b: z1, rot: Math.PI / 2, at: (c, y, e = 0) => [x0 + e, y, c] },
      E: { a: z0, b: z1, rot: -Math.PI / 2, at: (c, y, e = 0) => [x1 - e, y, c] },
    };
    for (const [k, s] of Object.entries(sides)) {
      const ops = (openings[k] || []).slice().sort((p, q) => p.a - q.a);
      const pieces = []; let cur = s.a;
      for (const o of ops) {
        if (o.a > cur) pieces.push([cur, o.a, 0, H]);
        pieces.push([o.a, o.b, o.top, H]);                    // linteau
        if (o.bottom) pieces.push([o.a, o.b, 0, o.bottom]);   // allège (fenêtre)
        cur = o.b;
      }
      if (cur < s.b) pieces.push([cur, s.b, 0, H]);
      for (const [a, b, y0, y1] of pieces) {
        const w = b - a, h = y1 - y0;
        const left = (k === 'S' || k === 'E') ? a : -b;
        const m = plane(w, h, wallTex, name, [w / wallPeriod, h / wallPeriod], [left / wallPeriod, y0 / wallPeriod]);
        m.rotation.y = s.rot; m.position.set(...s.at((a + b) / 2, (y0 + y1) / 2)); root.add(m); occluders.push(m);
        if (y0 === 0) { // plinthe bois peint marron foncé, éraflée
          const bb = plane(w, 0.1, FT.baseboard, name, [w / 0.64, 1]);
          bb.rotation.y = s.rot; bb.position.set(...s.at((a + b) / 2, 0.05, 0.008)); root.add(bb);
        }
      }
    }
  }

  // ---------- Les 3 pièces ----------
  const WIN = { a: -1.6, b: -0.2, bottom: 0.85, top: 2.2 }; // fenêtre du salon, mur du fond (est), 140 x 135
  room('entry', 0, 1.6, -1.1, 1.1, WT.linoParquet, 1.28, WT.floral, 1.0, {
    W: [{ a: -0.45, b: 0.45, top: DOOR402.h }], E: [{ a: -0.45, b: 0.45, top: 2.05 }],
  });
  room('living', 1.7, 5.5, -3.2, 1.3, WT.carpet, 1.28, WT.cream, 1.28, {
    W: [{ a: -0.45, b: 0.45, top: 2.05 }], N: [{ a: 3.6, b: 4.45, top: 2.05 }], E: [WIN],
  });
  room('bedroom', 1.7, 4.9, 1.4, 4.4, WT.laminate, 1.28, WT.blue, 1.28, { S: [{ a: 3.6, b: 4.45, top: 2.05 }] });
  const tile = plane(2.22, 1.0, WT.tile, 'living', [2.22 / 0.6, 1.0 / 0.6]);
  tile.rotation.x = -Math.PI / 2; tile.position.set(1.7 + 1.11, 0.003, -3.2 + 0.5); root.add(tile);

  function reveal(axis, at, a, b, top, room = 'living', y0 = 0) {
    const t = 0.1, mk = (w, h) => plane(w, h, T.frame, room, [1, 1], [0, 0], { side: THREE.DoubleSide });
    for (const c of [a, b]) {
      const m = mk(t, top - y0);
      if (axis === 'x') m.position.set(at + t / 2, (top + y0) / 2, c); else { m.rotation.y = Math.PI / 2; m.position.set(c, (top + y0) / 2, at + t / 2); }
      root.add(m);
    }
    for (const y of y0 ? [top, y0] : [top]) {
      const tp = axis === 'x' ? mk(t, b - a) : mk(b - a, t); tp.rotation.x = Math.PI / 2;
      if (axis === 'x') tp.position.set(at + t / 2, y, (a + b) / 2); else tp.position.set((a + b) / 2, y, at + t / 2);
      root.add(tp);
    }
  }
  reveal('x', 1.6, -0.45, 0.45, 2.05);
  reveal('z', 1.3, 3.6, 4.45, 2.05);

  colliders.push(
    L(-0.15, 1.7, -1.25, -1.1), L(-0.15, 1.7, 1.1, 1.25),
    L(1.6, 1.7, -1.1, -0.45), L(1.6, 1.7, 0.45, 1.1),
    L(1.55, 1.7, -3.35, -1.1), L(1.55, 1.7, 1.25, 4.55),
    L(1.55, 5.65, -3.35, -3.2), L(5.5, 5.65, -3.35, 1.4),
    L(1.7, 3.6, 1.3, 1.4), L(4.45, 5.65, 1.3, 1.4),
    L(4.9, 5.05, 1.3, 4.55), L(1.55, 5.05, 4.4, 4.55),
  );

  // Groupe posé dans l'appartement : face avant (+z local) orientée par ry
  const FX = Math.PI / 2, BX = -Math.PI / 2; // face vers +x / vers -x
  function place(build, room, x, y, z, ry = 0, extraArgs) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    build(g, Mof(room), extraArgs); root.add(g);
    g.traverse((o) => { if (o.isMesh) occluders.push(o); });
    return g;
  }
  const deco = (build, room, x, y, z, ry, a) => { const g = place(build, room, x, y, z, ry, a); g.traverse((o) => { const i = occluders.indexOf(o); if (i >= 0) occluders.splice(i, 1); }); return g; };

  // ---------- Meubles (bible 03) ----------
  place(FURN.sofa, 'living', 3.575, 0, -0.15, FX);               colliders.push(L(3.15, 4.0, -0.98, 0.68));
  place(FURN.coffeeTable, 'living', 4.42, 0, -0.15, FX);         colliders.push(L(4.15, 4.7, -0.63, 0.33));
  place(FURN.tvStand, 'living', 5.29, 0, 0.375, BX);             colliders.push(L(5.08, 5.5, 0.0, 0.75));
  place(FURN.buffet, 'living', 5.275, 0, -2.45, BX);             colliders.push(L(5.05, 5.5, -3.15, -1.75));
  place(FURN.kitchen, 'living', 2.8, 0, -2.9, 0);                colliders.push(L(1.7, 3.9, -3.2, -2.6));
  place(FURN.radiator, 'living', 5.44, 0, -0.9, BX, 12);         colliders.push(L(5.35, 5.5, -1.35, -0.45));
  place(FURN.bed, 'bedroom', 2.2, 0, 3.425, Math.PI);                  colliders.push(L(1.7, 2.7, 2.45, 4.4));
  place(FURN.desk, 'bedroom', 4.625, 0, 3.125, BX);              colliders.push(L(4.35, 4.9, 2.6, 3.65));
  place(FURN.chair, 'bedroom', 4.05, 0, 3.2, FX + 0.6);          colliders.push(L(3.82, 4.28, 2.98, 3.42));
  place(FURN.radiator, 'bedroom', 4.85, 0, 4.1, BX, 8);          colliders.push(L(4.78, 4.9, 3.8, 4.4));
  // table de chevet
  place((g, M) => { const b = box6(0.45, 0.5, 0.45, { front: tex(32, 32, (P) => { P.fill('#4A3424'); P.rect(2, 4, 28, 10, '#3E2C1E'); P.rect(13, 8, 6, 2, '#A88A40'); P.ao(3, 0.4); }), side: FT.bedWood }, M); b.position.y = 0.25; g.add(b); }, 'bedroom', 2.975, 0, 4.175, Math.PI);
  colliders.push(L(2.75, 3.2, 3.95, 4.4));
  // porte de chambre entrouverte à 65° vers l'intérieur (ne bloque pas le passage)
  const bd = bedroomDoor(Mof('bedroom')); bd.position.set(4.45, 0, 1.4); bd.rotation.y = 1.134; // 65° vers l'intérieur de la chambre root.add(bd);
  bd.traverse((o) => { if (o.isMesh) occluders.push(o); });
  for (let k = 0; k <= 3; k++) { const x = 4.45 - k * 0.11, z = 1.4 + k * 0.24; colliders.push(L(x - 0.05, x + 0.05, z - 0.04, z + 0.12)); }

  // ---------- Fenêtre du salon (mur est) : vue sur l'immeuble d'en face, sodium, pluie sur la vitre ----------
  reveal('x', 5.5, WIN.a, WIN.b, WIN.top, 'living', WIN.bottom);
  const outsideTex = tex(128, 128, (P) => {
    P.fill('#0A0E0C'); P.vgrad('rgba(30,40,34,0.6)', 'rgba(0,0,0,0)', 0, 0, 128, 50);
    P.rect(0, 30, 128, 98, '#1A1C1A');                                                          // façade d'en face
    let lit = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { const on = (r === 1 && c === 2) || (r === 3 && c === 6); if (on) lit++; P.rect(6 + c * 15, 38 + r * 17, 9, 10, on ? '#C89A40' : '#0C0F0D'); }
    P.g.globalCompositeOperation = 'lighter';
    const gr = P.g.createRadialGradient(40, 118, 2, 40, 118, 60); gr.addColorStop(0, 'rgba(217,130,54,0.9)'); gr.addColorStop(1, 'rgba(217,130,54,0)');
    P.g.fillStyle = gr; P.g.fillRect(0, 50, 128, 78); P.g.globalCompositeOperation = 'source-over';
    P.rect(38, 108, 6, 3, '#F0B060');                                                            // le lampadaire en contrebas
  });
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3.2), ps1Material(outsideTex, { zone: 99, emissive: 1, ao: 0 }));
  outside.position.set(8.0, 1.4, WIN.a / 2 + WIN.b / 2); outside.rotation.y = BX; root.add(outside);
  const rainTex = [0, 1].map((f) => tex(64, 64, (P) => { P.clear(0, 0, 64, 64); for (let i = 0; i < 26; i++) { const x = (rnd() * 64) | 0, y = (rnd() * 64) | 0; P.line(x, y, x - 3, y + 8 + f * 2, 'rgba(150,160,155,0.8)'); } P.noise(0.15, 0.25); }));
  const glass = plane(WIN.b - WIN.a, WIN.top - WIN.bottom, rainTex[0], 'living', [1.4, 1.35], [0, 0], { additive: true, emissive: 1, tint: 0x55605a });
  glass.rotation.y = BX; glass.position.set(5.53, (WIN.top + WIN.bottom) / 2, (WIN.a + WIN.b) / 2); root.add(glass);
  // châssis double battant blanc sale + appui
  const fw = (w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, w), mat(FT.frameWhite, 'living')); m.position.set(x, y, z); root.add(m); };
  const wc = (WIN.a + WIN.b) / 2, wy = (WIN.top + WIN.bottom) / 2;
  fw(WIN.b - WIN.a, 0.06, 5.55, WIN.top - 0.03, wc); fw(WIN.b - WIN.a, 0.06, 5.55, WIN.bottom + 0.03, wc);
  fw(0.06, WIN.top - WIN.bottom, 5.55, wy, WIN.a + 0.03); fw(0.06, WIN.top - WIN.bottom, 5.55, wy, WIN.b - 0.03); fw(0.05, WIN.top - WIN.bottom, 5.55, wy, wc);
  fw(WIN.b - WIN.a + 0.1, 0.03, 5.48, WIN.bottom - 0.01, wc);
  // rideaux lourds ocre-brun, entrouverts sur 35 cm au centre, tringle bois sombre
  for (const side of [-1, 1]) {
    const cw = 0.75, g = new THREE.PlaneGeometry(cw, 2.0, 6, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * 0.035);
    g.computeVertexNormals();
    const c = new THREE.Mesh(g, mat(FT.curtain, 'living', { side: THREE.DoubleSide }));
    c.rotation.y = BX; c.position.set(5.38, 1.2, wc + side * (0.175 + cw / 2)); root.add(c); occluders.push(c);
  }
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.0, 5), mat(FT.darkWood, 'living'));
  rod.rotation.x = Math.PI / 2; rod.position.set(5.38, 2.22, wc); root.add(rod);

  // ---------- Murs : prises, interrupteurs, interphone, porte-manteau, traces, humidité ----------
  const onWallPlane = (tx, room, w, h, x, y, z, ry, rep = [1, 1]) => {
    const m = plane(w, h, tx, room, rep); m.rotation.y = ry; m.position.set(x, y, z);
    root.add(m); return m;
  };
  // entrée
  onWallPlane(FT.switchSq, 'entry', 0.08, 0.08, 0.008, 1.15, -0.72, FX);
  deco((g, M) => { g.add(box6(0.12, 0.22, 0.05, { front: FT.intercom, side: tex(8, 8, (P) => P.fill('#A49C86')) }, M)); const h = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.04), M(tex(8, 8, (P) => P.fill('#B8B09A')))); h.position.set(-0.08, 0, 0.02); g.add(h); }, 'entry', 0.03, 1.45, 0.72, FX);
  deco((g, M) => { // porte-manteau mural : 5 patères en laiton, imperméable beige sur la 2e
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.025), M(FT.darkWood)); g.add(b);
    for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.07, 4), M(FT.brass)); p.rotation.x = Math.PI / 2 - 0.4; p.position.set(-0.28 + i * 0.14, 0, 0.04); g.add(p); }
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.2, 1.0, 6), M(FT.raincoat)); coat.scale.z = 0.45; coat.position.set(-0.14, -0.52, 0.09); g.add(coat);
  }, 'entry', 0.85, 1.7, 1.08, Math.PI);
  deco((g, M) => { for (const x of [-0.06, 0.06]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.28), M(FT.shoes)); s.position.set(x, 0.04, 0); g.add(s); } }, 'entry', 1.3, 0, -0.92, FX);
  // papier peint décollé en haut à droite de l'entrée
  onWallPlane(FT.peel, 'entry', 0.35, 0.35, 1.42, 2.1, 1.092, Math.PI);
  // salon : 2 prises rondes, 2 rectangles plus clairs (cadres disparus), crédence carrelée, calendrier bloqué en août 1997
  onWallPlane(FT.socket, 'living', 0.07, 0.07, 3.2, 0.3, 1.292, Math.PI);
  onWallPlane(FT.socket, 'living', 0.07, 0.07, 5.492, 0.3, 0.9, BX);
  onWallPlane(FT.frameGhost, 'living', 0.4, 0.5, 2.25, 1.55, 1.292, Math.PI);
  onWallPlane(FT.frameGhost, 'living', 0.3, 0.36, 2.85, 1.6, 1.292, Math.PI);
  onWallPlane(FT.backsplash, 'living', 2.2, 0.62, 2.8, 1.2, -3.192, 0, [2.2 / 0.6, 0.62 / 0.6]); // carreaux 15 cm
  deco((g, M) => { g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.45), M(FT.calendar))); }, 'living', 3.55, 1.78, -3.19, 0);
  // chambre : humidité dans l'angle, interrupteur à tirette, prise derrière le chevet
  onWallPlane(FT.damp, 'bedroom', 0.8, 0.8, 1.71, 1.9, 4.0, FX);
  onWallPlane(FT.socket, 'bedroom', 0.07, 0.07, 3.0, 0.3, 4.392, Math.PI);
  deco((g, M) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.45, 3), M(FT.cord)); c.position.y = -0.22; g.add(c); const k = new THREE.Mesh(new THREE.SphereGeometry(0.012, 4, 3), M(FT.cord)); k.position.y = -0.45; g.add(k); }, 'bedroom', 2.85, 2.28, 4.38, 0);

  // ---------- Petits objets de vie (non saisissables, non visables) ----------
  deco((g, M) => { // vaisselle sale dans l'évier
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.03, 8), M(FT.dishes)); p.position.y = 0; g.add(p);
    const p2 = p.clone(); p2.position.set(0.02, 0.03, 0.01); g.add(p2);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 0.06, 6), M(FT.dishes)); bowl.position.set(-0.1, 0.03, 0.08); g.add(bowl);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.07, 6), M(tex(16, 16, (P) => P.fill('#C8C0AA').stains(2, '#5A3A1C', 3)))); cup.position.set(0.1, 0.035, 0.08); g.add(cup);
  }, 'living', 3.13, 0.82, -2.88, 0);
  deco((g, M) => { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 8), M(FT.glassAsh)); a.position.y = 0.015; g.add(a); }, 'living', 4.55, 0.42, 0.18, 0);
  deco((g, M) => { const n = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.3), M(FT.newspaper)); n.position.y = 0.045; g.add(n); const s = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.006, 0.01), M(FT.cord)); s.position.y = 0.06; g.add(s); }, 'living', 4.42, 0.13, -0.2, FX);
  deco((g, M) => { // lunettes d'Henri, repliées, à côté de la machine
    for (const x of [-0.03, 0.03]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.003, 3, 8), M(FT.glasses)); l.rotation.x = Math.PI / 2; l.position.set(x, 0.004, 0); g.add(l); }
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.003, 0.004), M(FT.glasses)); br.position.set(0, 0.006, -0.02); g.add(br);
  }, 'bedroom', 4.52, 0.74, 3.5, 0.4);
  deco((g, M) => { // verre d'eau à moitié plein sur un sous-verre publicitaire
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.004, 8), M(FT.coaster)); g.add(c);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.027, 0.1, 6), M(FT.water)); v.position.y = 0.052; g.add(v);
  }, 'bedroom', 3.1, 0.5, 4.02, 0);

  // ---------- Les 12 objets saisissables (bible 02) ----------
  const items = [];
  function placeItem(id, room, x, y, z, ry, opts = {}) {
    const def = OBJECTS.find((o) => o.id === id);
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const info = BUILDERS[id](g, Mof(room)) || {};
    root.add(g);
    items.push({ ...def, group: g, room, base: { x, y, z, ry }, wall: !!(info.trace && info.trace.wall), trace: info.trace, collider: null, extra: { collider: info.collider, ...opts } });
  }
  placeItem('obj_01_tv', 'living', 5.29, 0.65, 0.375, BX);
  placeItem('obj_02_vcr', 'living', 5.3, 0.34, 0.375, BX);
  placeItem('obj_04_microwave', 'living', 2.0, 1.1, -2.92, 0);
  placeItem('obj_03_toaster', 'living', 2.5, 0.88, -2.98, 0);
  placeItem('obj_05_coffee_maker', 'living', 3.62, 0.88, -3.02, 0);
  placeItem('obj_06_floor_lamp', 'living', 5.22, 0, 1.05, 0);
  placeItem('obj_07_radio', 'living', 4.5, 0.42, -0.42, BX);
  placeItem('obj_08_photo_frame', 'living', 5.25, 0.9, -2.2, BX);
  placeItem('obj_09_bedside_lamp', 'bedroom', 3.02, 0.5, 4.27, Math.PI);
  placeItem('obj_10_clock_radio', 'bedroom', 2.86, 0.5, 4.1, Math.PI);
  placeItem('obj_11_typewriter', 'bedroom', 4.62, 0.74, 3.0, BX);
  placeItem('obj_12_coat_rack_mirror', 'entry', 0.75, 1.15, -1.095, 0);
  const tvItem = items.find((i) => i.id === 'obj_01_tv');
  const tvScreen = tvItem.group.userData.screen;

  // Zones de visée + collisions d'objets
  root.updateMatrixWorld(true);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitboxes = [];
  for (const it of items) {
    it.bounds = new THREE.Box3().setFromObject(it.group);
    const bb = it.bounds.clone().expandByScalar(0.05);
    const s = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const hb = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), hitMat);
    hb.position.copy(c); hb.userData.item = it; hb.userData.kind = 'item'; scene.add(hb);
    it.hitbox = hb; hitboxes.push(hb);
    if (it.extra.collider) {
      const [rx, rz] = it.extra.collider, wx = it.base.x + OX, wz = it.base.z + OZ;
      it.collider = box(wx - rx, wx + rx, wz - rz, wz + rz); colliders.push(it.collider);
    }
  }

  // Trace spécifique de chaque objet (bible 02) : posée au bon endroit, révélée après la saisie
  function makeTrace(it) {
    const tr = it.trace; if (!tr) return null;
    const m = ps1Material(tr.tex, { zone: 1, ambient: amb(ROOMS[it.room].ambient), ao: 0, blend: !!tr.transparent });
    m.polygonOffset = true; m.polygonOffsetFactor = -2;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(tr.w, tr.wall ? tr.h : tr.d), m);
    const c = it.bounds.getCenter(new THREE.Vector3());
    if (tr.wall) { mesh.position.set(c.x, c.y, it.bounds.min.z + 0.003); }
    else { mesh.rotation.x = -Math.PI / 2; mesh.rotation.z = it.base.ry; mesh.position.set(c.x, it.bounds.min.y + 0.004, c.z); }
    return mesh;
  }

  // ---------- Lumières de l'appartement (indices 8 à 13, zone 1) ----------
  const WP = (x, y, z) => new THREE.Vector3(x + OX, y, z + OZ);
  const lights = [
    { id: 'tv', pos: WP(4.85, 0.85, 0.375), range: 4.6, color: new THREE.Color(0x7ca4c4), k: 0.55, item: 'obj_01_tv' },
    { id: 'hood', pos: WP(3.0, 1.55, -2.85), range: 3.2, color: new THREE.Color(0xd9a86c), k: 0.6 },
    { id: 'bedside', pos: WP(3.0, 0.85, 4.15), range: 3.4, color: new THREE.Color(0xe09f5a), k: 1.0, item: 'obj_09_bedside_lamp' },
    { id: 'clock', pos: WP(2.86, 0.6, 3.98), range: 1.1, color: new THREE.Color(0xc92a2a), k: 0.55, item: 'obj_10_clock_radio' },
    { id: 'sodium', pos: WP(5.25, 1.6, -0.9), range: 3.6, color: new THREE.Color(0xd98236), k: 0.6 },
    { id: 'vcr', pos: WP(5.0, 0.38, 0.375), range: 0.9, color: new THREE.Color(0x52c478), k: 0.45, item: 'obj_02_vcr' },
  ];
  lights.forEach((l, i) => {
    const j = 8 + i;
    shared.uLightPos.value[j].copy(l.pos); shared.uLightRange.value[j] = l.range; shared.uLightZone.value[j] = 1;
    l.on = true; l.slot = j;
  });

  let snowT = 0, snowFrame = 0, rainT = 0, rainFrame = 0;
  function update(dt) {
    snowT += dt;
    if (snowT > 0.07) { snowT = 0; snowFrame ^= 1; if (tvScreen) tvScreen.material.uniforms.map.value = snowFrame ? A.snowB : A.snowA; }
    rainT += dt;
    if (rainT > 0.18) { rainT = 0; rainFrame ^= 1; glass.material.uniforms.map.value = rainTex[rainFrame]; } // pluie 2 images
    for (const l of lights) {
      const c = shared.uLightCol.value[l.slot];
      if (!l.on) { c.setRGB(0, 0, 0); continue; }
      let k = l.k;
      if (l.id === 'tv') k *= 0.82 + Math.random() * 0.28;
      c.copy(l.color).multiplyScalar(k);
    }
  }
  function lightOff(itemId) {
    for (const l of lights) if (l.item === itemId) l.on = false;
    // sans la lampe de chevet, la chambre plonge dans le noir complet
    if (itemId === 'obj_09_bedside_lamp') for (const m of roomMats.bedroom) m.uniforms.uAmbient.value.multiplyScalar(0.6);
  }

  return { root, items, hitboxes, occluders, colliders, update, lightOff, makeTrace, mat, L, tvScreenRef: () => tvScreen };
}
