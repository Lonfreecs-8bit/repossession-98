// Textures procédurales basse résolution (bible §2, §3, §4), peintes au pixel sur un canvas.
// Filtrage au plus proche, pas de mipmaps, 128 px max (64 px pour les petits objets).
import * as THREE from 'three';

let seed = 1998;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const pick = (a) => a[Math.floor(rnd() * a.length)];

export function canvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  return [c, g];
}

export function toTexture(c, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}

// Bruit "photographique" : variations de teinte pixel par pixel.
export function grime(g, w, h, amount, alpha = 0.18) {
  for (let i = 0; i < w * h * amount; i++) {
    const v = Math.floor(rnd() * 60);
    g.fillStyle = `rgba(${v},${v},${v - 5},${alpha * rnd()})`;
    g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1 + Math.floor(rnd() * 2), 1);
  }
}

export function blot(g, x, y, r, color, alpha) {
  for (let i = 0; i < r * r * 2; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
    g.fillStyle = color; g.globalAlpha = alpha * (1 - d / r);
    g.fillRect(Math.floor(x + Math.cos(a) * d), Math.floor(y + Math.sin(a) * d), 1, 1);
  }
  g.globalAlpha = 1;
}

// Linoléum 1974 : motif géométrique terne + traînée centrale usée. Une tuile = 1,85 m x 1,85 m.
function floor() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#4A463B'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) for (let x = 0; x < 128; x += 16) {
    g.fillStyle = ((x + y) / 16) % 2 ? '#524D41' : '#433F35';
    g.fillRect(x + 2, y + 2, 12, 12);
    g.fillStyle = '#3A372E'; g.fillRect(x + 7, y + 4, 2, 8); g.fillRect(x + 4, y + 7, 8, 2);
  }
  // traînée centrale (le passage est au centre de la texture en x)
  for (let x = 0; x < 128; x++) {
    const d = Math.abs(x - 64) / 30;
    if (d < 1) { g.fillStyle = `rgba(46,45,42,${0.75 * (1 - d * d)})`; g.fillRect(x, 0, 1, 128); }
  }
  for (let i = 0; i < 14; i++) { // rayures de meubles traînés
    g.fillStyle = 'rgba(15,15,12,0.6)';
    const x = Math.floor(rnd() * 128), y = Math.floor(rnd() * 128), l = 8 + rnd() * 30;
    for (let k = 0; k < l; k++) g.fillRect(x + Math.floor(k * 0.3), (y + k) % 128, 1, 1);
  }
  for (let i = 0; i < 6; i++) blot(g, pick([4, 8, 120, 124]), rnd() * 128, 8, '#2B2820', 0.5); // humidité plinthes
  grime(g, 128, 128, 0.5);
  return toTexture(c);
}

// Soubassement vert administratif (1,20 m) avec bande caoutchouc à 0,90 m et écailles.
function wallLower() {
  const [c, g] = canvas(128, 64);
  g.fillStyle = '#3B4A42'; g.fillRect(0, 0, 128, 64);
  grime(g, 128, 64, 0.6, 0.22);
  for (let i = 0; i < 18; i++) { // écailles révélant le béton
    const x = rnd() * 128, y = 20 + rnd() * 40, w = 2 + rnd() * 6, h = 1 + rnd() * 3;
    g.fillStyle = '#6B6A65'; g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    g.fillStyle = '#2F3B35'; g.fillRect(Math.floor(x), Math.floor(y + h), Math.floor(w), 1);
  }
  // bande caoutchouc noire à 0,90 m (texture = 1,20 m de haut, origine en bas -> y = 64 - 0.9/1.2*64)
  g.fillStyle = '#141414'; g.fillRect(0, 14, 128, 4);
  g.fillStyle = '#262626'; g.fillRect(0, 14, 128, 1);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(10,10,10,0.7)'; g.fillRect(Math.floor(rnd() * 128), 40 + Math.floor(rnd() * 10), 6 + Math.floor(rnd() * 10), 1); } // coups de chariots
  g.fillStyle = '#2A2F2B'; g.fillRect(0, 0, 128, 1); // filet de séparation
  g.fillStyle = '#1E2420'; g.fillRect(0, 60, 128, 4); // plinthe
  return toTexture(c);
}

