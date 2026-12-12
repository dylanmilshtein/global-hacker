// ===== GLOBAL HACKER :: TerminalSimulator =====
const Term = {
  split:false, focused:0, inst:[],
  page(el){
    el.innerHTML = `<div class="ph"><div><h1>Terminal</h1><p>FREE mode: mash any key and watch decorative code pour out. COMMAND mode: type <code>help</code> to drive the game from the shell.</p></div><span class="sp"></span>
      <button class="btn sm" id="tsplit">${this.split ? 'Single window' : 'Split: 2 windows'}</button></div>
      <div class="tgrid ${this.split ? 'two' : ''}" id="tgrid"></div>`;
    const grid = $('#tgrid'); this.inst = [];
    const n = this.split ? 2 : 1;
    for (let i = 0; i < n; i++) { const d = document.createElement('div'); grid.appendChild(d); this.inst.push(this.create(d, {id:i, mode:i === 0 ? 'free' : 'cmd'})); }
    $('#tsplit').onclick = () => { this.split = !this.split; UI.go('terminal'); };
    this.focus(0);
    const key = e => this.inst[this.focused] && this.inst[this.focused].key(e);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); this.inst.forEach(t => t.destroy()); };
  },
  focus(i){ this.focused = i; this.inst.forEach((t, j) => t.el.classList.toggle('focus', i === j)); const t = this.inst[i]; if (t && t.mode === 'cmd') setTimeout(() => t.input.focus(), 0); },
  create(host, o){
    const t = {mode:o.mode, hist:[], hi:0, codePos:Math.floor(Math.random() * FREE_CODE.length), keys:0, timers:[], theme:'green'};
    host.innerHTML = `<div class="term"><div class="thd"><span class="lights"><i></i><i></i><i></i></span><span>tty${o.id} · ${esc(S.player.alias.toLowerCase())}@gh-sim</span><span class="sp"></span>
      <button class="btn sm" data-m="free">FREE</button><button class="btn sm" data-m="cmd">COMMAND</button></div>
      <div class="tout"></div><div class="tline"><span>${esc(S.player.alias.toLowerCase())}$</span><input spellcheck="false" autocomplete="off" aria-label="terminal input"><i class="caret"></i></div></div>`;
    t.el = host.firstChild; t.out = t.el.querySelector('.tout'); t.input = t.el.querySelector('input'); t.line = t.el.querySelector('.tline');
    t.el.addEventListener('mousedown', () => Term.focus(o.id));
    const print = (s, cls = '') => { const d = document.createElement('div'); if (cls) d.className = 'l-' + cls; d.textContent = s; t.out.appendChild(d); t.trim(); t.out.scrollTop = t.out.scrollHeight; return d; };
    t.print = print;
    t.trim = () => { while (t.out.childNodes.length > 400) t.out.removeChild(t.out.firstChild); };
    t.typeOut = (s, cls = '', speed = 8) => new Promise(res => { const d = print('', cls); let i = 0; const f = () => { d.textContent = s.slice(0, i += 2); t.out.scrollTop = t.out.scrollHeight; if (i < s.length) t.timers.push(setTimeout(f, speed)); else res(); }; f(); });
    t.progress = (label, ms = 1200) => new Promise(res => { const d = print('', 'info'); const t0 = performance.now(); const f = () => { const p = Math.min(1, (performance.now() - t0) / ms); const n = Math.round(p * 24); d.textContent = `${label.padEnd(26, '.')} [${'█'.repeat(n)}${'░'.repeat(24 - n)}] ${Math.round(p * 100)}%`; if (p < 1) t.timers.push(setTimeout(f, 40)); else res(); }; f(); });
    t.setMode = m => { t.mode = m; t.el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('pri', b.dataset.m === m)); t.line.style.display = m === 'cmd' ? '' : 'none';
      if (m === 'free') { if (!t.out.lastChild || !t.out.lastChild.dataset?.free) { print('── FREE TYPING MODE · press any key · output is decorative and non-executable ──', 'mut'); t.cur = print(''); t.cur.dataset.free = 1; } }
      else { print('── COMMAND MODE · type "help" ──', 'mut'); t.input.focus(); } };
    t.el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => t.setMode(b.dataset.m));
    // FREE typing: each key drops a chunk of decorative code
    t.key = e => {
      if (t.mode !== 'free' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (['Shift','Control','Alt','Meta','CapsLock','Tab'].includes(e.key)) return;
      if (e.target && e.target.tagName === 'INPUT') return;
      e.preventDefault();
      const n = ri(3, 7); let chunk = '';
      for (let i = 0; i < n; i++) { chunk += FREE_CODE[t.codePos]; t.codePos = (t.codePos + 1) % FREE_CODE.length; }
      const parts = chunk.split('\n');
      parts.forEach((p, i) => { if (i > 0) { t.cur = print(''); t.cur.dataset.free = 1; } if (!t.cur) { t.cur = print(''); t.cur.dataset.free = 1; } t.cur.textContent += p; });
      t.out.scrollTop = t.out.scrollHeight; t.trim();
      S.keys++; t.keys++; if (S.keys % 3 === 0) Sound.play('key');
      if (t.keys % 90 === 0) { const m = pick([['>> ACCESS SEQUENCE ADVANCING (cosmetic)', 'warn'], ['>> SIM NODE HANDSHAKE ✓', 'ok'], ['>> ENTROPY POOL REFILLED', 'info'], ['>> WARNING: TRACE PROBE DETECTED (just for show)', 'err']]); print(m[0], m[1]); t.cur = print(''); t.cur.dataset.free = 1; t.el.classList.add('glitch'); setTimeout(() => t.el.classList.remove('glitch'), 500); }
      if (S.keys === 1000) checkAch();
      if (S.keys % 250 === 0) { gainXP(5); }
    };
    t.input.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const v = t.input.value; t.input.value = ''; if (v.trim()) { t.hist.push(v); t.hi = t.hist.length; } print(`$ ${v}`, 'in'); Term.run(t, v.trim()); }
      else if (e.key === 'ArrowUp') { if (t.hi > 0) t.input.value = t.hist[--t.hi]; e.preventDefault(); }
      else if (e.key === 'ArrowDown') { if (t.hi < t.hist.length - 1) t.input.value = t.hist[++t.hi]; else { t.hi = t.hist.length; t.input.value = ''; } }
      else if (e.key === 'Tab') { e.preventDefault(); const c = Object.keys(Term.cmds).find(k => k.startsWith(t.input.value)); if (c) t.input.value = c + ' '; }
    });
    t.destroy = () => t.timers.forEach(clearTimeout);
    print(`GH-OS terminal · tty${o.id} · ${new Date().toDateString()} (sim day ${S.day})`, 'mut');
    t.setMode(o.mode);
    return t;
  },
  run(t, line){
    if (!line) return; const [c, ...args] = line.split(/\s+/); const a = args.join(' ');
    const f = this.cmds[c.toLowerCase()]; if (!f) { t.print(`command not found: ${c} (try "help")`, 'err'); Sound.play('err'); return; }
    f(t, a, args);
  },
  cmds:{
    help(t){ t.print([
      'AVAILABLE COMMANDS (simulation only)',
      '  status            operator + organization summary',
      '  missions          list open contracts',
      '  brief <n>         open briefing for mission n',
      '  search <query>    query DARKNET SEARCH index',
      '  open <target-id>  open target page in the Hacker Browser',
      '  intel <target-id> buy the next intel package',
      '  recon <target-id> run passive recon (takes 3 game hours)',
      '  scan              sweep the simulated sector (cosmetic)',
      '  news              latest headlines',
      '  rivals            known rival crews',
      '  theme green|blue|red',
      '  mode free         switch to free typing',
      '  save | clear | whoami | date'].join('\n'), 'info'); },
    clear(t){ t.out.innerHTML = ''; },
    whoami(t){ t.print(`${S.player.alias} · ${rankName()} · ${S.player.org} (${COUNTRY[S.player.country].name})`); },
    date(t){ t.print(`Sim day ${S.day}, ${timeStr()}`); },
    status(t){ const p = S.player; t.print([`OPERATOR  ${p.alias}  LV ${p.level}  (${p.xp}/${xpNeed(p.level)} XP)  SP ${p.sp}`, `RANK      ${rankName()}`, `ORG       ${p.org}  · crew ${S.employees.length}  · HQ: ${HQS[S.hq].name}`, `CREDITS   ${fmt(S.money)}   daily burn ${fmt(dailyCosts())}`, `THREAT    ${threatLevel()[0]}   REP ${repHeadline()}`].join('\n'), 'ok'); },
    missions(t){ if (!S.missions.length) return t.print('no open contracts', 'warn'); S.missions.forEach((m, i) => t.print(`[${i + 1}] ${m.name.padEnd(46).slice(0, 46)} diff ${m.diff}  ${fmt(m.reward)}`)); t.print('use "brief <n>"', 'mut'); },
    brief(t, a){ const m = S.missions[+a - 1]; if (!m) return t.print('no such mission', 'err'); Pages.briefing(m); },
    async search(t, a){ if (!a) return t.print('usage: search <query>', 'warn'); await t.progress('querying index', 600); const r = searchIndex(a); if (!r.length) return t.print('0 results', 'warn'); r.slice(0, 10).forEach(x => t.print(`${x.id.padEnd(8)} ${x.name.padEnd(36).slice(0, 36)} SEC ${Math.round(x.sec)}  ${x.ind}`)); },
    open(t, a){ if (!TARGET[a] && !RIVAL[a]) return t.print('unknown id. try search', 'err'); Browser.pending = TARGET[a] ? 'site://' + a : 'crew://' + a; UI.go('browser'); },
    intel(t, a){ if (!TARGET[a]) return t.print('unknown target id', 'err'); const e = buyIntel(a); if (e) t.print(e, 'err'); else { t.print(`intel level on ${TARGET[a].name}: ${intelLevel(a)}/3`, 'ok'); UI.drawTop(); } },
    async recon(t, a){ if (!TARGET[a]) return t.print('unknown target id', 'err'); await t.progress(`passive recon ${a}`, 1600); const r = recon(a); t.print(r.ok ? `recon complete · intel ${intelLevel(a)}/3` : 'recon noticed · target alert raised', r.ok ? 'ok' : 'warn'); UI.drawTop(); },
    async scan(t){ await t.progress('sweeping sector 7', 900); await t.progress('fingerprinting sim nodes', 900); const n = ri(3, 9); for (let i = 0; i < n; i++) t.print(`  node-${ri(10, 99)}.sim   latency ${ri(4, 90)}ms   ${pick(['quiet', 'noisy', 'hardened', 'idle'])}`); t.print('scan complete (cosmetic)', 'mut'); },
    news(t){ S.world.news.slice(0, 8).forEach(n => t.print(`[D${n.d}] ${n.src}: ${n.t}`)); },
    rivals(t){ RIVALS.forEach(r => t.print(`${r.name.padEnd(16)} ${r.type.padEnd(18)} rel ${Math.round(S.world.rivals[r.id].rel)}`)); },
    theme(t, a){ t.el.classList.remove('theme-red', 'theme-blue'); if (a === 'red' || a === 'blue') t.el.classList.add('theme-' + a); t.print('theme set', 'ok'); },
    mode(t, a){ if (a === 'free') t.setMode('free'); else t.print('usage: mode free', 'warn'); },
    save(t){ SaveManager.save(); t.print('saved', 'ok'); },
    ls(t){ t.print('missions/  targets/  crew/  vault.sim  README.txt'); },
    cat(t, a){ t.print(a === 'README.txt' ? 'Everything on this machine is fiction. Have fun.' : 'cat: permission denied (sim)', a === 'README.txt' ? 'ok' : 'err'); },
    sudo(t){ t.print('nice try.', 'warn'); }
  }
};
