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

  return { ctx, step, crackle, setHum, resume: () => ctx.resume() };
}
