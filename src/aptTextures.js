// Textures de l'appartement 402 (bible étape 3) : 64 à 128 px, peintes au code, sans filtrage.
import * as THREE from 'three';
import { canvas, toTexture, grime, blot, rnd, pick, plain } from './textures.js';

const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.floor(x), Math.floor(y), Math.max(1, Math.floor(w)), Math.max(1, Math.floor(h))); };
function noisy(g, w, h, cols, n) { for (let i = 0; i < n; i++) px(g, rnd() * w, rnd() * h, 1, 1, pick(cols)); }
function text(g, s, x, y, col, size = 8, align = 'center') {
  g.fillStyle = col; g.font = `bold ${size}px monospace`; g.textAlign = align; g.fillText(s, x, y);
}

// ---------- Sols, murs, plafond ----------
function linoParquet() { // entrée : lino imitation parquet marron
  const [c, g] = canvas(64, 64);
  for (let y = 0; y < 64; y += 8) {
    const off = (y / 8) % 2 ? 0 : 24;
    for (let x = -off; x < 64; x += 48) {
      px(g, x, y, 48, 8, pick(['#5A3E28', '#614430', '#553A26']));
      px(g, x, y + 7, 48, 1, '#3A2818'); px(g, x + 47, y, 1, 8, '#3A2818');
    }
  }
  noisy(g, 64, 64, ['rgba(40,25,12,0.5)', 'rgba(120,90,60,0.25)'], 300);
  return toTexture(c);
}
function floralPaper() { // papier peint floral brun 1978 jauni, décollé
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#9A8462');
  for (let y = 0; y < 64; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < 64; x += 16) {
    px(g, x + 6, y + 3, 4, 4, '#6E4E2E'); px(g, x + 3, y + 6, 4, 4, '#6E4E2E');
    px(g, x + 9, y + 6, 4, 4, '#6E4E2E'); px(g, x + 6, y + 9, 4, 4, '#6E4E2E');
    px(g, x + 7, y + 7, 2, 2, '#C29A50'); px(g, x + 7, y + 12, 1, 4, '#5E6A3A');
  }
  for (let x = 0; x < 64; x += 8) px(g, x, 0, 1, 64, 'rgba(80,60,30,0.25)');
  grime(g, 64, 64, 0.5, 0.2);
  return toTexture(c);
}
function carpet() { // moquette rase beige tachée
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#8C7F66');
  noisy(g, 64, 64, ['#857860', '#94876C', '#7C7058', '#9A8E74'], 2400);
  blot(g, 20, 40, 7, '#5A4A34', 0.6); blot(g, 50, 12, 5, '#4A3E30', 0.5);
  return toTexture(c);
}
function kitchenTile() { // carrelage blanc fêlé
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#5E5C56');
  for (let y = 0; y < 64; y += 16) for (let x = 0; x < 64; x += 16) {
    px(g, x + 1, y + 1, 15, 15, pick(['#C9C6BA', '#C2BFB2', '#CECBBF']));
    noisy(g, 0, 0, ['#000'], 0);
  }
  for (let k = 0; k < 14; k++) px(g, 20 + k, 22 + Math.floor(k * 0.6), 1, 1, '#4A4842'); // fêlure
  grime(g, 64, 64, 0.6, 0.25);
  return toTexture(c);
}
function creamPaper() { // papier peint crème avec traces de cadres
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#B5AA8C');
  for (let x = 0; x < 64; x += 4) px(g, x, 0, 1, 64, 'rgba(150,138,110,0.35)');
  grime(g, 64, 64, 0.5, 0.2);
  return toTexture(c);
}
function frameMarks() { // décalque : rectangle plus clair d'un cadre disparu (posé sur le mur)
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#C8BEA0'); px(g, 0, 0, 32, 2, '#8A7E62'); px(g, 0, 30, 32, 2, '#9A8E70');
  px(g, 15, 0, 2, 3, '#333');
  return toTexture(c, false);
}
function laminate() { // chambre : parquet stratifié
  const [c, g] = canvas(64, 64);
  for (let x = 0; x < 64; x += 16) {
    px(g, x, 0, 16, 64, pick(['#7A5A3A', '#715334', '#7E5E3E']));
    px(g, x + 15, 0, 1, 64, '#4A341E');
    px(g, x, (x * 3) % 64, 16, 1, '#4A341E');
    for (let k = 0; k < 6; k++) px(g, x + 2 + rnd() * 12, rnd() * 64, 1, 6 + rnd() * 10, 'rgba(60,40,20,0.35)');
  }
  return toTexture(c);
}
function bluePaint() { // chambre : peinture bleu-gris passé
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#5E6674');
  noisy(g, 64, 64, ['#5A6270', '#636B79', '#566070'], 1200);
  blot(g, 50, 6, 9, '#4A4E56', 0.5);
  return toTexture(c);
}
function plaster() { // plafond plâtre taché
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#8E887A');
  noisy(g, 64, 64, ['#868072', '#948E80'], 1500);
  blot(g, 40, 30, 12, '#6A5E46', 0.5);
  return toTexture(c);
}

