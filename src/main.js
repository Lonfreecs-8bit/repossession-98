// REPOSSESSION '98 — étapes 3 et 4 : l'appartement 402 et le tampon SAISI.
import * as THREE from 'three';
import { createPost, settings, ps1Material } from './ps1.js';
import { buildTextures } from './textures.js';
import { buildAptTextures } from './aptTextures.js';
import { buildCorridor } from './corridor.js';
import { buildApartment, OX, OZ } from './apartment.js';
import { createPlayer } from './player.js';
import { createAudio } from './audio.js';
import { createViewmodel } from './viewmodel.js';
import { STAGE, QUOTA_402 } from './config.js';

THREE.ColorManagement.enabled = false; // les couleurs hex des bibles sont utilisées telles quelles

const RES_W = 320, RES_H = 240, FOV = 68, REACH = 2.5;
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(RES_W, RES_H, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x0b0d0c);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(FOV, RES_W / RES_H, 0.08, 30);
const T = buildTextures();
const A = buildAptTextures();
const corridor = buildCorridor(scene, T);
const apt = buildApartment(scene, T, A);
const world = {
  colliders: [...corridor.colliders, ...apt.colliders],
  update(dt) { corridor.update(dt); apt.update(dt); },
};
const player = createPlayer(camera, world);
const post = createPost(renderer, RES_W, RES_H);
const vm = STAGE >= 4 ? createViewmodel() : null;

// ---------- Mise à l'échelle (image et interface) ----------
const ui = document.getElementById('ui');
function fit() {
  const s = Math.min(innerWidth / RES_W, innerHeight / RES_H);
  const w = Math.floor(RES_W * s), h = Math.floor(RES_H * s);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  ui.style.left = Math.floor((innerWidth - w) / 2) + 'px'; ui.style.top = Math.floor((innerHeight - h) / 2) + 'px';
  ui.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();

// ---------- Interface ----------
const $ = (id) => document.getElementById(id);
const hud = $('hud'), reticle = $('reticle'), label = $('label'), labelSpan = label.querySelector('span');
const quotaBox = $('quota'), quotaTxt = quotaBox.querySelector('.txt'), bar = quotaBox.querySelector('.bar');
const deltaEl = $('delta'), doneEl = $('done');
for (let i = 0; i < 10; i++) bar.appendChild(document.createElement('i'));
const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

const quota = { value: 0, shown: 0, done: false };
function drawQuota() {
  quotaTxt.textContent = `QUOTA : ${fmt(quota.shown)} € / ${fmt(QUOTA_402)} €`;
  const filled = Math.min(10, Math.floor((quota.shown / QUOTA_402) * 10));
  [...bar.children].forEach((el, i) => el.classList.toggle('f', i < filled));
}

// ---------- Démarrage (le premier geste débloque le son, obligatoire sur iPad) ----------
let audio = null, started = false;
const title = $('title');
function start() {
  if (started) return; started = true;
  title.classList.add('hidden');
  hud.classList.toggle('hidden', !showFps);
  reticle.classList.remove('hidden');
  if (STAGE >= 4) { quotaBox.style.display = 'block'; drawQuota(); }
  try {
    audio = createAudio(); audio.resume();
    player.onStep((foot) => audio.step(foot));
    corridor.onFlicker((z) => audio.crackle(Math.hypot(z - player.position.y, player.position.x)));
  } catch (e) { console.warn('Audio indisponible', e); }
}

let showFps = true, scan = settings.scanlines;
addEventListener('keydown', (e) => {
  if (!started) { start(); return; }
  if (e.code === 'KeyP') { showFps = !showFps; hud.classList.toggle('hidden', !showFps); }
  if (e.code === 'KeyC') { scan = !scan; post.setScanlines(scan); }
  if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) { e.preventDefault(); act(); }
});
addEventListener('pointerdown', (e) => {
  if (!started) { start(); return; }
  e.preventDefault(); act(); // clic souris / trackpad ou toucher de l'écran
});

