// Bilan de fin de nuit (bible étape 6 §3) : papier listing perforé qui défile ligne par ligne,
// bruit d'imprimante matricielle à aiguilles, tampon de verdict.
import { REPORT } from './story.js';

export function showReport(data, sounds, onReplay) {
  const el = document.createElement('div'); el.id = 'report';
  el.innerHTML = '<div class="feed"><div class="paper"></div></div><div class="replay">' + REPORT.replay + '</div>';
  document.body.appendChild(el);
  const paper = el.querySelector('.paper'), replay = el.querySelector('.replay');

  const v = REPORT.verdicts[data.verdict];
  const lines = [
    { t: '================================================' },
    { t: REPORT.header, cls: 'h' },
    { t: '================================================' },
    { t: 'SECTEUR : ' + REPORT.sector },
    { t: 'CLÔTURE : 02 H 47' },
    { t: '' },
    { t: `OBJETS SAISIS : ${data.count} / 12` },
    ...(data.names.length ? data.names.map((n) => ({ t: '   - ' + n.toUpperCase() })) : [{ t: '   AUCUN' }]),
    { t: `VALEUR RECOUVRÉE : ${data.value} € / 600 €` },
    { t: 'STATUT DU MANDAT : ' + (data.cancelled ? REPORT.statusCancelled : REPORT.statusDone) },
    { t: '' },
    { t: 'VERDICT :' },
    { t: v.stamp, cls: 'stamp', color: v.color },
    { t: '' },
    { t: 'NOTE SUPERVISEUR :' },
    { t: '« ' + v.note + ' »', cls: 'note' },
    { t: '' },
    { t: '------------------------------------------------' },
    { t: 'FIN DE TRANSMISSION.' },
  ];

  let i = 0, done = false;
  function next() {
    if (i >= lines.length) { done = true; replay.style.display = 'block'; return; }
    const L = lines[i++];
    const d = document.createElement('div'); d.className = 'ln ' + (L.cls || ''); d.textContent = L.t || '\u00a0';
    if (L.color) { d.style.color = L.color; d.style.borderColor = L.color; }
    paper.appendChild(d);
    if (sounds && L.t) sounds.printer(L.t.length);
    if (sounds && L.cls === 'stamp') setTimeout(() => sounds.stampReport(), 120);
    setTimeout(next, L.t ? 160 + L.t.length * 9 : 120);
  }
  setTimeout(next, 500);

  function go() { if (!done) return; el.remove(); onReplay(); }
  replay.addEventListener('pointerdown', (e) => { e.stopPropagation(); go(); });
  return { key(code) { if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') go(); return true; }, tap() { go(); return true; } };
}
