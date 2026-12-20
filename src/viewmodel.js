// Main droite + manche de manteau + tampon "SAISI" (bible étape 4 §1).
// Rendu dans une scène à part, par-dessus le monde : la main ne traverse jamais les murs.
import * as THREE from 'three';
import { ps1Material } from './ps1.js';
import { canvas, toTexture, grime, plain } from './textures.js';
import { tex } from './paint.js';

const D = THREE.MathUtils.degToRad;
const IDLE = { p: new THREE.Vector3(0.22, -0.15, -0.46), r: new THREE.Euler(D(8), D(-14), D(4)) };
const AIM = { p: new THREE.Vector3(0.19, -0.125, -0.44) };
const SLAM = { p: new THREE.Vector3(0.03, -0.05, -0.52), r: new THREE.Euler(D(-70), D(-4), D(0)) };

function wool() {
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#2B2D30'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? '#35373B' : '#222427'; g.fillRect(Math.random() * 64 | 0, Math.random() * 64 | 0, 1, 1); }
  return toTexture(c);
}
function inkRubber() {
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#8A1C17'; g.fillRect(0, 0, 64, 64);
  grime(g, 64, 64, 1.2, 0.5);
  g.fillStyle = '#5A0E0A'; g.fillRect(0, 0, 64, 6); g.fillRect(0, 58, 64, 6);
  return toTexture(c);
}