// Crépi jauni par la nicotine, auréoles brunes près du plafond, goulotte électrique.
function wallUpper() {
  const [c, g] = canvas(128, 64);
  g.fillStyle = '#7D7563'; g.fillRect(0, 0, 128, 64);
  for (let i = 0; i < 2600; i++) { // grain du crépi
    const v = rnd() > 0.5 ? 'rgba(140,130,106,0.5)' : 'rgba(90,84,70,0.5)';
    g.fillStyle = v; g.fillRect(Math.floor(rnd() * 128), Math.floor(rnd() * 64), 1, 1);
  }
  for (let i = 0; i < 4; i++) blot(g, rnd() * 128, rnd() * 10, 10 + rnd() * 8, '#5A4630', 0.55);
  g.fillStyle = '#B5AA86'; g.fillRect(0, 8, 128, 3);   // goulotte plastique jaunie
  g.fillStyle = '#8F8566'; g.fillRect(0, 10, 128, 1);
  return toTexture(c);
}

// Dalles acoustiques 60 cm, certaines manquantes (trou noir + tuyau rouillé), infiltrations.
function ceiling() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#524F48'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 32) for (let x = 0; x < 128; x += 32) {
    g.fillStyle = '#5E5A52'; g.fillRect(x + 1, y + 1, 30, 30);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(40,38,34,0.6)'; g.fillRect(x + 1 + Math.floor(rnd() * 30), y + 1 + Math.floor(rnd() * 30), 1, 1); }
    g.fillStyle = '#3A3833'; g.fillRect(x, y, 32, 1); g.fillRect(x, y, 1, 32);
  }
  g.fillStyle = '#0B0D0C'; g.fillRect(65, 33, 30, 30); // dalle manquante
  g.fillStyle = '#592E22'; g.fillRect(65, 44, 30, 4); g.fillStyle = '#3B1E16'; g.fillRect(65, 47, 30, 1);
  blot(g, 20, 90, 14, '#3D2E1E', 0.6); blot(g, 100, 110, 9, '#3D2E1E', 0.5);
  return toTexture(c);
}

// Porte d'appartement : bois plaqué sombre, numéro en laiton de travers, judas, verrou ajouté.
function door(number, variant) {
  const [c, g] = canvas(64, 128);
  g.fillStyle = '#3A2A1E'; g.fillRect(0, 0, 64, 128);
  for (let x = 0; x < 64; x++) { g.fillStyle = `rgba(20,12,6,${0.15 + 0.2 * rnd()})`; g.fillRect(x, 0, 1, 128); }
  g.fillStyle = '#1F1610'; g.fillRect(0, 0, 64, 2); g.fillRect(0, 0, 2, 128); g.fillRect(62, 0, 2, 128);
  g.fillStyle = '#2E2118'; g.fillRect(8, 10, 48, 46); g.fillRect(8, 66, 48, 54); // panneaux
  g.fillStyle = '#45332A'; g.fillRect(9, 11, 46, 1); g.fillRect(9, 67, 46, 1);
  // numéro en laiton, de travers
  g.save(); g.translate(32, 26); g.rotate(-0.12);
  g.fillStyle = '#A88A3C'; g.font = 'bold 11px monospace'; g.textAlign = 'center';
  g.fillText(String(number), 0, 4); g.restore();
  g.fillStyle = '#6E6A60'; g.fillRect(30, 38, 4, 4); g.fillStyle = '#111'; g.fillRect(31, 39, 2, 2); // judas
  g.fillStyle = '#8C8778'; g.fillRect(50, 62, 8, 3); g.fillRect(52, 66, 4, 6);                       // poignée
  g.fillStyle = '#A8A396'; g.fillRect(50, 52, 6, 5);                                                   // verrou ajouté
  g.fillStyle = 'rgba(70,60,40,0.5)'; g.fillRect(46, 58, 14, 16);                                      // traces de doigts gras
  if (variant === 'avis') { // avis d'impayé jaune scotché
    g.fillStyle = '#D1C284'; g.fillRect(16, 72, 26, 32);
    g.fillStyle = '#B8251E'; g.fillRect(18, 75, 22, 3);
    g.fillStyle = '#6B6248'; for (let y = 81; y < 100; y += 3) g.fillRect(18, y, 14 + Math.floor(rnd() * 8), 1);
    g.fillStyle = 'rgba(230,230,210,0.7)'; g.fillRect(24, 70, 10, 3);
  }
  if (variant === 'scotch') { // serrure fracturée réparée au ruban adhésif
    g.fillStyle = '#7A6A4A'; g.fillRect(44, 56, 18, 4); g.fillRect(48, 70, 16, 4);
    g.fillStyle = '#2A1E14'; g.fillRect(55, 60, 3, 9);
  }
  return toTexture(c, false);
}

