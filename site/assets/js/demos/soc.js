/* SOC pipeline: filter, look up, report. The rules and the weights are the ones in the n8n workflow; the events and the addresses are made up. */
(() => {
  if (!window.DEMO) return;
  const { demos, $, $$, mount, slider, bindSliders, motion } = window.DEMO;
  // time, address, kind, severity, how unusual, what the firewall did, and what the four services say
  const LOG = [
    ['08:02', '203.0.113.14', 'Malware', 'High', 91, 'Blocked', ['Reported 214 times', '9 of 70 call it malicious', 'Part of a known campaign', 'Rented server, Netherlands']],
    ['08:03', '198.51.100.7', 'Other', 'Low', 12, 'Ignored'],
    ['08:03', '10.0.0.23', 'Other', 'Medium', 44, 'Blocked'],
    ['08:05', '192.0.2.81', 'Phishing', 'Medium', 63, 'Blocked', ['Reported 38 times', '3 of 70 call it malicious', 'Nothing found', 'Home internet, Brazil']],
    ['08:06', '198.51.100.90', 'DDoS', 'High', 78, 'Ignored', ['Reported 5 times', '1 of 70 calls it malicious', 'Nothing found', 'Phone network, India']],
    ['08:08', '203.0.113.200', 'Other', 'Medium', 24, 'Blocked', ['Never reported', '0 of 70 call it malicious', 'Nothing found', 'University, Germany']],
    ['08:09', '192.0.2.5', 'Malware', 'Low', 18, 'Logged'],
    ['08:11', '198.51.100.33', 'Malware', 'High', 55, 'Blocked', ['Reported 71 times', '6 of 70 call it malicious', 'Part of a known campaign', 'Rented server, Finland']],
  ];
  const S = ['AbuseIPDB', 'VirusTotal', 'AlienVault OTX', 'GeoIP'], SEV = { High: 1, Medium: .5, Low: .2 }, KIND = { Malware: 1, Phishing: .8, DDoS: .6, Other: .4 };

  demos.soc = () => {
    mount(`<div class="dm dm-wide">
      <div class="dm-stage so">
        <p class="dm-label"><b data-left></b> of 8 firewall lines are worth reading. Pick one.</p>
        <div class="so-log" role="listbox" aria-label="Firewall log" data-log><p class="so-head" aria-hidden="true"><span>Address</span><span>Kind</span><span>Severity</span><span>Unusual</span><span>Firewall</span></p>${LOG.map((r, i) => `<button type="button" role="option" data-i="${i}"><span>${r[1]}</span><span>${r[2]}</span><span>${r[3]}</span><span>${r[4]}</span><span>${r[5]}</span><em></em></button>`).join('')}</div>
        <div class="so-look" data-look></div>
      </div>
      <div class="dm-side">
        <div class="dm-out"><span class="dm-label">1. Throw away the noise</span>${slider('so-a', 'Unusual by more than', 0, 90, 5, 20)}
          <label class="dm-check"><input type="checkbox" data-sev checked> Medium or high severity only</label><label class="dm-check"><input type="checkbox" data-act checked> Blocked by the firewall only</label></div>
        <div class="dm-out"><span class="dm-label">2. Look the address up</span><label class="dm-check"><input type="checkbox" data-slow> VirusTotal does not answer</label></div>
        <div class="dm-out so-rep" aria-live="polite"><span class="dm-label">3. The report</span><p class="dm-big" data-risk></p><div class="so-bar" data-bar></div><p data-verdict></p></div>
        <p class="dm-status" data-status></p>
      </div></div>`);
    let at = 0, run = 0;
    const wait = (ms) => new Promise((r) => setTimeout(r, motion ? ms : 0));
    const why = (r) => r[1].startsWith('10.') ? 'inside the company' : r[4] <= +$('#so-a').value ? 'not unusual' : $('[data-sev]').checked && r[3] === 'Low' ? 'low severity' : $('[data-act]').checked && r[5] !== 'Blocked' ? 'not blocked' : '';
    const report = async () => {
      const id = ++run, r = LOG[at], slow = $('[data-slow]').checked, look = $('[data-look]');
      $$('[data-log] button').forEach((b, i) => { b.classList.toggle('is-on', i === at); b.setAttribute('aria-selected', String(i === at)); });
      const facts = r[6] || ['Never reported', '0 of 70 call it malicious', 'Nothing found', 'Office network, Lebanon'];
      look.innerHTML = S.map((s, i) => `<div class="wait${slow && i === 1 ? ' slow' : ''}"><strong>${s}</strong><span>${slow && i === 1 ? 'No answer. The event goes on without it.' : facts[i]}</span></div>`).join('');
      const part = [r[4] * .4, SEV[r[3]] * 30, (r[5] === 'Blocked' ? 1 : 0) * 20, KIND[r[2]] * 10], risk = Math.round(part.reduce((a, b) => a + b, 0));
      $('[data-risk]').innerHTML = '…'; $('[data-verdict]').textContent = ''; $('[data-bar]').innerHTML = '';
      const cards = $$('[data-look] > div'); for (const c of cards) { await wait(170); if (id !== run) return; c.classList.remove('wait'); }
      await wait(250); if (id !== run) return;
      $('[data-risk]').innerHTML = `${risk}<small>out of 100</small>`;
      $('[data-bar]').innerHTML = [['how unusual', '#0a7d92'], ['severity', '#4a9dac'], ['the firewall', '#86bfca'], ['kind of attack', '#bcdbe1']].map(([t, c], i) => `<i style="width:${part[i]}%;background:${c}" title="${Math.round(part[i])} from ${t}"></i>`).join('');
      $('[data-verdict]').innerHTML = risk >= 70 ? '<b>A real attack.</b> Block the address and look at the machine it reached.' : risk >= 45 ? '<b>Probably real.</b> Keep the block and watch the address.' : '<b>Probably a false alarm.</b> No action.';
      $('[data-status]').textContent = slow ? 'One silent service must not stop the pipeline, so the report is written with the other three.' : `${Math.round(part[0])} points for how unusual it is, ${Math.round(part[1])} for severity, ${Math.round(part[2])} for the firewall, ${Math.round(part[3])} for the kind of attack.`;
    };
    const filter = () => {
      $('#so-a-o').textContent = $('#so-a').value; let left = [];
      $$('[data-log] button').forEach((b, i) => { const w = why(LOG[i]); b.disabled = !!w; b.querySelector('em').textContent = w ? `Skipped: ${w}` : ''; if (!w) left.push(i); });
      $('[data-left]').textContent = left.length;
      if (!left.length) { run++; $('[data-look]').innerHTML = ''; $('[data-risk]').textContent = 'Nothing'; $('[data-bar]').innerHTML = ''; $('[data-verdict]').textContent = ''; $('[data-status]').textContent = 'A filter this strict hides the real attack too. Our first one did exactly that.'; $$('[data-log] button').forEach((b) => b.classList.remove('is-on')); at = -1; return; }
      if (!left.includes(at)) { at = left[0]; report(); }
    };
    bindSliders(filter); $$('[data-sev], [data-act]').forEach((c) => c.addEventListener('change', filter)); $('[data-slow]').addEventListener('change', () => at >= 0 && report());
    $('[data-log]').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { at = +b.dataset.i; report(); } });
    filter(); report();
  };
})();
