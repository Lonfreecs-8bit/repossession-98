// REPOSSESSION '98 — nuit 1 : couloir, appartement 402, tampon SAISI, Henri, dictaphone, faille et bilan.
import * as THREE from 'three';
import { createPost, settings, ps1Material, shared } from './ps1.js';
import { buildCabin, buildExterior } from './cinema.js';
import { createFlow } from './flow.js';
import { readMeta, writeMeta } from './meta.js';
import { buildTextures } from './textures.js';
import { buildAptTextures } from './aptTextures.js';
import { buildCorridor } from './corridor.js';
import { buildApartment, OX, OZ } from './apartment.js';
import { createPlayer } from './player.js';
import { createAudio } from './audio.js';
import { createViewmodel } from './viewmodel.js';
import { createDictaphone } from './dictaphone.js';
import { createDialogue } from './dialogue.js';
import { buildHenri, buildPapers } from './npc.js';
import { showReport } from './report.js';
import { HENRI, PAPERS, LOOPHOLE, ELEVATOR } from './story.js';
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
const henri = STAGE >= 5 ? buildHenri(apt, scene) : null;
const papers = STAGE >= 5 ? buildPapers(apt, scene) : null;
const cabin = buildCabin(scene, T);
const exterior = buildExterior();
const world = {
  colliders: [...corridor.colliders, ...apt.colliders, ...cabin.colliders],
  update(dt) { corridor.update(dt); apt.update(dt); cabin.update(dt); if (henri) henri.update(dt); },
};
const player = createPlayer(camera, world);
const post = createPost(renderer, RES_W, RES_H);
const vm = STAGE >= 4 ? createViewmodel() : null;
const dicta = STAGE >= 5 && vm ? createDictaphone(vm.scene) : null;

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
const deltaEl = $('delta'), doneEl = $('done'), sub = $('sub'), subSpan = sub.querySelector('span');
const dictaBtn = $('dictaBtn'), fade = $('fade');
for (let i = 0; i < 10; i++) bar.appendChild(document.createElement('i'));
const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

// État de la nuit
const night = {
  cancelled: false,     // vice de forme enregistré
  seizedBeforeCancel: 0,
  greeted: false,
  saidReactive: new Set(),
  ended: false,
};
const quota = { value: 0, shown: 0, done: false };
function drawQuota() {
  if (night.cancelled) quotaTxt.textContent = `SAISIE ANNULÉE (${fmt(quota.value)} € / ${fmt(QUOTA_402)} €)`;
  else quotaTxt.textContent = `QUOTA : ${fmt(quota.shown)} € / ${fmt(QUOTA_402)} €`;
  const filled = Math.min(10, Math.floor((quota.shown / QUOTA_402) * 10));
  [...bar.children].forEach((el, i) => el.classList.toggle('f', i < filled));
}

// ---------- Démarrage : l'allumage du terminal débloque le son (obligatoire sur iPad) ----------
let audio = null, started = false, view = 'world', cabinDoorsClosed = false;
function makeAudio() {
  if (audio) return;
  try {
    audio = createAudio(); audio.resume();
    player.onStep((foot) => audio.step(foot));
    corridor.onFlicker((z) => started && audio.crackle(Math.hypot(z - player.position.y, player.position.x)));
  } catch (e) { console.warn('Audio indisponible', e); }
}
// Début du jeu : dans la cabine, portes ouvertes sur le couloir
function start() {
  if (started) return; started = true; view = 'world';
  player.position.set(0, -0.62); player.setYaw(Math.PI);
  hud.classList.toggle('hidden', !showFps);
  reticle.classList.remove('hidden');
  if (STAGE >= 4) { quotaBox.style.display = 'block'; drawQuota(); }
  if (dicta) dictaBtn.style.display = 'block';
}

