// Henri Delmas (bible étape 5 §0-1) et la pile de papiers de la table basse (§5).
// Henri : assis au bord du lit, face à la machine à écrire, immobile, visage photo flouté sans regard.
// Quand il parle, sa mâchoire ne bouge pas : seuls ses sommets vibrent.
import * as THREE from 'three';
import { canvas, toTexture, plain, rnd } from './textures.js';

// Flou de boîte maison (le filtre "blur" du canvas n'existe pas partout sur iPad)
function boxBlur(g, w, h, passes) {
  for (let p = 0; p < passes; p++) {
    const src = g.getImageData(0, 0, w, h), dst = g.createImageData(w, h), a = src.data, b = dst.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, gg = 0, bb = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = Math.min(w - 1, Math.max(0, x + dx)), yy = Math.min(h - 1, Math.max(0, y + dy)), i = (yy * w + xx) * 4;
        r += a[i]; gg += a[i + 1]; bb += a[i + 2]; n++;
      }
      const o = (y * w + x) * 4; b[o] = r / n; b[o + 1] = gg / n; b[o + 2] = bb / n; b[o + 3] = 255;
    }
    g.putImageData(dst, 0, 0);
  }
}

function faceTex() { // 32x32 : photo floue, deux ombres creuses à la place des yeux, aucune bouche nette
  const [c, g] = canvas(32, 32);
  g.fillStyle = '#9C8672'; g.fillRect(0, 0, 32, 32);
  g.fillStyle = '#6E5E52'; g.fillRect(0, 0, 32, 6);            // cheveux gris clairsemés
  g.fillStyle = '#B49C86'; g.fillRect(6, 8, 20, 20);            // visage
  g.fillStyle = '#3A2E28'; g.fillRect(9, 13, 5, 4); g.fillRect(18, 13, 5, 4); // orbites
  g.fillStyle = '#8A7460'; g.fillRect(15, 15, 2, 6);            // nez
  g.fillStyle = '#7A6250'; g.fillRect(12, 23, 8, 2);            // bouche, effacée
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(60,50,40,${rnd() * 0.3})`; g.fillRect(rnd() * 32 | 0, rnd() * 32 | 0, 1, 1); }
  boxBlur(g, 32, 32, 2);
  g.fillStyle = 'rgba(20,14,10,0.55)'; g.fillRect(10, 14, 3, 2); g.fillRect(19, 14, 3, 2); // creux sans yeux
  return toTexture(c, false);
}
function cardiganTex() { // gilet laine marron râpé + chemise beige boutonnée jusqu'au col
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#4A3B31'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 700; i++) { g.fillStyle = rnd() < 0.5 ? '#54443A' : '#3E3128'; g.fillRect(rnd() * 64 | 0, rnd() * 64 | 0, 1, 1); }
  g.fillStyle = '#C8BA98'; g.fillRect(24, 0, 16, 64);           // chemise
  g.fillStyle = '#8A7E62'; for (let y = 6; y < 64; y += 10) g.fillRect(31, y, 2, 2); // boutons
  g.fillStyle = '#3A2E26'; g.fillRect(22, 0, 2, 64); g.fillRect(40, 0, 2, 64);
  return toTexture(c, false);
}
function corduroyGrey() {
  const [c, g] = canvas(16, 16);
  for (let x = 0; x < 16; x++) { g.fillStyle = x % 3 ? '#5A5A58' : '#4A4A48'; g.fillRect(x, 0, 1, 16); }
  return toTexture(c);
}
function papersTex() { // pile de documents jaunis, en-tête rouge
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#D6CCA6'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#B8251E'; g.fillRect(6, 6, 40, 5);
  g.fillStyle = '#5E5A4C'; for (let y = 16; y < 58; y += 4) g.fillRect(6, y, 30 + (rnd() * 20 | 0), 1);
  g.fillStyle = '#C4221B'; g.fillRect(44, 44, 12, 8); g.fillStyle = '#D6CCA6'; g.fillRect(46, 46, 8, 4);
  return toTexture(c, false);
}
function paperEdgeTex() {
  const [c, g] = canvas(16, 16);
  for (let y = 0; y < 16; y++) { g.fillStyle = y % 2 ? '#C8BE98' : '#E0D8B8'; g.fillRect(0, y, 16, 1); }
  return toTexture(c);
}

export function buildHenri(apt, scene) {
  const room = 'bedroom';
  const mats = [];
  const M = (tex) => { const m = apt.mat(tex, room); m.uniforms.uJitter = { value: m.uniforms.uJitter.value }; mats.push(m); return m; };
  const wool = M(cardiganTex()), pants = M(corduroyGrey()), skin = M(plain('#B49C86', 8, 8, 0.4));
  const shoe = M(plain('#1E1A18', 8, 8, 0.2)), face = M(faceTex()), hair = M(plain('#6E5E52', 8, 8, 0.4));

  const body = new THREE.Group();     // repère du personnage : face vers +z, sol à y = 0
  const B = (w, h, d, mat, x, y, z, rx = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Array.isArray(mat) ? mat : mat);
    mesh.position.set(x, y, z); mesh.rotation.x = rx; body.add(mesh); return mesh;
  };
  for (const sx of [-0.095, 0.095]) {
    B(0.14, 0.13, 0.44, pants, sx, 0.53, 0.18);       // cuisses posées sur le matelas
    B(0.12, 0.46, 0.12, pants, sx, 0.23, 0.38);       // tibias
    B(0.11, 0.07, 0.24, shoe, sx, 0.035, 0.44);       // chaussures
  }
  const torso = new THREE.Group(); torso.position.set(0, 0.6, -0.02); torso.rotation.x = 0.2; body.add(torso); // dos voûté
  const T = (w, h, d, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.x = rx; torso.add(m); return m; };
  const chest = T(0.36, 0.5, 0.22, [wool, wool, wool, wool, wool, wool], 0, 0.25, 0);
  T(0.08, 0.07, 0.08, skin, 0, 0.53, 0.01);                                         // cou
  T(0.18, 0.23, 0.2, [hair, hair, hair, skin, face, hair], 0, 0.68, 0.03);          // tête, face photo vers l'avant
  for (const sx of [-0.215, 0.215]) {
    T(0.1, 0.3, 0.11, wool, sx, 0.3, 0.04, -0.55);                                   // bras qui descendent vers les genoux
  }
  for (const sx of [-0.17, 0.17]) {
    B(0.09, 0.08, 0.24, wool, sx, 0.66, 0.2);                                        // avant-bras posés sur les cuisses
    B(0.09, 0.03, 0.11, skin, sx * 0.85, 0.62, 0.36);                                // mains à plat sur les genoux
  }

  // Au bord du lit (x local 2.4), face au bureau et à la machine à écrire (+x)
  body.position.set(2.42, 0, 3.2); body.rotation.y = Math.PI / 2;
  apt.root.add(body);
  apt.colliders.push(apt.L(2.6, 3.0, 2.95, 3.45)); // ses jambes : on ne marche pas à travers, le passage reste libre

  // Zone de visée
  apt.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(body).expandByScalar(0.04);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(...bb.getSize(new THREE.Vector3()).toArray()), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.copy(bb.getCenter(new THREE.Vector3())); hit.userData.kind = 'henri'; scene.add(hit);

  let t = 0, talk = 0;
  return {
    hit, body,
    talk(on) { talk = on ? 1 : 0; },
    update(dt) {
      t += dt;
      chest.scale.y = 1 + Math.sin(t * Math.PI * 2 * 0.15) * 0.012;            // micro-respiration 0,15 Hz
      const j = talk ? 0.75 + Math.random() * 0.6 : 0.6;                       // vibration des sommets quand il parle
      for (const m of mats) m.uniforms.uJitter.value = j;
    },
  };
}

export function buildPapers(apt, scene) {
  const room = 'living';
  const top = apt.mat(papersTex(), room), edge = apt.mat(paperEdgeTex(), room);
  const pile = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.03, 0.297), [edge, edge, top, edge, edge, edge]);
  pile.position.set(4.24, 0.415, -0.45); pile.rotation.y = 0.25; apt.root.add(pile);
  const loose = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), apt.mat(papersTex(), room));
  loose.rotation.x = -Math.PI / 2; loose.rotation.z = -0.5; loose.position.set(4.3, 0.433, -0.4); apt.root.add(loose);
  apt.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(pile).union(new THREE.Box3().setFromObject(loose)).expandByScalar(0.06);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(...bb.getSize(new THREE.Vector3()).toArray()), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.copy(bb.getCenter(new THREE.Vector3())); hit.userData.kind = 'papers'; scene.add(hit);
  return { hit };
}
