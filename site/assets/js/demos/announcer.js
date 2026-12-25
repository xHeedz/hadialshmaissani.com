/* 3ayn: turn the camera, ask, and hear the answer. The rules and the sentences are the ones of the backend; the room is a render. */
(() => {
  if (!window.DEMO) return;
  const { demos, root, $, $$, mount, tween } = window.DEMO;
  // where things are in the wide picture (parts of its width and height), as [left, top, right, bottom]
  const WIDE = 2.8;
  const THINGS = {
    chair: { x: .35, box: [.313, .58, .388, .965] }, table: { x: .605, box: [.508, .595, .705, .905] }, door: { x: .235, box: [.182, .205, .28, .765] },
    window: { x: .803, box: [.728, .17, .895, .56] }, box: { x: .564, box: [.541, .564, .588, .634] },
  };
  const ASKS = [['ask', 'What is in front of me?'], ['find', 'Find the chair'], ['door', 'Find the door'], ['read', 'Read this'], ['who', 'Who is here?'], ['cross', 'Is it safe to cross?']];

  demos.announcer = () => {
    const small = innerWidth < 760;
    mount(`<div class="dm dm-wide">
      <div class="dm-stage an" tabindex="0" role="group" aria-label="What the camera sees. Drag it, or use the left and right arrow keys, to turn your head.">
        <img src="assets/img/work/room${small ? '-s' : ''}.webp" alt="A room with a door, a chair, a table with a medicine box, and a window" draggable="false" data-pano>
        <i class="an-box" data-box hidden></i>
        <button type="button" class="an-turn l" data-turn="-1" aria-label="Turn left"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="an-turn r" data-turn="1" aria-label="Turn right"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">Ask 3ayn</span><div class="ed-q an-q" data-asks>${ASKS.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div></div>
        <div class="dm-out" aria-live="polite"><p class="dm-say" data-say>Turn the camera, then ask.</p><p class="ed-from" data-from></p></div>
        <label class="dm-check"><input type="checkbox" data-loud> Say the answers out loud</label>
      </div></div>`);
    const stage = $('.an'), img = $('[data-pano]'), box = $('[data-box]'), say = $('[data-say]'), from = $('[data-from]');
    let at = .47, seen = null, base = null; // at: the middle of the view, as a part of the wide picture
    const part = () => Math.min(1, stage.clientWidth / (stage.clientHeight * WIDE)), clamp = (v) => Math.max(part() / 2, Math.min(1 - part() / 2, v));
    const inView = (x) => (x - at) / part() + .5; // 0 is the left edge of the camera, 1 the right edge
    const place = () => {
      const w = stage.clientHeight * WIDE, h = stage.clientHeight, left = stage.clientWidth / 2 - at * w; img.style.width = `${w}px`; img.style.transform = `translate3d(${left.toFixed(1)}px,0,0)`;
      if (seen) { const [a, b, c, d] = THINGS[seen].box; box.style.cssText = `left:${left + a * w}px;top:${b * h}px;width:${(c - a) * w}px;height:${(d - b) * h}px`; } box.hidden = !seen;
      $('[data-turn="-1"]').disabled = at <= clamp(0) + .002; $('[data-turn="1"]').disabled = at >= clamp(1) - .002;
    };
    const turn = (to) => { const a = at; tween(a, clamp(to), 420, (v) => { at = v; place(); }); reset(); };
    const reset = () => { if (!base) return; base = seen = null; box.hidden = true; $$('[data-asks] button').forEach((b) => b.classList.remove('is-on')); say.textContent = 'Now ask again.'; from.textContent = ''; };
    const visible = (k) => { const [a, , c] = THINGS[k].box, l = inView(a), r = inView(c); return Math.min(1, r) - Math.max(0, l) > (r - l) * .6; };
    const side = (k) => { const c = inView(THINGS[k].x); return c < .35 ? 'to your left' : c > .65 ? 'to your right' : 'directly in front of you'; };
    const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
    const find = (k) => {
      if (!visible(k)) return [`I don’t see a ${k} in front of you. Try moving the camera.`, 'Rekognition found no match in this picture.'];
      seen = k; return [`There is a ${k} ${side(k)}.`, 'Rekognition finds it, and the middle of its box gives the side. The newer prototype adds distance: “Chair, four steps, two o’clock.”'];
    };
    const ANSWER = {
      ask: () => { const v = ['door', 'chair', 'table', 'window'].filter(visible).map((k) => `a ${k} ${side(k).replace('directly in front of you', 'in front of you')}`); return [`There is ${v.length ? list(v) : 'a wall in front of you'}.`, 'Nova Lite on Amazon Bedrock looks at the picture and answers in one or two short sentences.']; },
      find: () => find('chair'), door: () => find('door'),
      read: () => { if (!visible('box')) return ['No readable text in front of you.', 'Textract found no words. The medicine box is on the table.']; seen = 'box'; return ['Paracetamol, 500 mg, 20 tablets.', 'Textract reads the words on the box, Polly says them.']; },
      who: () => ['No clear face in front of the camera.', 'With a family member there, it says the name and who they are to you. A stranger is only “an unrecognized person”.'],
      cross: () => ['3ayn won’t answer this.', 'On purpose. A wrong answer here could kill someone, so the app never says that a street is safe.'],
    };
    const loud = (t) => { if (!$('[data-loud]').checked || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; speechSynthesis.speak(u); };
    $('[data-asks]').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('[data-asks] button').forEach((x) => x.classList.toggle('is-on', x === b)); seen = null; base = b.dataset.k; const [t, f] = ANSWER[base](); say.textContent = t; from.textContent = f; place(); loud(t); });
    $('[data-loud]').addEventListener('change', (e) => { if (!e.target.checked && window.speechSynthesis) speechSynthesis.cancel(); else if (base) loud(say.textContent); });
    $$('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(at + b.dataset.turn * .13)));
    stage.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); turn(at + d * .07); } });
    let grab = null;
    stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; grab = [e.clientX, at]; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', (e) => { if (!grab) return; at = clamp(grab[1] - (e.clientX - grab[0]) / (stage.clientHeight * WIDE)); if (Math.abs(e.clientX - grab[0]) > 4) reset(); place(); });
    ['pointerup', 'pointercancel'].forEach((n) => stage.addEventListener(n, () => (grab = null)));
    root.addEventListener('touchstart', (e) => { if (e.target.closest('.an')) e.stopPropagation(); }, { passive: true }); // so a drag here does not swipe to another page
    new ResizeObserver(() => { at = clamp(at); place(); }).observe(stage); at = clamp(at); place();
  };
})();