// ---------- Dialogue ----------
const dlg = createDialogue(ui, {
  voice: (v, ch) => audio && audio.voice(v, ch),
  paper: () => audio && audio.paper(),
  ui: () => audio && audio.ui(),
});
dlg.onSpeak((on) => henri && henri.talk(on));
let report = null;
const flow = createFlow({
  camera, corridor, cabin, exterior, dlg, post,
  getAudio: () => audio, makeAudio,
  view: (v) => { view = v; },
  startPlay: () => start(),
});

// ---------- Entrées ----------
let showFps = true, scan = settings.scanlines;
addEventListener('keydown', (e) => {
  if (e.code === 'Tab') e.preventDefault();
  if (!started) { if (!e.repeat) flow.key(e.code); e.preventDefault(); return; }
  if (report) { report.key(e.code); return; }
  if (dlg.open) { if (!e.repeat) dlg.key(e.code); e.preventDefault(); return; }
  if (e.code === 'KeyP') { showFps = !showFps; hud.classList.toggle('hidden', !showFps); }
  if (e.code === 'KeyC') { scan = !scan; post.setScanlines(scan); }
  if (e.code === 'Tab' && !e.repeat) toggleDicta();
  if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) { e.preventDefault(); act(); }
});
addEventListener('pointerdown', (e) => {
  if (!started) { flow.tap(e.target); return; }
  if (report) { report.tap(); return; }
  if (dlg.open) { dlg.tap(e.target); return; }
  e.preventDefault(); act(); // clic souris / trackpad ou toucher de l'écran
});
dictaBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (started && !dlg.open && !report) toggleDicta(); });

function toggleDicta() {
  if (!dicta || (vm && vm.busy)) return;
  dicta.toggle();
  dictaBtn.classList.toggle('on', dicta.on);
  if (audio) audio.dictaClick();
  target = null; refreshLabel();
}

// ---------- Visée verticale assistée ----------
// Les contrôles sont au clavier (pas de vue haut/bas) : on balaie quelques angles vers le bas et vers le haut,
// et si une cible est devant, la caméra s'incline doucement vers elle. R / F : visée manuelle.
const PITCHES = [0];
for (let p = -0.05; p >= -0.9; p -= 0.05) PITCHES.push(+p.toFixed(2));
PITCHES.push(0.05, 0.1, 0.15);
const look = { up: false, down: false, manual: false };
addEventListener('keydown', (e) => { if (e.code === 'KeyR') look.up = true; if (e.code === 'KeyF') look.down = true; });
addEventListener('keyup', (e) => { if (e.code === 'KeyR') look.up = false; if (e.code === 'KeyF') look.down = false; });
const REST_PITCH = -0.06;
let pitch = REST_PITCH;
const sweepRay = new THREE.Raycaster(); sweepRay.far = REACH + 0.3;
const eye = new THREE.Vector3(), dir = new THREE.Vector3();
const dictaOn = () => !!(dicta && dicta.on);

function aimList() {
  const list = [...apt.occluders, ...corridor.occluders];
  // tampon : les objets ; dictaphone : Henri et les papiers (les objets ne sont plus visés)
  if (!dictaOn()) list.push(...apt.items.filter((i) => !i.gone).map((i) => i.hitbox));
  if (!corridor.door402.isOpen()) list.push(corridor.door402.hit);
  if (STAGE >= 6 && player.position.y > 0.9) list.push(corridor.elevHit); // pas depuis l'intérieur de la cabine
  if (henri) list.push(henri.hit);
  if (papers) list.push(papers.hit);
  return list;
}
let sweepHit = null;
function sweepPitch(list) {
  const yaw = player.yaw;
  eye.copy(camera.position);
  let best = null;
  for (const p of PITCHES) {
    dir.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p));
    sweepRay.set(eye, dir);
    const h = sweepRay.intersectObjects(list, false)[0];
    if (h && h.distance <= REACH && h.object.userData.kind) {
      if (target && target.obj === h.object) { sweepHit = h.object; return p; } // pas de sautillement
      if (best === null) best = { p, o: h.object };
    }
  }
  sweepHit = best ? best.o : null;
  return best ? best.p : REST_PITCH;
}