// ---------- Meubles ----------
function corduroy() { // velours côtelé du canapé
  const [c, g] = canvas(32, 32);
  for (let x = 0; x < 32; x++) px(g, x, 0, 1, 32, x % 3 ? '#6A4A32' : '#553A26');
  noisy(g, 32, 32, ['rgba(30,20,10,0.4)'], 120);
  return toTexture(c);
}
function formica(hex = '#B8AE8E') {
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, hex); noisy(g, 32, 32, ['rgba(80,70,50,0.3)', 'rgba(255,250,230,0.2)'], 200);
  return toTexture(c);
}
function counterTop() { // plan de travail + évier inox
  const [c, g] = canvas(128, 32);
  px(g, 0, 0, 128, 32, '#B8AE8E'); noisy(g, 128, 32, ['rgba(80,70,50,0.3)'], 400);
  px(g, 56, 6, 34, 20, '#6E7072'); px(g, 58, 8, 30, 16, '#4A4C4E'); px(g, 72, 15, 3, 3, '#1A1A1A');
  noisy(g, 128, 32, ['#2A2620'], 40); // miettes
  return toTexture(c, false);
}
function cabinetFront() {
  const [c, g] = canvas(64, 32);
  px(g, 0, 0, 64, 32, '#8E7A5A');
  for (let x = 0; x < 64; x += 16) { px(g, x, 0, 1, 32, '#4E3E28'); px(g, x + 12, 12, 2, 6, '#C8C2AE'); }
  grime(g, 64, 32, 0.6, 0.25);
  return toTexture(c);
}
function fridgeFront() {
  const [c, g] = canvas(32, 64);
  px(g, 0, 0, 32, 64, '#C8C2A8'); px(g, 0, 22, 32, 1, '#6A665A');
  px(g, 26, 8, 2, 10, '#8A867A'); px(g, 26, 28, 2, 16, '#8A867A');
  px(g, 6, 30, 8, 10, '#D1C284'); px(g, 8, 33, 5, 1, '#6B6248'); px(g, 8, 36, 4, 1, '#6B6248'); // post-it
  grime(g, 32, 64, 0.6, 0.2);
  return toTexture(c);
}
function bedSheet() { // drap froissé, lit défait
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#A8A496');
  for (let i = 0; i < 18; i++) {
    const y = rnd() * 64, x = rnd() * 40;
    px(g, x, y, 10 + rnd() * 20, 1, '#7E7A6E'); px(g, x, y + 1, 10 + rnd() * 20, 1, '#C2BEB0');
  }
  px(g, 0, 40, 64, 24, '#5A6A7A'); // couverture rabattue
  noisy(g, 64, 24, ['#4E5E6E'], 0);
  for (let i = 0; i < 10; i++) px(g, rnd() * 60, 42 + rnd() * 20, 8, 1, '#46566A');
  return toTexture(c);
}
function woodDark() {
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#4A3424');
  for (let y = 0; y < 32; y += 2) px(g, 0, y, 32, 1, `rgba(30,18,10,${0.2 + rnd() * 0.3})`);
  return toTexture(c);
}
function coats() { // porte-manteau surchargé
  const [c, g] = canvas(32, 64);
  for (let i = 0; i < 5; i++) {
    const col = pick(['#3A3E4A', '#5A4A3A', '#2E3033', '#6A5A48', '#4A3A44']);
    px(g, 4 + i * 4, 4 + i * 3, 14, 44 + rnd() * 10, col);
    px(g, 4 + i * 4, 4 + i * 3, 1, 44, 'rgba(0,0,0,0.4)');
  }
  return toTexture(c, false);
}

