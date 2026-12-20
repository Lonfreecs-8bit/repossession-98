// Dictaphone microcassette, main gauche (bible étape 5 §2) : Tab ou bouton tactile pour le lever / le ranger.
import * as THREE from 'three';
import { ps1Material } from './ps1.js';
import { canvas, toTexture, plain } from './textures.js';

function bodyTex() {
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#3A3C3F'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#2A2C2E'; g.fillRect(0, 0, 64, 2); g.fillRect(0, 62, 64, 2);
  g.fillStyle = '#111'; for (let y = 6; y < 26; y += 3) for (let x = 10; x < 54; x += 3) g.fillRect(x, y, 1, 1); // grille
  g.fillStyle = '#0C0E10'; g.fillRect(10, 32, 44, 20);              // fenêtre vitrée
  g.fillStyle = 'rgba(160,180,190,0.25)'; g.fillRect(12, 33, 14, 2);
  g.fillStyle = '#C4C0B4'; g.font = 'bold 6px monospace'; g.fillText('REC', 40, 60);
  g.fillStyle = '#6A6C70'; g.fillRect(4, 56, 6, 4); g.fillRect(14, 56, 6, 4); g.fillRect(24, 56, 6, 4);
  return toTexture(c, false);
}
function reelTex() {
  const [c, g] = canvas(16, 16);
  g.fillStyle = '#0C0E10'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#4A3226'; g.beginPath(); g.arc(8, 8, 7, 0, Math.PI * 2); g.fill();   // bande magnétique
  g.fillStyle = '#D8D4C6'; g.beginPath(); g.arc(8, 8, 3, 0, Math.PI * 2); g.fill();   // moyeu
  g.fillStyle = '#0C0E10'; g.fillRect(7, 5, 2, 6); g.fillRect(5, 7, 6, 2);
  return toTexture(c, false);
}

export function createDictaphone(vmScene) {
  const mats = [];
  const M = (tex, extra = {}) => { const m = ps1Material(tex, { zone: 99, ao: 0, ...extra }); mats.push(m); return m; };
  const rig = new THREE.Group(); vmScene.add(rig);
  const dev = new THREE.Group(); rig.add(dev);

  const side = M(plain('#2E3033', 8, 8, 0.2)), front = M(bodyTex());
  dev.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.022), [side, side, side, side, front, side]));
  const reels = [];
  for (const x of [-0.011, 0.011]) {
    const r = new THREE.Mesh(new THREE.CircleGeometry(0.0075, 6), M(reelTex()));
    r.position.set(x, -0.016, 0.0115); dev.add(r); reels.push(r);
  }
  const ledMat = M(plain('#E02424', 4, 4, 0), { emissive: 1, tint: 0x400000 });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.004, 0.004), ledMat);
  led.position.set(0.02, 0.043, 0.012); dev.add(led);

  // Main gauche qui tient l'appareil par le bas + manche de manteau vers le bas-gauche
  const skin = M(plain('#C4B19E', 8, 8, 0.6));
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.05), skin); grip.position.set(0.006, -0.055, -0.008); dev.add(grip);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.02), skin); thumb.position.set(0.034, -0.024, 0.012); dev.add(thumb);
  const dirArm = new THREE.Vector3(-0.5, -0.6, 0.62).normalize();
  const arm = (len, r0, r1, mat, start) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 6), mat);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirArm);
    o.position.copy(start).addScaledVector(dirArm, len / 2); dev.add(o);
  };
  const wrist = new THREE.Vector3(-0.01, -0.07, 0.0);
  arm(0.03, 0.036, 0.04, M(plain('#B8B4A6', 8, 8, 0.5)), wrist);
  arm(0.4, 0.052, 0.066, M(plain('#2E3033', 16, 16, 0.6)), wrist.clone().addScaledVector(dirArm, 0.025));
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
