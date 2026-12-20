// Mémoire d'une partie à l'autre (« meta_ledger ») : gardée dans le stockage local de l'appareil.
const KEY = 'repo98-meta';

export function readMeta() {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || '{}');
    m.nights = m.nights || []; m.introSeen = !!m.introSeen; m.crt = !!m.crt;
    return m;
  } catch (e) { return { nights: [], introSeen: false, crt: false }; }
}
export function writeMeta(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* pas de stockage : tant pis */ } }
export function totalSeized(m) { return m.nights.reduce((n, x) => n + (x.seized ? x.seized.length : 0), 0); }
