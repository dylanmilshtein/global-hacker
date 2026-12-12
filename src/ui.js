// ===== GLOBAL HACKER :: UI core (shell, nav, toasts, modal, sound, clock) =====
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct = (v, cls = '') => `<div class="bar ${cls}"><i style="width:${clamp(v, 0, 100)}%"></i></div>`;
const secCls = v => v >= 80 ? 'd' : v >= 60 ? 'w' : v >= 40 ? 'b' : 'g';
const timeStr = () => `${String(Math.floor(S.min / 60)).padStart(2, '0')}:${String(S.min % 60).padStart(2, '0')}`;
const diffBar = d => `<span class="diff">${'▮'.repeat(d)}${'▯'.repeat(5 - d)}</span>`;

const Sound = {
  ctx:null,
  play(kind){
    if (!S || !S.settings.sound) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      const map = {tick:[1400, 0.025, 'square', 0.03], ok:[880, 0.12, 'sine', 0.08], err:[180, 0.15, 'sawtooth', 0.06], key:[600 + Math.random() * 900, 0.018, 'square', 0.015], win:[660, 0.4, 'triangle', 0.1], lose:[140, 0.5, 'sawtooth', 0.07], open:[520, 0.06, 'sine', 0.04]};
      const [f, d, type, v] = map[kind] || map.tick;
      o.type = type; o.frequency.value = f; g.gain.value = v; g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d);
      if (kind === 'win') o.frequency.exponentialRampToValueAtTime(1320, c.currentTime + d);
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + d);
    } catch(e){}
  }
};

function toast(t, k = 'info'){ const el = document.createElement('div'); el.className = 'toast ' + k; el.textContent = t; $('#toasts').appendChild(el); setTimeout(() => el.remove(), 4200); }
Bus.on('toast', d => toast(d.t, d.k));

function modal(html, cls = ''){
  closeModal(); const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.innerHTML = `<div class="modal ${cls}">${html}</div>`;
  bg.addEventListener('mousedown', e => { if (e.target === bg) closeModal(); }); document.body.appendChild(bg); return bg.firstChild;
}
function closeModal(){ $$('.modal-bg').forEach(m => m.remove()); }
function confirmBox(title, body, okLabel, onOk, danger){ const m = modal(`<h2>${title}</h2><p class="muted">${body}</p><div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn" data-x>Cancel</button><button class="btn ${danger ? 'dan' : 'pri'}" data-ok>${okLabel}</button></div>`); m.querySelector('[data-x]').onclick = closeModal; m.querySelector('[data-ok]').onclick = () => { closeModal(); onOk(); }; }
// result of an action that returns an error string or null
function act(err, okMsg){ if (err) { toast(err, 'danger'); Sound.play('err'); return false; } if (okMsg) toast(okMsg, 'ok'); Sound.play('ok'); UI.refresh(); return true; }

const NAV = [
  ['PLAY'],['dashboard','Home','⌂'],['missions','Missions','◆'],['browser','Hacker Browser','◎'],['terminal','Terminal','>_'],['skills','Skills','✦'],
  ['GROW'],['recruitment','Hire hackers','⊕'],['organization','Headquarters','⬢'],['market','Darknet Market','⚑'],['research','Research','⚗'],['finance','Money & Crypto','₵'],
  ['WORLD'],['map','World Map','◍'],['intelligence','Targets','◉'],['rivals','Rival Crews','☠'],['comms','Messages','✉'],
  [''],['options','Settings','⚙']
];

