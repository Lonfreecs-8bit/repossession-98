// Dictaphone microcassette, main gauche (bible étape 5 §2) : Tab ou bouton tactile pour le lever / le ranger.
import * as THREE from 'three';
import { ps1Material } from './ps1.js';
import { canvas, toTexture, plain } from './textures.js';

function bodyTex() { // SONOVOX M-94 : gris anthracite mat, grille de micro, fenêtre cassette, marque
  const [c, g] = canvas(64, 128);
  g.fillStyle = '#383A3D'; g.fillRect(0, 0, 64, 128);
  g.fillStyle = '#111'; for (let y = 8; y < 44; y += 3) for (let x = 10; x < 54; x += 3) g.fillRect(x, y, 1, 1);
  g.fillStyle = '#0C0E10'; g.fillRect(9, 58, 46, 30);
  g.fillStyle = 'rgba(160,180,190,0.25)'; g.fillRect(11, 59, 16, 2);
  g.fillStyle = '#C4C0B4'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('SONOVOX', 32, 104); g.font = 'bold 5px monospace'; g.fillText('M-94', 32, 112);
  g.fillStyle = '#4A4C50'; g.fillRect(6, 118, 52, 6);
  return toTexture(c, false);
}
function reelTex() {
  const [c, g] = canvas(16, 16);
  g.fillStyle = '#0C0E10'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#4A3226'; g.beginPath(); g.arc(8, 8, 7, 0, Math.PI * 2); g.fill();   // bande magnétique
  g.fillStyle = '#E8E4D8'; g.beginPath(); g.arc(8, 8, 4, 0, Math.PI * 2); g.fill();   // micro-bobine blanche
  g.fillStyle = '#0C0E10'; g.fillRect(7, 5, 2, 6); g.fillRect(5, 7, 6, 2);
  return toTexture(c, false);
}

export function createDictaphone(vmScene) {
  const mats = [];
  const M = (tex, extra = {}) => { const m = ps1Material(tex, { zone: 99, ao: 0, ...extra }); mats.push(m); return m; };
  const rig = new THREE.Group(); vmScene.add(rig);
  const dev = new THREE.Group(); rig.add(dev);

  // 6,2 x 11,8 x 2,4 cm
  const sideTex = canvas(16, 64); { const g = sideTex[1]; g.fillStyle = '#323437'; g.fillRect(0, 0, 16, 64); g.fillStyle = '#1A1A1C'; g.fillRect(5, 14, 6, 22); g.fillStyle = '#8A8C90'; g.fillRect(5, 16, 6, 5); g.fillStyle = '#C4C0B4'; g.font = 'bold 4px monospace'; g.fillText('R', 1, 20); g.fillText('P', 1, 27); g.fillText('S', 1, 34); }
  const side = M(toTexture(sideTex[0], false)), front = M(bodyTex()), plainSide = M(plain('#2E3033', 8, 8, 0.2));
  dev.add(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.118, 0.024), [side, plainSide, plainSide, plainSide, front, plainSide]));
  const reels = [];
  for (const x of [-0.012, 0.012]) {
    const r = new THREE.Mesh(new THREE.CircleGeometry(0.0085, 8), M(reelTex()));
    r.position.set(x, -0.008, 0.0125); dev.add(r); reels.push(r);
  }
  const ledMat = M(plain('#E02424', 4, 4, 0), { emissive: 1, tint: 0x400000 });
  const led = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.004, 6), ledMat);  // diode REC en relief
  led.rotation.x = Math.PI / 2; led.position.set(0.022, 0.05, 0.013); dev.add(led);
  const redBtn = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.012, 0.008), M(plain('#A82018', 4, 4, 0.2)));
  redBtn.position.set(-0.032, 0.03, 0); dev.add(redBtn);                                    // bouton latéral rouge

  // Main gauche qui tient l'appareil par le bas + manche de manteau vers le bas-gauche
  const skin = M(plain('#C2AF9D', 8, 8, 0.6));
  // pouce sur le côté, index posé sur la touche REC, 3 doigts en bloc derrière
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.03), skin); grip.position.set(0.004, -0.06, -0.022); dev.add(grip);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.045, 0.018), skin); thumb.position.set(0.037, -0.03, 0.006); thumb.rotation.z = -0.2; dev.add(thumb);
  const index = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.05, 0.015), skin); index.position.set(-0.02, 0.05, -0.006); index.rotation.x = -0.5; dev.add(index);
  const dirArm = new THREE.Vector3(-0.5, -0.6, 0.62).normalize();
  const arm = (len, r0, r1, mat, start) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 6), mat);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirArm);
    o.position.copy(start).addScaledVector(dirArm, len / 2); dev.add(o);
  };
  const wrist = new THREE.Vector3(-0.005, -0.085, -0.02);
  arm(0.025, 0.036, 0.04, M(plain('#B5B0A3', 8, 8, 0.5)), wrist);
  arm(0.45, 0.052, 0.068, M(plain('#2B2D30', 16, 16, 0.6)), wrist.clone().addScaledVector(dirArm, 0.022));
  dev.rotation.set(0.15, 0.3, -0.08);

  const SHOWN = new THREE.Vector3(-0.2, -0.105, -0.4), HIDDEN = new THREE.Vector3(-0.24, -0.42, -0.4);
  rig.position.copy(HIDDEN); rig.visible = false;

  let on = false, k = 0, t = 0, ledHold = 0;
  return {
    get on() { return on; },
    toggle() { on = !on; return on; },
    set(v) { on = v; },
    holdLed(sec) { ledHold = sec; },  // diode fixe (validation d'un vice de forme)
    setAmbient(hex) { for (const m of mats) if (m !== ledMat) m.uniforms.uAmbient.value.setHex(hex); },
    // recording : dialogue ou inspection en cours -> diode qui clignote à 1,2 Hz
    update(dt, recording, bob) {
      t += dt;
      k += ((on ? 1 : 0) - k) * Math.min(1, dt * 1000 / 240 * 3); // levée / descente en ~240 ms
      rig.visible = k > 0.01;
      rig.position.lerpVectors(HIDDEN, SHOWN, 1 - Math.pow(1 - k, 2));
      rig.position.x -= bob.bobX * 0.35; rig.position.y += bob.bobY * 0.5 + Math.sin(t * Math.PI * 2 * 0.45 + 1) * 0.003;
      for (const r of reels) r.rotation.z -= dt * (recording ? 3.5 : 1.2) * k;
      if (ledHold > 0) ledHold -= dt;
      const lit = ledHold > 0 ? 1 : recording ? ((t * 1.2) % 1 < 0.5 ? 1 : 0.1) : 0.25;
      ledMat.uniforms.uTint.value.setRGB(lit, lit * 0.08, lit * 0.08);
    },
  };
}
