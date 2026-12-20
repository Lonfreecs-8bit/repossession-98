// Henri Delmas, 64 ans (bible de production 01) — ~520 triangles, visage 128 px, textures du corps peintes.
// Assis au bord du lit, dos courbé (18°), tête penchée (8°), mains à plat sur les cuisses.
// Il ne tourne jamais la tête, sauf si l'on saisit le cadre photo ou la machine à écrire.
// Plus on vide l'appartement, plus il se voûte et plus son visage s'efface.
import * as THREE from 'three';
import { tex } from './paint.js';
import { rnd } from './textures.js';

const D = THREE.MathUtils.degToRad;
const SKIN = '#B49C86';

// ---------- Visage 128 x 128 (sphère : face au centre de la texture) ----------
function faceTex(state) {
  return tex(128, 128, (P) => {
    P.fill(SKIN);
    P.vgrad('rgba(255,235,210,0.12)', 'rgba(60,40,30,0.25)');
    // couronne de cheveux gris-blanc clairsemés : côtés et nuque, calvitie frontale
    for (let i = 0; i < 900; i++) {
      const u = rnd(), y = 18 + rnd() * 52;
      const back = u < 0.22 || u > 0.78, side = (u > 0.22 && u < 0.34) || (u > 0.66 && u < 0.78);
      if (back || (side && y > 34)) P.px(u * 128, y, rnd() < 0.5 ? '#8A8780' : '#A8A49C');
    }
    const cx = 64;
    // rides du front, profondes
    for (const y of [34, 39, 44]) P.line(cx - 16, y + (y % 2), cx + 16, y, 'rgba(90,60,46,0.55)', 1);
    // orbites creuses sombres, sans iris ni blanc d'œil
    for (const dx of [-10, 10]) { P.ellipse(cx + dx, 55, 6.5, 4.5, '#3A2A22'); P.ellipse(cx + dx, 55.5, 4.5, 3, '#1F1B18'); }
    P.rect(cx - 2, 52, 4, 16, 'rgba(110,80,62,0.55)'); P.rect(cx - 4, 67, 8, 3, 'rgba(90,64,50,0.7)'); P.px(cx - 3, 69, '#4A342A'); P.px(cx + 2, 69, '#4A342A'); // nez
    P.line(cx - 7, 62, cx - 10, 78, 'rgba(90,60,46,0.6)'); P.line(cx + 7, 62, cx + 10, 78, 'rgba(90,60,46,0.6)'); // sillons nasogéniens
    P.rect(cx - 7, 80, 14, 2, 'rgba(110,70,60,0.8)'); P.rect(cx - 6, 82, 12, 1, 'rgba(70,46,40,0.5)');       // bouche nette mais terne
    // barbe de 3 jours poivre et sel
    for (let i = 0; i < 520; i++) { const a = rnd() * Math.PI, r = 18 + rnd() * 16; const x = cx + Math.cos(a) * r * 1.1, y = 74 + Math.sin(a) * r * 0.9; if (y < 112) P.px(x, y, rnd() < 0.5 ? 'rgba(80,76,70,0.8)' : 'rgba(140,136,128,0.7)'); }
    // flou sélectif sur la zone oculaire (plus fort selon l'état)
    P.blur(1 + state, cx - 22, 44, 44, 22);
    if (state >= 1) { P.g.fillStyle = `rgba(30,24,20,${0.18 * state})`; P.g.fillRect(0, 0, 128, 128); P.blur(state, cx - 30, 30, 60, 70); }
    if (state >= 2) { for (let y = 30; y < 110; y += 2) for (let x = cx - 30; x < cx + 30; x += 2) if ((x + y) % 4 === 0) P.px(x, y, '#5A5650'); } // tache grise tramée
  });
}