// ---------- Visée verticale assistée ----------
// Les contrôles sont au clavier (pas de vue haut/bas) : on balaie quelques angles vers le bas et vers le haut,
// et si un objet saisissable est devant, la caméra s'incline doucement vers lui.
const PITCHES = [0, 0.05, 0.1, 0.15];
for (let p = -0.05; p >= -0.9; p -= 0.05) PITCHES.splice(PITCHES.length - 3, 0, +p.toFixed(2));
// R / F : regarder en haut / en bas à la main (désactive l'assistance jusqu'au prochain pas)
const look = { up: false, down: false, manual: false };
addEventListener('keydown', (e) => { if (e.code === 'KeyR') look.up = true; if (e.code === 'KeyF') look.down = true; });
addEventListener('keyup', (e) => { if (e.code === 'KeyR') look.up = false; if (e.code === 'KeyF') look.down = false; });
const REST_PITCH = -0.06;
let pitch = REST_PITCH, wantPitch = REST_PITCH;
const sweepRay = new THREE.Raycaster(); sweepRay.far = REACH + 0.3;
const eye = new THREE.Vector3(), dir = new THREE.Vector3();
function aimList() {
  const list = [...apt.occluders, ...corridor.occluders, ...apt.items.filter((i) => !i.gone).map((i) => i.hitbox)];
  if (!corridor.door402.isOpen()) list.push(corridor.door402.hit);
  return list;
}
let sweepHit = null; // objet trouvé par le balayage (sert de cible tant que la visée n'est pas manuelle)
function sweepPitch() {
  const list = aimList(), yaw = player.yaw;
  eye.copy(camera.position);
  let best = null;
  for (const p of PITCHES) {
    dir.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p));
    sweepRay.set(eye, dir);
    const h = sweepRay.intersectObjects(list, false)[0];
    if (h && h.distance <= REACH && (h.object.userData.item || h.object.userData.door)) {
      // on garde la cible déjà visée si elle est toujours là (pas de sautillement)
      const same = target && target.item && h.object.userData.item === target.item;
      if (same) { sweepHit = h.object; return p; }
      if (best === null) best = { p, o: h.object };
    }
  }
  sweepHit = best ? best.o : null;
  return best ? best.p : REST_PITCH;
}

// ---------- Visée ----------
const ray = new THREE.Raycaster(); ray.far = 6;
const center = new THREE.Vector2(0, 0);
let target = null; // { kind: 'door' | 'item', item? }
function updateAim() {
  const list = aimList();
  let hit;
  if (!look.manual) hit = sweepHit ? { object: sweepHit, distance: 0 } : null;
  else { ray.setFromCamera(center, camera); hit = ray.intersectObjects(list, false)[0]; }
  let next = null;
  if (hit && hit.distance <= REACH) {
    if (hit.object.userData.item) next = { kind: 'item', item: hit.object.userData.item };
    else if (hit.object.userData.door) next = { kind: 'door' };
  }
  const changed = (next?.item || next?.kind) !== (target?.item || target?.kind);
  target = next;
  if (changed) {
    reticle.classList.toggle('on', !!target);
    if (target && audio) audio.aim();
    if (!target) label.style.display = 'none';
    else {
      label.style.display = 'block';
      if (target.kind === 'door') labelSpan.innerHTML = `${corridor.door402.label}\n<span class="hint">${corridor.door402.hint}</span>`;
      else {
        const it = target.item;
        labelSpan.textContent = STAGE >= 4 ? `${it.name}\nESTIMATION : ${fmt(it.eur)} €` : `${it.name}\nESTIMATION : ${fmt(it.frf)} F`;
      }
    }
  }
}