// Portes d'ascenseur gris-bleu rayées + cadran d'étage à ampoule orange sur le 4.
function elevator() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#4E4D47'; g.fillRect(0, 0, 128, 128); // encadrement béton
  g.fillStyle = '#364047'; g.fillRect(24, 26, 80, 102);
  g.fillStyle = '#1B2024'; g.fillRect(63, 26, 2, 102);
  for (let i = 0; i < 26; i++) { // graffitis au couteau
    g.fillStyle = 'rgba(150,160,165,0.55)';
    let x = 28 + rnd() * 70, y = 40 + rnd() * 80;
    for (let k = 0; k < 6 + rnd() * 10; k++) { x += rnd() * 2 - 0.5; y += rnd() * 2 - 1; g.fillRect(Math.floor(x), Math.floor(y), 1, 1); }
  }
  g.fillStyle = '#1E1E1C'; g.fillRect(36, 6, 56, 14); // cadran
  for (let i = 0; i < 7; i++) {
    g.fillStyle = i === 4 ? '#E07A1E' : '#3A3226'; g.fillRect(40 + i * 7, 10, 5, 6);
  }
  g.fillStyle = '#2A2A26'; g.fillRect(110, 66, 8, 16); g.fillStyle = '#5A1A14'; g.fillRect(112, 70, 4, 4); // bouton
  return toTexture(c, false);
}

// Porte coupe-feu : barre anti-panique rouillée, vitre armée opaque.
function fireDoor() {
  const [c, g] = canvas(64, 128);
  g.fillStyle = '#5C5B52'; g.fillRect(0, 0, 64, 128);
  grime(g, 64, 128, 0.8, 0.25);
  g.fillStyle = '#0F1211'; g.fillRect(16, 16, 32, 38); // vitre noire (escalier)
  g.fillStyle = 'rgba(150,160,150,0.35)';
  for (let k = 16; k < 48; k += 5) { g.fillRect(k, 16, 1, 38); }
  for (let k = 16; k < 54; k += 5) { g.fillRect(16, k, 32, 1); }
  g.fillStyle = '#592E22'; g.fillRect(6, 68, 52, 5); g.fillStyle = '#7A4030'; g.fillRect(6, 68, 52, 1);
  g.fillStyle = '#3A3A34'; g.fillRect(6, 66, 4, 9); g.fillRect(54, 66, 4, 9);
  return toTexture(c, false);
}

function exitSign() {
  const [c, g] = canvas(64, 32);
  g.fillStyle = '#5A0E0A'; g.fillRect(0, 0, 64, 32);
  g.fillStyle = '#C4221B'; g.fillRect(2, 2, 60, 28);
  g.fillStyle = '#F2D8C8'; g.font = 'bold 13px monospace'; g.textAlign = 'center'; g.fillText('SORTIE', 32, 21);
  g.fillStyle = 'rgba(30,0,0,0.6)'; g.fillRect(40, 2, 1, 14); g.fillRect(41, 15, 6, 1); // fêlure
  return toTexture(c, false);
}

