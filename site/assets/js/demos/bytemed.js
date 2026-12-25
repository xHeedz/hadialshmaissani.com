/* ByteMed: be the patient, then the nurse. Two made up patients; the fields and the order of the steps are the project's. */
(() => {
  if (!window.DEMO) return;
  const { demos, $, $$, mount, motion } = window.DEMO;
  const FIELDS = ['Age', 'Main symptoms', 'Since when', 'Own history', 'Family history', 'Suggested lab tests'];
  const P = {
    a: { first: 'I am tired all the time, and I am gaining weight.', rec: ['34', 'Tiredness, weight gain', 'Three months', 'None', 'Thyroid problems, mother', 'TSH, complete blood count'],
      talk: [['How old are you, and how long has this been going on?', 'I am 34. About three months.', [0, 2]], ['Do you feel cold more than usual?', 'Yes, a lot.', []], ['Any illness of your own?', 'No, nothing.', [3]], ['And in your family?', 'My mother has thyroid problems.', [4]]],
      labs: [['TSH', '5.8', '0.4 to 4.0', 1], ['Hemoglobin', '13.2', '12.0 to 15.5', 0], ['White cells', '6.9', '4.0 to 11.0', 0]], read: 'TSH is high. With tiredness and weight gain, that points to the thyroid.', to: 'Endocrinologist' },
    b: { first: 'My chest feels tight on the stairs.', rec: ['27', 'Chest tightness, short of breath, slight fever', 'One day', 'Asthma', 'None', 'Complete blood count, CRP'],
      talk: [['How old are you, and since when?', 'I am 27. Since yesterday.', [0, 2]], ['Any fever?', 'A little, last night.', []], ['Any illness of your own?', 'I have asthma.', [3]], ['And in your family?', 'Nothing I know of.', [4]]],
      labs: [['White cells', '13.8', '4.0 to 11.0', 1], ['CRP', '42', 'under 5', 1], ['Hemoglobin', '14.1', '12.0 to 17.5', 0]], read: 'White cells and CRP are high. With the fever and the tight chest, that points to an infection of the lungs.', to: 'Pulmonologist' },
  };

  demos.bytemed = () => {
    mount(`<div class="dm">
      <div class="dm-stage bm"><ol class="bm-steps" data-steps>${['Patient', 'Nurse', 'Results'].map((t) => `<li>${t}</li>`).join('')}</ol><div class="bm-screen" data-screen></div></div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">The record, filled in by the model</span><dl class="bm-rec" data-rec>${FIELDS.map((f) => `<div><dt>${f}</dt><dd></dd></div>`).join('')}</dl></div>
        <p class="dm-status" data-status></p>
        <div class="dm-row"><button class="dm-btn" data-again>Start again</button></div>
      </div></div>`);
    let p = null, n = 0, run = 0;
    const screen = $('[data-screen]'), say = (t) => ($('[data-status]').textContent = t), wait = (ms) => new Promise((r) => setTimeout(r, motion ? ms : 0));
    const step = (i) => $$('[data-steps] li').forEach((l, k) => { l.classList.toggle('on', k === i); l.classList.toggle('past', k < i); });
    const put = (ks) => ks.forEach((k) => { const d = $$('[data-rec] dd')[k]; d.textContent = p.rec[k]; d.parentElement.classList.add('in'); });
    const bubble = (t, me) => { const c = $('.bm-chat'), b = document.createElement('p'); b.className = `bm-b${me ? ' me' : ''}`; b.textContent = t; c.append(b); c.scrollTop = c.scrollHeight; };
    const offer = (list) => { $('.bm-reply').innerHTML = list.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join(''); };
    const bot = async (t, list) => { const id = run; $('.bm-reply').innerHTML = ''; await wait(450); if (id !== run) return; bubble(t); await wait(250); if (id !== run) return; offer(list); };
    const start = () => {
      run++; p = null; n = 0; step(0); $$('[data-rec] > div').forEach((d) => { d.classList.remove('in'); d.querySelector('dd').textContent = ''; });
      screen.innerHTML = '<div class="bm-phone"><div class="bm-chat"></div><div class="bm-reply"></div></div>';
      say('You are the patient. Tap an answer. Both patients are made up.');
      bot('Hi. What brings you in today?', [['a', P.a.first], ['b', P.b.first]]);
    };
    const reply = async (k) => {
      const id = run;
      if (!p) { p = P[k]; bubble(p.first, 1); put([1]); say('Each answer becomes a field of the record. The chat ends only when all six are full.'); } else { const t = p.talk[n - 1]; bubble(t[1], 1); put(t[2]); }
      if (n < p.talk.length) { const t = p.talk[n++]; bot(t[0], [['next', t[1]]]); return; }
      $('.bm-reply').innerHTML = ''; await wait(500); if (id !== run) return; put([5]); bubble('Thank you. Show this code to the nurse.');
      $('.bm-reply').innerHTML = '<button type="button" class="solid" data-go="nurse">Show the code</button>';
      say('The model suggests lab tests, but it gives no diagnosis.');
    };
    const code = () => { let s = 31; return Array.from({ length: 169 }, (_, k) => { s = (s * 16807) % 2147483647; const r = Math.floor(k / 13), c = k % 13, box = (a, b) => { const y = r - a, x = c - b; return y >= 0 && y < 4 && x >= 0 && x < 4 ? !(y > 0 && y < 3 && x > 0 && x < 3) || (y === 1 && x === 1) : null; }; const f = box(0, 0) ?? box(0, 9) ?? box(9, 0); return `<i${(f ?? s % 2 === 0) ? ' class="on"' : ''}></i>`; }).join(''); };
    const nurse = () => { step(1); screen.innerHTML = `<div class="bm-desk"><div class="bm-qr">${code()}</div><div><p class="bm-h">Visit opened</p><p>${p.rec[0]} years old. ${p.rec[1]}, ${p.rec[2].toLowerCase()}. History: ${p.rec[3].toLowerCase()}. Family: ${p.rec[4].toLowerCase()}.</p><p>Tests to consider: <b>${p.rec[5]}</b></p><button type="button" class="solid" data-go="labs">Order the tests</button></div></div>`; say('You are the nurse now. The code opens the same visit, so nothing is typed twice.'); };
    const labs = () => { step(2); screen.innerHTML = `<div class="bm-labs"><p class="bm-h">Lab report</p><table><thead><tr><th>Test</th><th>Value</th><th>Normal</th><th></th></tr></thead><tbody>${p.labs.map(([a, b, c, h]) => `<tr${h ? ' class="hi"' : ''}><th>${a}</th><td>${b}</td><td>${c}</td><td>${h ? 'High' : 'Normal'}</td></tr>`).join('')}</tbody></table><p>${p.read}</p><p>Specialist to consider: <b>${p.to}</b></p><div class="bm-pick"><button type="button" class="solid" data-end="Sent to the specialist, with the whole record.">Agree</button><button type="button" data-end="Fine. The note stays in the record, and the patient waits for the doctor.">Ask a doctor first</button></div></div>`; say('The model marks what is out of range and links it to the symptoms. The nurse decides.'); };
    screen.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) reply(b.dataset.k); else if (b.dataset.go === 'nurse') nurse(); else if (b.dataset.go === 'labs') labs(); else if (b.dataset.end) { say(b.dataset.end); $$('.bm-pick button').forEach((x) => (x.disabled = x !== b)); } });
    $('[data-again]').addEventListener('click', start); start();
  };
})();
