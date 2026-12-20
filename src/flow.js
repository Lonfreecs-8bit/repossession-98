// Enchaînement d'ouverture (bible « Écran d'accueil & cinématiques ») :
// allumage du terminal → démarrage BIOS 6 s → écran titre 3D vivant → introduction de la nuit 1 → jeu.
import * as THREE from 'three';
import { shared, settings } from './ps1.js';
import { readMeta, writeMeta, totalSeized } from './meta.js';

const $ = (id) => document.getElementById(id);
const wait = (ms, skip) => new Promise((r) => { const t = setTimeout(r, ms); if (skip) skip.push(() => { clearTimeout(t); r(); }); });

export function createFlow(g) {
  // g : { camera, corridor, cabin, exterior, dlg, getAudio, makeAudio, startPlay(fromIntro), post }
  const meta = readMeta();
  const seizedBefore = totalSeized(meta);
  let phase = 'power';
  let menuSel = 0, items = [];
  let skipFns = [];
  const skip = () => { const f = skipFns; skipFns = []; f.forEach((x) => x()); };

  // ---------- Écran titre méta-réactif : plus on a saisi, plus le hall se vide et se dégrade ----------
  const level = seizedBefore === 0 ? 0 : seizedBefore < 7 ? 1 : seizedBefore < 13 ? 2 : 3;
  const saved = { fog: shared.uFog.value.clone(), jitter: shared.uJitter.value };
  function applyTitleDecay(on) {
    const P = g.corridor.props;
    const hide = (arr, h) => arr.forEach((m) => { m.visible = !h; });
    hide(P.tv, on && level >= 1); hide(P.ash, on && level >= 1);
    hide(P.notice, on && level >= 2); hide(P.plant, on && level >= 3); hide(P.trash, on && level >= 3);
    if (on) {
      const fog = [[6.5, 16], [6, 13], [4.5, 10], [3, 7]][level];
      shared.uFog.value.set(fog[0], fog[1]);
      shared.uJitter.value = [settings.jitter, 0.75, 0.95, 1.3][level];
      if (level >= 2) g.corridor.setNeon(0, level >= 3 ? 'dead' : 'flicker');
    } else {
      shared.uFog.value.copy(saved.fog); shared.uJitter.value = saved.jitter;
      g.corridor.setNeon(0, 'stable');
    }
  }

  // ---------- Allumage ----------
  function power() {
    if (phase !== 'power') return;
    g.makeAudio();
    $('power').classList.add('hidden');
    boot();
  }

  async function boot() {
    phase = 'boot';
    const el = $('boot'), pre = el.querySelector('pre');
    el.classList.remove('hidden'); pre.textContent = '';
    const a = g.getAudio(); if (a) a.crtOn();
    let cursor = true; const blink = setInterval(() => { cursor = !cursor; render(); }, 280);
    let text = '';
    const render = () => { pre.textContent = text + (cursor ? '█' : ' '); };
    render();
    await wait(2000, skipFns);
    const lines = [
      'ÉTUDE DE SAISIE NOCTURNE — TERMINAL v1.98',
      'COPYRIGHT (C) 1974-1998 MINISTÈRE DU RECOUVREMENT',
      '',
      'TEST MÉMOIRE ......... 640K',
      seizedBefore > 0 ? `MÉMOIRE ALTÉRÉE (${seizedBefore} ENTRÉE${seizedBefore > 1 ? 'S' : ''} NON EFFACÉE${seizedBefore > 1 ? 'S' : ''})` : 'MÉMOIRE VÉRIFIÉE : OK',
      'CHARGEMENT DU DOSSIER : SECTEUR B',
    ];
    for (const L of lines) { text += L + '\n'; render(); if (a && L) a.printer(L.length / 2); await wait(450, skipFns); }
    await wait(800, skipFns);
    clearInterval(blink);
    el.classList.add('hidden');
    title();
  }

  // ---------- Écran titre ----------
  function title() {
    phase = 'title';
    applyTitleDecay(true);
    const logo = document.querySelector('#tmenu .logo .w');
    // lettres d'imprimerie usées : chaque caractère légèrement décalé
    logo.innerHTML = [...'REPOSSESSION'].map((c) => `<b style="transform:translateY(${(Math.random() - 0.5) * 1.4}px);opacity:${0.8 + Math.random() * 0.2}">${c}</b>`).join('');
    items = [
      { label: 'COMMENCER LA NUIT 1', go: () => intro() },
      ...(meta.introSeen ? [{ label: "COMMENCER SANS L'INTRODUCTION", go: () => play(false) }] : []),
      { label: () => `LIGNES CRT : ${meta.crt ? 'OUI' : 'NON'}`, go: () => { meta.crt = !meta.crt; writeMeta(meta); g.post.setScanlines(meta.crt); drawMenu(); } },
    ];
    g.post.setScanlines(meta.crt);
    menuSel = 0; drawMenu();
    $('tmenu').style.display = 'block';
  }
  function drawMenu() {
    const box = document.querySelector('#tmenu .items'); box.innerHTML = '';
    items.forEach((it, i) => {
      const d = document.createElement('div'); d.className = 'it' + (i === menuSel ? ' sel' : '');
      d.textContent = typeof it.label === 'function' ? it.label() : it.label; d.dataset.i = i; box.appendChild(d);
    });
  }
  function menuKey(code) {
    const a = g.getAudio();
    if (code === 'ArrowDown' || code === 'KeyS') { menuSel = (menuSel + 1) % items.length; drawMenu(); if (a) a.dictaClick(); }
    if (code === 'ArrowUp' || code === 'KeyW') { menuSel = (menuSel - 1 + items.length) % items.length; drawMenu(); if (a) a.dictaClick(); }
    if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') choose(menuSel);
  }
  function choose(i) {
    const a = g.getAudio(); if (a) a.thudEmpty();
    items[i].go();
  }
  function leaveTitle() { $('tmenu').style.display = 'none'; applyTitleDecay(false); }

  // ---------- Introduction de la nuit 1 (45 s max) ----------
  async function intro() {
    leaveTitle();
    phase = 'intro';
    const a = g.getAudio();
    $('skip').style.display = 'block';
    $('bars').classList.add('on');
    // Plan 1 — Extérieur nuit, contre-plongée, pluie
    g.view('exterior'); if (a) a.setRain(1);
    await wait(5000, skipFns);
    if (a) a.setRain(0);
    // Plan 2 — Carton noir
    g.view('black');
    const card = $('card'), pre = card.querySelector('pre');
    card.classList.remove('hidden'); pre.textContent = '';
    for (const L of ['MARDI 3 MARS 1998 — 02:15', '', 'SECTEUR B — QUOTA EXIGÉ : 600 €']) {
      pre.textContent += L + '\n'; if (a && L) a.card(); await wait(1100, skipFns);
    }
    await wait(2500, skipFns);
    card.classList.add('hidden');
    // Plan 3 — Intérieur de l'ascenseur, vue bloquée : les portes se ferment, la cabine monte
    g.view('cabin'); g.cabin.open = 1;
    await wait(600, skipFns);
    if (a) a.doors();
    await animate(1100, (k) => { g.cabin.open = 1 - k; });
    g.cabin.shake = 1; if (a) a.setCabin(1);
    await wait(700, skipFns);
    await autoSay('HAUT-PARLEUR — SUPERVISEUR', 'Étage 4, porte 402. Dossier Delmas. Ne discutez pas, tamponnez, ramenez le quota. L\'immeuble doit être propre avant l\'aube.', 'supervisor', 1800);
    g.dlg.close();
    // Plan 4 — DING, les portes s'ouvrent sur le couloir vert, les barres s'écartent
    g.cabin.shake = 0; if (a) { a.setCabin(0); a.ding(); }
    await wait(900, skipFns);
    if (a) a.doors();
    await animate(1100, (k) => { g.cabin.open = k; });
    $('bars').classList.remove('on');
    meta.introSeen = true; writeMeta(meta);
    play(true);
  }

  function animate(ms, fn) {
    return new Promise((r) => {
      const t0 = performance.now(); let done = false;
      skipFns.push(() => { if (!done) { done = true; fn(1); r(); } });
      const step = () => { if (done) return; const k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k >= 1) { done = true; r(); } else requestAnimationFrame(step); };
      step();
    });
  }
  // Réplique qui avance seule une fois écrite (Espace la fait défiler plus vite)
  async function autoSay(who, text, voice, hold) {
    const p = g.dlg.say(who, text, voice);
    let finished = false; p.then(() => { finished = true; });
    while (!finished) {
      await new Promise((r) => setTimeout(r, 100));
      if (!g.dlg.speaking && !finished) { await wait(hold, skipFns); if (!finished) g.dlg.key('Space'); break; }
    }
    await p;
  }

  function play(fromIntro) {
    if (phase === 'play') return;
    leaveTitle();
    phase = 'play';
    $('skip').style.display = 'none'; $('bars').classList.remove('on');
    g.cabin.open = 1; g.cabin.shake = 0;
    const a = g.getAudio(); if (a) { a.setCabin(0); a.setRain(0); }
    g.startPlay(fromIntro);
  }

  return {
    get phase() { return phase; },
    key(code) {
      if (phase === 'power') { power(); return; }
      if (phase === 'boot') { skip(); return; }
      if (phase === 'title') { menuKey(code); return; }
      if (phase === 'intro') { if (g.dlg.open && g.dlg.speaking) g.dlg.key(code); else if (code === 'Space' || code === 'Enter' || code === 'Escape') skip(); }
    },
    tap(target) {
      if (phase === 'power') { power(); return; }
      if (phase === 'boot') { skip(); return; }
      if (phase === 'title') { const it = target && target.closest && target.closest('.it'); if (it) { menuSel = +it.dataset.i; drawMenu(); choose(menuSel); } return; }
      if (phase === 'intro') { if (g.dlg.open && g.dlg.speaking) g.dlg.tap(target); else skip(); }
    },
    // Caméra de l'écran titre : plan fixe désaxé, à hauteur de hanche, le couloir qui file vers le hall d'ascenseur
    titleCamera(cam, t) {
      cam.position.set(0.5 + Math.sin(t * 0.7) * 0.004, 0.95 + Math.sin(t * 1.1) * 0.003, 6.2);
      cam.lookAt(-0.12, 1.12, 0);
      cam.rotateZ(0.06);
    },
  };
}