// ---------- Visée ----------
const ray = new THREE.Raycaster(); ray.far = 6;
const center = new THREE.Vector2(0, 0);
let target = null; // { kind, obj, item? }
function updateAim(list) {
  let hit;
  if (!look.manual) hit = sweepHit ? { object: sweepHit, distance: 0 } : null;
  else { ray.setFromCamera(center, camera); hit = ray.intersectObjects(list, false)[0]; }
  let next = null;
  if (hit && hit.distance <= REACH && hit.object.userData.kind) {
    next = { kind: hit.object.userData.kind, obj: hit.object, item: hit.object.userData.item };
  }
  const changed = next?.obj !== target?.obj;
  target = next;
  if (changed) { if (target && audio) audio.aim(); refreshLabel(); }
}
function refreshLabel() {
  reticle.classList.toggle('on', !!target);
  reticle.classList.toggle('dicta', dictaOn()); label.classList.toggle('dicta', dictaOn());
  if (!target) { label.style.display = 'none'; return; }
  label.style.display = 'block';
  const hint = (s) => `\n<span class="hint">${s}</span>`;
  const k = target.kind;
  if (k === 'door') labelSpan.innerHTML = corridor.door402.label + hint(corridor.door402.hint);
  else if (k === 'elevator') labelSpan.innerHTML = ELEVATOR.label + hint('[ESPACE] TERMINER LA NUIT');
  else if (k === 'henri') labelSpan.innerHTML = 'Henri Delmas' + hint(dictaOn() ? '[ESPACE] INTERROGER' : '[TAB] SORTIR LE DICTAPHONE');
  else if (k === 'papers') labelSpan.innerHTML = 'Pile de papiers' + hint(dictaOn() ? '[ESPACE] INSPECTER' : '[TAB] SORTIR LE DICTAPHONE');
  else {
    const it = target.item;
    if (night.cancelled) labelSpan.innerHTML = it.name + hint('MANDAT ANNULÉ');
    else labelSpan.textContent = STAGE >= 4 ? `${it.name}\nESTIMATION : ${fmt(it.eur)} €` : `${it.name}\nESTIMATION : ${fmt(it.frf)} F`;
  }
}

// ---------- Action ----------
let hitstop = 0, fovPunch = 0;
function act() {
  if (night.ended) return;
  const k = target?.kind;
  if (k === 'door') { if (corridor.door402.open() && audio) audio.creak(); return; }
  if (k === 'elevator') { endNightPrompt(); return; }
  if (dictaOn()) {
    if (k === 'henri') talkHenri();
    else if (k === 'papers') inspectPapers();
    return; // le dictaphone levé ne tamponne pas
  }
  if (STAGE < 4 || !vm || vm.busy) return; // étape 3 : on regarde, on ne touche pas
  if (k === 'henri' || k === 'papers') return;
  const victim = k === 'item' ? target.item : null;
  vm.strike(() => {
    if (victim && !victim.gone && !night.cancelled) seize(victim);
    else if (audio) audio.thudEmpty(); // à vide, ou mandat annulé : le tampon ne mord plus
  });
}

// ---------- Henri (étape 5) ----------
async function talkHenri() {
  if (dlg.open) return;
  if (!night.greeted) { night.greeted = true; await dlg.say(HENRI.name, HENRI.greeting); }
  for (const it of apt.items) {
    const line = HENRI.reactive[it.id];
    if (it.gone && line && !night.saidReactive.has(it.id)) { night.saidReactive.add(it.id); await dlg.say(HENRI.name, line); }
  }
  for (;;) {
    const i = await dlg.menu('', HENRI.menu, HENRI.name);
    if (i === 3) break;
    for (const line of HENRI.answers[i]) await dlg.say(HENRI.name, line);
  }
  dlg.close();
}