// ---------- Objets (64x64) ----------
function tvFront() {
  const [c, g] = canvas(64, 64);
  px(g, 0, 0, 64, 64, '#3A3A38'); px(g, 4, 4, 44, 40, '#1E1E1C'); px(g, 52, 8, 8, 2, '#222');
  for (let y = 14; y < 40; y += 3) px(g, 52, y, 8, 1, '#262624');
  px(g, 53, 46, 3, 3, '#5A1A14'); px(g, 4, 50, 56, 10, '#333331');
  return toTexture(c, false);
}
function snow(seedOff) { // neige animée 2 images
  const [c, g] = canvas(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const v = Math.floor(70 + rnd() * 150); g.fillStyle = `rgb(${v * 0.8},${v * 0.92},${v})`; g.fillRect(x, y, 1, 1);
  }
  for (let y = seedOff; y < 32; y += 7) px(g, 0, y, 32, 1, 'rgba(255,255,255,0.25)');
  return toTexture(c, false);
}
function vcrFront() {
  const [c, g] = canvas(64, 16);
  px(g, 0, 0, 64, 16, '#151515'); px(g, 4, 4, 28, 6, '#050505'); px(g, 8, 6, 20, 2, '#2A2A2A');
  px(g, 38, 4, 18, 8, '#0A140A'); text(g, '02:47', 47, 11, '#7CFF6A', 7);
  return toTexture(c, false);
}
function toasterTex() {
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#8E9294'); px(g, 4, 0, 6, 32, '#B8BCBE'); px(g, 20, 0, 3, 32, '#C8CCCE'); // faux reflets
  px(g, 2, 26, 28, 4, '#3A3C3E');
  return toTexture(c, false);
}
function toasterTop() {
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#8E9294'); px(g, 4, 8, 24, 4, '#111'); px(g, 4, 20, 24, 4, '#111');
  return toTexture(c, false);
}
function microFront() {
  const [c, g] = canvas(64, 32);
  px(g, 0, 0, 64, 32, '#C6BE9E'); px(g, 4, 4, 40, 24, '#141614'); px(g, 14, 14, 18, 6, '#2A2C2A'); // assiette
  px(g, 50, 6, 8, 8, '#6A6658'); px(g, 50, 18, 8, 8, '#6A6658'); px(g, 53, 7, 2, 4, '#333');
  noisy(g, 64, 32, ['rgba(120,90,30,0.35)'], 120); // graisse
  return toTexture(c, false);
}
function coffeeTex() {
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#C2B28E'); px(g, 6, 14, 20, 16, '#2A1E14'); px(g, 6, 22, 20, 8, '#140C06'); // verseuse + fond de café
  px(g, 24, 4, 4, 4, '#8A1E14');
  return toTexture(c, false);
}
function radioFront() {
  const [c, g] = canvas(64, 32);
  px(g, 0, 0, 64, 32, '#2A2A2C');
  for (const cx of [12, 52]) for (let y = 6; y < 28; y += 2) for (let x = cx - 9; x < cx + 9; x += 2) px(g, x, y, 1, 1, '#555');
  px(g, 24, 8, 16, 10, '#111'); px(g, 26, 10, 12, 6, '#3A3226'); // cassette
  px(g, 24, 22, 16, 4, '#8A8A80');
  return toTexture(c, false);
}
function photoTex() { // trois silhouettes floues devant une mer grise
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#6A4A2E'); px(g, 3, 3, 26, 26, '#9AA4A8'); px(g, 3, 16, 26, 13, '#6E7A80');
  for (const [x, h, col] of [[8, 14, '#5A4438'], [15, 17, '#6A3A32'], [22, 11, '#4A4E3A']]) {
    px(g, x - 2, 29 - h, 5, h, col); px(g, x - 1, 27 - h, 3, 3, '#C4A888');
  }
  return toTexture(c, false);
}
function clockFront() {
  const [c, g] = canvas(32, 16);
  px(g, 0, 0, 32, 16, '#6A4A2C'); px(g, 3, 3, 26, 10, '#140606'); text(g, '02:47', 16, 11, '#FF3A2A', 8);
  return toTexture(c, false);
}
function typewriterTex() {
  const [c, g] = canvas(64, 32);
  px(g, 0, 0, 64, 32, '#7EA494'); noisy(g, 64, 32, ['#C6C2B2', '#5E7E70'], 140); // vert d'eau écaillé
  for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) px(g, 6 + k * 5 + r * 2, 14 + r * 5, 3, 3, '#222');
  return toTexture(c, false);
}
function paperTex() {
  const [c, g] = canvas(16, 16);
  px(g, 0, 0, 16, 16, '#DCD8CA'); for (let y = 3; y < 9; y += 2) px(g, 2, y, 8 + rnd() * 4, 1, '#55524A');
  return toTexture(c, false);
}
function mirrorTex() { // surface grise mate piquée de taches noires
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#8A8E8C'); px(g, 0, 0, 32, 14, '#9A9E9C');
  noisy(g, 32, 32, ['#1A1A1A', '#2A2A28'], 60);
  return toTexture(c, false);
}
function shadeTex() { // abat-jour plissé jauni
  const [c, g] = canvas(32, 16);
  for (let x = 0; x < 32; x++) px(g, x, 0, 1, 16, x % 4 < 2 ? '#E8C878' : '#C8A858');
  return toTexture(c);
}
// Trace laissée par un objet saisi : rectangle plus propre + micro-marque d'encre rouge
function dustOutline() {
  const [c, g] = canvas(32, 32);
  px(g, 0, 0, 32, 32, '#CFC6A8'); px(g, 0, 0, 32, 1, '#7A705A'); px(g, 0, 31, 32, 1, '#7A705A');
  px(g, 0, 0, 1, 32, '#7A705A'); px(g, 31, 0, 1, 32, '#7A705A');
  px(g, 22, 22, 6, 4, '#8F1D18'); px(g, 23, 23, 4, 2, '#B8251E');
  return toTexture(c, false);
}
// Marque "SAISI" baveuse (billboard 240 ms)
function stampMark() {
  const [c, g] = canvas(64, 32);
  g.strokeStyle = '#C4221B'; g.lineWidth = 2; g.strokeRect(3, 4, 58, 24);
  text(g, 'SAISI', 32, 22, '#C4221B', 14);
  for (let i = 0; i < 90; i++) { const x = rnd() * 64, y = rnd() * 32; g.clearRect(Math.floor(x), Math.floor(y), 1, 1); } // encre baveuse
  for (let i = 0; i < 20; i++) px(g, 4 + rnd() * 56, 27 + rnd() * 3, 1, 1, '#8F1D18');
  return toTexture(c, false);
}

