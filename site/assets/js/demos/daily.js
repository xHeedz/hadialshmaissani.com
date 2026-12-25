/* Club Websites: one past puzzle of ESS Daily, with the scoring of the real game. */
(() => {
  if (!window.DEMO) return;
  const { demos, root, $, $$, mount, motion } = window.DEMO;
  const WORD = 'STEEL', NO = 254, ROWS = ['QWERTYUIOP', 'ASDFGHJKL', '+ZXCVBNM-'];
  // two passes: first the letters in the right place, then the others, each letter of the word used once
  const score = (g) => { const out = Array(5).fill('off'), left = [...WORD]; [...g].forEach((c, i) => { if (c === WORD[i]) { out[i] = 'yes'; left[i] = ''; } }); [...g].forEach((c, i) => { const j = left.indexOf(c); if (out[i] === 'off' && j >= 0) { out[i] = 'near'; left[j] = ''; } }); return out; };
  const NAME = { yes: 'right place', near: 'wrong place', off: 'not in the word' };

  demos.daily = () => {
    mount(`<div class="dm dm-wide">
      <div class="dm-stage dl"><div class="dl-grid" role="img" aria-label="Six rows of five letters" data-grid>${Array(30).fill('<i></i>').join('')}</div>
        <div class="dl-keys">${ROWS.map((r) => `<div>${[...r].map((c) => (c === '+' ? '<button type="button" class="big" data-c="+">Enter</button>' : c === '-' ? '<button type="button" class="big" data-c="-" aria-label="Delete a letter">Del</button>' : `<button type="button" data-c="${c}">${c}</button>`)).join('')}</div>`).join('')}</div></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">Puzzle ${NO}, 12 September 2026</span><p class="dm-say" data-say aria-live="polite">Guess an engineering word of five letters.</p></div>
        <p class="dl-key"><span><i class="yes">E</i>right letter, right place</span><span><i class="near">E</i>right letter, wrong place</span><span><i class="off">E</i>not in the word</span></p>
        <div class="dm-row"><button class="dm-btn" data-hint>Give me a hint</button><button class="dm-btn" data-copy hidden>Copy the result</button><button class="dm-btn" data-again hidden>Play again</button></div>
        <p class="dm-status">Colours are given in two passes, so a word with two Es is marked right. The real game has a new word every midnight and also checks that a guess exists.</p>
      </div></div>`);
    const cells = $$('[data-grid] i'), say = $('[data-say]'); let row = 0, cur = '', done = false, past = [], here = false, busy = false, hints = 0;
    const paint = () => { for (let i = 0; i < 5; i++) { const c = cells[row * 5 + i]; if (c) { c.textContent = cur[i] || ''; c.classList.toggle('has', !!cur[i]); } } };
    const key = (c) => $(`.dl-keys [data-c="${c}"]`);
    const type = (c) => {
      if (done || busy) return; if (c === '-') { cur = cur.slice(0, -1); paint(); return; } if (c !== '+') { if (cur.length < 5) { cur += c; paint(); } return; }
      if (cur.length < 5) { say.textContent = 'Five letters, please.'; return; }
      const g = cur, s = score(g), r = row; past.push(s); busy = motion; cur = ''; row++;
      s.forEach((k, i) => { const c = cells[r * 5 + i], set = () => { c.className = k; c.setAttribute('title', `${g[i]}, ${NAME[k]}`); const b = key(g[i]), rank = ['off', 'near', 'yes']; if (rank.indexOf(k) > rank.indexOf(b.dataset.s || '')) { b.dataset.s = k; b.className = k; } }; if (motion) { c.style.animationDelay = `${i * 170}ms`; c.classList.add('flip'); setTimeout(set, i * 170 + 210); } else set(); });
      setTimeout(() => { busy = false; const won = g === WORD; done = won || row === 6; $('[data-copy]').hidden = $('[data-again]').hidden = !done; $('[data-hint]').hidden = done; say.textContent = won ? `STEEL, in ${row} ${row === 1 ? 'try' : 'tries'}. Iron with a little carbon.` : done ? 'The word was STEEL. Iron with a little carbon.' : `${g}. ${6 - row} ${row === 5 ? 'try' : 'tries'} left.`; }, motion ? 1150 : 0);
    };
    $('.dl-keys').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) type(b.dataset.c); });
    new IntersectionObserver(([e]) => (here = e.intersectionRatio > .4), { threshold: [0, .4, .6] }).observe(root);
    addEventListener('keydown', (e) => { if (!here || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName) || document.querySelector('.search.open, .dock.open')) return; const mine = !e.target.closest('button, a') || e.target.closest('.dl-keys'); if (/^[a-z]$/i.test(e.key)) type(e.key.toUpperCase()); else if (mine && e.key === 'Backspace') type('-'); else if (mine && e.key === 'Enter') { e.preventDefault(); type('+'); } });
    $('[data-hint]').addEventListener('click', () => { say.textContent = ['It is a material. Buildings and bridges stand on it.', 'It starts with S, and one letter comes twice.'][hints++ % 2]; });
    $('[data-copy]').addEventListener('click', async (e) => { const t = `ESS Daily ${NO} ${past[past.length - 1].every((k) => k === 'yes') ? past.length : 'X'}/6\n${past.map((s) => s.map((k) => ({ yes: '🟩', near: '🟨', off: '⬛' }[k])).join('')).join('\n')}`; const b = e.currentTarget; try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; } setTimeout(() => (b.textContent = 'Copy the result'), 1600); });
    $('[data-again]').addEventListener('click', () => { row = 0; cur = ''; done = false; past = []; cells.forEach((c) => { c.className = ''; c.textContent = ''; c.removeAttribute('style'); c.removeAttribute('title'); }); $$('.dl-keys button').forEach((b) => { b.className = b.dataset.c === '+' || b.dataset.c === '-' ? 'big' : ''; delete b.dataset.s; }); $('[data-copy]').hidden = $('[data-again]').hidden = true; $('[data-hint]').hidden = false; say.textContent = 'Guess an engineering word of five letters.'; });
  };
})();
