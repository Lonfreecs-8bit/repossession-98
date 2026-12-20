// Le couloir du 4e étage (bible §2, §3, §4). Axe du couloir = +z (0 → 28 m), x = largeur, y = hauteur.
import * as THREE from 'three';
import { ps1Material, shared } from './ps1.js';
import { box } from './collide.js';
import { tex } from './paint.js';

export const W = 1.85, H = 2.35, L = 28.0;
const HW = W / 2;

// Plan subdivisé (les sommets portent l'éclairage, et la subdivision limite la distorsion affine).
export function quad(w, h, segW, segH, map, uRep = 1, vRep = 1, opts, uOff = 0, vOff = 0) {
  const g = new THREE.PlaneGeometry(w, h, Math.max(1, segW), Math.max(1, segH));
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uRep + uOff, uv.getY(i) * vRep + vOff);
  return new THREE.Mesh(g, ps1Material(map, opts));
}

// Place un objet (construit face à +z) contre un mur : côté 'L' (x<0) ou 'R' (x>0).
function onWall(obj, side, z, y, eps = 0.006) {
  obj.rotation.y = side === 'L' ? Math.PI / 2 : -Math.PI / 2;
  obj.position.set(side === 'L' ? -HW + eps : HW - eps, y, z);
  return obj;
}

function boxWithFront(w, h, d, front, sideTex) {
  const side = ps1Material(sideTex);
  const mats = [side, side, side, side, ps1Material(front), side];
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
}

export const DOOR402 = { z: 9.0, half: 0.45, h: 2.05 };