// Tableau de liège sous plexiglas jauni avec feuilles A4.
function noticeBoard() {
  const [c, g] = canvas(128, 64);
  g.fillStyle = '#2E2A22'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#8A6A44'; g.fillRect(4, 4, 120, 56);
  for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(60,40,20,0.5)'; g.fillRect(4 + Math.floor(rnd() * 120), 4 + Math.floor(rnd() * 56), 1, 1); }
  const sheets = [[10, 8, 30, 40, '#D8D2BE'], [46, 10, 26, 34, '#D1C284'], [78, 6, 30, 42, '#D8D2BE'], [104, 30, 16, 22, '#CFC8A8']];
  for (const [x, y, w, h, col] of sheets) {
    g.fillStyle = col; g.fillRect(x, y, w, h);
    g.fillStyle = '#5E5A4C'; for (let ly = y + 5; ly < y + h - 3; ly += 3) g.fillRect(x + 2, ly, Math.floor(w * (0.5 + rnd() * 0.4)), 1);
    g.fillStyle = '#B8251E'; g.fillRect(x + Math.floor(w / 2), y + 1, 2, 2);
  }
  g.fillStyle = 'rgba(209,194,132,0.18)'; g.fillRect(4, 4, 120, 56); // plexi jauni
  g.fillStyle = 'rgba(255,255,230,0.25)'; g.fillRect(20, 6, 1, 50); g.fillRect(90, 10, 1, 44); // rayures
  return toTexture(c, false);
}

// Placard technique entrebâillé : disjoncteurs 1980, fils, diode rouge.
function meter() {
  const [c, g] = canvas(64, 128);
  g.fillStyle = '#3F4A40'; g.fillRect(0, 0, 64, 128);
  grime(g, 64, 128, 0.6, 0.25);
  g.fillStyle = '#0E0F0E'; g.fillRect(40, 6, 20, 116);        // entrebâillement sombre
  g.fillStyle = '#C8C2AE'; for (let y = 20; y < 70; y += 10) g.fillRect(44, y, 10, 6); // disjoncteurs
  g.fillStyle = '#E02018'; g.fillRect(56, 14, 2, 2);          // diode rouge
  g.fillStyle = '#9EE04A'; g.fillRect(46, 80, 2, 2);          // voyant vert acide
  g.fillStyle = '#6A4A20'; for (let k = 0; k < 6; k++) g.fillRect(42 + k * 3, 72 + k * 4, 1, 30); // fils
  g.fillStyle = '#2A332B'; g.fillRect(36, 60, 4, 8);           // poignée
  return toTexture(c, false);
}

export function plain(hex, w = 16, h = 16, noise = 0.4) {
  const [c, g] = canvas(w, h);
  g.fillStyle = hex; g.fillRect(0, 0, w, h); grime(g, w, h, noise, 0.3);
  return toTexture(c);
}

// Néon sous grille : allumé / mort (verre noirci aux extrémités).
function neon(dead) {
  const [c, g] = canvas(32, 8);
  g.fillStyle = '#2A2C2A'; g.fillRect(0, 0, 32, 8);
  g.fillStyle = dead ? '#3A3C38' : '#FFFFFF'; g.fillRect(2, 2, 28, 4);
  if (dead) { g.fillStyle = '#121312'; g.fillRect(2, 2, 5, 4); g.fillRect(25, 2, 5, 4); }
  g.fillStyle = '#1A1B1A'; for (let x = 4; x < 30; x += 5) g.fillRect(x, 0, 1, 8); // grille
  return toTexture(c, false);
}

// Fuite de lumière sous une porte (dégradé sur noir, utilisée en additif).
function lightLeak(hex) {
  const [c, g] = canvas(32, 16);
  const col = new THREE.Color(hex);
  for (let y = 0; y < 16; y++) {
    const k = Math.pow(1 - y / 16, 2.2);
    g.fillStyle = `rgb(${col.r * 255 * k},${col.g * 255 * k},${col.b * 255 * k})`; g.fillRect(0, y, 32, 1);
  }
  return toTexture(c, false);
}