async function inspectPapers() {
  if (dlg.open) return;
  outer: for (;;) {
    const i = await dlg.menu('', PAPERS.menu, 'PILE DE PAPIERS');
    if (i === 3) break;
    const doc = PAPERS.docs[i];
    await dlg.say(doc.title, doc.text, 'paper');
    if (i === 0 && STAGE >= 6 && !night.cancelled) {
      const j = await dlg.menu('', [LOOPHOLE.action, '[ RETOUR ]'], doc.title);
      if (j !== 0) continue;
      for (;;) {
        const c = await dlg.menu(LOOPHOLE.question, [...LOOPHOLE.choices.map((x) => x.label), '[ RETOUR ]'], 'DICTAPHONE');
        if (c === 3) break;
        const ch = LOOPHOLE.choices[c];
        if (!ch.ok) { await dlg.say('DICTAPHONE', ch.feedback, 'system'); continue; }
        await validateLoophole(ch.feedback);
        break outer;
      }
    }
  }
  dlg.close();
}

async function validateLoophole(feedback) {
  night.cancelled = true;
  night.seizedBeforeCancel = apt.items.filter((i) => i.gone).length;
  if (audio) audio.recBip();
  if (dicta) dicta.holdLed(1);
  quotaBox.classList.add('cancelled'); doneEl.style.display = 'none';
  quota.shown = quota.value; drawQuota();
  refreshLabel();
  await dlg.say('DICTAPHONE', feedback, 'system');
  await dlg.say('DICTAPHONE', LOOPHOLE.confirm, 'system');
  await dlg.say(HENRI.name, HENRI.final);
}

// Henri entend la géométrie disparaître, depuis la chambre (sous-titre, sans ouvrir de dialogue)
let subT = 0;
function distantLine(text) {
  subSpan.innerHTML = `<b>${HENRI.name} (chambre) :</b> ${text}`;
  sub.style.display = 'block'; subT = 5;
  if (audio) {
    audio.setVoiceVol(0.05);
    [...text].forEach((ch, i) => i % 2 === 0 && /[a-zà-ÿ]/i.test(ch) && setTimeout(() => audio.voice('henri', ch), i * 36));
    setTimeout(() => audio.setVoiceVol(0.13), text.length * 36 + 100);
  }
}

// ---------- Fin de nuit (étape 6) ----------
async function endNightPrompt() {
  if (dlg.open) return;
  const i = await dlg.menu(ELEVATOR.confirm, ['OUI', 'NON'], 'ASCENSEUR');
  dlg.close();
  if (i !== 0) return;
  night.ended = true;
  fade.style.opacity = '1';
  if (audio) { audio.elevator(); audio.setHum(0); audio.setFridge(0); audio.setTv(0); audio.setHiss(0); }
  const seized = apt.items.filter((x) => x.gone);
  const data = {
    count: seized.length, names: seized.map((x) => x.name), value: quota.value, cancelled: night.cancelled,
    verdict: night.cancelled ? (night.seizedBeforeCancel > 0 ? 'irregular' : 'warning') : (quota.value >= QUOTA_402 ? 'validated' : 'short'),
  };
  saveMeta(data);
  setTimeout(() => { report = showReport(data, audio, () => location.reload()); }, 1300);
}

// Mémoire d'une partie à l'autre (servira à l'étape 9) : on garde l'historique des nuits.
function saveMeta(data) {
  try {
    const meta = JSON.parse(localStorage.getItem('repo98-meta') || '{"nights":[]}');
    meta.nights.push({ at: Date.now(), verdict: data.verdict, seized: apt.items.filter((x) => x.gone).map((x) => x.id), value: data.value, cancelled: data.cancelled });
    localStorage.setItem('repo98-meta', JSON.stringify(meta));
  } catch (e) { /* stockage indisponible : la nuit reste jouable */ }
}

// ---------- Saisie (étape 4) ----------
const effects = [];
const stampMat = () => { const m = ps1Material(A.stamp, { emissive: 1, zone: 99 }); m.depthTest = false; m.transparent = true; return m; };

