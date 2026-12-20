// Déplacement en vue subjective (choix 1A) : ↑ ↓ avancer/reculer, ← → tourner,
// Q / D se décaler (touches physiques, donc aussi A / D sur un clavier QWERTY), Z / S = ↑ ↓.
// Marche lente et lourde, balancement asymétrique (bible §5).
import * as THREE from 'three';

const WALK = 2.4;          // m/s (bible)
const TURN = 1.9;          // rad/s
const EYE = 1.62;
const STEP = 0.82;         // longueur d'un pas (m)

export function createPlayer(camera, world) {
  const keys = new Set();
  const map = {
    ArrowUp: 'fwd', KeyW: 'fwd', ArrowDown: 'back', KeyS: 'back',
    ArrowLeft: 'left', ArrowRight: 'right', KeyA: 'sl', KeyD: 'sr',
  };
  addEventListener('keydown', (e) => { if (map[e.code]) { keys.add(map[e.code]); e.preventDefault(); } });
  addEventListener('keyup', (e) => { if (map[e.code]) keys.delete(map[e.code]); });
  addEventListener('blur', () => keys.clear());

  const pos = new THREE.Vector2(0, 1.3); // (x, z)
  let yaw = Math.PI;                      // regarde vers le fond du couloir (+z)
  let turnVel = 0, speed = 0, stepPhase = 0, lastStep = 0;
  let onStep = null;
  const dir = new THREE.Vector2();

  function collide() {
    const b = world.bounds;
    pos.x = Math.min(b.maxX, Math.max(b.minX, pos.x));
    pos.y = Math.min(b.maxZ, Math.max(b.minZ, pos.y));
    for (const c of world.colliders) {
      const dx = pos.x - c.x, dz = pos.y - c.z, d = Math.hypot(dx, dz), min = c.r + 0.22;
      if (d < min && d > 1e-4) { pos.x = c.x + (dx / d) * min; pos.y = c.z + (dz / d) * min; }
    }
    pos.x = Math.min(b.maxX, Math.max(b.minX, pos.x));
  }

  function update(dt) {
    // Rotation avec un peu d'inertie (sensation de poids)
    const t = (keys.has('left') ? 1 : 0) - (keys.has('right') ? 1 : 0);
    turnVel += (t * TURN - turnVel) * Math.min(1, dt * 10);
    yaw += turnVel * dt;

    const f = (keys.has('fwd') ? 1 : 0) - (keys.has('back') ? 1 : 0);
    const s = (keys.has('sr') ? 1 : 0) - (keys.has('sl') ? 1 : 0);
    dir.set(0, 0);
    if (f || s) {
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      // vecteur droite = (-fz, fx)
      dir.set(fx * f + (-fz) * s, fz * f + fx * s).normalize();
    }
    const target = (f || s) ? (f < 0 ? WALK * 0.7 : WALK) : 0;
    speed += (target - speed) * Math.min(1, dt * 7);

    const before = pos.clone();
    pos.x += dir.x * speed * dt; pos.y += dir.y * speed * dt;
    collide();
    const moved = pos.distanceTo(before);

    // Balancement : un cycle gauche/droite tous les deux pas, appuyé côté droit (fatigue)
    if (moved > 1e-4) stepPhase += moved / STEP;
    else stepPhase += (Math.round(stepPhase) - stepPhase) * Math.min(1, dt * 6);
    const k = Math.min(1, speed / WALK);
    const sw = Math.sin(Math.PI * stepPhase);
    const bobY = -Math.abs(sw) * 0.045 * k;
    const bobX = sw * (sw > 0 ? 0.022 : 0.016) * k;
    if (Math.floor(stepPhase) !== lastStep && moved > 1e-4) {
      lastStep = Math.floor(stepPhase);
      if (onStep) onStep(lastStep % 2);
    }

    camera.position.set(pos.x + Math.cos(yaw) * bobX, EYE + bobY, pos.y - Math.sin(yaw) * bobX);
    camera.rotation.set(0, yaw, -turnVel * 0.012 + sw * 0.006 * k, 'YXZ');
  }

  return {
    update,
    onStep(fn) { onStep = fn; },
    get position() { return pos; },
  };
}
