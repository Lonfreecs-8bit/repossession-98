// Sons synthétisés (aucun fichier à charger) : pas sur le lino, bourdonnement des néons,
// grésillement du néon clignotant, souffle sourd de l'immeuble.
export function createAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noise.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { // bruit brun
    const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5;
  }
  const white = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const wd = white.getChannelData(0);
  for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;

  // Souffle de l'immeuble
  const room = ctx.createBufferSource(); room.buffer = noise; room.loop = true;
  const roomF = ctx.createBiquadFilter(); roomF.type = 'lowpass'; roomF.frequency.value = 180;
  const roomG = ctx.createGain(); roomG.gain.value = 0.22;
  room.connect(roomF).connect(roomG).connect(master); room.start();

  // Bourdonnement 100 Hz des néons, plus fort près d'un néon allumé
  const hum = ctx.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 100;
  const humF = ctx.createBiquadFilter(); humF.type = 'lowpass'; humF.frequency.value = 260;
  const humG = ctx.createGain(); humG.gain.value = 0;
  hum.connect(humF).connect(humG).connect(master); hum.start();

  function step(foot) {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = white;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.value = (foot ? 520 : 460) + Math.random() * 80; bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.55 + Math.random() * 0.15, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    src.connect(bp).connect(g).connect(master); src.start(t); src.stop(t + 0.15);
    // talon lourd
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.08);
    const og = ctx.createGain(); og.gain.setValueAtTime(0.25, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(og).connect(master); o.start(t); o.stop(t + 0.11);
  }

  function crackle(distance) {
    const t = ctx.currentTime;
    const vol = Math.max(0, 1 - distance / 10) * 0.35;
    if (vol <= 0.01) return;
    const src = ctx.createBufferSource(); src.buffer = white;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    src.connect(hp).connect(g).connect(master); src.start(t, Math.random() * 0.4); src.stop(t + 0.07);
  }

  function setHum(level) { humG.gain.setTargetAtTime(level * 0.03, ctx.currentTime, 0.1); }

  // Frigo qui ronronne (50 Hz) et neige de la télé : volume selon la distance
  const fridge = ctx.createOscillator(); fridge.type = 'triangle'; fridge.frequency.value = 50;
  const fridgeG = ctx.createGain(); fridgeG.gain.value = 0;
  fridge.connect(fridgeG).connect(master); fridge.start();
  const tv = ctx.createBufferSource(); tv.buffer = white; tv.loop = true;
  const tvF = ctx.createBiquadFilter(); tvF.type = 'bandpass'; tvF.frequency.value = 3200; tvF.Q.value = 0.7;
  const tvG = ctx.createGain(); tvG.gain.value = 0;
  tv.connect(tvF).connect(tvG).connect(master); tv.start();
  function setFridge(l) { fridgeG.gain.setTargetAtTime(l * 0.05, ctx.currentTime, 0.2); }
  function setTv(l) { tvG.gain.setTargetAtTime(l * 0.035, ctx.currentTime, 0.1); }

  const pitch = () => 0.95 + Math.random() * 0.11; // bible : [0.95, 1.06]

  function noiseBurst(t, dur, type, freq, q, vol, sweepTo) {
    const src = ctx.createBufferSource(); src.buffer = white;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(master); src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.02);
  }
  function tone(t, f0, f1, dur, vol, type = 'sine') {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  }

  // Grincement de porte (1,1 s)
  function creak() {
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(140, t);
    for (let k = 1; k <= 10; k++) o.frequency.linearRampToValueAtTime(120 + Math.random() * 120, t + k * 0.1);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.15);
    g.gain.linearRampToValueAtTime(0.12, t + 0.8); g.gain.linearRampToValueAtTime(0, t + 1.1);
    o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 1.15);
    noiseBurst(t + 1.0, 0.08, 'lowpass', 300, 1, 0.3); // la porte bute
  }

  // Micro-clic de visée
  function aim() { noiseBurst(ctx.currentTime, 0.015, 'highpass', 4000, 1, 0.06); }

  // Coup de tampon à vide
  function thudEmpty() { const p = pitch(), t = ctx.currentTime; tone(t, 120 * p, 55 * p, 0.05, 0.25); }

  // Saisie : coup sourd de tampon (40 ms) + fax déchiré avec bip 1200 Hz (180 ms) + cliquetis du compteur (+60 ms)
  function seize() {
    const p = pitch(), t = ctx.currentTime;
    tone(t, 110 * p, 42 * p, 0.04, 0.6); noiseBurst(t, 0.04, 'lowpass', 400 * p, 1, 0.5);
    noiseBurst(t + 0.01, 0.18, 'bandpass', 5200 * p, 1.8, 0.45, 1400 * p);
    for (let k = 0; k < 5; k++) noiseBurst(t + 0.02 + k * 0.03, 0.02, 'highpass', 3000, 1, 0.25);
    tone(t + 0.02, 1200 * p, 1200 * p, 0.09, 0.08, 'square');
    for (let k = 0; k < 4; k++) noiseBurst(t + 0.06 + k * 0.035, 0.012, 'bandpass', 2200, 4, 0.35);
  }
  // Quota atteint : double coup de tampon + petite sonnerie administrative
  function validated() {
    const t = ctx.currentTime;
    tone(t, 110, 42, 0.05, 0.6); tone(t + 0.14, 110, 42, 0.05, 0.6);
    tone(t + 0.3, 880, 880, 0.25, 0.08, 'square'); tone(t + 0.42, 1320, 1320, 0.35, 0.07, 'square');
  }

  // ---------- Étapes 5 et 6 ----------
  // Souffle de bande du dictaphone (discret, seulement quand il est levé)
  const hiss = ctx.createBufferSource(); hiss.buffer = white; hiss.loop = true;
  const hissF = ctx.createBiquadFilter(); hissF.type = 'highpass'; hissF.frequency.value = 5000;
  const hissG = ctx.createGain(); hissG.gain.value = 0;
  hiss.connect(hissF).connect(hissG).connect(master); hiss.start();
  function setHiss(l) { hissG.gain.setTargetAtTime(l * 0.018, ctx.currentTime, 0.08); }

  function dictaClick() { const t = ctx.currentTime; noiseBurst(t, 0.02, 'bandpass', 2600, 3, 0.5); tone(t, 900, 500, 0.02, 0.12, 'square'); }
  // Voix d'Henri : blip de bande magnétique usée, ~145 Hz, légèrement pleurante
  function voice(kind, ch) {
    const t = ctx.currentTime;
    if (kind === 'paper') { if (Math.random() < 0.35) noiseBurst(t, 0.03, 'bandpass', 3000 + Math.random() * 2000, 2, 0.08); return; }
    if (kind === 'system') { tone(t, 980, 980, 0.03, 0.04, 'square'); return; }
    if (kind === 'supervisor') { // voix filtrée par le haut-parleur de la cabine
      const f = 98 * (0.95 + Math.random() * 0.1);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 2.2;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      o.connect(bp).connect(g).connect(master); o.start(t); o.stop(t + 0.08);
      if (Math.random() < 0.3) noiseBurst(t, 0.03, 'bandpass', 2500, 1, 0.08);
      return;
    }
    const vowel = /[aeiouyàâéèêëîïôûù]/i.test(ch);
    const f = 145 * (vowel ? 1.12 : 1) * (0.97 + Math.random() * 0.06);
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * 0.96, t + 0.05);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 820;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(voiceVol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + 0.07);
  }
  let voiceVol = 0.13;
  function setVoiceVol(v) { voiceVol = v; }
  function paper() { const t = ctx.currentTime; for (let k = 0; k < 4; k++) noiseBurst(t + k * 0.045, 0.05, 'bandpass', 2500 + Math.random() * 2500, 1.5, 0.2); }
  function ui() { tone(ctx.currentTime, 1400, 1400, 0.025, 0.05, 'square'); }
  function recBip() { const t = ctx.currentTime; tone(t, 1000, 1000, 0.14, 0.12, 'sine'); tone(t + 0.16, 1500, 1500, 0.2, 0.1, 'sine'); }
  // Portes métalliques lourdes de l'ascenseur
  function elevator() {
    const t = ctx.currentTime;
    noiseBurst(t, 0.9, 'bandpass', 600, 2, 0.25, 250);
    tone(t + 0.85, 70, 35, 0.35, 0.7); noiseBurst(t + 0.85, 0.3, 'lowpass', 500, 1, 0.6);
  }
  // Imprimante matricielle 9 aiguilles : rafale de petits impacts
  function printer(chars) {
    const t = ctx.currentTime, n = Math.min(60, 8 + chars);
    for (let k = 0; k < n; k++) noiseBurst(t + k * 0.009, 0.006, 'bandpass', 2200 + (k % 3) * 400, 4, 0.22);
    tone(t + n * 0.009, 180, 120, 0.05, 0.1, 'square'); // retour du chariot
  }
  function stampReport() { tone(ctx.currentTime, 110, 42, 0.05, 0.6); noiseBurst(ctx.currentTime, 0.05, 'lowpass', 400, 1, 0.5); }

  // ---------- Cinématiques ----------
  function crtOn() { // bzz-clac haute tension
    const t = ctx.currentTime;
    tone(t, 50, 30, 0.12, 0.5); noiseBurst(t, 0.06, 'lowpass', 900, 1, 0.5);
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(14000, t + 0.05);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.02, t + 0.1); g.gain.exponentialRampToValueAtTime(0.002, t + 2.5);
    o.connect(g).connect(master); o.start(t); o.stop(t + 2.6);
  }
  const rain = ctx.createBufferSource(); rain.buffer = noise; rain.loop = true;
  const rainF = ctx.createBiquadFilter(); rainF.type = 'highpass'; rainF.frequency.value = 900;
  const rainG = ctx.createGain(); rainG.gain.value = 0;
  rain.connect(rainF).connect(rainG).connect(master); rain.start();
  function setRain(l) { rainG.gain.setTargetAtTime(l * 0.5, ctx.currentTime, 0.3); }
  const cab = ctx.createOscillator(); cab.type = 'triangle'; cab.frequency.value = 62;
  const cabG = ctx.createGain(); cabG.gain.value = 0; cab.connect(cabG).connect(master); cab.start();
  function setCabin(l) { cabG.gain.setTargetAtTime(l * 0.09, ctx.currentTime, 0.2); }
  function doors() { const t = ctx.currentTime; noiseBurst(t, 1.1, 'bandpass', 700, 3, 0.18, 350); tone(t + 1.05, 80, 45, 0.15, 0.35); }
  function ding() { const t = ctx.currentTime; tone(t, 660, 660, 1.4, 0.16, 'sine'); tone(t, 1320, 1320, 0.8, 0.05, 'sine'); }
  function card() { printer(30); }

  return {
    crtOn, setRain, setCabin, doors, ding, card,
    ctx, step, crackle, setHum, setFridge, setTv, creak, aim, thudEmpty, seize, validated,
    setHiss, dictaClick, voice, setVoiceVol, paper, ui, recBip, elevator, printer, stampReport,
    resume: () => ctx.resume(),
  };
}
