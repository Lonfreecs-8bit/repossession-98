// Appartement 402 (bible étape 3) : entrée, salon-cuisine, chambre, en une seule scène continue.
// Coordonnées locales : x = profondeur depuis la porte (0 = face intérieure du mur du couloir),
// z = latéral, z = 0 au centre de la porte. Le tout est décalé en (OX, 0, OZ) dans le monde.
import * as THREE from 'three';
import { ps1Material, shared } from './ps1.js';
import { box } from './collide.js';
import { W, DOOR402 } from './corridor.js';

export const OX = W / 2 + 0.15, OZ = DOOR402.z;
const H = 2.30;
const AMB = 1.9; // les teintes d'ambiance de la bible servent de base, un peu remontées pour rester lisibles

// Les 12 objets (valeurs : bible étape 3 en Francs, bible étape 4 en Euros)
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
  bedroom: { ambient: 0x1a1921, zone: 1 },
};

function amb(hex) { return new THREE.Color(hex).multiplyScalar(AMB).getHex(); }

export function buildApartment(scene, T, A) {
  const root = new THREE.Group(); root.position.set(OX, 0, OZ); scene.add(root);
  const colliders = [];
  const occluders = []; // murs + meubles : bloquent la visée
  const L = (x0, x1, z0, z1) => box(x0 + OX, x1 + OX, z0 + OZ, z1 + OZ);

  const mat = (tex, room, extra = {}) => ps1Material(tex, { zone: ROOMS[room].zone, ambient: amb(ROOMS[room].ambient), ao: 0, ...extra });

  function plane(w, h, tex, room, rep = [1, 1], off = [0, 0], extra) {
    const g = new THREE.PlaneGeometry(w, h, Math.max(1, Math.round(w / 0.5)), Math.max(1, Math.round(h / 0.5)));
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rep[0] + off[0], uv.getY(i) * rep[1] + off[1]);
    return new THREE.Mesh(g, mat(tex, room, extra));
  }

  // Pièce : sol, plafond et murs tournés vers l'intérieur, avec ouvertures {a, b, top}.
  function room(name, x0, x1, z0, z1, floorTex, floorPeriod, wallTex, wallPeriod, openings = {}) {
    const fw = x1 - x0, fd = z1 - z0;
    const fl = plane(fw, fd, floorTex, name, [fw / floorPeriod, fd / floorPeriod]);
    fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); root.add(fl); occluders.push(fl);
    const ce = plane(fw, fd, A.plaster, name, [fw / 1.5, fd / 1.5]);
    ce.rotation.x = Math.PI / 2; ce.position.set((x0 + x1) / 2, H, (z0 + z1) / 2); root.add(ce);
    const sides = {
      S: { a: x0, b: x1, rot: 0, at: (c, y) => [c, y, z0] },
      N: { a: x0, b: x1, rot: Math.PI, at: (c, y) => [c, y, z1] },
      W: { a: z0, b: z1, rot: Math.PI / 2, at: (c, y) => [x0, y, c] },
      E: { a: z0, b: z1, rot: -Math.PI / 2, at: (c, y) => [x1, y, c] },
    };
    for (const [k, s] of Object.entries(sides)) {
      const ops = (openings[k] || []).slice().sort((p, q) => p.a - q.a);
      const pieces = []; let cur = s.a;
      for (const o of ops) {
        if (o.a > cur) pieces.push([cur, o.a, 0, H]);
        pieces.push([o.a, o.b, o.top, H]); // linteau
        cur = o.b;
      }
      if (cur < s.b) pieces.push([cur, s.b, 0, H]);
      for (const [a, b, y0, y1] of pieces) {
        const w = b - a, h = y1 - y0;
        // u continu le long du mur (le bord gauche de la face dépend de son orientation)
        const left = (k === 'S' || k === 'E') ? a : -b;
        const m = plane(w, h, wallTex, name, [w / wallPeriod, h / wallPeriod], [left / wallPeriod, y0 / wallPeriod]);
        m.rotation.y = s.rot; m.position.set(...s.at((a + b) / 2, (y0 + y1) / 2)); root.add(m); occluders.push(m);
      }
    }
  }

  // --- Les 3 pièces ---
  room('entry', 0, 1.6, -1.1, 1.1, A.linoParquet, 1.2, A.floral, 0.9, {
    W: [{ a: -0.45, b: 0.45, top: DOOR402.h }], E: [{ a: -0.45, b: 0.45, top: 2.05 }],
  });
  room('living', 1.7, 5.5, -3.2, 1.3, A.carpet, 1.4, A.cream, 1.2, {
    W: [{ a: -0.45, b: 0.45, top: 2.05 }], N: [{ a: 3.6, b: 4.45, top: 2.05 }],
  });
  room('bedroom', 1.7, 4.9, 1.4, 4.4, A.laminate, 1.4, A.blue, 1.2, { S: [{ a: 3.6, b: 4.45, top: 2.05 }] });
  // Carrelage de la kitchenette posé par-dessus la moquette
  const tile = plane(2.95, 1.5, A.tile, 'living', [2.95 / 0.6, 1.5 / 0.6]);
  tile.rotation.x = -Math.PI / 2; tile.position.set(1.7 + 1.475, 0.003, -3.2 + 0.75); root.add(tile);

  // Tableaux des ouvertures (épaisseur 10 cm)
  function reveal(axis, at, a, b, top) {
    const t = 0.1, mk = (w, h) => plane(w, h, T.frame, 'living', [1, 1], [0, 0], { side: THREE.DoubleSide });
    for (const c of [a, b]) {
      const m = mk(t, top);
      if (axis === 'x') { m.rotation.y = 0; m.position.set(at + t / 2, top / 2, c); }
      else { m.rotation.y = Math.PI / 2; m.position.set(c, top / 2, at + t / 2); }
      root.add(m);
    }
    const tp = axis === 'x' ? mk(t, b - a) : mk(b - a, t); tp.rotation.x = Math.PI / 2;
    if (axis === 'x') tp.position.set(at + t / 2, top, (a + b) / 2);
    else tp.position.set((a + b) / 2, top, at + t / 2);
    root.add(tp);
  }
  reveal('x', 1.6, -0.45, 0.45, 2.05);
  reveal('z', 1.3, 3.6, 4.45, 2.05);

  // --- Collisions des murs (épaisseur réelle) ---
  colliders.push(
    L(-0.15, 1.7, -1.25, -1.1), L(-0.15, 1.7, 1.1, 1.25),         // entrée sud / nord
    L(1.6, 1.7, -1.1, -0.45), L(1.6, 1.7, 0.45, 1.1),             // mur entrée / salon (ouverture 0,9 m)
    L(1.55, 1.7, -3.35, -1.1), L(1.55, 1.7, 1.25, 4.55),          // reste du mur ouest
    L(1.55, 5.65, -3.35, -3.2), L(5.5, 5.65, -3.35, 1.4),         // salon sud / est
    L(1.7, 3.6, 1.3, 1.4), L(4.45, 5.65, 1.3, 1.4),               // mur salon / chambre (ouverture 0,85 m)
    L(4.9, 5.05, 1.3, 4.55), L(1.55, 5.05, 4.4, 4.55),            // chambre est / nord
  );

  // --- Meubles ---
  // b(w, h, d, faces, room, x, z, rotY, y0) : faces = texture unique ou {front, side, top}
  function furn(w, h, d, faces, roomName, x, z, rotY = 0, y0 = 0, extra) {
    const f = faces.isTexture ? { front: faces, side: faces, top: faces } : faces;
    const side = mat(f.side, roomName, extra), top = mat(f.top || f.side, roomName, extra), front = mat(f.front || f.side, roomName, extra);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, front, side]);
    m.position.set(x, y0 + h / 2, z); m.rotation.y = rotY; root.add(m); occluders.push(m);
    return m;
  }
  const FX = Math.PI / 2, BX = -Math.PI / 2; // face avant vers +x / vers -x

  // Entrée : porte-manteau surchargé
  furn(0.04, 1.75, 0.04, A.wood, 'entry', 0.35, 0.95);
  furn(0.5, 1.1, 0.25, { front: A.coats, side: A.coats }, 'entry', 0.35, 0.92, Math.PI, 0.55);
  colliders.push(L(0.1, 0.6, 0.75, 1.1));

  // Salon : canapé affaissé face à la télé
  furn(0.7, 0.38, 1.6, A.corduroy, 'living', 3.55, -0.4);                 // assise
  furn(0.2, 0.42, 1.6, A.corduroy, 'living', 3.3, -0.4, 0, 0.38);         // dossier
  furn(0.7, 0.2, 0.15, A.corduroy, 'living', 3.55, -1.15, 0, 0.38);       // accoudoirs
  furn(0.7, 0.2, 0.15, A.corduroy, 'living', 3.55, 0.35, 0, 0.38);
  colliders.push(L(3.2, 3.9, -1.2, 0.4));
  furn(0.6, 0.06, 0.8, A.formicaDark, 'living', 4.4, -0.3, 0, 0.34);      // table basse
  for (const [dx, dz] of [[-0.25, -0.35], [0.25, -0.35], [-0.25, 0.35], [0.25, 0.35]]) furn(0.04, 0.34, 0.04, A.metalBlack, 'living', 4.4 + dx, -0.3 + dz);
  colliders.push(L(4.1, 4.7, -0.7, 0.1));
  furn(0.4, 0.45, 1.2, { front: A.cabinet, side: A.formica, top: A.formica }, 'living', 5.3, -0.2, BX); // meuble TV
  colliders.push(L(5.1, 5.5, -0.8, 0.4));
  furn(0.45, 0.85, 1.3, { front: A.cabinet, side: A.formica, top: A.formica }, 'living', 5.27, -2.25, BX); // buffet
  colliders.push(L(5.05, 5.5, -2.9, -1.6));
  // Kitchenette : plan de travail, évier, frigo ronronnant
  furn(2.3, 0.9, 0.6, { front: A.cabinet, side: A.formica, top: A.counterTop }, 'living', 1.7 + 1.15, -2.9);
  colliders.push(L(1.7, 4.0, -3.2, -2.6));
  furn(0.65, 1.55, 0.65, { front: A.fridge, side: A.white, top: A.white }, 'living', 4.33, -2.87);
  colliders.push(L(4.0, 4.65, -3.2, -2.55));
  furn(0.6, 0.35, 0.35, { front: A.cabinet, side: A.formica }, 'living', 2.9, -3.02, 0, 1.6); // hotte

  // Chambre : lit une place défait, chevet, bureau, porte entrouverte
  furn(0.9, 0.3, 1.9, A.wood, 'bedroom', 2.15, 3.45);
  furn(0.86, 0.14, 1.86, { front: A.sheet, side: A.mattress, top: A.sheet }, 'bedroom', 2.15, 3.45, 0, 0.3);
  furn(0.6, 0.1, 0.35, A.pillow, 'bedroom', 2.15, 4.15, 0.15, 0.44);
  furn(0.9, 0.7, 0.06, A.wood, 'bedroom', 2.15, 4.37);
  colliders.push(L(1.7, 2.6, 2.5, 4.4));
  furn(0.45, 0.5, 0.45, { front: A.cabinet, side: A.wood, top: A.wood }, 'bedroom', 2.88, 4.15, Math.PI);
  colliders.push(L(2.65, 3.1, 3.9, 4.4));
  furn(0.6, 0.04, 1.2, A.wood, 'bedroom', 4.6, 3.2, 0, 0.7);
  for (const [dx, dz] of [[-0.26, -0.56], [0.26, -0.56], [-0.26, 0.56], [0.26, 0.56]]) furn(0.04, 0.7, 0.04, A.wood, 'bedroom', 4.6 + dx, 3.2 + dz);
  colliders.push(L(4.3, 4.9, 2.6, 3.8));
  const ajar = new THREE.Group(); ajar.position.set(4.45, 0, 1.4); ajar.rotation.y = 1.62; root.add(ajar);
  const ajarPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.0, 2, 4), mat(T.door('', null), 'bedroom', { side: THREE.DoubleSide }));
  ajarPanel.position.set(-0.425, 1.0, 0); ajar.add(ajarPanel); occluders.push(ajarPanel);
  colliders.push(L(4.4, 4.56, 1.4, 2.3)); // panneau quasi perpendiculaire, passage libre de 0,8 m

  // --- Les 12 objets ---
  const items = [];
  const parts = (grp, w, h, d, faces, room, x, y, z, rotY = 0) => {
    const f = faces.isTexture ? { front: faces, side: faces, top: faces } : faces;
    const side = mat(f.side, room), top = mat(f.top || f.side, room), front = mat(f.front || f.side, room);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, front, side]);
    m.position.set(x, y + h / 2, z); m.rotation.y = rotY; grp.add(m); return m;
  };
  const cyl = (grp, rt, rb, h, tex, room, x, y, z, seg = 6, extra) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(tex, room, extra));
    m.position.set(x, y + h / 2, z); grp.add(m); return m;
  };

  // place(def, room, x, y, z, rotY, build, opts) : groupe à base au sol de l'objet, face avant vers +z local
  function place(id, roomName, x, y, z, rotY, build, opts = {}) {
    const def = OBJECTS.find((o) => o.id === id);
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY;
    build(g, roomName); root.add(g);
    items.push({ ...def, group: g, room: roomName, base: { x, y, z, rotY }, wall: !!opts.wall, collider: null, extra: opts });
  }

  // TV sur le magnétoscope, sur le meuble (face vers le canapé : -x)
  let tvScreen;
  place('obj_02_vcr', 'living', 5.25, 0.45, -0.2, BX, (g, r) => parts(g, 0.44, 0.08, 0.42, { front: A.vcr, side: A.black }, r, 0, 0, 0));
  place('obj_01_tv', 'living', 5.25, 0.53, -0.2, BX, (g, r) => {
    parts(g, 0.5, 0.42, 0.36, { front: A.tvFront, side: A.plasticGrey }, r, 0, 0, -0.03);
    tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.27), mat(A.snowA, r, { emissive: 1, tint: 0xa8c8e0 }));
    tvScreen.position.set(-0.04, 0.245, 0.152); g.add(tvScreen);
    const a1 = parts(g, 0.012, 0.36, 0.012, A.metalBlack, r, -0.04, 0.42, -0.05); a1.rotation.z = 0.45;
    const a2 = parts(g, 0.012, 0.32, 0.012, A.metalBlack, r, 0.06, 0.42, -0.05); a2.rotation.z = -0.6;
  });
  // Cuisine (face vers le salon : +z)
  place('obj_03_toaster', 'living', 2.1, 0.9, -2.95, 0, (g, r) => parts(g, 0.26, 0.18, 0.15, { front: A.toaster, side: A.chrome, top: A.toasterTop }, r, 0, 0, 0));
  place('obj_05_coffee_maker', 'living', 2.55, 0.9, -3.0, 0, (g, r) => {
    parts(g, 0.18, 0.32, 0.2, { front: A.coffee, side: A.beige }, r, 0, 0, 0);
  });
  place('obj_04_microwave', 'living', 3.55, 0.9, -2.95, 0, (g, r) => parts(g, 0.46, 0.27, 0.32, { front: A.micro, side: A.white }, r, 0, 0, 0));
  // Lampe halogène (coin TV)
  place('obj_06_floor_lamp', 'living', 5.2, 0, 0.9, 0, (g, r) => {
    cyl(g, 0.14, 0.15, 0.03, A.metalBlack, r, 0, 0, 0);
    cyl(g, 0.012, 0.012, 1.7, A.metalBlack, r, 0, 0.03, 0, 4);
    cyl(g, 0.2, 0.05, 0.08, A.metalBlack, r, 0, 1.73, 0);
  }, { collider: [0.15, 0.15] });
  // Radio K7 sur la table basse
  place('obj_07_radio', 'living', 4.5, 0.4, -0.25, BX, (g, r) => {
    parts(g, 0.42, 0.2, 0.12, { front: A.radio, side: A.black }, r, 0, 0, 0);
    parts(g, 0.3, 0.02, 0.02, A.metalBlack, r, 0, 0.24, 0);
    parts(g, 0.02, 0.04, 0.02, A.metalBlack, r, -0.14, 0.2, 0); parts(g, 0.02, 0.04, 0.02, A.metalBlack, r, 0.14, 0.2, 0);
  });
  // Cadre photo sur le buffet
  place('obj_08_photo_frame', 'living', 5.2, 0.85, -2.3, BX, (g, r) => {
    const m = parts(g, 0.16, 0.2, 0.02, { front: A.photo, side: A.fakeWood }, r, 0, 0, 0); m.rotation.x = -0.18;
  });
  // Chambre : lampe de chevet + radio-réveil sur le chevet, machine à écrire sur le bureau
  place('obj_09_bedside_lamp', 'bedroom', 2.95, 0.5, 4.25, Math.PI, (g, r) => {
    cyl(g, 0.06, 0.08, 0.22, A.greenCeramic, r, 0, 0, 0);
    cyl(g, 0.08, 0.15, 0.18, A.shade, r, 0, 0.22, 0, 8, { emissive: 0.7, tint: 0xffd090 });
  });
  place('obj_10_clock_radio', 'bedroom', 2.78, 0.5, 4.05, Math.PI, (g, r) => parts(g, 0.18, 0.09, 0.1, { front: A.clock, side: A.fakeWood }, r, 0, 0, 0));
  place('obj_11_typewriter', 'bedroom', 4.62, 0.74, 3.2, BX, (g, r) => {
    parts(g, 0.38, 0.09, 0.32, { front: A.typewriter, side: A.typewriter, top: A.typewriter }, r, 0, 0, 0);
    const c = cyl(g, 0.025, 0.025, 0.4, A.metalBlack, r, 0, 0.09, -0.12); c.rotation.z = Math.PI / 2; c.position.y = 0.13;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), mat(A.paper, r, { side: THREE.DoubleSide }));
    p.position.set(0, 0.26, -0.13); p.rotation.x = -0.2; g.add(p);
  });
  // Miroir ovale accroché au mur sud de l'entrée (face +z)
  place('obj_12_coat_rack_mirror', 'entry', 0.9, 1.25, -1.09, 0, (g, r) => {
    const fr = new THREE.Mesh(new THREE.CircleGeometry(0.3, 10), mat(A.gold, r)); fr.scale.set(0.75, 1, 1); fr.position.y = 0.3; g.add(fr);
    const mi = new THREE.Mesh(new THREE.CircleGeometry(0.26, 10), mat(A.mirror, r)); mi.scale.set(0.75, 1, 1); mi.position.set(0, 0.3, 0.004); g.add(mi);
  }, { wall: true });

  // Boîtes de visée (rembourrées de 5 cm pour viser confortablement au doigt) + collisions d'objets
  root.updateMatrixWorld(true);
  const hitboxes = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  for (const it of items) {
    it.bounds = new THREE.Box3().setFromObject(it.group);
    const bb = it.bounds.clone().expandByScalar(0.05);
    if (it.id === 'obj_01_tv') bb.min.y = it.bounds.min.y + 0.01; // la télé ne doit pas masquer le magnétoscope dessous
    const s = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const hb = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), hitMat);
    hb.position.copy(c); hb.userData.item = it; hb.userData.kind = 'item'; scene.add(hb);
    it.hitbox = hb; hitboxes.push(hb);
    if (it.extra.collider) {
      const [rx, rz] = it.extra.collider, wx = it.base.x + OX, wz = it.base.z + OZ;
      it.collider = box(wx - rx, wx + rx, wz - rz, wz + rz); colliders.push(it.collider);
    }
  }

  // --- Lumières de l'appartement (indices 8 à 11, zone 1) ---
  const WP = (x, y, z) => new THREE.Vector3(x + OX, y, z + OZ);
  const lights = [
    { id: 'tv', pos: WP(4.75, 0.8, -0.2), range: 4.6, color: new THREE.Color(0x7ca4c4), k: 0.5, item: 'obj_01_tv' },
    { id: 'hood', pos: WP(2.9, 1.55, -2.85), range: 3.4, color: new THREE.Color(0xd9a86c), k: 0.7 },
    { id: 'bedside', pos: WP(2.95, 0.85, 4.1), range: 3.2, color: new THREE.Color(0xe09f5a), k: 1.0, item: 'obj_09_bedside_lamp' },
    { id: 'clock', pos: WP(2.78, 0.6, 3.95), range: 1.2, color: new THREE.Color(0xc92a2a), k: 0.6, item: 'obj_10_clock_radio' },
  ];
  lights.forEach((l, i) => {
    const j = 8 + i;
    shared.uLightPos.value[j].copy(l.pos); shared.uLightRange.value[j] = l.range; shared.uLightZone.value[j] = 1;
    l.on = true; l.slot = j;
  });

  let snowT = 0, snowFrame = 0;
  function update(dt) {
    snowT += dt;
    if (snowT > 0.07) { snowT = 0; snowFrame ^= 1; if (tvScreen) tvScreen.material.uniforms.map.value = snowFrame ? A.snowB : A.snowA; }
    for (const l of lights) {
      const c = shared.uLightCol.value[l.slot];
      if (!l.on) { c.setRGB(0, 0, 0); continue; }
      let k = l.k;
      if (l.id === 'tv') k *= 0.82 + Math.random() * 0.28; // neige 60 Hz
      c.copy(l.color).multiplyScalar(k);
    }
  }

  // Éteint la lumière portée par un objet saisi (TV, lampe de chevet, réveil)
  function lightOff(itemId) { for (const l of lights) if (l.item === itemId) l.on = false; }

  return { root, items, hitboxes, occluders, colliders, update, lightOff, mat, L, tvScreenRef: () => tvScreen };
}
