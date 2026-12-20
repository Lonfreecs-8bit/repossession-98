// REPOSSESSION '98 — étape 2 : se déplacer dans le couloir du 4e étage.
import * as THREE from 'three';
import { createPost, settings } from './ps1.js';
import { buildTextures } from './textures.js';
import { buildCorridor } from './corridor.js';
import { createPlayer } from './player.js';
import { createAudio } from './audio.js';

THREE.ColorManagement.enabled = false; // les couleurs hex de la bible sont utilisées telles quelles

const RES_W = 320, RES_H = 240;
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(RES_W, RES_H, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x0b0d0c);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, RES_W / RES_H, 0.05, 30); // FOV vertical 68 (bible)
const textures = buildTextures();
const world = buildCorridor(scene, textures);
const player = createPlayer(camera, world);
const post = createPost(renderer, RES_W, RES_H);

// Agrandit l'image 320x240 au maximum en gardant le 4:3, sans lissage.
function fit() {
  const s = Math.min(innerWidth / RES_W, innerHeight / RES_H);
  canvas.style.width = Math.floor(RES_W * s) + 'px';
  canvas.style.height = Math.floor(RES_H * s) + 'px';
}
addEventListener('resize', fit); fit();

// Écran titre : le premier geste débloque le son (obligatoire sur iPad).
let audio = null, started = false;
const title = document.getElementById('title');
function start() {
  if (started) return; started = true;
  title.classList.add('hidden');
  hud.classList.toggle('hidden', !showFps);
  try {
    audio = createAudio(); audio.resume();
    player.onStep((foot) => audio.step(foot));
    world.onFlicker((z) => audio.crackle(Math.abs(z - player.position.y)));
  } catch (e) { console.warn('Audio indisponible', e); }
}
addEventListener('keydown', start);
title.addEventListener('pointerdown', start);

// Réglages rapides
const hud = document.getElementById('hud');
let showFps = true, scan = settings.scanlines;
addEventListener('keydown', (e) => {
  if (e.code === 'KeyP') { showFps = !showFps; hud.classList.toggle('hidden', !showFps || !started); }
  if (e.code === 'KeyC') { scan = !scan; post.setScanlines(scan); }
});

// Boucle
let lastT = performance.now(), frames = 0, fpsT = 0, elapsed = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; elapsed += dt;
  if (started) player.update(dt);
  else { camera.position.set(0, 1.62, 1.3); camera.rotation.set(0, Math.PI, 0); }
  world.update(dt);

  if (audio) { // bourdonnement selon la distance au néon allumé le plus proche
    let best = 99;
    for (const n of world.neons) if (n.mode !== 'dead') best = Math.min(best, Math.abs(n.z - player.position.y) / (n.level > 0.5 ? 1 : 2));
    audio.setHum(Math.max(0, 1 - best / 4));
  }

  post.render(scene, camera, elapsed);

  frames++; fpsT += dt;
  if (fpsT >= 0.5) { hud.textContent = Math.round(frames / fpsT) + ' fps'; frames = 0; fpsT = 0; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Accès pour les tests automatiques
window.__game = { scene, camera, player, world, renderer };