// Plante morte : feuilles marron recroquevillées (découpe alpha).
function deadPlant() {
  const [c, g] = canvas(32, 32);
  for (let i = 0; i < 26; i++) {
    const x = 16 + (rnd() - 0.5) * 22, y = 4 + rnd() * 24;
    g.fillStyle = pick(['#5A3E22', '#6E4C28', '#43301C', '#7A5A30']);
    g.fillRect(Math.floor(x), Math.floor(y), 2 + Math.floor(rnd() * 3), 1 + Math.floor(rnd() * 2));
  }
  g.fillStyle = '#3A2A18'; g.fillRect(15, 10, 2, 22);
  return toTexture(c, false);
}

function crt() {
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#3E3C36'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#1A1C1C'; g.fillRect(6, 6, 44, 36);
  g.fillStyle = '#2E3433'; g.fillRect(8, 8, 40, 32);
  g.fillStyle = 'rgba(181,201,184,0.35)'; g.fillRect(14, 10, 18, 3); // faux reflet de néon
  g.fillStyle = '#0B0D0C'; g.fillRect(20, 22, 1, 12); g.fillRect(21, 30, 8, 1); // fêlure
  g.fillStyle = '#2A2824'; for (let y = 10; y < 40; y += 3) g.fillRect(54, y, 6, 1);
  return toTexture(c, false);
}

function ashtray() {
  const [c, g] = canvas(32, 32);
  g.fillStyle = '#8A8C88'; g.fillRect(0, 0, 32, 32);
  for (let i = 0; i < 40; i++) { g.fillStyle = '#592E22'; g.fillRect(Math.floor(rnd() * 32), Math.floor(rnd() * 32), 1, 1); }
  g.fillStyle = '#6E6C66'; g.fillRect(2, 2, 28, 6);
  g.fillStyle = '#E8E2D0'; for (let i = 0; i < 6; i++) g.fillRect(5 + i * 4, 3, 2, 3); // mégots
  return toTexture(c, false);
}

export function buildTextures() {
  return {
    floor: floor(), wallLower: wallLower(), wallUpper: wallUpper(), ceiling: ceiling(),
    door: door, elevator: elevator(), fireDoor: fireDoor(), exitSign: exitSign(),
    notice: noticeBoard(), meter: meter(), crt: crt(), ashtray: ashtray(),
    neonOn: neon(false), neonDead: neon(true),
    leakWarm: lightLeak('#E0A95C'), leakTv: lightLeak('#7CA4C4'),
    jamb: plain('#4E5A50', 16, 16, 0.5), threshold: plain('#7A7C78', 16, 8, 0.9),
    neonCase: (() => { const [c, g] = canvas(32, 16); g.fillStyle = '#5A5E5C'; g.fillRect(0, 0, 32, 16); grime(g, 32, 16, 0.8, 0.3); g.fillStyle = '#3A3E3C'; g.fillRect(0, 14, 32, 2); return toTexture(c); })(),
    neonCage: (() => { const [c, g] = canvas(64, 8); for (let x = 0; x < 64; x += 5) { g.fillStyle = '#2A2C2A'; g.fillRect(x, 0, 1, 8); } g.fillRect(0, 0, 64, 1); g.fillRect(0, 7, 64, 1); return toTexture(c, false); })(),
    tubeOn: (() => { const [c, g] = canvas(64, 4); g.fillStyle = '#F2F6EE'; g.fillRect(0, 0, 64, 4); g.fillStyle = '#3A3C38'; g.fillRect(0, 0, 4, 4); g.fillRect(60, 0, 4, 4); g.fillStyle = '#8A8E86'; g.fillRect(4, 0, 3, 4); g.fillRect(57, 0, 3, 4); return toTexture(c, false); })(),
    tubeDead: (() => { const [c, g] = canvas(64, 4); g.fillStyle = '#4A4C48'; g.fillRect(0, 0, 64, 4); g.fillStyle = '#121312'; g.fillRect(0, 0, 10, 4); g.fillRect(54, 0, 10, 4); return toTexture(c, false); })(),
    plant: deadPlant(),
    concrete: plain('#4E4D47', 32, 32), trash: plain('#141516', 16, 16, 0.2),
    pot: plain('#5A4A3A'), shoe: plain('#2A2420'), frame: plain('#2E2A26'),
    dirt: plain('#3A2E22'),
  };
}
