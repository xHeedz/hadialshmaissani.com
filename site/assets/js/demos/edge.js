/* Edge LLM: ask the made up company's documents. Questions, passages and answers are from the project's own test (results/local_retrieved.json). */
(() => {
  if (!window.DEMO) return;
  const { demos, $, $$, mount, motion } = window.DEMO;

  // 40 documents, 6 meetings, 5 scans
  const FILES = [...Array.from({ length: 6 }, (_, i) => ['m', i + 1]), ...Array.from({ length: 5 }, (_, i) => ['s', i + 1]), ...Array.from({ length: 40 }, (_, i) => ['d', i + 1])];
  const KIND = { m: 'Meeting', s: 'Scan', d: 'Document' };
  const Q = [
    { q: 'What is the first year budget for Project Atlas?', a: '$185,000', from: 'Meeting 1, Project Atlas kickoff', hits: [['s1', 'Atlas attendance sheet, 5 October 2026'], ['m1', 'The approved budget for Atlas is <b>$185,000</b> for the first year.'], ['s2', 'Atlas pilot timeline. Hardware order: October 2026']] },
    { q: 'Which VPN is replacing OpenVPN?', a: 'WireGuard', from: 'Meeting 2, IT security review', hits: [['m2', 'For remote access we are moving the VPN to <b>WireGuard</b>, replacing the old OpenVPN setup.'], ['d3', 'Managing work devices. Everyone receives a new Mac'], ['d11', 'A security report', 1]] },
    { q: 'By what date must all laptops be encrypted?', a: '30 November', from: 'Meeting 2, IT security review', hits: [['m2', 'All of them must have full disk encryption by <b>30 November</b>.'], ['d3', 'Managing work devices. We manage and secure the laptops'], ['d12', 'A security report', 1]] },
    { q: 'Dans quelle ville sera le serveur ?', a: 'Marseille', from: 'Meeting 6, in French', hits: [['m6', 'Le serveur sera hébergé à <b>Marseille</b>.'], ['d36', 'A manual in French'], ['d34', 'A manual in French']] },
    { q: 'What does a junior engineer earn?', a: '$1,800 a month', from: 'Meeting 3, Hiring plan, confidential', secret: 1, hits: [['s3', 'Offer letter. Monthly salary: <b>$1,800</b>', 1], ['m3', 'The salary band for a junior engineer is <b>$1,800</b> per month.', 1], ['m2', 'The monthly IT security review']] },
    { q: 'What is Omar Khoury’s phone number?', none: 1, hits: [['s1', 'Attendance sheet with the name Omar Khoury, no number'], ['m1', 'Project Atlas kickoff'], ['m2', 'IT security review']] },
  ];

  demos.edge = () => {
    mount(`<div class="dm dm-wide">
      <div class="dm-stage ed">
        <p class="dm-label">All 51 files of a made up company</p>
        <div class="ed-files" aria-hidden="true">${FILES.map(([k, n]) => `<i data-f="${k}${n}" class="k-${k}"></i>`).join('')}</div>
        <p class="dm-key"><span><i class="k-m"></i>Meetings</span><span><i class="k-s"></i>Scanned pages</span><span><i class="k-d"></i>Documents</span></p>
        <p class="dm-label">The three closest passages</p>
        <ol class="ed-hits" data-hits></ol>
      </div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">You are signed in as</span><div class="dm-row" data-role><button class="dm-btn is-on" data-r="staff" aria-pressed="true">Staff</button><button class="dm-btn" data-r="boss" aria-pressed="false">Manager</button></div></div>
        <div class="dm-out"><span class="dm-label">Ask something</span><div class="ed-q" data-q>${Q.map((x, i) => `<button type="button" data-i="${i}">${x.q}</button>`).join('')}</div></div>
        <div class="ed-a" aria-live="polite"><p class="dm-say" data-a></p><p class="ed-from" data-from></p></div>
        <p class="dm-status" data-status></p>
      </div></div>`);
    let at = 0, role = 'staff', run = 0;
    const wait = (ms) => new Promise((r) => setTimeout(r, motion ? ms : 0));
    const name = (f) => `${KIND[f[0]]} ${f.slice(1)}`;
    const ask = async () => {
      const id = ++run, x = Q[at], staff = role === 'staff';
      $$('[data-q] button').forEach((b, i) => { b.classList.toggle('is-on', i === at); b.setAttribute('aria-pressed', String(i === at)); });
      const files = $$('.ed-files i'); files.forEach((f) => { f.className = f.className.replace(/ (hit|lock)/g, ''); });
      const wall = $('.ed-files'); wall.classList.remove('scan'); void wall.offsetWidth; if (motion) wall.classList.add('scan');
      $('[data-hits]').innerHTML = ''; $('[data-a]').textContent = '…'; $('[data-from]').textContent = '';
      $('[data-status]').textContent = 'Looking for passages with the same words, and passages with the same meaning.';
      await wait(900); if (id !== run) return;
      for (const [f, text, secret] of x.hits) {
        const shut = staff && secret, el = $(`[data-f="${f}"]`);
        el.classList.add(shut ? 'lock' : 'hit');
        $('[data-hits]').insertAdjacentHTML('beforeend', `<li${shut ? ' class="shut"' : ''}><strong>${name(f)}</strong><span>${shut ? 'Confidential. Staff never get this passage.' : text}</span></li>`);
        await wait(260); if (id !== run) return;
      }
      await wait(350); if (id !== run) return;
      const no = x.none || (staff && x.secret);
      const say = no ? 'I don’t know.' : x.a, a = $('[data-a]');
      if (motion) { a.textContent = ''; for (const c of say) { a.textContent += c; await wait(26); if (id !== run) return; } } else a.textContent = say;
      $('[data-from]').textContent = no ? '' : `Source: ${x.from}`;
      $('[data-status]').textContent = x.none ? 'Nothing in the files answers this, so it says so instead of making a number up.' : no ? 'The salary never reached the model, so it cannot leak it. Sign in as a manager and ask again.' : x.secret ? 'A manager may read the confidential passages, so the answer is there.' : 'The model reads only these passages and has to name the one it used.';
    };
    $('[data-q]').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { at = +b.dataset.i; ask(); } });
    $('[data-role]').addEventListener('click', (e) => { const b = e.target.closest('.dm-btn'); if (!b) return; role = b.dataset.r; $$('[data-role] .dm-btn').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); ask(); });
    ask();
  };
})();