export function buildAptTextures() {
  return {
    linoParquet: linoParquet(), floral: floralPaper(), carpet: carpet(), tile: kitchenTile(),
    cream: creamPaper(), frameMarks: frameMarks(), laminate: laminate(), blue: bluePaint(), plaster: plaster(),
    corduroy: corduroy(), formica: formica(), formicaDark: formica('#6E6248'), counterTop: counterTop(),
    cabinet: cabinetFront(), fridge: fridgeFront(), sheet: bedSheet(), wood: woodDark(), coats: coats(),
    tvFront: tvFront(), snowA: snow(0), snowB: snow(3), vcr: vcrFront(), toaster: toasterTex(), toasterTop: toasterTop(),
    micro: microFront(), coffee: coffeeTex(), radio: radioFront(), photo: photoTex(), clock: clockFront(),
    typewriter: typewriterTex(), paper: paperTex(), mirror: mirrorTex(), shade: shadeTex(),
    dust: dustOutline(), stamp: stampMark(),
    plasticGrey: plain('#3A3A38'), black: plain('#151515', 16, 16, 0.1), chrome: plain('#8E9294'),
    beige: plain('#C2B28E'), white: plain('#C6BE9E'), metalBlack: plain('#1A1A1A', 8, 8, 0.1),
    gold: plain('#8A7434'), greenCeramic: plain('#4E7A5A'), pillow: plain('#B8B4A6'),
    pot: plain('#5A4A3A'), mattress: plain('#8E8A7E'), fakeWood: plain('#6A4A2C'),
  };
}
