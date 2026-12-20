// Boîte de dialogue rétro (bible étape 5 §3) : fond noir, double cadre, texte lettre par lettre à 28 caractères/s.
// say() et menu() renvoient des promesses : les scènes s'écrivent comme des suites d'étapes.
const CPS = 28;

export function createDialogue(root, sounds) {
  const box = document.createElement('div'); box.id = 'dlg';
  box.innerHTML = '<div class="in"><div class="who"></div><div class="txt"></div><div class="opts"></div><div class="more">▼</div></div>';
  root.appendChild(box);
  const who = box.querySelector('.who'), txt = box.querySelector('.txt'), opts = box.querySelector('.opts'), more = box.querySelector('.more');

  let open = false, mode = null; // 'say' | 'menu'
  let full = '', shown = 0, acc = 0, voice = null, resolveSay = null;
  let items = [], sel = 0, resolveMenu = null;
  let onSpeak = null;

  function show(speaker) { open = true; box.style.display = 'block'; who.textContent = speaker || ''; who.style.display = speaker ? 'block' : 'none'; }

  function say(speaker, text, v = 'henri') {
    show(speaker); mode = 'say';
    full = text; shown = 0; acc = 0; voice = v;
    txt.textContent = ''; txt.style.display = 'block'; opts.innerHTML = ''; more.style.display = 'none';
    if (v === 'paper' && sounds) sounds.paper();
    return new Promise((r) => { resolveSay = r; });
  }

  function menu(prompt, options, speaker) {
    show(speaker); mode = 'menu';
    txt.textContent = prompt || ''; txt.style.display = prompt ? 'block' : 'none'; more.style.display = 'none';
    items = options; sel = 0;
    opts.innerHTML = '';
    options.forEach((o, i) => {
      const el = document.createElement('div'); el.className = 'opt'; el.textContent = o; el.dataset.i = i;
      opts.appendChild(el);
    });
    paintSel();
    return new Promise((r) => { resolveMenu = r; });
  }

  function paintSel() { [...opts.children].forEach((el, i) => el.classList.toggle('sel', i === sel)); }

  function choose(i) {
    if (mode !== 'menu' || i < 0 || i >= items.length) return;
    if (sounds) sounds.ui();
    mode = null; const r = resolveMenu; resolveMenu = null; r(i);
  }

  function advance() {
    if (mode !== 'say') return;
    if (shown < full.length) { shown = full.length; txt.textContent = full; more.style.display = 'block'; return; } // passer l'écriture
    mode = null; const r = resolveSay; resolveSay = null; r();
  }

  function close() { open = false; mode = null; box.style.display = 'none'; if (onSpeak) onSpeak(false); }

  return {
    say, menu, close,
    get open() { return open; },
    get speaking() { return mode === 'say' && shown < full.length; },
    get voice() { return voice; },
    onSpeak(fn) { onSpeak = fn; },
    // Clavier : renvoie true si la touche a été prise par le dialogue
    key(code) {
      if (!open) return false;
      if (mode === 'say' && (code === 'Space' || code === 'Enter' || code === 'NumpadEnter')) { advance(); return true; }
      if (mode === 'menu') {
        if (code === 'ArrowDown' || code === 'KeyS') { sel = (sel + 1) % items.length; paintSel(); if (sounds) sounds.ui(); return true; }
        if (code === 'ArrowUp' || code === 'KeyW') { sel = (sel - 1 + items.length) % items.length; paintSel(); if (sounds) sounds.ui(); return true; }
        if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') { choose(sel); return true; }
        const d = /^(Digit|Numpad)([1-9])$/.exec(code); if (d) { choose(+d[2] - 1); return true; }
      }
      return true; // le dialogue bloque les autres actions
    },
    // Toucher / clic
    tap(target) {
      if (!open) return false;
      const opt = target && target.closest && target.closest('.opt');
      if (opt && mode === 'menu') choose(+opt.dataset.i);
      else if (mode === 'say') advance();
      return true;
    },
    update(dt) {
      if (mode !== 'say' || shown >= full.length) { if (onSpeak) onSpeak(false); return; }
      acc += dt * CPS;
      let n = Math.floor(acc);
      if (n > 0) {
        acc -= n;
        const before = shown; shown = Math.min(full.length, shown + n);
        txt.textContent = full.slice(0, shown);
        for (let i = before; i < shown; i++) {
          const ch = full[i];
          if (sounds && /[A-Za-zÀ-ÿ0-9]/.test(ch) && i % 2 === 0) sounds.voice(voice, ch);
        }
        if (onSpeak) onSpeak(voice === 'henri');
        if (shown >= full.length) more.style.display = 'block';
      }
    },
  };
}