function cardiganTex() { // gilet laine marron râpé, col en V, 3 boutons sur 4, fil qui pend, 2 poches déformées
  return tex(128, 128, (P) => {
    P.fill('#4A3B31');
    for (let i = 0; i < 2600; i++) P.px(rnd() * 128, rnd() * 128, rnd() < 0.5 ? '#54443A' : '#3E3128');
    const cx = 64;
    P.g.fillStyle = '#B8B09E'; P.g.beginPath(); P.g.moveTo(cx - 16, 0); P.g.lineTo(cx + 16, 0); P.g.lineTo(cx, 46); P.g.fill(); // col en V : chemise
    P.rect(cx - 1, 0, 2, 46, 'rgba(120,112,96,0.6)');
    P.line(cx - 16, 0, cx, 46, '#2E241C', 2); P.line(cx + 16, 0, cx, 46, '#2E241C', 2);
    P.rect(cx - 1, 46, 2, 82, '#2E241C');                                                    // boutonnage
    for (const y of [56, 74, 92]) { P.circle(cx + 3, y, 2.5, '#6A5A48'); P.px(cx + 3, y, '#2A2018'); }
    P.line(cx + 3, 110, cx + 4, 117, '#9A8A70');                                              // dernier bouton manquant, fil qui pend
    P.rect(cx - 40, 94, 26, 22, '#3E3128'); P.rect(cx - 40, 94, 26, 2, '#2A2018');              // poche droite (côté -x)
    P.rect(cx + 14, 96, 26, 20, '#3E3128'); P.rect(cx + 14, 96, 26, 2, '#2A2018');              // poche gauche (côté +x)
    P.vgrad('rgba(0,0,0,0)', 'rgba(10,6,4,0.35)', 0, 100, 128, 28); P.ao(4, 0.3, 'tb');
  });
}
function sleeveTex(darned) {
  return tex(64, 64, (P) => {
    P.fill('#4A3B31'); for (let i = 0; i < 800; i++) P.px(rnd() * 64, rnd() * 64, rnd() < 0.5 ? '#54443A' : '#3E3128');
    if (darned) { P.rect(18, 26, 16, 12, '#5A4A3C'); for (let x = 18; x < 34; x += 2) P.rect(x, 26, 1, 12, '#6E5C4A'); } // accroc reprisé au coude
    P.ao(3, 0.3, 'tb');
  });
}
function trousersTex() { // velours côtelé gris-taupe, plis, luisant sur les cuisses
  return tex(64, 64, (P) => {
    P.fill('#52504C'); for (let x = 0; x < 64; x += 3) P.rect(x, 0, 1, 64, 'rgba(30,30,28,0.45)');
    for (const y of [10, 30, 50]) { P.rect(0, y, 64, 2, 'rgba(20,20,18,0.45)'); P.rect(0, y + 2, 64, 1, 'rgba(160,156,148,0.2)'); }
    P.hgrad('rgba(0,0,0,0)', 'rgba(170,166,156,0.18)', 20, 0, 24, 64);
  });
}
function handTex(ink, ring) { // doigts en bloc, séparation peinte ; encre de ruban ou alliance
  return tex(32, 32, (P) => {
    P.fill('#B4A08C'); P.noise(0.5, 0.1);
    for (const x of [8, 16, 24]) P.rect(x, 12, 1, 20, 'rgba(90,64,50,0.6)');
    P.stains(3, 'rgba(120,80,60,0.4)', 2, 0, 0, 32, 14);           // taches de vieillesse
    if (ink) { P.rect(0, 26, 16, 6, '#1C1C21'); }
    if (ring) { P.rect(16, 18, 8, 3, '#9E894E'); P.px(19, 18, '#D8C070'); }
  });
}
const tartan = () => tex(32, 32, (P) => { P.fill('#4D2B27'); for (let i = 0; i < 32; i += 8) { P.rect(i, 0, 3, 32, 'rgba(30,50,40,0.5)'); P.rect(0, i, 32, 3, 'rgba(30,50,40,0.5)'); P.rect(i + 5, 0, 1, 32, 'rgba(180,150,90,0.4)'); } P.noise(0.5, 0.15); });
const socksTex = () => tex(16, 16, (P) => { P.fill('#2E2E30'); for (let x = 0; x < 16; x += 2) P.rect(x, 0, 1, 16, '#222224'); });
const plainTex = (c) => tex(16, 16, (P) => P.fill(c).noise(0.4, 0.1));