export function buildCorridor(scene, T) {
  const colliders = []; // boîtes que le joueur ne peut pas traverser
  const circle = (x, z, r) => colliders.push(box(x - r, x + r, z - r, z + r));
  const segs = Math.round(L / 0.5);

  // Sol (subdivisé tous les 0,5 m)
  const floor = quad(W, L, 4, segs, T.floor, 1, L / W);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, L / 2); scene.add(floor);

  // Plafond bas
  const ceil = quad(W, L, 4, segs, T.ceiling, W / 1.2, L / 1.2);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, L / 2); scene.add(ceil);

  // Murs : soubassement vert (1,20 m) + crépi jauni au-dessus.
  // Le mur droit (x > 0) est ouvert à la porte 402. Les textures restent continues d'un morceau à l'autre.
  const d0 = DOOR402.z - DOOR402.half, d1 = DOOR402.z + DOOR402.half;
  function wallBand(side, z0, z1, y0, y1, tex, period, bandY0, bandH) {
    const len = z1 - z0, h = y1 - y0;
    // mur droit : u augmente avec z ; mur gauche : u augmente quand z diminue
    const uStart = side === 'R' ? z0 / period : (L - z1) / period;
    const m = quad(len, h, Math.round(len / 0.5), Math.max(1, Math.round(h / 0.6)), tex, len / period, h / bandH, undefined, uStart, (y0 - bandY0) / bandH);
    scene.add(onWall(m, side, (z0 + z1) / 2, (y0 + y1) / 2, 0));
  }
  for (const side of ['L', 'R']) {
    const spans = side === 'L' ? [[0, L]] : [[0, d0], [d1, L]];
    for (const [z0, z1] of spans) {
      wallBand(side, z0, z1, 0, 1.2, T.wallLower, 2.4, 0, 1.2);
      wallBand(side, z0, z1, 1.2, H, T.wallUpper, 2.3, 1.2, H - 1.2);
    }
  }
  wallBand('R', d0, d1, DOOR402.h, H, T.wallUpper, 2.3, 1.2, H - 1.2); // linteau
  // Tableau de la porte (épaisseur du mur : 15 cm)
  for (const z of [d0, d1]) {
    const rev = quad(0.15, DOOR402.h, 1, 3, T.frame, 1, 1, { side: THREE.DoubleSide });
    rev.rotation.y = 0; rev.position.set(HW + 0.075, DOOR402.h / 2, z); scene.add(rev);
  }
  const top = quad(0.15, 0.9, 1, 1, T.frame, 1, 1, { side: THREE.DoubleSide });
  top.rotation.x = Math.PI / 2; top.position.set(HW + 0.075, DOOR402.h, DOOR402.z); scene.add(top);

  // Bloqueurs de visée invisibles (mur droit, côté appartement)
  const occluders = [];
  const occ = (x0, x1, y0, y1, z0, z1) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); scene.add(m); occluders.push(m);
  };
  occ(HW, HW + 0.15, 0, H, 0, d0); occ(HW, HW + 0.15, 0, H, d1, L); occ(HW, HW + 0.15, DOOR402.h, H, d0, d1);

  // Collisions des murs du couloir
  colliders.push(box(-HW - 0.5, -HW, -1, L + 1));            // mur gauche
  colliders.push(box(HW, HW + 0.15, -1, d0));                 // mur droit avant la porte (15 cm)
  colliders.push(box(HW, HW + 0.15, d1, L + 1));              // mur droit après la porte
  colliders.push(box(-2, -0.62, -0.5, 0), box(0.62, 2, -0.5, 0)); // fond ascenseur, de part et d'autre de la cabine
  const elevDoor = box(-0.62, 0.62, -0.08, 0.02); elevDoor.off = true;  // portes de la cabine : fermées une fois sorti
  colliders.push(elevDoor);
  colliders.push(box(-2, 2, L, L + 0.5));                     // fond coupe-feu

  // Fond côté ascenseur (z = 0)
  const endA = quad(W, H, 4, 4, T.concrete, 2, 2.5); endA.position.set(0, H / 2, 0); scene.add(endA);
  const elev = quad(1.85, 1.85, 4, 4, T.elevator); elev.position.set(0, 0.925, 0.005); scene.add(elev);

  // Zone de visée de l'ascenseur (fin de nuit, étape 6)
  const elevHit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.85, 0.12), new THREE.MeshBasicMaterial({ visible: false }));
  elevHit.position.set(0, 0.925, 0.06); elevHit.userData.kind = 'elevator'; scene.add(elevHit);

  // Fond côté escalier (z = 28) : porte coupe-feu + panneau SORTIE
  const endB = quad(W, H, 4, 4, T.concrete, 2, 2.5); endB.rotation.y = Math.PI; endB.position.set(0, H / 2, L); scene.add(endB);
  const fire = quad(1.0, 2.05, 2, 4, T.fireDoor); fire.rotation.y = Math.PI; fire.position.set(0, 1.025, L - 0.005); scene.add(fire);
  const exitM = ps1Material(T.exitSign, { emissive: 1, tint: 0xd04038 });
  const exit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.08), exitM);
  exit.position.set(0, 2.17, L - 0.05); exit.rotation.y = Math.PI; scene.add(exit);

  // Portes d'appartements (bible §4). leak : lumière sous la porte (locataire éveillé)
  const doors = [
    { n: 401, side: 'L', z: 6.5, variant: 'avis', leak: 'warm' },
    { n: 402, side: 'R', z: 9.0, variant: null, leak: 'warm' },
    { n: 403, side: 'L', z: 14.0, variant: null, leak: null },
    { n: 404, side: 'R', z: 16.5, variant: null, leak: 'warm' },
    { n: 405, side: 'L', z: 21.5, variant: 'scotch', leak: 'tv' },
    { n: 406, side: 'R', z: 23.5, variant: 'avis', leak: null },
  ];
  const leakLights = [];
  let door402 = null;
  for (const d of doors) {
    if (d.n === 402) {
      door402 = buildDoor402(scene, T, d, colliders);
    } else {
      const door = quad(0.9, 2.05, 2, 4, T.door(d.n, d.variant));
      scene.add(onWall(door, d.side, d.z, 1.025, 0.008));
    }
    // chambranle
    for (const dx of [-0.48, 0.48]) {
      const jamb = quad(0.06, 2.1, 1, 2, T.frame);
      jamb.position.x = dx; const g = new THREE.Group(); g.add(jamb);
      scene.add(onWall(g, d.side, d.z, 1.05, 0.01));
    }
    if (d.leak) {
      const g = new THREE.Group();
      const p = quad(0.8, 0.4, 1, 1, d.leak === 'tv' ? T.leakTv : T.leakWarm, 1, 1, { emissive: 1, additive: true });
      p.rotation.x = -Math.PI / 2; p.position.set(0, 0.004, 0.2); p.scale.set(1.1, 1, 1); g.add(p);
      scene.add(onWall(g, d.side, d.z, 0, 0));
      if (d.leak !== 'tv' && leakLights.length < 2)
        leakLights.push({ x: d.side === 'L' ? -HW + 0.15 : HW - 0.15, z: d.z });
    }
  }

  // Tableau d'affichage, placard compteur, cendrier
  const notice = onWall(quad(0.9, 0.45, 2, 1, T.notice), 'R', 4.0, 1.5); scene.add(notice);
  const meter = boxWithFront(0.6, 1.2, 0.1, T.meter, T.frame);
  scene.add(onWall(meter, 'L', 18.2, 0.95, 0.05)); colliders.push(box(-HW, -HW + 0.12, 17.9, 18.5));
  const ash = boxWithFront(0.24, 0.34, 0.1, T.ashtray, T.ashtray);
  scene.add(onWall(ash, 'R', 2.2, 0.9, 0.05));

  // Encombrants (bible §4)
  const trash = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), ps1Material(T.trash, { tint: 0x8a8f94 }));
  trash.scale.set(0.27, 0.38, 0.27); trash.position.set(-0.66, 0.3, 14.7); scene.add(trash);
  circle(-0.66, 14.7, 0.3);
  const puddle = quad(0.7, 0.5, 1, 1, T.dirt, 1, 1, { tint: 0x55504a });
  puddle.rotation.x = -Math.PI / 2; puddle.position.set(-0.6, 0.003, 14.75); scene.add(puddle);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.3, 6), ps1Material(T.pot));
  pot.position.set(0.66, 0.15, 11.6); scene.add(pot);
  const plant = [pot];
  for (const a of [0, Math.PI / 2]) {
    const leaves = quad(0.6, 0.8, 1, 1, T.plant, 1, 1, { side: THREE.DoubleSide });
    leaves.rotation.y = a + 0.3; leaves.position.set(0.66, 0.68, 11.6); scene.add(leaves); plant.push(leaves);
  }
  circle(0.66, 11.6, 0.2);

  const shoes = [];
  for (const dz of [-0.09, 0.09]) { // chaussures alignées devant le 404
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.1), ps1Material(T.shoe));
    shoe.position.set(HW - 0.38, 0.04, 16.5 + dz); scene.add(shoe); shoes.push(shoe);
  }

  const tv = boxWithFront(0.5, 0.42, 0.45, T.crt, T.frame);
  tv.position.set(-0.6, 0.21, 0.75); tv.rotation.y = 0.85; scene.add(tv);
  circle(-0.6, 0.75, 0.3);

  // Néons tous les 6 m (bible §3) : stable, faible jaunâtre, clignotant, mort, stable
  const neonDefs = [
    { z: 3, mode: 'stable' }, { z: 9, mode: 'weak' }, { z: 15, mode: 'flicker' },
    { z: 21, mode: 'dead' }, { z: 27, mode: 'stable' },
  ];
  // Néons en relief : caisson métallique 125 x 14 x 8 cm, tube 6 pans aux extrémités noircies, cage grillagée
  const caseMat = ps1Material(T.neonCase), cageMat = ps1Material(T.neonCage, { side: THREE.DoubleSide });
  const neons = neonDefs.map((n) => {
    const g = new THREE.Group(); g.position.set(0, H, n.z); scene.add(g);
    const box_ = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.14), caseMat); box_.position.y = -0.04; g.add(box_);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.18, 6), ps1Material(n.mode === 'dead' ? T.tubeDead : T.tubeOn, { emissive: n.mode === 'dead' ? 0 : 1 }));
    mesh.rotation.z = Math.PI / 2; mesh.position.y = -0.1; g.add(mesh);
    const cage = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.13), cageMat); cage.rotation.x = Math.PI / 2; cage.position.y = -0.125; g.add(cage);
    return { ...n, base: n.mode, mesh, level: 1, timer: 0 };
  });
  // Change l'état d'un néon (écran titre dégradé). mode : stable | weak | flicker | dead
  function setNeon(i, mode) {
    const n = neons[i]; n.mode = mode; n.level = 1;
    const u = n.mesh.material.uniforms;
    u.map.value = mode === 'dead' ? T.tubeDead : T.tubeOn; u.uEmissive.value = mode === 'dead' ? 0 : 1;
  }

  // Table des lumières (8 max, éclairage par sommet)
  const lights = [
    ...neons.map((n) => ({ pos: new THREE.Vector3(0, H - 0.2, n.z), range: 8.5, neon: n })),
    { pos: new THREE.Vector3(0, 2.05, L - 0.4), range: 3.2, color: new THREE.Color(0xc4221b).multiplyScalar(0.45) },
    ...leakLights.map((l) => ({ pos: new THREE.Vector3(l.x, 0.05, l.z), range: 1.5, color: new THREE.Color(0xe0a95c).multiplyScalar(0.35) })),
  ].slice(0, 8);
  lights.forEach((l, i) => {
    shared.uLightPos.value[i].copy(l.pos); shared.uLightRange.value[i] = l.range; shared.uLightZone.value[i] = 0;
  });

  const STABLE = new THREE.Color(0xb5c9b8), WEAK = new THREE.Color(0xc9b88b);
  let flickerEvent = null; // rappel pour le son de grésillement

  function update(dt) {
    for (const n of neons) {
      if (n.mode === 'flicker') { // clignotement irrégulier : longues phases allumées, rafales de coupures
        n.timer -= dt;
        if (n.timer <= 0) {
          const off = n.level > 0.5;
          n.level = off ? 0.08 + Math.random() * 0.2 : 1;
          n.timer = off ? 0.03 + Math.random() * 0.12 : (Math.random() < 0.35 ? 0.05 + Math.random() * 0.1 : 0.8 + Math.random() * 3.5);
          if (off && flickerEvent) flickerEvent(n.z);
        }
      }
    }
    lights.forEach((l, i) => {
      const c = shared.uLightCol.value[i];
      if (!l.neon) { c.copy(l.color); return; }
      const n = l.neon;
      if (n.mode === 'dead') c.setRGB(0, 0, 0);
      else if (n.mode === 'weak') c.copy(WEAK).multiplyScalar(0.8);
      else c.copy(STABLE).multiplyScalar(1.5 * n.level);
      const tint = n.mesh.material.uniforms.uTint.value;
      if (n.mode === 'dead') tint.setRGB(1, 1, 1);
      else tint.copy(n.mode === 'weak' ? WEAK : STABLE).multiplyScalar(n.mode === 'weak' ? 0.8 : 0.4 + 0.6 * n.level);
    });
  }

  return {
    colliders, neons, door402, occluders, elevHit, elevDoor, setNeon,
    props: { tv: [tv], ash: [ash], notice: [notice], trash: [trash, puddle], plant, shoes },
    propColliders: { tv: colliders.find((c) => Math.abs((c.minX + c.maxX) / 2 + 0.6) < 0.01 && Math.abs((c.minZ + c.maxZ) / 2 - 0.75) < 0.01) },
    update(dt) { update(dt); door402.update(dt); },
    onFlicker(fn) { flickerEvent = fn; },
  };
}