export function createViewmodel() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 4 / 3, 0.01, 5);
  const mats = [];
  const M = (tex) => { const m = ps1Material(tex, { zone: 99, ao: 0 }); mats.push(m); return m; };

  const rig = new THREE.Group(); scene.add(rig);           // position globale (repos / visée / coup)
  const hand = new THREE.Group(); rig.add(hand);

  // Tampon « SAISI » (7 x 3 x 9,5 cm) : manche en bois tourné 8 pans, collerette métallique oxydée,
  // semelle caoutchouc rouge-bordeaux imbibée d'encre qui tache le bas du bois
  const wood = M(plain('#4A2E1F', 16, 16, 0.5));
  const inkedWood = M(tex(16, 16, (P) => { P.fill('#4A2E1F'); P.rect(0, 11, 16, 5, '#5A1410'); P.noise(0.5, 0.2); }));
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); hand.add(o); return o; };
  add(new THREE.SphereGeometry(0.022, 8, 4), wood, 0, 0.078, 0).scale.y = 0.8;                       // pommeau tourné
  add(new THREE.CylinderGeometry(0.013, 0.019, 0.075, 8), wood, 0, 0.032, 0);                         // manche 8 pans
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 8), M(plain('#5E6A60', 8, 8, 0.8)), 0, -0.01, 0); // collerette oxydée
  add(new THREE.BoxGeometry(0.074, 0.018, 0.034), inkedWood, 0, -0.026, 0);                            // semelle bois
  add(new THREE.BoxGeometry(0.07, 0.01, 0.03), M(inkRubber()), 0, -0.04, 0);                            // caoutchouc

  // Main nue, peau pâle : pouce et index séparés, 3 autres doigts en bloc (index taché d'encre)
  const skin = M(plain('#C2AF9D', 16, 16, 0.15));
  const inkIdx = M(tex(16, 16, (P) => { P.fill('#C2AF9D'); P.rect(0, 0, 16, 5, '#3A1A1A'); P.noise(0.4, 0.15); }));
  add(new THREE.BoxGeometry(0.055, 0.06, 0.06), skin, 0.034, 0.03, 0.006).rotation.z = -0.15;       // paume
  add(new THREE.BoxGeometry(0.036, 0.045, 0.024), skin, 0.018, 0.024, -0.028);                        // 3 doigts en bloc autour du manche
  const idx = add(new THREE.BoxGeometry(0.015, 0.05, 0.015), inkIdx, 0.004, 0.06, -0.026); idx.rotation.x = 0.35; // index qui guide le tampon
  add(new THREE.BoxGeometry(0.018, 0.026, 0.045), skin, -0.006, 0.055, 0.024).rotation.y = 0.45;     // pouce

  // Poignet de chemise blanche froissée (2,5 cm) puis manche de manteau laine anthracite (24 cm visibles)
  const dirArm = new THREE.Vector3(0.55, -0.55, 0.62).normalize();
  const along = (len, r0, r1, m, start) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 7), m);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirArm);
    o.position.copy(start).addScaledVector(dirArm, len / 2); hand.add(o); return o;
  };
  const wrist = new THREE.Vector3(0.06, 0.0, 0.035);
  along(0.025, 0.036, 0.04, M(tex(16, 16, (P) => { P.fill('#B5B0A3'); for (let i = 0; i < 6; i++) P.rect(0, i * 3, 16, 1, 'rgba(110,104,92,0.5)'); })), wrist);
  along(0.24, 0.052, 0.064, M(wool()), wrist.clone().addScaledVector(dirArm, 0.022));
  along(0.3, 0.064, 0.07, M(wool()), wrist.clone().addScaledVector(dirArm, 0.26));

  hand.rotation.set(0.4, 0.35, 0.05);
  hand.scale.setScalar(0.75);

  rig.position.copy(IDLE.p); rig.rotation.copy(IDLE.r);

  let aimK = 0, strike = -1, t = 0;
  const STRIKE_MS = 220;
  const cur = new THREE.Vector3(), target = new THREE.Vector3();
  const eu = new THREE.Euler();
  let onImpact = null, impactSent = false;

  function setAmbient(hex) { for (const m of mats) m.uniforms.uAmbient.value.setHex(hex); }

  // u : 0..1 de l'animation de coup (220 ms). Retour : { pos, rot } relatifs.
  function strikePose(u) {
    if (u < 0.068) { const k = u / 0.068; return { p: IDLE.p.clone().add(new THREE.Vector3(0.01, 0.025 * k, 0.03 * k)), r: 0 }; } // armé 15 ms
    if (u < 0.25) { const k = (u - 0.068) / (0.25 - 0.068); const e = k * k; return { p: new THREE.Vector3().lerpVectors(IDLE.p, SLAM.p, e), r: e }; }
    if (u < 0.35) return { p: SLAM.p.clone(), r: 1 };                                                // impact / gel
    const k = (u - 0.35) / 0.65, e = 1 - Math.pow(1 - k, 3);                                          // retour sec
    return { p: new THREE.Vector3().lerpVectors(SLAM.p, IDLE.p, e), r: 1 - e };
  }

  return {
    scene, camera, setAmbient, rig, hand, IDLE, AIM, SLAM,
    get busy() { return strike >= 0; },
    strike(cb) { if (strike >= 0) return false; strike = 0; onImpact = cb; impactSent = false; return true; },
    // frozen : pendant le hitstop, rien ne bouge
    update(dt, aiming, bob, frozen) {
      if (frozen) return;
      t += dt;
      aimK += ((aiming ? 1 : 0) - aimK) * Math.min(1, dt * 14);
      // repos : respiration 0,45 Hz + balancement de marche synchronisé
      target.copy(IDLE.p).lerp(AIM.p, aimK);
      target.x += Math.sin(t * Math.PI * 2 * 0.45) * 0.003 + bob.bobX * 0.35;
      target.y += Math.cos(t * Math.PI * 2 * 0.45) * 0.004 + bob.bobY * 0.5;
      target.x -= bob.turn * 0.012;
      let rx = IDLE.r.x, ry = IDLE.r.y, rz = IDLE.r.z;
      if (aiming && strike < 0) { // micro-vibration nerveuse 38 Hz, 4,5 mm
        target.x += Math.sin(t * Math.PI * 2 * 38) * 0.0045;
        target.y += Math.cos(t * Math.PI * 2 * 38 * 1.3) * 0.0045;
      }
      if (strike >= 0) {
        strike += dt * 1000 / STRIKE_MS;
        if (strike >= 0.25 && !impactSent) { impactSent = true; if (onImpact) onImpact(); }
        if (strike >= 1) { strike = -1; }
        else {
          const sp = strikePose(Math.min(strike, 1));
          target.copy(sp.p);
          rx = THREE.MathUtils.lerp(IDLE.r.x, SLAM.r.x, sp.r); ry = THREE.MathUtils.lerp(IDLE.r.y, SLAM.r.y, sp.r);
          rz = THREE.MathUtils.lerp(IDLE.r.z, SLAM.r.z, sp.r);
          rig.position.copy(target); rig.rotation.set(rx, ry, rz); return;
        }
      }
      cur.copy(rig.position).lerp(target, Math.min(1, dt * 18));
      if (aiming) cur.copy(target).lerp(cur, 0.3);
      rig.position.copy(cur);
      eu.set(rx, ry, rz); rig.rotation.copy(eu);
    },
  };
}