function seize(it) {
  it.gone = true;
  hitstop = 0.035;           // gel de 35 ms
  fovPunch = -1.8;           // à-coup de caméra
  if (audio) audio.seize();
  if (it.collider) it.collider.off = true;
  apt.lightOff(it.id);

  const c = it.bounds.getCenter(new THREE.Vector3());
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), stampMat());
  mark.position.copy(c); mark.renderOrder = 10; scene.add(mark);

  const mats = [];
  it.group.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => mats.push(m)); });
  const sz = it.bounds.getSize(new THREE.Vector3());
  const dm = ps1Material(A.dust, { zone: 1, ambient: mats[0]?.uniforms.uAmbient.value.getHex(), ao: 0 });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dm);
  if (it.wall) { decal.scale.set(sz.x * 0.85, sz.y * 0.85, 1); decal.position.set(c.x, c.y, it.bounds.min.z + 0.004); }
  else { decal.rotation.x = -Math.PI / 2; decal.scale.set(Math.max(0.12, sz.x * 0.9), Math.max(0.12, sz.z * 0.9), 1); decal.position.set(c.x, it.bounds.min.y + 0.004, c.z); }
  decal.visible = false; scene.add(decal);
  it.decal = decal;

  effects.push({ t: 0, it, mark, mats, decal, baseX: it.group.position.x });

  if (it.id === 'obj_02_vcr') { // la télé posée dessus retombe
    const tv = apt.items.find((i) => i.id === 'obj_01_tv');
    if (tv && !tv.gone) { tv.group.position.y -= 0.08; tv.hitbox.position.y -= 0.08; tv.bounds.translate(new THREE.Vector3(0, -0.08, 0)); }
    else if (tv?.decal) tv.decal.position.y -= 0.08;
  }

  quota.value += it.eur;
  deltaEl.textContent = `+${fmt(it.eur)} €`;
  deltaEl.classList.remove('show'); void deltaEl.offsetWidth; deltaEl.classList.add('show');

  if (henri && HENRI.distant[it.id]) setTimeout(() => distantLine(HENRI.distant[it.id]), 700);
}

