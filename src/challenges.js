// ===== GLOBAL HACKER :: mission challenges (skill puzzles, all fictional) =====
// Each challenge: run(el, ctx, done(score 0-100, note)). ctx = {diff, skill, time, target, sfx}
const CH_INFO = {
  breach:{name:'Hack', sk:'net', icon:'⌨', brief:'Smash any keys to hack in. Block the trace alerts.'},
  sequence:{name:'Code injection', sk:'ops', icon:'⌘', brief:'Type the letters shown. Fast.'},
  cipher:{name:'Cipher break', sk:'cry', icon:'⚿', brief:'Shift each letter back to read the password.'},
  anomaly:{name:'Log forensics', sk:'for', icon:'⌕', brief:'Click the one suspicious log line.'},
  pattern:{name:'Signature match', sk:'mal', icon:'▦', brief:'Click every box that matches the virus.'},
  lock:{name:'Barrier lock', sk:'cry', icon:'⛓', brief:'Guess the 4-digit code.'},
  route:{name:'Network routing', sk:'net', icon:'⌬', brief:'Pick a path with low numbers.'},
  timing:{name:'Firewall window', sk:'def', icon:'◎', brief:'Press SPACE inside the green zone.'},
  select:{name:'Target identification', sk:'soc', icon:'◉', brief:'Pick the person who matches all clues.'}
};
const isEvil = () => S.player.campaign === 'evil';
const Challenges = {

  // MAIN HACK: any key = code + progress. Trace alerts demand one specific key fast.
  breach(el, ctx, done){
    const T = ctx.target || 'TARGET'; const host = T.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10) + '.net';
    const lines = [`$ connect ${host}`, `>> handshake ${host}:443 ... OK`, `$ ./crack --target "${T}"`, `for (i = 0; i < firewall.layers; i++) bypass(layer[i]);`, `>> layer bypassed`, `$ inject --payload ghost.bin`, `uint8_t key[32] = { 0x7f, 0x3a, 0x1c, 0x08, 0xee, 0x21 };`, `>> decrypting vault ... ████░░░░`, `while (!root) { escalate(); }`, `>> access level: ADMIN`, `$ download /vault/${host.split('.')[0]}_records.db`, `SELECT * FROM accounts WHERE balance > 1000000;`, `>> 4,096 rows`, `$ rm -rf /logs/trace_*`, `>> covering tracks ... done`, `if (alarm.triggered) alarm.silence();`, `$ tunnel --hop 7 --mask random`, `>> proxy chain: 7 hops`, `function ghost(){ return mask(identity); }`, `>> encryption: broken`].join('\n') + '\n';
    const need = Math.round(55 + ctx.diff * 18); const secs = (14 + ctx.diff * 4) * ctx.time;
    const stages = ['Bypassing firewall', 'Cracking encryption', 'Getting admin access', isEvil() ? 'Stealing the data' : 'Locking them out'];
    el.innerHTML = `<div class="chead"><span class="cicon">⌨</span><div><h3>${isEvil() ? 'HACK IN' : 'COUNTER-HACK'}</h3><p>Smash any keys. When a red alert pops up, press that key fast.</p></div><div class="cdiff">${'▮'.repeat(ctx.diff)}${'▯'.repeat(5 - ctx.diff)}</div></div>
      <div class="ctimer"><i></i><b></b></div>
      <div class="hackscr"><pre class="hackout"></pre><div class="alert" hidden></div><div class="hackhint">TYPE ANYTHING ⌨</div></div>
      <div class="hackbars"><div><span class="hst">${stages[0]}</span><b class="hp g">0%</b></div><div class="bar"><i class="pbarfill" style="width:0"></i></div>
      <div style="margin-top:8px"><span>Trace</span><b class="ht d">0%</b></div><div class="bar d"><i class="tbarfill" style="width:0"></i></div></div>
      <button class="btn pri big tapbtn">TAP TO HACK</button>`;
    const out = el.querySelector('.hackout'), al = el.querySelector('.alert'), hint = el.querySelector('.hackhint');
    let prog = 0, trace = 0, pos = Math.floor(Math.random() * 200), keys = 0, alertKey = null, alertT = null, nextAlert = ri(14, 22), blocked = 0, missed = 0, over = false;
    const keysPool = 'ASDFGHJKLQWERTYUIOPZXCVBNM';
    const draw = () => { const p = Math.min(100, prog / need * 100); el.querySelector('.pbarfill').style.width = p + '%'; el.querySelector('.hp').textContent = Math.floor(p) + '%'; el.querySelector('.hst').textContent = stages[Math.min(3, Math.floor(p / 25))]; el.querySelector('.tbarfill').style.width = trace + '%'; el.querySelector('.ht').textContent = Math.round(trace) + '%'; };
    const end = () => { if (over) return; over = true; tm.stop(); clearTimeout(alertT); window.removeEventListener('keydown', key); const p = Math.min(1, prog / need);
      const s = Math.round(clamp(p * 75 + (1 - trace / 100) * 20 + (p >= 1 ? tm.left() / secs * 15 : 0) + blocked * 2, 0, 100)); out.textContent += p >= 1 ? '\n>> ACCESS GRANTED ✓\n' : trace >= 100 ? '\n>> TRACED. CONNECTION CUT ✕\n' : '\n>> TIME OUT ✕\n'; out.scrollTop = out.scrollHeight; done(s, `${Math.floor(p * 100)}% hacked · ${blocked} alerts blocked · ${missed} missed`); };
    const fireAlert = () => { alertKey = pick(keysPool.split('')); al.hidden = false; al.innerHTML = `⚠ TRACE ALERT! PRESS <b>${alertKey}</b>`; ctx.sfx('err'); const win = (1700 + ctx.skill * 150) * Math.max(0.8, ctx.time);
      alertT = setTimeout(() => { if (!alertKey) return; alertKey = null; al.hidden = true; missed++; trace = Math.min(100, trace + 22 + ctx.diff * 3); el.querySelector('.hackscr').classList.add('shake'); setTimeout(() => el.querySelector('.hackscr')?.classList.remove('shake'), 300); draw(); if (trace >= 100) end(); }, win); };
    const press = k => {
      if (over) return;
      if (alertKey) { if (k && k.toUpperCase() === alertKey) { clearTimeout(alertT); alertKey = null; al.hidden = true; blocked++; ctx.sfx('ok'); out.textContent += `\n>> trace blocked ✓\n`; nextAlert = keys + ri(12, 22); } return; }
      hint.hidden = true; keys++;
      const n = ri(4, 9); out.textContent += lines.substr(pos % lines.length, n); pos += n;
      if (out.textContent.length > 4000) out.textContent = out.textContent.slice(-3000);
      out.scrollTop = out.scrollHeight; prog++; if (keys % 2) ctx.sfx('key');
      if (keys >= nextAlert && prog < need) fireAlert();
      draw(); if (prog >= need) { ctx.sfx('ok'); end(); }
    };
    const key = e => { if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 && e.key !== 'Enter' && e.key !== 'Backspace') return; e.preventDefault(); press(e.key.length === 1 ? e.key : ''); };
    window.addEventListener('keydown', key);
    el.querySelector('.tapbtn').onclick = () => press('#'); al.onclick = () => press(alertKey);
    const tm = this.timer(el, secs, end); draw();
    return () => { over = true; tm.stop(); clearTimeout(alertT); window.removeEventListener('keydown', key); };
  },
  timer(el, secs, onEnd){
    const bar = el.querySelector('.ctimer i'), lab = el.querySelector('.ctimer b');
    const t0 = performance.now(); let dead = false;
    const f = () => { if (dead) return; const left = Math.max(0, secs - (performance.now() - t0) / 1000); if (bar) { bar.style.width = (left / secs * 100) + '%'; bar.classList.toggle('low', left < secs * 0.25); } if (lab) lab.textContent = left.toFixed(1) + 's'; if (left <= 0) { dead = true; onEnd(); } else requestAnimationFrame(f); };
    requestAnimationFrame(f);
    return {stop(){ dead = true; }, left(){ return Math.max(0, secs - (performance.now() - t0) / 1000); }};
  },
  head(type, ctx, extra = ''){ const i = CH_INFO[type]; return `<div class="chead"><span class="cicon">${i.icon}</span><div><h3>${i.name}</h3><p>${i.brief}</p></div><div class="cdiff">DIFF ${'▮'.repeat(ctx.diff)}${'▯'.repeat(5 - ctx.diff)}</div></div><div class="ctimer"><i></i><b></b></div>${extra}`; },

  sequence(el, ctx, done){
    const glyphs = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const rounds = 3; const len = 4 + ctx.diff;
    let r = 0, pos = 0, errors = 0, seq = '';
    const secs = (7 + len * 1.1) * rounds / 2.2 * ctx.time * (1 + eff('seq'));
    el.innerHTML = this.head('sequence', ctx, `<div class="seqwrap"><div class="seqround"></div><div class="seq"></div><p class="hint">Type on your keyboard. Mistakes cost points.</p></div>`);
    const show = () => { seq = Array.from({length:len}, () => pick(glyphs.split(''))).join(''); pos = 0; el.querySelector('.seqround').textContent = `SEQUENCE ${r + 1} / ${rounds}`; draw(); };
    const draw = () => { el.querySelector('.seq').innerHTML = seq.split('').map((c, i) => `<span class="${i < pos ? 'ok' : i === pos ? 'cur' : ''}">${c}</span>`).join(''); };
    const finish = () => { tm.stop(); window.removeEventListener('keydown', key); const comp = (r + pos / len) / rounds; done(Math.round(clamp(comp * 100 - errors * 6 + (comp >= 1 ? tm.left() / secs * 15 : 0), 0, 100)), `${errors} errors`); };
    const key = e => { if (e.key.length !== 1) return; e.preventDefault(); const k = e.key.toUpperCase(); if (k === seq[pos]) { pos++; ctx.sfx('tick'); if (pos >= len) { r++; if (r >= rounds) return finish(); show(); return; } } else { errors++; ctx.sfx('err'); el.querySelector('.seq').classList.add('shake'); setTimeout(() => el.querySelector('.seq')?.classList.remove('shake'), 300); } draw(); };
    window.addEventListener('keydown', key); show();
    const tm = this.timer(el, secs, finish);
    return () => { tm.stop(); window.removeEventListener('keydown', key); };
  },

  cipher(el, ctx, done){
    const words = ['ORCHID','LANTERN','SPECTRE','HARBOR','VELVET','MERIDIAN','CASCADE','OBSIDIAN','PHANTOM','NIGHTJAR','SILICA','EMBER','TUNDRA','KESTREL','MONOLITH','ZEPHYR'];
    const w = pick(words.filter(x => x.length <= 5 + ctx.diff)); const shift = ri(2, 9 + ctx.diff);
    const enc = w.split('').map(c => String.fromCharCode((c.charCodeAt(0) - 65 + shift) % 26 + 65)).join('');
    const hintLetter = eff('cipherHint') > 0 || ctx.skill >= 3;
    const clue = ctx.diff <= 2 ? `shift = ${shift}` : `shift = ${shift - 1} + 1`;
    const secs = (40 + w.length * 4) * ctx.time;
    el.innerHTML = this.head('cipher', ctx, `<div class="ciph"><div class="intercept"><span class="muted">INTERCEPT ::</span> <b>${enc}</b></div><div class="muted small">Analyst note: each letter was shifted forward in the alphabet. <code>${clue}</code>. Shift back to decode.${hintLetter ? ` First letter: <b>${w[0]}</b>.` : ''}</div>
      <div class="abc">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => `<span>${c}</span>`).join('')}</div>
      <form class="row"><input class="inp mono" maxlength="${w.length}" placeholder="decoded keyword" autocomplete="off" spellcheck="false"><button class="btn pri">Submit</button></form><p class="fb small"></p></div>`);
    let tries = 0; const inp = el.querySelector('input'); setTimeout(() => inp.focus(), 50);
    const end = s => { tm.stop(); done(s, `${tries} tries`); };
    el.querySelector('form').onsubmit = e => { e.preventDefault(); const v = inp.value.trim().toUpperCase(); if (!v) return; tries++;
      if (v === w) { ctx.sfx('ok'); end(Math.round(clamp(55 + tm.left() / secs * 45 - (tries - 1) * 12, 20, 100))); }
      else { ctx.sfx('err'); const right = v.split('').filter((c, i) => c === w[i]).length; el.querySelector('.fb').textContent = `✕ Wrong. ${right} letter(s) in the right position.`; inp.value = ''; if (tries >= 4) end(right / w.length * 30); } };
    const tm = this.timer(el, secs, () => end(0));
    return () => tm.stop();
  },

  anomaly(el, ctx, done){
    // generate fictional access log, one row matches the profile
    const users = ['j.marsh','k.oduya','svc-backup','r.ilyin','t.ferreira','a.nakamura','m.quist','ops-bot','l.brandt','d.haddad','n.sato','p.reyes'];
    const regions = ['HQ-LAN','VPN-NORTH','VPN-EAST','BRANCH-7','DC-02','REMOTE'];
    const n = 8 + ctx.diff * 2;
    const rows = Array.from({length:n}, () => ({u:pick(users), h:ri(8, 18), mb:ri(1, 90), reg:pick(regions), act:pick(['READ','READ','WRITE','LOGIN','EXPORT'])}));
    const bad = {u:pick(users), h:pick([2, 3, 4, 23]), mb:ri(800, 4000), reg:pick(['REMOTE','VPN-EAST']), act:'EXPORT'};
    // decoys share some features
    const decoys = [{...bad, h:ri(9, 17)}, {...bad, mb:ri(20, 80)}, {...bad, act:'READ'}];
    let all = shuffle(rows.slice(0, n - 4).concat(decoys, [bad]));
    const hide = eff('anomHint') > 0 || ctx.skill >= 4;
    if (hide) all = all.filter(r => !(r !== bad && decoys.includes(r) && decoys.indexOf(r) < 2));
    const secs = (35 + n * 2) * ctx.time;
    el.innerHTML = this.head('anomaly', ctx, `<div class="intelbox"><b>Intel profile:</b> an <b>EXPORT</b> outside business hours (before 06:00 or after 22:00) moving <b>over 500 MB</b>.</div>
      <div class="scroll"><table class="tbl click"><thead><tr><th>Time</th><th>Account</th><th>Origin</th><th>Action</th><th>Volume</th></tr></thead><tbody>${all.map((r, i) => `<tr data-i="${i}"><td class="mono">${String(r.h).padStart(2, '0')}:${String(ri(0, 59)).padStart(2, '0')}</td><td class="mono">${r.u}</td><td>${r.reg}</td><td>${r.act}</td><td class="mono">${r.mb} MB</td></tr>`).join('')}</tbody></table></div><p class="fb small"></p>`);
    let wrong = 0;
    const end = s => { tm.stop(); done(s, `${wrong} wrong picks`); };
    el.querySelectorAll('tbody tr').forEach(tr => tr.onclick = () => { const r = all[+tr.dataset.i]; if (r === bad) { tr.classList.add('hit'); ctx.sfx('ok'); setTimeout(() => end(Math.round(clamp(60 + tm.left() / secs * 40 - wrong * 22, 10, 100))), 400); } else { wrong++; tr.classList.add('miss'); ctx.sfx('err'); el.querySelector('.fb').textContent = '✕ That row does not match every part of the profile.'; if (wrong >= 3) end(5); } });
    const tm = this.timer(el, secs, () => end(0));
    return () => tm.stop();
  },

  pattern(el, ctx, done){
    const sym = ['◆','◇','▲','△','■','□','●','○','✦','✧','⬢','⬡'];
    const sigLen = 2; const sig = Array.from({length:sigLen}, () => pick(sym)).join('');
    const size = 4 + Math.min(2, Math.floor(ctx.diff / 2)); const cells = size * size; const k = 3 + Math.floor(ctx.diff / 2);
    const near = s => s.split('').map(c => Math.random() < 0.5 ? c : pick(sym)).join('');
    let grid = Array.from({length:cells}, () => { let v; do { v = Math.random() < 0.4 ? near(sig) : pick(sym) + pick(sym); } while (v === sig); return v; });
    const hits = shuffle([...Array(cells).keys()]).slice(0, k); hits.forEach(i => grid[i] = sig);
    const secs = (25 + cells * 0.8) * ctx.time;
    el.innerHTML = this.head('pattern', ctx, `<div class="sigline">HOSTILE SIGNATURE <b>${sig}</b> <span class="muted">· find all ${k}</span></div><div class="pgrid" style="grid-template-columns:repeat(${size},1fr)">${grid.map((g, i) => `<button class="pcell" data-i="${i}">${g}</button>`).join('')}</div><p class="fb small"></p>`);
    let found = 0, wrong = 0;
    const end = () => { tm.stop(); done(Math.round(clamp(found / k * 80 + (found === k ? tm.left() / secs * 20 : 0) - wrong * 10, 0, 100)), `${found}/${k} found`); };
    el.querySelectorAll('.pcell').forEach(b => b.onclick = () => { if (b.disabled) return; b.disabled = true; if (grid[+b.dataset.i] === sig) { found++; b.classList.add('hit'); ctx.sfx('ok'); if (found === k) end(); } else { wrong++; b.classList.add('miss'); ctx.sfx('err'); } el.querySelector('.fb').textContent = `${found}/${k} signatures isolated · ${wrong} false positives`; });
    const tm = this.timer(el, secs, end);
    return () => tm.stop();
  },

  lock(el, ctx, done){
    const digits = 6; const code = Array.from({length:4}, () => ri(0, digits - 1));
    const maxT = 8 - Math.floor(ctx.diff / 2) + eff('lockTries') + (ctx.skill >= 3 ? 1 : 0);
    const secs = 90 * ctx.time; let cur = [], hist = [];
    el.innerHTML = this.head('lock', ctx, `<p class="small muted">Digits 0–${digits - 1}. <b class="g">●</b> right digit, right slot. <b class="w">●</b> right digit, wrong slot. ${maxT} attempts.</p><div class="lockrow cur"></div><div class="keys">${[...Array(digits).keys()].map(d => `<button class="btn key" data-d="${d}">${d}</button>`).join('')}<button class="btn key" data-d="del">⌫</button></div><div class="lockhist"></div>`);
    const draw = () => { el.querySelector('.lockrow.cur').innerHTML = [0, 1, 2, 3].map(i => `<span>${cur[i] ?? '_'}</span>`).join('');
      el.querySelector('.lockhist').innerHTML = hist.map(h => `<div class="lockrow"><span>${h.g.join('</span><span>')}</span><em>${'<b class="g">●</b>'.repeat(h.a)}${'<b class="w">●</b>'.repeat(h.b)}${'<b class="n">●</b>'.repeat(4 - h.a - h.b)}</em></div>`).join(''); };
    const end = s => { tm.stop(); window.removeEventListener('keydown', key); done(s, `${hist.length} attempts`); };
    const push = d => { if (d === 'del') { cur.pop(); draw(); return; } if (cur.length >= 4) return; cur.push(d); ctx.sfx('tick'); draw(); if (cur.length === 4) setTimeout(guess, 120); };
    const guess = () => { const g = cur.slice(); let a = 0, b = 0; const cc = code.slice(), gg = g.slice();
      for (let i = 0; i < 4; i++) if (gg[i] === cc[i]) { a++; cc[i] = gg[i] = null; }
      for (let i = 0; i < 4; i++) if (gg[i] !== null) { const j = cc.indexOf(gg[i]); if (j >= 0) { b++; cc[j] = null; } }
      hist.unshift({g, a, b}); cur = []; draw();
      if (a === 4) { ctx.sfx('ok'); end(Math.round(clamp(100 - (hist.length - 1) * (40 / maxT) + tm.left() / secs * 10, 35, 100))); }
      else { ctx.sfx('err'); if (hist.length >= maxT) end(Math.round(hist[0].a * 8 + hist[0].b * 3)); } };
    const key = e => { if (/^[0-9]$/.test(e.key) && +e.key < digits) push(+e.key); if (e.key === 'Backspace') push('del'); };
    el.querySelectorAll('.key').forEach(b => b.onclick = () => push(b.dataset.d === 'del' ? 'del' : +b.dataset.d));
    window.addEventListener('keydown', key); draw();
    const tm = this.timer(el, secs, () => end(Math.round((hist[0]?.a || 0) * 6)));
    return () => { tm.stop(); window.removeEventListener('keydown', key); };
  },

  route(el, ctx, done){
    // layered DAG: cols x rows, move right to adjacent row (+-1). minimize trace cost.
    const cols = 5 + Math.min(2, Math.floor(ctx.diff / 2)), rows = 4;
    const cost = Array.from({length:cols}, () => Array.from({length:rows}, () => ri(1, 9)));
    // dp optimal
    const best = Array.from({length:cols}, () => Array(rows).fill(Infinity));
    for (let r = 0; r < rows; r++) best[0][r] = cost[0][r];
    for (let c = 1; c < cols; c++) for (let r = 0; r < rows; r++) for (let d = -1; d <= 1; d++) { const p = r + d; if (p >= 0 && p < rows) best[c][r] = Math.min(best[c][r], best[c - 1][p] + cost[c][r]); }
    const opt = Math.min(...best[cols - 1]);
    const show = eff('routeHint') > 0 || ctx.skill >= 3; const secs = (30 + cols * 6) * ctx.time;
    el.innerHTML = this.head('route', ctx, `<p class="small muted">Click one node per column, left to right. Each hop may move at most one row up or down. Numbers are trace risk ${show ? '(revealed by your tools)' : '(hover a node to probe it, costs time)'}. Lower total = cleaner run.</p><div class="route" style="grid-template-columns:auto repeat(${cols},1fr) auto"><div class="rend">ENTRY</div>${[...Array(cols).keys()].map(c => `<div class="rcol">${[...Array(rows).keys()].map(r => `<button class="rnode" data-c="${c}" data-r="${r}"><span>${show ? cost[c][r] : '?'}</span></button>`).join('')}</div>`).join('')}<div class="rend">CORE</div></div><p class="fb small">Total trace: 0</p>`);
    let path = [], total = 0, probes = 0;
    const end = () => { tm.stop(); const complete = path.length === cols; const s = complete ? clamp(100 - (total - opt) * 9 - probes * 1.5, 25, 100) : path.length / cols * 25; done(Math.round(s), complete ? `trace ${total} vs optimal ${opt}` : 'route incomplete'); };
    const upd = () => el.querySelectorAll('.rnode').forEach(b => { const c = +b.dataset.c, r = +b.dataset.r; const nextCol = path.length; const prev = path[path.length - 1];
      b.classList.toggle('avail', c === nextCol && (prev === undefined || Math.abs(prev - r) <= 1)); b.classList.toggle('on', path[c] === r); });
    el.querySelectorAll('.rnode').forEach(b => {
      const c = +b.dataset.c, r = +b.dataset.r;
      if (!show) b.onmouseenter = () => { if (b.dataset.p) return; b.dataset.p = 1; probes++; b.querySelector('span').textContent = cost[c][r]; };
      b.onclick = () => { if (!b.classList.contains('avail')) return; path.push(r); total += cost[c][r]; b.querySelector('span').textContent = cost[c][r]; ctx.sfx('tick'); el.querySelector('.fb').textContent = `Total trace: ${total}`; upd(); if (path.length === cols) setTimeout(end, 300); };
    });
    upd(); const tm = this.timer(el, secs, end);
    return () => tm.stop();
  },

  timing(el, ctx, done){
    const rounds = 3; let r = 0, scores = [], pos = 0, dir = 1, raf, waiting = false;
    const width = (22 - ctx.diff * 2.5) * (1 + eff('timing')) * (1 + ctx.skill * 0.06);
    const speed = (0.55 + ctx.diff * 0.15) / Math.max(0.7, ctx.time);
    let zone = 0;
    el.innerHTML = this.head('timing', ctx, `<div class="tround"></div><div class="tbar"><div class="tzone"></div><div class="tmark"></div></div><button class="btn pri big">LOCK (SPACE)</button><p class="fb small"></p>`);
    const bar = el.querySelector('.tbar'), mark = el.querySelector('.tmark'), zEl = el.querySelector('.tzone');
    const setup = () => { zone = rnd(10, 90 - width); zEl.style.left = zone + '%'; zEl.style.width = width + '%'; el.querySelector('.tround').textContent = `WINDOW ${r + 1} / ${rounds}`; waiting = false; };
    let last = performance.now();
    const loop = t => { const dt = (t - last) / 16.67; last = t; pos += dir * speed * dt; if (pos > 100) { pos = 100; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } mark.style.left = pos + '%'; raf = requestAnimationFrame(loop); };
    const hit = () => { if (waiting) return; waiting = true; const c = zone + width / 2; const off = Math.abs(pos - c); const inside = pos >= zone && pos <= zone + width;
      const s = inside ? Math.round(100 - off / (width / 2) * 35) : Math.max(0, Math.round(40 - (off - width / 2) * 4)); scores.push(s);
      ctx.sfx(inside ? 'ok' : 'err'); bar.classList.add(inside ? 'good' : 'bad'); el.querySelector('.fb').textContent = inside ? `✓ Locked inside the window (${s})` : `✕ Missed the window (${s})`;
      setTimeout(() => { bar.classList.remove('good', 'bad'); r++; if (r >= rounds) end(); else setup(); }, 650); };
    const end = () => { cancelAnimationFrame(raf); tm.stop(); window.removeEventListener('keydown', key); const avg = scores.reduce((a, b) => a + b, 0) / rounds; done(Math.round(avg), scores.join(' / ')); };
    const key = e => { if (e.code === 'Space') { e.preventDefault(); hit(); } };
    window.addEventListener('keydown', key); el.querySelector('.big').onclick = hit; setup(); raf = requestAnimationFrame(loop);
    const tm = this.timer(el, 45 * ctx.time, () => { while (scores.length < rounds) scores.push(0); end(); });
    return () => { cancelAnimationFrame(raf); tm.stop(); window.removeEventListener('keydown', key); };
  },

  select(el, ctx, done){
    const roles = ['Sysadmin','Finance clerk','Contractor','Executive assistant','Night-shift operator','Vendor rep'];
    const habits = ['logs in from home on weekends','recently passed over for promotion','reuses one handle everywhere','posts office photos publicly','badge used at odd hours','argued with IT last month'];
    const sites = ['HQ','Branch-3','Data center','Remote'];
    const n = 4; const profs = Array.from({length:n + Math.floor(ctx.diff / 2)}, () => ({name:`${pick(FIRST)} ${pick(LAST)}`, role:pick(roles), habit:pick(habits), site:pick(sites), yrs:ri(1, 15)}));
    const ans = profs[0]; profs.slice(1).forEach(p => { if (p.role === ans.role && p.habit === ans.habit && p.site === ans.site) p.site = sites[(sites.indexOf(ans.site) + 1) % 4]; });
    // decoys share 2 of 3 clues
    profs.slice(1, 3).forEach((p, i) => { p.role = ans.role; if (i === 0) { p.habit = ans.habit; if (p.site === ans.site) p.site = sites[(sites.indexOf(ans.site) + 1) % 4]; } else { p.site = ans.site; if (p.habit === ans.habit) p.habit = habits[(habits.indexOf(ans.habit) + 1) % habits.length]; } });
    const list = shuffle(profs); const secs = (40 + list.length * 5) * ctx.time;
    const isEvilC = isEvil();
    el.innerHTML = this.head('select', ctx, `<div class="intelbox"><b>${isEvilC ? 'Who is the likely inside contact' : 'Who is the likely insider'}?</b> Clues: role is <b>${ans.role}</b> · works at <b>${ans.site}</b> · ${ans.habit}.</div><div class="cards">${list.map((p, i) => `<button class="pcard" data-i="${i}"><b>${p.name}</b><span>${p.role}</span><span>${p.site} · ${p.yrs} yrs</span><em>${p.habit}</em></button>`).join('')}</div><p class="fb small"></p>`);
    let wrong = 0; const end = s => { tm.stop(); done(s, `${wrong} wrong`); };
    el.querySelectorAll('.pcard').forEach(b => b.onclick = () => { const p = list[+b.dataset.i]; if (p === ans) { b.classList.add('hit'); ctx.sfx('ok'); setTimeout(() => end(Math.round(clamp(60 + tm.left() / secs * 40 - wrong * 25, 10, 100))), 350); } else { wrong++; b.classList.add('miss'); b.disabled = true; ctx.sfx('err'); el.querySelector('.fb').textContent = '✕ Does not match all clues.'; if (wrong >= 2) end(10); } });
    const tm = this.timer(el, secs, () => end(0));
    return () => tm.stop();
  }
};