// Porte 402 : charnière côté z = 8,55, s'ouvre vers l'appartement (95°, 1,1 s, grincement).
function buildDoor402(scene, T, d, colliders) {
  const hingeZ = d.z - DOOR402.half;
  const pivot = new THREE.Group();
  pivot.position.set(HW - 0.01, 0, hingeZ);
  pivot.rotation.y = -Math.PI / 2;
  const dm = ps1Material(T.door(402, null)), de = ps1Material(T.frame);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.05, 0.05), [de, de, de, de, dm, ps1Material(T.door(402, null))]);
  panel.position.set(0.45, 1.025, 0.015);
  pivot.add(panel); scene.add(pivot);
  const blocker = box(HW - 0.05, HW + 0.15, d.z - DOOR402.half, d.z + DOOR402.half);
  colliders.push(blocker);
  // zone de visée (raycast) : boîte invisible un peu plus grande que la porte
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.05, 0.95), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(HW - 0.03, 1.025, d.z); scene.add(hit); hit.userData.door = true; hit.userData.kind = 'door';
  let t = -1; // -1 = fermée
  return {
    hit, panel, isOpen: () => t >= 0,
    label: 'Porte 402', hint: '[ESPACE] OUVRIR',
    open() { if (t >= 0) return false; t = 0; blocker.off = true; hit.removeFromParent(); return true; },
    update(dt) {
      if (t < 0 || t >= 1) return;
      t = Math.min(1, t + dt / 1.1);
      const e = 1 - Math.pow(1 - t, 3);
      pivot.rotation.y = -Math.PI / 2 + e * (95 * Math.PI / 180);
    },
  };
}