// ---------- Action ----------
let hitstop = 0, fovPunch = 0;
function act() {
  if (target?.kind === 'door') {
    if (corridor.door402.open() && audio) audio.creak();
    return;
  }
  if (STAGE < 4 || !vm || vm.busy) return; // étape 3 : on regarde, on ne touche pas
  const victim = target?.kind === 'item' ? target.item : null;
  vm.strike(() => {
    if (victim && !victim.gone) seize(victim);
    else if (audio) audio.thudEmpty();
  });
}

// ---------- Saisie (bible étape 4 §2) ----------
const effects = [];
const stampMat = () => { const m = ps1Material(A.stamp, { emissive: 1, zone: 99 }); m.depthTest = false; m.transparent = true; return m; };

function seize(it) {
  it.gone = true;
  hitstop = 0.035;           // gel de 35 ms
  fovPunch = -1.8;           // à-coup de caméra
  if (audio) audio.seize();
  if (it.collider) it.collider.off = true;
  apt.lightOff(it.id);

  // marque "SAISI" baveuse à l'emplacement de l'objet (240 ms, dissolution tramée)
  const c = it.bounds.getCenter(new THREE.Vector3());
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), stampMat());
  mark.position.copy(c); mark.renderOrder = 10; scene.add(mark);

  const mats = [];
  it.group.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => mats.push(m)); });
  // trace fantôme : rectangle plus propre là où reposait l'objet
  const sz = it.bounds.getSize(new THREE.Vector3());
  const room = it.room;
  const dm = ps1Material(A.dust, { zone: 1, ambient: mats[0]?.uniforms.uAmbient.value.getHex(), ao: 0 });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dm);
  if (it.wall) { decal.scale.set(sz.x * 0.85, sz.y * 0.85, 1); decal.position.set(c.x, c.y, it.bounds.min.z + 0.004); }
  else { decal.rotation.x = -Math.PI / 2; decal.scale.set(Math.max(0.12, sz.x * 0.9), Math.max(0.12, sz.z * 0.9), 1); decal.position.set(c.x, it.bounds.min.y + 0.004, c.z); }
  decal.visible = false; scene.add(decal);
  it.decal = decal;

  effects.push({ t: 0, it, mark, mats, decal, baseX: it.group.position.x });

  // Le téléviseur posé sur le magnétoscope retombe si l'on saisit le magnétoscope
  if (it.id === 'obj_02_vcr') {
    const tv = apt.items.find((i) => i.id === 'obj_01_tv');
    if (tv && !tv.gone) { tv.group.position.y -= 0.08; tv.hitbox.position.y -= 0.08; tv.bounds.translate(new THREE.Vector3(0, -0.08, 0)); }
    else if (tv?.decal) tv.decal.position.y -= 0.08;
  }

  // Quota
  quota.value += it.eur;
  deltaEl.textContent = `+${fmt(it.eur)} €`;
  deltaEl.classList.remove('show'); void deltaEl.offsetWidth; deltaEl.classList.add('show');
  updateAim();
}

function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i]; e.t += dt * 1000;
    const g = e.it.group;
    if (e.t < 180) {
      const k = e.t / 180, ease = k * k;
      g.scale.y = Math.max(0.001, 1 - ease);                  // effondrement vertical
      g.scale.x = 1 + 0.35 * Math.sin(k * Math.PI);           // déchirement façon ligne de fax
      g.position.x = e.baseX + (Math.random() - 0.5) * 0.03 * (1 - k);
      const frame = Math.floor(e.t / 33);                     // 1 bit blanc / rouge sur 2 images PS1
      for (const m of e.mats) {
        m.uniforms.uFlashOn.value = frame < 2 ? 1 : 0;
        m.uniforms.uFlash.value.setHex(frame % 2 ? 0xffffff : 0xd92b2b);
      }
    } else if (g.parent) {
      g.removeFromParent();
      e.it.hitbox.removeFromParent();
      e.decal.visible = true;
    }
    e.mark.quaternion.copy(camera.quaternion); // panneau toujours face à l'écran
    e.mark.material.uniforms.uDissolve.value = Math.max(0, (e.t - 90) / 150);
    if (e.t >= 240) { e.mark.removeFromParent(); if (!e.it.group.parent) effects.splice(i, 1); }
  }
  // Compteur qui défile jusqu'au nouveau total
  if (quota.shown !== quota.value) {
    quota.shown = Math.min(quota.value, quota.shown + Math.max(1, (quota.value - quota.shown) * dt * 10));
    if (quota.value - quota.shown < 0.5) quota.shown = quota.value;
    drawQuota();
  }
  if (!quota.done && quota.shown >= QUOTA_402) {
    quota.done = true; quotaBox.classList.add('done'); doneEl.style.display = 'block';
    if (audio) audio.validated();
  }
}