function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i]; e.t += dt * 1000;
    const g = e.it.group;
    if (e.t < 180) {
      const k = e.t / 180, ease = k * k;
      g.scale.y = Math.max(0.001, 1 - ease);
      g.scale.x = 1 + 0.35 * Math.sin(k * Math.PI);
      g.position.x = e.baseX + (Math.random() - 0.5) * 0.03 * (1 - k);
      const frame = Math.floor(e.t / 33);
      for (const m of e.mats) {
        m.uniforms.uFlashOn.value = frame < 2 ? 1 : 0;
        m.uniforms.uFlash.value.setHex(frame % 2 ? 0xffffff : 0xd92b2b);
      }
    } else if (g.parent) {
      g.removeFromParent();
      e.it.hitbox.removeFromParent();
      e.decal.visible = true;
    }
    e.mark.quaternion.copy(camera.quaternion);
    e.mark.material.uniforms.uDissolve.value = Math.max(0, (e.t - 90) / 150);
    if (e.t >= 240) { e.mark.removeFromParent(); if (!e.it.group.parent) effects.splice(i, 1); }
  }
  if (quota.shown !== quota.value) {
    quota.shown = Math.min(quota.value, quota.shown + Math.max(1, (quota.value - quota.shown) * dt * 10));
    if (quota.value - quota.shown < 0.5) quota.shown = quota.value;
    drawQuota();
  }
  if (!quota.done && !night.cancelled && quota.shown >= QUOTA_402) {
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
  const frozen = dlg.open || night.ended; // pendant un dialogue, on ne bouge plus

  if (started) {
    const list = aimList();
    if (look.up || look.down) {
      look.manual = true;
      pitch = Math.max(-1.0, Math.min(0.5, pitch + ((look.up ? 1 : 0) - (look.down ? 1 : 0)) * 1.4 * dt));
    } else if (look.manual && (player.state.speed > 0.2 || Math.abs(player.state.turn) > 0.3)) look.manual = false;
    if (dt > 0 && !look.manual && !frozen) { const want = sweepPitch(list); pitch += (want - pitch) * Math.min(1, dt * 9); }
    player.setPitch(pitch);
    player.update(frozen ? 0 : dt);
    if (!frozen) updateAim(list);
    // une fois sorti, les portes de la cabine se referment derrière soi
    if (!cabinDoorsClosed && player.position.y > 1.0) {
      cabinDoorsClosed = true; corridor.elevDoor.off = false;
      const t0 = performance.now();
      const close = () => { const k = Math.min(1, (performance.now() - t0) / 1100); cabin.open = 1 - k; if (k < 1) requestAnimationFrame(close); };
      close(); if (audio) audio.doors();
    }
  } else if (flow.phase === 'title' || flow.phase === 'boot' || flow.phase === 'power') flow.titleCamera(camera, elapsed);
  else if (view === 'cabin') { camera.position.set(0.12, 1.56, -1.18); camera.rotation.set(0.05, Math.PI + 0.12, 0, 'YXZ'); cabin.jolt(camera); }
  world.update(dt);
  if (view === 'exterior') exterior.update(rdt);
  updateEffects(dt);
  dlg.update(rdt);
  document.body.classList.toggle('talking', dlg.open);
  if (subT > 0) { subT -= rdt; if (subT <= 0) sub.style.display = 'none'; }

  if (fovPunch !== 0) {
    fovPunch += (0 - fovPunch) * Math.min(1, dt * 1000 / 110 * 2.2);
    if (Math.abs(fovPunch) < 0.02) fovPunch = 0;
    camera.fov = FOV + fovPunch; camera.updateProjectionMatrix();
  }

  if (vm) {
    const amb = inApt() ? 0x7a6c60 : 0x76887a; // main pâle, verdâtre sous les néons
    vm.setAmbient(amb);
    vm.update(rdt, target?.kind === 'item' && !dictaOn() && !night.cancelled, player.state, hitstop > 0);
    if (dicta) { dicta.setAmbient(amb); dicta.update(rdt, dlg.open, player.state); }
  }

  if (audio && !night.ended) {
    let best = 99;
    for (const n of corridor.neons) if (n.mode !== 'dead') best = Math.min(best, Math.hypot(n.z - player.position.y, player.position.x) / (n.level > 0.5 ? 1 : 2));
    audio.setHum(Math.max(0, 1 - best / 4));
    const fr = Math.hypot(player.position.x - (4.33 + OX), player.position.y - (-2.87 + OZ));
    audio.setFridge(corridor.door402.isOpen() ? Math.max(0, 1 - fr / 4) : 0);
    const tv = apt.items.find((i) => i.id === 'obj_01_tv');
    const tvD = Math.hypot(player.position.x - (5.25 + OX), player.position.y - (-0.2 + OZ));
    audio.setTv(corridor.door402.isOpen() && tv && !tv.gone ? Math.max(0, 1 - tvD / 5) : 0);
    audio.setHiss(dictaOn() ? 1 : 0);
  }

  if (view === 'exterior') {
    const f = shared.uFog.value.clone(); shared.uFog.value.set(30, 110); shared.uFogColor.value.setHex(0x0a120e);
    post.render(exterior.scene, exterior.camera, elapsed, null);
    shared.uFog.value.copy(f); shared.uFogColor.value.setHex(0x0b0d0c);
  } else if (view === 'black') { renderer.setClearColor(0x000000); renderer.clear(); renderer.setClearColor(0x0b0d0c); }
  else post.render(scene, camera, elapsed, vm && started && !night.ended ? vm : null);

  frames++; fpsT += rdt;
  if (fpsT >= 0.5) { hud.textContent = Math.round(frames / fpsT) + ' fps'; frames = 0; fpsT = 0; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Accès pour les tests automatiques
window.__game = { flow, cabin, get view() { return view; }, scene, camera, player, corridor, apt, quota, night, act, vm, dicta, dlg, toggleDicta, get target() { return target; }, get report() { return report; } };