// Membre cylindrique tendu entre deux points
function limb(a, b, r0, r1, mat, seg = 6) {
  const d = b.clone().sub(a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, seg), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

export function buildHenri(apt, scene) {
  const room = 'bedroom';
  const jitterMats = [];
  const M = (t, extra) => { const m = apt.mat(t, room, extra); m.uniforms.uJitter = { value: m.uniforms.uJitter.value }; jitterMats.push(m); return m; };

  const faces = [faceTex(0), faceTex(1), faceTex(2)];
  const mCardigan = M(cardiganTex()), mSleeve = M(sleeveTex(false)), mSleeveL = M(sleeveTex(true));
  const mPants = M(trousersTex()), mSkin = M(plainTex(SKIN)), mShirt = M(plainTex('#B8B09E'));
  const mFace = M(faces[0]), mSocks = M(socksTex()), mSlip = M(tartan());
  const mHandR = M(handTex(true, false)), mHandL = M(handTex(false, true)), mEar = M(plainTex('#A88E78'));
  const mEnv = M(plainTex('#A88F68')), mBrass = M(plainTex('#9E894E'));

  const body = new THREE.Group();          // repère : face vers +z, sol à y = 0
  const SEAT = 0.53;
  // ---- Jambes : cuisses horizontales, tibias, chaussettes côtelées visibles sur 4 cm, charentaises écossaises au talon écrasé
  for (const sx of [-1, 1]) {
    const hip = new THREE.Vector3(sx * 0.095, SEAT + 0.06, 0.02), knee = new THREE.Vector3(sx * 0.11, SEAT + 0.055, 0.42);
    const ankle = new THREE.Vector3(sx * 0.12, 0.1, 0.47);
    body.add(limb(hip, knee, 0.08, 0.065, mPants, 7));
    body.add(limb(knee, new THREE.Vector3(sx * 0.12, 0.14, 0.46), 0.058, 0.048, mPants, 6));
    body.add(limb(new THREE.Vector3(sx * 0.12, 0.15, 0.46), ankle, 0.042, 0.04, mSocks, 5));
    const slip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.26), mSlip);
    slip.position.set(sx * 0.125, 0.035, 0.52); body.add(slip);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.06), mSlip);   // talon écrasé
    heel.position.set(sx * 0.125, 0.012, 0.39); body.add(heel);
  }
  // bassin
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.12, 7), mPants);
  pelvis.scale.z = 0.7; pelvis.position.set(0, SEAT + 0.06, 0.02); body.add(pelvis);

  // ---- Buste : pivot au bassin, penché vers l'avant
  const spine = new THREE.Group(); spine.position.set(0, SEAT + 0.08, 0.0); body.add(spine);
  const torsoGeo = new THREE.CylinderGeometry(0.175, 0.155, 0.5, 8, 2, false, Math.PI);
  const torso = new THREE.Mesh(torsoGeo, mCardigan); torso.scale.z = 0.62; torso.position.y = 0.25; spine.add(torso);
  // épaules rentrées, tombantes (12°)
  for (const sx of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 5, 3), mCardigan);
    sh.position.set(sx * 0.165, 0.46, 0.0); sh.rotation.z = sx * D(12); spine.add(sh);
  }
  // col de chemise boutonné jusqu'en haut + cou
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.03, 6), mShirt); collar.position.set(0, 0.5, 0.0); spine.add(collar);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.08, 6), mSkin); neck.position.set(0, 0.55, 0.0); spine.add(neck);
  // enveloppe kraft qui dépasse de la poche gauche, trousseau de 2 clés dans la poche droite entrouverte
  const env = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.006), mEnv); env.position.set(0.09, 0.13, 0.1); env.rotation.z = -0.15; spine.add(env);
  for (const [dx, rz] of [[0, 0.3], [0.015, -0.2]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.035, 0.003), mBrass); k.position.set(-0.1 + dx, 0.115, 0.1); k.rotation.z = rz; spine.add(k); }

  // ---- Tête : crâne allongé, oreilles décollées (6 triangles chacune), penchée de 8°
  const headPivot = new THREE.Group(); headPivot.position.set(0, 0.6, 0.02); spine.add(headPivot);
  const head = new THREE.Group(); headPivot.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 9, 7, -Math.PI / 2), mFace);
  skull.scale.set(0.088, 0.118, 0.1); skull.position.set(0, 0.1, 0.01); head.add(skull);
  for (const sx of [-1, 1]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.03, 0, 0, -0.03, 0, sx * 0.018, 0.022, -0.012, 0, -0.03, 0, sx * 0.016, -0.02, -0.01, sx * 0.018, 0.022, -0.012, 0, 0.03, 0, sx * 0.018, 0.022, -0.012, 0, 0.0, -0.02, 0, -0.03, 0, 0, 0.0, -0.02, sx * 0.016, -0.02, -0.01, 0, 0.03, 0, 0, 0.0, -0.02, 0, -0.03, 0, sx * 0.018, 0.022, -0.012, sx * 0.016, -0.02, -0.01, 0, 0.0, -0.02], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(36).fill(0.5), 2)); g.computeVertexNormals();
    const ear = new THREE.Mesh(g, mEar); ear.material.side = THREE.DoubleSide; ear.position.set(sx * 0.088, 0.1, 0.0); head.add(ear);
  }

  // ---- Bras et mains (recalculés quand le dos se voûte davantage)
  const arms = new THREE.Group(); body.add(arms);
  let indexR = null;
  function buildArms() {
    arms.clear();
    spine.updateMatrix(); body.updateMatrixWorld(true);
    for (const sx of [-1, 1]) {
      const shoulder = new THREE.Vector3(sx * 0.19, 0.44, 0.0).applyMatrix4(spine.matrix);
      const hand = new THREE.Vector3(sx * 0.12, SEAT + 0.15, 0.3);
      const elbow = shoulder.clone().lerp(hand, 0.5).add(new THREE.Vector3(sx * 0.07, -0.03, -0.09));
      arms.add(limb(shoulder, elbow, 0.05, 0.045, sx > 0 ? mSleeveL : mSleeve, 6));          // coude gauche reprisé
      arms.add(limb(elbow, hand.clone().add(new THREE.Vector3(0, 0.01, -0.06)), 0.044, 0.036, sx > 0 ? mSleeveL : mSleeve, 6));
      // poignet de chemise
      arms.add(limb(hand.clone().add(new THREE.Vector3(0, 0.01, -0.08)), hand.clone().add(new THREE.Vector3(0, 0.01, -0.055)), 0.036, 0.036, mShirt, 6));
      // main à plat : paume, pouce séparé, bloc de doigts (alliance à gauche, encre à droite)
      const hm = sx > 0 ? mHandL : mHandR;
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.08), hm); palm.position.copy(hand).add(new THREE.Vector3(0, -0.005, -0.01)); arms.add(palm);
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.05), hm); thumb.position.copy(hand).add(new THREE.Vector3(-sx * 0.045, -0.008, 0.0)); thumb.rotation.y = sx * 0.4; arms.add(thumb);
      const fingers = new THREE.Mesh(new THREE.BoxGeometry(sx > 0 ? 0.075 : 0.055, 0.018, 0.075), hm);
      fingers.position.copy(hand).add(new THREE.Vector3(sx > 0 ? 0 : sx * 0.01, -0.012, 0.065)); fingers.rotation.x = 0.12; arms.add(fingers);
      if (sx < 0) { // index droit séparé : c'est lui qui tapote
        const pivot = new THREE.Group(); pivot.position.copy(hand).add(new THREE.Vector3(0.026, -0.006, 0.03)); arms.add(pivot);
        const idx = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.017, 0.07), hm); idx.position.set(0, 0, 0.035); pivot.add(idx);
        indexR = pivot;
      }
    }
  }

  // Au bord du lit, face au bureau et à la machine à écrire (+x)
  body.position.set(2.56, 0, 3.2); body.rotation.y = Math.PI / 2;
  apt.root.add(body);
  apt.colliders.push(apt.L(2.7, 3.12, 2.98, 3.42));

  // Posture selon le nombre d'objets saisis (bible : 0-3 / 4-8 / 9-12)
  const posture = { lean: 18, state: 0 };
  function applyPosture() {
    spine.rotation.x = D(posture.lean);
    headPivot.position.y = posture.state === 2 ? 0.55 : 0.6;   // tête presque entre les épaules
    headPivot.rotation.x = D(8 + (posture.state === 2 ? 10 : 0));
    mFace.uniforms.map.value = faces[posture.state];
    buildArms();
  }
  applyPosture();

  // Zone de visée
  apt.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(body).expandByScalar(0.04);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(...bb.getSize(new THREE.Vector3()).toArray()), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.copy(bb.getCenter(new THREE.Vector3())); hit.userData.kind = 'henri'; scene.add(hit);

  let t = 0, talking = false, tapT = 9 + rnd() * 5, tapK = 0;
  let turnTarget = 0, turnPitch = 0, turn = 0, turnP = 0;
  return {
    hit, body,
    talk(on) { talking = on; },
    // nombre d'objets saisis + objet qui vient de disparaître
    seized(count, lastItem) {
      const state = count >= 9 ? 2 : count >= 4 ? 1 : 0;
      if (state !== posture.state) { posture.state = state; posture.lean = [18, 28, 38][state]; applyPosture(); }
      if (lastItem && (lastItem.id === 'obj_08_photo_frame' || lastItem.id === 'obj_11_typewriter')) {
        // il tourne lentement la tête de 25° vers l'objet disparu, et reste figé ainsi
        const c = lastItem.bounds.getCenter(new THREE.Vector3());
        const hp = new THREE.Vector3(); headPivot.getWorldPosition(hp);
        const local = c.sub(hp).applyQuaternion(body.getWorldQuaternion(new THREE.Quaternion()).invert());
        const a = Math.atan2(local.x, local.z);
        if (Math.abs(a) < D(10)) { turnTarget = 0; turnPitch = D(12); }             // droit devant : il baisse les yeux sur le vide
        else { turnTarget = Math.sign(a) * D(25); turnPitch = 0; }
      }
    },
    update(dt) {
      t += dt;
      torso.scale.y = 1 + Math.sin((t / 6.2) * Math.PI * 2) * 0.015;               // respiration, cycle de 6,2 s
      turn += (turnTarget - turn) * Math.min(1, dt * 0.6); turnP += (turnPitch - turnP) * Math.min(1, dt * 0.6);
      head.rotation.set(turnP, turn, 0);
      // tapotement lent et irrégulier de l'index droit (réflexe de dactylo), sauf au dernier stade
      if (indexR) {
        tapT -= dt;
        if (tapT <= 0 && posture.state < 2) { tapK = 1; tapT = 9 + rnd() * 5; }
        tapK = Math.max(0, tapK - dt * 2.2);
        indexR.rotation.x = -Math.sin(tapK * Math.PI * 2) * 0.35 * (tapK > 0 ? 1 : 0);
      }
      // quand il parle : la mâchoire ne bouge pas, seule la tête vibre (+2 mm) avec les sommets
      head.position.set(talking ? (rnd() - 0.5) * 0.004 : 0, talking ? (rnd() - 0.5) * 0.004 : 0, 0);
      const j = talking ? 0.75 + rnd() * 0.5 : 0.6;
      for (const m of jitterMats) m.uniforms.uJitter.value = j;
    },
  };
}