// ---------- Boucle ----------
const inApt = () => player.position.x > OX - 0.05;
let lastT = performance.now(), frames = 0, fpsT = 0, elapsed = 0;
function loop(now) {
  const rdt = Math.min(0.05, (now - lastT) / 1000); lastT = now; elapsed += rdt;
  let dt = rdt;
  if (hitstop > 0) { hitstop -= rdt; dt = 0; }

  if (started) {
    if (look.up || look.down) {
      look.manual = true;
      pitch = Math.max(-1.0, Math.min(0.5, pitch + ((look.up ? 1 : 0) - (look.down ? 1 : 0)) * 1.4 * dt));
    } else if (look.manual && (player.state.speed > 0.2 || Math.abs(player.state.turn) > 0.3)) look.manual = false;
    if (dt > 0 && !look.manual) { wantPitch = sweepPitch(); pitch += (wantPitch - pitch) * Math.min(1, dt * 9); }
    player.setPitch(pitch);
    player.update(dt);
  }
  else { camera.position.set(0, 1.56, 1.3); camera.rotation.set(0, Math.PI, 0); }
  world.update(dt);
  if (started) updateAim();
  updateEffects(dt);

  // à-coup de FOV au moment de l'impact, retour en 110 ms
  if (fovPunch !== 0) {
    fovPunch += (0 - fovPunch) * Math.min(1, dt * 1000 / 110 * 2.2);
    if (Math.abs(fovPunch) < 0.02) fovPunch = 0;
    camera.fov = FOV + fovPunch; camera.updateProjectionMatrix();
  }

  if (vm) {
    vm.setAmbient(inApt() ? 0x7a6c60 : 0x76887a); // main pâle, verdâtre sous les néons
    vm.update(rdt, target?.kind === 'item', player.state, hitstop > 0);
  }

  if (audio) {
    let best = 99;
    for (const n of corridor.neons) if (n.mode !== 'dead') best = Math.min(best, Math.hypot(n.z - player.position.y, player.position.x) / (n.level > 0.5 ? 1 : 2));
    audio.setHum(Math.max(0, 1 - best / 4));
    const fr = Math.hypot(player.position.x - (4.33 + OX), player.position.y - (-2.87 + OZ));
    audio.setFridge(corridor.door402.isOpen() ? Math.max(0, 1 - fr / 4) : 0);
    const tv = apt.items.find((i) => i.id === 'obj_01_tv');
    const tvD = Math.hypot(player.position.x - (5.25 + OX), player.position.y - (-0.2 + OZ));
    audio.setTv(corridor.door402.isOpen() && tv && !tv.gone ? Math.max(0, 1 - tvD / 5) : 0);
  }

  post.render(scene, camera, elapsed, vm && started ? vm : null);

  frames++; fpsT += rdt;
  if (fpsT >= 0.5) { hud.textContent = Math.round(frames / fpsT) + ' fps'; frames = 0; fpsT = 0; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Accès pour les tests automatiques
window.__game = { scene, camera, player, corridor, apt, quota, act, vm, get target() { return target; } };