const UI = {
  page:'dashboard', inOp:false, cleanup:null,
  shell(){
    $('#app').innerHTML = `<div class="top"><div class="brand"><i>▲</i>GLOBAL<i>/</i>HACKER</div><div class="tstats" id="tstats"></div></div>
      <div class="body"><nav class="nav" id="nav"></nav><main class="main" id="main"></main></div>`;
    this.drawNav(); this.drawTop();
  },
  drawNav(){
    const unread = Comms.unread();
    $('#nav').innerHTML = NAV.map(([id, l, ic]) => !l ? `<div class="navsec">${id}</div>` : `<button data-p="${id}" class="${this.page === id ? 'on' : ''}" title="${l}"><span class="ic">${ic}</span><span class="lb">${l}</span>${id === 'comms' && unread ? `<span class="badge">${unread}</span>` : ''}${id === 'missions' && S.missions.length ? `<span class="badge" style="background:#1d3a2f;color:var(--g)">${S.missions.length}</span>` : ''}</button>`).join('') +
      `<div class="pcard2"><div class="ava" style="color:${S.player.logo.color}">${S.player.avatar}</div><div class="pt"><b style="font-size:13px">${esc(S.player.alias)}</b><div class="muted small">LV ${S.player.level} · ${rankName()}</div></div></div>`;
    $$('#nav button').forEach(b => b.onclick = () => this.go(b.dataset.p));
  },
  drawTop(){
    const [tl, tc] = threatLevel(); const sp = S.settings.speed;
    $('#tstats').innerHTML = `<span class="tsi hide-s"><span class="dot ${isGood() ? 'b' : 'd'}"></span>${esc(S.player.org)}</span>
      <span class="tsi">DAY <b>${S.day}</b> <b>${timeStr()}</b></span>
      <span class="tsi"><b style="color:${S.money < 0 ? 'var(--d)' : 'var(--g)'}">${fmt(S.money)}</b></span>
      <span class="tsi hide-s">REP <b>${repHeadline()}</b></span>
      <span class="tsi hide-s">THREAT <b class="${tc === 'danger' ? 'd' : tc === 'warn' ? 'w' : tc === 'ok' ? 'g' : 'bl'}">${tl}</b></span>
      <span class="tsi hide-s">LV <b>${S.player.level}</b> ${pct(S.player.xp / xpNeed(S.player.level) * 100, 'b').replace('class="bar', 'style="width:60px;display:inline-block;vertical-align:middle" class="bar')}</span>
      <span class="speed">${[[0,'❚❚'],[1,'▶'],[2,'▶▶'],[4,'▶▶▶']].map(([v, l]) => `<button data-s="${v}" class="${sp === v ? 'on' : ''}" title="Game speed">${l}</button>`).join('')}</span>`;
    $$('#tstats .speed button').forEach(b => b.onclick = () => { S.settings.speed = +b.dataset.s; this.drawTop(); });
  },
  go(p, arg){
    if (this.inOp) { toast('Finish or abort the active operation first.', 'warn'); return; }
    if (this.cleanup) { this.cleanup(); this.cleanup = null; }
    this.page = p; this.arg = arg; this.drawNav();
    const main = $('#main'); main.scrollTop = 0;
    main.innerHTML = `<div class="page" id="page"></div>`;
    const r = Pages[p](main.firstChild, arg); if (typeof r === 'function') this.cleanup = r;
    try { if (location.hash !== '#' + p) history.replaceState(null, '', '#' + p); } catch(e){}
  },
  refresh(){ // redraw current page cheaply (only pages that are not stateful)
    this.drawTop(); this.drawNav();
    if (this.inOp) return;
    if (['browser','terminal'].includes(this.page)) return;
    const pg = $('#page'); if (!pg) return; const st = $('#main').scrollTop;
    if (this.cleanup) { this.cleanup(); this.cleanup = null; }
    pg.innerHTML = ''; const r = Pages[this.page](pg, this.arg); if (typeof r === 'function') this.cleanup = r; $('#main').scrollTop = st;
  }
};
Bus.on('saved', d => { if (!d.auto) toast('Game saved to slot ' + (S.slot + 1), 'ok'); });
Bus.on('promotion', r => { Sound.play('win'); modal(`<div class="result"><div class="muted mono small">PROMOTION</div><div class="big-o g glitch">${esc(r)}</div><p class="muted">New mission types and higher-tier contracts are now open to you.</p><button class="btn pri" onclick="closeModal()">Continue</button></div>`); });
Bus.on('event', d => toast(`⚡ ${d.title}`, 'warn'));
Bus.on('comms', () => UI.drawNav && S && $('#nav') && UI.drawNav());

// ---------- clock ----------
let clockT = null, lastDay = 0, mktT = 0;
function startClock(){
  clearInterval(clockT);
  clockT = setInterval(() => {
    if (!S || UI.inOp || document.hidden || !S.settings.speed) return;
    const before = S.day;
    advanceTime(20 * S.settings.speed * (S.mode === 'campaign' ? 0.6 : 1)); // 1 real s = 20 game minutes => a day ≈ 72s
    if (++mktT % 6 === 0) Market.tick();
    UI.drawTop();
    if (S.day !== before) { if (['dashboard','missions','map','organization','research','rivals','intelligence','skills'].includes(UI.page)) UI.refresh(); else UI.drawNav(); }
  }, 1000);
}
