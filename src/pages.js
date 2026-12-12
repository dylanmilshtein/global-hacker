// ===== GLOBAL HACKER :: pages =====
const Pages = {
  // ---------- DASHBOARD ----------
  dashboard(el){
    const p = S.player, good = isGood(), [tl, tc] = threatLevel();
    const rk = rankIndex(); const nextR = RANK_LEVELS[rk + 1];
    const rec = S.missions.slice().sort((a, b) => Math.abs(a.diff - (1 + p.level / 3)) - Math.abs(b.diff - (1 + p.level / 3))).slice(0, 3);
    const repRows = good ? [['Government trust', 'trust'], ['Public reputation', 'public'], ['International credibility', 'cred'], ['Intelligence success', 'success'], ['Civilian protection', 'civil']] : [['Underground reputation', 'under'], ['Criminal influence', 'influence'], ['Fear', 'fear'], ['Exposure risk', 'exposure']];
    el.innerHTML = `<div class="hero ${good ? '' : 'evil'}"><div class="ava" style="color:${p.logo.color}">${p.avatar}</div>
        <div><div class="muted mono small">${good ? 'NATIONAL CYBER COMMAND' : 'UNDERGROUND NETWORK'} · ${COUNTRY[p.country].name.toUpperCase()} · ${esc(p.city.toUpperCase())}</div><h1 style="font-size:28px;margin:2px 0">${esc(p.alias)}</h1>
          <div class="row"><span class="tag ${good ? 'b' : 'd'}">${rankName()}</span><span class="muted">${esc(p.org)} <span style="color:${p.logo.color}">${p.logo.glyph}</span></span><span class="tag">${MODES.find(m => m.id === S.mode).name} mode</span></div>
          <div class="row small muted" style="margin-top:8px">LV ${p.level} · ${p.xp}/${xpNeed(p.level)} XP <div style="width:160px">${pct(p.xp / xpNeed(p.level) * 100, 'b')}</div>${nextR ? `next rank at LV ${nextR}` : 'top rank reached'}</div></div>
        <div class="hx row">${p.sp ? `<button class="btn warn" onclick="UI.go('skills')">${p.sp} skill point${p.sp > 1 ? 's' : ''} to spend</button>` : ''}<button class="btn pri" onclick="UI.go('missions')">Mission board →</button></div></div>
      <div class="grid g4" style="margin-top:14px">
        <div class="card stat"><span>Available money</span><b class="${S.money < 0 ? 'd' : 'g'}">${fmt(S.money)}</b><span>burn ${fmt(dailyCosts())}/day</span></div>
        <div class="card stat"><span>Active operations</span><b>${S.delegated.length}</b><span>${S.missions.length} open contracts</span></div>
        <div class="card stat"><span>Team size</span><b>${S.employees.length + 1}</b><span>${HQS[S.hq].slots} desks at HQ</span></div>
        <div class="card stat"><span>Threat level</span><b class="${tc === 'danger' ? 'd' : tc === 'warn' ? 'w' : tc === 'ok' ? 'g' : 'bl'}">${tl}</b><span>attention ${Math.round(S.rep.attention)}</span></div></div>
      <div class="grid g3" style="margin-top:14px">
        <div class="card"><h3>Recommended missions</h3>${rec.map(m => this.mrow(m)).join('') || '<p class="muted">Board is empty.</p>'}</div>
        <div class="card"><h3>Reputation</h3>${repRows.map(([l, k]) => `<div class="kv"><span>${l}</span><b class="mono">${Math.round(S.rep[k])}</b></div>${pct(S.rep[k], k === 'exposure' ? 'd' : good ? 'b' : '')}`).join('')}
          <div class="kv" style="margin-top:6px"><span>Missions</span><b class="mono">${S.stats.ok}✓ ${S.stats.partial}~ ${S.stats.fail}✕</b></div></div>
        <div class="card"><h3>${good ? 'National security status' : 'Heat monitor'}</h3>${good ? this.natStatus() : this.heat()}</div></div>
      <div class="grid g2" style="margin-top:14px">
        <div class="card"><h3>Global events <span class="sp"></span><button class="btn sm" onclick="Browser.pending='news://nexuswire';UI.go('browser')">Open Nexus Wire</button></h3><div class="feed">${S.world.news.slice(0, 12).map(n => `<div><em>D${n.d}</em><span><span class="${n.kind === 'crisis' || n.kind === 'war' ? 'w' : n.kind === 'rival' ? 'd' : 'bl'}">${esc(n.src)}</span> · ${esc(n.t)}</span></div>`).join('')}</div></div>
        <div class="card"><h3>Recent activity</h3><div class="feed">${S.log.slice(0, 14).map(l => `<div><em>D${l.d}</em><span>${esc(l.t)}</span></div>`).join('')}</div></div></div>`;
    $$('.mrow', el).forEach(r => r.onclick = () => this.briefing(S.missions.find(m => m.id === r.dataset.m)));
  },
  natStatus(){ const c = S.world.countries[S.player.country]; const hot = TARGETS.filter(t => t.c === S.player.country); return `<div class="kv"><span>Stability</span><b>${Math.round(c.stability)}</b></div>${pct(c.stability, 'b')}<div class="kv"><span>Tension</span><b>${Math.round(c.tension)}</b></div>${pct(c.tension, 'd')}
    <div style="margin-top:8px">${hot.map(t => `<div class="kv"><span>${t.name}</span><b class="${S.tstate[t.id].status === 'Compromised' ? 'd' : S.tstate[t.id].status === 'Elevated' ? 'w' : 'g'} small">${S.tstate[t.id].status}</b></div>`).join('')}</div>`; },
  heat(){ return `<div class="kv"><span>Exposure</span><b>${Math.round(S.rep.exposure)}</b></div>${pct(S.rep.exposure, 'd')}<div class="kv"><span>International attention</span><b>${Math.round(S.rep.attention)}</b></div>${pct(S.rep.attention, 'w')}
    <p class="small muted">${S.rep.exposure > 70 ? '<b class="d">Authorities are closing in.</b> Lie low, buy relays, or pick stealthy approaches.' : S.rep.exposure > 40 ? 'You are on a few watchlists. Choose approaches carefully.' : 'Nobody knows your name yet. Keep it that way.'}</p>`; },
  mrow(m){ const t = TARGET[m.target]; return `<div class="mrow" data-m="${m.id}"><div class="sp"><b>${esc(m.name)}</b><div class="muted small">${m.cat} · ${COUNTRY[t.c].name} · expires day ${m.expires}</div></div><div style="text-align:right">${diffBar(m.diff)}<div class="g mono small">${fmt(m.reward)}</div></div></div>`; },

  // ---------- MISSIONS ----------
  missions(el){
    el.innerHTML = `<div class="ph"><div><h1>Missions</h1><p>${isGood() ? 'Government taskings and contracts' : 'Contracts from brokers and fixers'}. The board refreshes daily and reacts to world events.</p></div><span class="sp"></span><button class="btn" id="arcade">Challenge mode</button></div>
      <div class="grid g2"><div class="card"><h3>Open contracts (${S.missions.length})</h3>${S.missions.map(m => this.mrow(m)).join('') || '<div class="empty">No contracts. Wait for the next day.</div>'}</div>
      <div><div class="card"><h3>Active operations (delegated)</h3>${S.delegated.length ? S.delegated.map(d => `<div class="kv"><span>${esc(d.m.name)}</span><b class="mono">done day ${d.done}</b></div>`).join('') : '<p class="muted small">Delegate a mission to your crew from its briefing.</p>'}</div>
      <div class="card" style="margin-top:14px"><h3>Completed</h3><div class="scroll"><table class="tbl"><thead><tr><th>Day</th><th>Mission</th><th>Result</th><th>Score</th><th>Payout</th></tr></thead><tbody>${S.done.slice(0, 15).map(d => `<tr><td class="mono">${d.day}</td><td>${esc(d.name)}</td><td><span class="tag ${d.outcome === 'success' ? 'g' : d.outcome === 'partial' ? 'w' : 'd'}">${d.outcome}</span></td><td class="mono">${d.score}</td><td class="mono ${d.money < 0 ? 'd' : 'g'}">${fmt(d.money)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">None yet.</td></tr>'}</tbody></table></div></div></div></div>`;
    $$('.mrow', el).forEach(r => r.onclick = () => this.briefing(S.missions.find(m => m.id === r.dataset.m)));
    $('#arcade').onclick = () => this.arcade();
  },
  briefing(m){
    if (!m) return;
    const t = TARGET[m.target]; let ap = 'balanced'; const team = [];
    const avail = S.employees.filter(e => !e.busy);
    const draw = () => {
      const md = modal(`<div class="muted mono small">${m.cat.toUpperCase()} · ISSUED BY ${esc(m.issuer).toUpperCase()}</div><h2 style="margin-top:4px">${esc(m.name)}</h2><p class="muted">${esc(m.desc)}</p>
        <div class="grid g2"><div>${[['Target', `<a href="#" id="bt">${t.name}</a>`], ['Country', COUNTRY[t.c].name], ['Difficulty', diffBar(m.diff)], ['Required skills', m.sk.map(s => `${SKILL[s].short} ${S.player.skills[s]}`).join(' · ')], ['Estimated duration', m.hours + ' h'], ['Your intel', intelLevel(m.target) + '/3 (+' + intelLevel(m.target) * 3 + ' score)']].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
          <div>${[['Potential reward', `<span class="g">${fmt(m.reward)}</span>`], ['XP', m.xp], ['Expires', 'day ' + m.expires]].map(([k, v]) => `<div class="kv"><span>${k}</span><b class="mono">${v}</b></div>`).join('')}<p class="small w" style="margin:8px 0 0">${esc(m.cons)}</p></div></div>
        <h4 style="margin:16px 0 8px;font-size:13px" class="muted">OBJECTIVES</h4>${m.ch.map((c, i) => `<div class="kv"><span>${i + 1}. ${CH_INFO[c].icon} ${CH_INFO[c].name}</span><b class="small muted">${CH_INFO[c].brief}</b></div>`).join('')}
        <h4 style="margin:16px 0 8px;font-size:13px" class="muted">APPROACH</h4><div class="choice c3">${APPROACHES.map(a => `<button class="opt ${a.id === ap ? 'on' : ''}" data-ap="${a.id}"><b>${a.name}</b><span>${a.desc}</span></button>`).join('')}</div>
        <h4 style="margin:16px 0 8px;font-size:13px" class="muted">TEAM (${team.length}/2)</h4>${avail.length ? `<div class="choice c3">${avail.map(e => `<button class="opt ${team.includes(e.id) ? 'on' : ''}" data-tm="${e.id}"><b>${esc(e.alias)}</b><span>${e.roleName} · skill ${e.skill}${m.sk.includes(e.role) ? ' · <b class="g">matches</b>' : ''}</span></button>`).join('')}</div>` : `<p class="muted small">No available crew. Hire specialists in Recruitment to add score bonuses and unlock delegation.</p>`}
        <div class="row" style="margin-top:18px"><button class="btn" data-x>Close</button><span class="sp"></span>${team.length ? '<button class="btn blue" id="dlg">Delegate to team</button>' : ''}<button class="btn pri big" id="launch">Launch operation ▶</button></div>`, 'wide');
      md.querySelector('[data-x]').onclick = closeModal;
      md.querySelector('#bt').onclick = e => { e.preventDefault(); closeModal(); Browser.pending = 'site://' + t.id; UI.go('browser'); };
      $$('[data-ap]', md).forEach(b => b.onclick = () => { ap = b.dataset.ap; draw(); });
      $$('[data-tm]', md).forEach(b => b.onclick = () => { const i = team.indexOf(b.dataset.tm); if (i >= 0) team.splice(i, 1); else if (team.length < 2) team.push(b.dataset.tm); draw(); });
      md.querySelector('#launch').onclick = () => { closeModal(); Op.start(m, ap, team.slice()); };
      const dl = md.querySelector('#dlg'); if (dl) dl.onclick = () => { delegate(m, team.slice(), ap); closeModal(); toast('Operation delegated to the team.', 'ok'); UI.refresh(); };
    };
    draw();
  },
  arcade(){
    const best = S.best || {};
    const md = modal(`<h2>Challenge mode</h2><p class="muted">Timed puzzles with no consequences. Earn a little XP and chase your best scores.</p>
      <div class="fld"><label class="f">Difficulty</label><div class="choice c5" id="adiff">${[1, 2, 3, 4, 5].map(d => `<button class="opt ${d === 2 ? 'on' : ''}" data-d="${d}"><b>${diffBar(d)}</b></button>`).join('')}</div></div>
      <div class="choice c2">${Object.entries(CH_INFO).map(([k, i]) => `<button class="opt" data-ct="${k}"><b>${i.icon} ${i.name}</b><span>Best: ${best[k] ?? '—'}</span></button>`).join('')}<button class="opt" data-ct="gauntlet"><b>⚡ Gauntlet</b><span>5 random challenges back to back</span></button></div>
      <div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn" data-x>Close</button></div>`, 'wide');
    let d = 2; $$('[data-d]', md).forEach(b => b.onclick = () => { d = +b.dataset.d; $$('[data-d]', md).forEach(x => x.classList.toggle('on', x === b)); });
    md.querySelector('[data-x]').onclick = closeModal;
    $$('[data-ct]', md).forEach(b => b.onclick = () => { closeModal(); const types = b.dataset.ct === 'gauntlet' ? shuffle(Object.keys(CH_INFO)).slice(0, 5) : [b.dataset.ct]; Op.start({id:'arcade', name:b.dataset.ct === 'gauntlet' ? 'Gauntlet' : CH_INFO[types[0]].name, ch:types, diff:d, target:'gnb', sk:[], arcade:true}, 'balanced', []); });
  },

  // ---------- SKILLS ----------
  skills(el){
    const p = S.player;
    el.innerHTML = `<div class="ph"><div><h1>Skill Tree</h1><p>${p.sp} skill point(s) available. You earn 2 per level. Higher tiers need a higher player level.</p></div></div>
      <div class="skt">${SKILLS.map(s => { const lv = p.skills[s.id]; const need = skillReqLevel(lv + 1); const can = lv < 5 && p.sp > 0 && p.level >= need;
        return `<div class="skc"><div class="row"><b>${s.name}</b><span class="sp"></span><span class="tag ${lv ? 'g' : ''}">LV ${lv}/5</span></div><div class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</div><p class="muted small" style="margin:0 0 8px">${s.desc}</p>
          <p class="small" style="margin:0 0 8px">+${lv * 6}% time on ${Object.entries(CH_INFO).filter(([, c]) => c.sk === s.id).map(([, c]) => c.name).join(', ') || 'related challenges'}${lv >= 3 ? ' · <span class="g">tier-3 assist unlocked</span>' : ''}</p>
          <button class="btn sm ${can ? 'pri' : ''}" data-sk="${s.id}" ${can ? '' : 'disabled'}>${lv >= 5 ? 'Mastered' : p.level < need ? `Requires LV ${need}` : 'Train (+1)'}</button></div>`; }).join('')}</div>
      <div class="card" style="margin-top:14px"><h3>Achievements (${S.ach.length}/${ACHIEVEMENTS.length})</h3><div class="grid g4">${ACHIEVEMENTS.map(a => `<div style="opacity:${S.ach.includes(a.id) ? 1 : .4}"><b class="${S.ach.includes(a.id) ? 'w' : ''}">${S.ach.includes(a.id) ? '★' : '☆'} ${a.name}</b><div class="muted small">${a.desc}</div></div>`).join('')}</div></div>`;
    $$('[data-sk]', el).forEach(b => b.onclick = () => { if (spendSkill(b.dataset.sk)) { Sound.play('ok'); UI.refresh(); } });
  },

  // ---------- ORGANIZATION ----------
  organization(el){
    const h = HQS[S.hq], n = HQS[S.hq + 1], p = S.player;
    el.innerHTML = `<div class="ph"><div><h1>Organization</h1><p>${esc(p.org)} · headquarters in ${esc(p.city)}, ${COUNTRY[p.country].name}</p></div></div>
      <div class="grid g4"><div class="card stat"><span>Organization level</span><b>${orgLevel()}</b></div><div class="card stat"><span>Balance</span><b class="g">${fmt(S.money)}</b></div><div class="card stat"><span>Monthly expenses</span><b class="w">${fmt(dailyCosts() * 30)}</b></div><div class="card stat"><span>Payroll / month</span><b>${fmt(Recruit.payroll())}</b></div></div>
      <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Headquarters</h3><div class="hqvis">${this.hqArt(S.hq)}</div><h2 style="margin-top:12px">${h.name}</h2><p class="muted small">${h.desc}</p>
        <div class="kv"><span>Desks</span><b>${S.employees.length}/${h.slots}</b></div><div class="kv"><span>Mission score bonus</span><b>+${h.bonus}</b></div><div class="kv"><span>Upkeep</span><b>${fmt(h.upkeep)}/day</b></div>
        ${n ? `<div class="row" style="margin-top:12px"><div class="sp small muted">Next: <b class="bl">${n.name}</b> · ${n.slots} desks · +${n.bonus} score · needs org level ${(S.hq + 1) * 2}</div><button class="btn pri" id="hqup">Upgrade · ${fmt(n.cost)}</button></div>` : '<p class="g">Top-tier facility.</p>'}</div>
      <div class="card"><h3>Crew (${S.employees.length})</h3>${S.employees.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Alias</th><th>Role</th><th>Skill</th><th>Loyalty</th><th>Salary</th></tr></thead><tbody>${S.employees.map(e => `<tr><td><b>${esc(e.alias)}</b><div class="muted small">${e.trait}${e.busy ? ' · on op' : ''}</div></td><td class="small">${e.roleName}</td><td class="mono">${e.skill}</td><td>${pct(e.loyalty, e.loyalty < 35 ? 'd' : e.loyalty < 60 ? 'w' : '')}</td><td class="mono">${fmt(e.salary)}</td></tr>`).join('')}</tbody></table></div><button class="btn sm" style="margin-top:10px" onclick="UI.go('recruitment')">Manage crew →</button>` : `<div class="empty">Just you and the hum of the fans. Hire people in Recruitment.</div>`}</div></div>`;
    const b = $('#hqup'); if (b) b.onclick = () => act(upgradeHQ(), 'Headquarters upgraded.');
  },
  hqArt(lv){ // simple SVG that grows with HQ level
    const racks = [1, 2, 4, 7, 10, 14][lv]; const screens = [2, 3, 5, 8, 12, 16][lv];
    let s = `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><rect width="400" height="160" fill="#05080c"/><rect y="128" width="400" height="32" fill="#0d141d"/>`;
    for (let i = 0; i < racks; i++) { const x = 380 - (i % 7) * 26, y = 40 + Math.floor(i / 7) * 10; s += `<rect x="${x - 18}" y="${y}" width="20" height="${88 - Math.floor(i / 7) * 10}" fill="#121c28" stroke="#223042"/>`; for (let k = 0; k < 6; k++) s += `<circle cx="${x - 13 + (k % 2) * 9}" cy="${y + 10 + k * 12}" r="1.6" fill="${Math.random() < .7 ? '#00FF9C' : '#00B8FF'}"><animate attributeName="opacity" values="1;.2;1" dur="${1 + Math.random() * 2}s" repeatCount="indefinite"/></circle>`; }
    for (let i = 0; i < screens; i++) { const x = 20 + (i % 6) * 34, y = 30 + Math.floor(i / 6) * 28; s += `<rect x="${x}" y="${y}" width="30" height="20" rx="2" fill="#0c1a24" stroke="#00B8FF55"/><rect x="${x + 3}" y="${y + 4}" width="${8 + Math.random() * 16}" height="2" fill="#00FF9C88"/><rect x="${x + 3}" y="${y + 9}" width="${8 + Math.random() * 16}" height="2" fill="#00B8FF88"/>`; }
    s += `<rect x="20" y="112" width="${Math.min(200, 60 + lv * 30)}" height="8" fill="#1a2533"/></svg>`; return s;
  },

  // ---------- RECRUITMENT (HACKER NETWORK) ----------
  recruitment(el, inBrowser){
    const p = S.player; const nextRefresh = 7 - (S.day - (S.lastRecruit || 0));
    el.innerHTML = `<div class="ph"><div><h1>${inBrowser ? '⊕ HACKER NETWORK' : 'Recruitment'}</h1><p>Candidates answering your ads on HACKER NETWORK. New applicants arrive every 7 days (next in ${Math.max(0, nextRefresh)}).</p></div><span class="sp"></span><button class="btn blue" id="ad">Post recruitment ad · ${fmt(2000)}</button></div>
      <div class="grid g3">${S.candidates.map(c => `<div class="card"><div class="row"><div class="ava">${c.alias[0].toUpperCase()}</div><div class="sp"><b>${esc(c.name)}</b><div class="mono small g">"${esc(c.alias)}"</div></div><span class="tag">${c.trait}</span></div>
        <div style="margin-top:10px">${[['Specialization', c.roleName], ['Country / age', `${COUNTRY[c.c].name} · ${c.age}`], ['Experience', c.exp + ' yrs'], ['Skill level', c.skill + '/10'], ['Expected salary', fmt(c.salary) + '/mo']].map(([k, v]) => `<div class="kv"><span>${k}</span><b class="small">${v}</b></div>`).join('')}
        <div class="grid g2" style="gap:6px;margin-top:6px;font-size:12px">${[['Loyalty', c.loyalty, ''], ['Reliability', c.rel, 'b'], ['Ambition', c.amb, 'w'], ['Risk', c.risk, 'd']].map(([k, v, cl]) => `<div><span class="muted">${k} ${v}</span>${pct(v, cl)}</div>`).join('')}</div></div>
        <p class="small muted" style="font-style:italic">"${esc(c.mood === 'insulted' ? 'Not interested at that price.' : Recruit.voice(c, 'hello'))}"</p>
        <div class="row"><input class="inp mono" type="number" step="50" value="${c.salary}" data-offer="${c.id}" style="width:120px" aria-label="Salary offer"><button class="btn pri sm" data-hire="${c.id}">Offer & hire</button></div><div class="muted small" style="margin-top:4px">Signing fee ${fmt(c.salary * 0.5)}. Offer below asking risks a refusal.</div></div>`).join('') || '<div class="empty">No candidates right now.</div>'}</div>
      ${inBrowser ? '' : `<div class="card" style="margin-top:14px"><h3>Your crew (${S.employees.length}/${HQS[S.hq].slots} desks)</h3>${S.employees.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Employee</th><th>Role</th><th>Skill</th><th>Missions</th><th>Loyalty</th><th>Salary</th><th></th></tr></thead><tbody>${S.employees.map(e => `<tr><td><b>${esc(e.alias)}</b><div class="muted small">${esc(e.name)} · ${e.trait}</div></td><td class="small">${e.roleName}</td><td class="mono">${e.skill}</td><td class="mono">${e.missions}</td><td style="min-width:90px">${pct(e.loyalty, e.loyalty < 35 ? 'd' : e.loyalty < 60 ? 'w' : '')}<span class="small muted">${Math.round(e.loyalty)}</span></td><td class="mono">${fmt(e.salary)}</td><td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn sm" data-bonus="${e.id}" title="Bonus: half a month's salary">Bonus</button><button class="btn sm" data-promo="${e.id}">Promote</button><button class="btn sm dan" data-fire="${e.id}">Fire</button></div></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No employees yet.</p>'}</div>`}`;
    $('#ad').onclick = () => { if (S.money < 2000) return act('Not enough credits.'); addMoney(-2000, 'Recruitment ad'); Recruit.refresh(); toast('New applicants responded.', 'ok'); UI.go(UI.page); };
    $$('[data-hire]', el).forEach(b => b.onclick = () => { const off = +$(`[data-offer="${b.dataset.hire}"]`, el).value; const err = Recruit.hire(b.dataset.hire, off); act(err, 'Hired!'); if (err) UI.refresh(); if (inBrowser) Browser.draw(); });
    $$('[data-bonus]', el).forEach(b => b.onclick = () => act(Recruit.bonus(b.dataset.bonus), 'Bonus paid. Loyalty up.'));
    $$('[data-promo]', el).forEach(b => b.onclick = () => act(Recruit.promote(b.dataset.promo), 'Promoted. Salary +25%.'));
    $$('[data-fire]', el).forEach(b => b.onclick = () => confirmBox('Fire employee?', 'Other employees will lose some loyalty.', 'Fire', () => { Recruit.fire(b.dataset.fire); UI.refresh(); }, true));
  },

  // ---------- INTELLIGENCE ----------
  intelligence(el){
    const rows = TARGETS.slice().sort((a, b) => intelLevel(b.id) - intelLevel(a.id) || b.imp - a.imp);
    el.innerHTML = `<div class="ph"><div><h1>Intelligence</h1><p>Dossiers on every indexed organization. Intel reveals weaknesses and adds +3 score per level to missions on that target.</p></div></div>
      <div class="card"><div class="scroll"><table class="tbl click"><thead><tr><th>Organization</th><th>Country</th><th>Industry</th><th>Security</th><th>Status</th><th>Intel</th><th></th></tr></thead><tbody>${rows.map(t => `<tr data-t="${t.id}"><td><b>${t.name}</b></td><td class="small">${COUNTRY[t.c].name}</td><td class="small">${INDUSTRIES[t.t]}</td><td><span class="tag ${secCls(S.tstate[t.id].sec)}">${Math.round(S.tstate[t.id].sec)}</span></td><td class="small">${S.tstate[t.id].status}</td><td class="mono">${'■'.repeat(intelLevel(t.id))}${'□'.repeat(3 - intelLevel(t.id))}</td><td><button class="btn sm blue" data-bi="${t.id}" ${intelLevel(t.id) >= 3 ? 'disabled' : ''}>${intelLevel(t.id) >= 3 ? 'Complete' : fmt(intelCost(t.id))}</button></td></tr>`).join('')}</tbody></table></div></div>`;
    $$('tr[data-t]', el).forEach(r => r.onclick = e => { if (e.target.dataset.bi) return; Browser.pending = 'site://' + r.dataset.t; UI.go('browser'); });
    $$('[data-bi]', el).forEach(b => b.onclick = () => act(buyIntel(b.dataset.bi), 'Intel acquired.'));
  },

  // ---------- MAP ----------
  map(el, sel){
    sel = sel || UI.mapSel || S.player.country; UI.mapSel = sel; const c = COUNTRY[sel], w = S.world.countries[sel];
    const center = k => { const pts = k.poly.split(' ').map(p => p.split(',').map(Number)); return [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]; };
    el.innerHTML = `<div class="ph"><div><h1>Global Map</h1><p>A fictional world of ${COUNTRIES.length} nations in three blocs. Tensions and stability drift every day.</p></div></div>
      <div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)"><div class="wmap"><svg viewBox="60 40 880 330">
        <defs><pattern id="gp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#0f1822"/></pattern></defs><rect x="0" y="0" width="1000" height="420" fill="url(#gp)"/>
        ${TENSIONS.map(([a, b]) => { const [x1, y1] = center(COUNTRY[a]), [x2, y2] = center(COUNTRY[b]); const tv = (S.world.countries[a].tension + S.world.countries[b].tension) / 2; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${tv > 65 ? '#FF4057' : '#FFB020'}" stroke-width="${1 + tv / 40}" stroke-dasharray="6 6" opacity=".6"><animate attributeName="stroke-dashoffset" values="0;-24" dur="1.2s" repeatCount="indefinite"/></line>`; }).join('')}
        ${COUNTRIES.map(k => { const [x, y] = center(k); const st = S.world.countries[k.id]; return `<polygon class="cty ${k.id === sel ? 'sel' : ''}" data-c="${k.id}" points="${k.poly}" fill="${k.color}" fill-opacity="${0.15 + st.tension / 250}"/><text x="${x}" y="${y}" fill="#E8EDF4" font-size="11" text-anchor="middle" font-family="Inter" pointer-events="none">${k.name.split(' ')[0]}</text>${k.id === S.player.country ? `<circle cx="${x}" cy="${y + 12}" r="4" fill="#00FF9C"><animate attributeName="r" values="3;6;3" dur="2s" repeatCount="indefinite"/></circle>` : ''}`; }).join('')}
      </svg><div class="row small muted" style="padding:8px 12px"><span><span class="dot b"></span>Atlantic Concord</span><span><span class="dot d"></span>Eastern Compact</span><span><span class="dot w"></span>Pacific Sphere</span><span>dashed lines: active rivalries</span></div></div>
      <div class="card"><h3>${c.name} <span class="tag">${c.bloc}</span></h3><p class="small" style="margin-top:0">${c.blurb}</p>
        ${[['Government stability', w.stability, 'b'], ['Cybersecurity rating', c.cyber, 'b'], ['Economic strength', c.economy, 'b'], ['Technological development', c.tech, 'b'], ['Intelligence capabilities', c.intel, 'b'], ['Infrastructure importance', c.infra, 'b'], ['Political tension', w.tension, 'd']].map(([l, v, cl]) => `<div class="kv"><span>${l}</span><b class="mono">${Math.round(v)}</b></div>${pct(v, cl)}`).join('')}
        <div class="kv" style="margin-top:6px"><span>Relations</span><b class="small">${TENSIONS.filter(p => p.includes(sel)).map(p => 'rival of ' + COUNTRY[p[0] === sel ? p[1] : p[0]].name.split(' ')[0]).join(', ') || 'calm'}</b></div>
        <h3 style="margin-top:12px">Major organizations</h3>${TARGETS.filter(t => t.c === sel).map(t => `<div class="kv"><a href="#" data-t="${t.id}">${t.name}</a><b class="small">${S.tstate[t.id].status}</b></div>`).join('')}
        ${RIVALS.filter(r => r.c === sel).map(r => `<div class="kv"><span>Crew based here</span><b>${r.name}</b></div>`).join('')}</div></div>`;
    $$('.cty', el).forEach(p => p.onclick = () => { UI.mapSel = p.dataset.c; UI.refresh(); });
    $$('[data-t]', el).forEach(a => a.onclick = e => { e.preventDefault(); Browser.pending = 'site://' + a.dataset.t; UI.go('browser'); });
  },

  // ---------- MARKET ----------
  market(el, inBrowser){
    const cats = [...new Set(MARKET_ITEMS.map(i => i.cat))]; const mult = S.market.priceMult;
    el.innerHTML = `<div class="ph"><div><h1>${inBrowser ? '⚑ ' : ''}Darknet Market</h1><p>Fictional vendors, fictional goods. Prices move with world events (currently <b class="${mult > 1.02 ? 'd' : mult < 0.98 ? 'g' : ''}">${Math.round(mult * 100)}%</b> of base).</p></div></div>
      ${cats.map(cat => `<h3 class="muted" style="font-size:13px;margin:16px 0 8px">${cat.toUpperCase()}</h3><div class="grid g3">${MARKET_ITEMS.filter(i => i.cat === cat).map(i => { const own = S.inv.includes(i.id), lock = S.player.level < i.lvl;
        return `<div class="card"><div class="row"><b>${i.name}</b><span class="sp"></span><span class="tag ${i.rarity === 'Legendary' || i.rarity === 'Epic' ? 'w' : i.rarity === 'Rare' ? 'b' : ''}">${i.rarity}</span></div><p class="small muted">${i.desc}</p><div class="kv"><span>Quality</span><b>${'★'.repeat(i.q)}${'☆'.repeat(5 - i.q)}</b></div><div class="kv"><span>Requires</span><b class="${lock ? 'd' : ''}">LV ${i.lvl}</b></div>
          <button class="btn ${own ? '' : 'pri'} sm" data-buy="${i.id}" ${own || lock ? 'disabled' : ''} style="margin-top:8px">${own ? 'Owned ✓' : lock ? 'Locked' : 'Buy · ' + fmt(Market.price(i))}</button></div>`; }).join('')}</div>`).join('')}
      <div class="card" style="margin-top:14px"><h3>Headquarters upgrades</h3><p class="small muted" style="margin:0">Real estate is handled from the <a href="#" id="toorg">Organization</a> page.</p></div>`;
    $$('[data-buy]', el).forEach(b => b.onclick = () => { if (act(Market.buyItem(b.dataset.buy), 'Purchased.') && inBrowser) Browser.draw(); });
    $('#toorg').onclick = e => { e.preventDefault(); UI.go('organization'); };
  },

  // ---------- RESEARCH ----------
  research(el){
    el.innerHTML = `<div class="ph"><div><h1>Research Lab</h1><p>Invest credits and days into fictional technology. Slots: ${S.research.active.length}/${Research.maxSlots()} (org level 5 unlocks a second).</p></div></div>
      ${S.research.active.length ? `<div class="card" style="margin-bottom:14px"><h3>In progress</h3>${S.research.active.map(a => { const r = RESEARCH.find(x => x.id === a.id); return `<div class="kv"><span>${r.name}</span><b class="mono">${a.left} day(s) left</b></div>${pct((1 - a.left / r.days) * 100, 'b')}`; }).join('')}</div>` : ''}
      <div class="grid g3">${RESEARCH.map(r => { const done = S.research.done.includes(r.id), run = S.research.active.find(a => a.id === r.id), lock = S.player.level < r.lvl;
        return `<div class="card"><div class="muted small">${r.cat}</div><b>${r.name}</b><p class="small muted">${r.desc}</p><div class="kv"><span>Cost</span><b class="mono">${fmt(r.cost)}</b></div><div class="kv"><span>Duration</span><b>${r.days} days</b></div><div class="kv"><span>Requires</span><b class="${lock ? 'd' : ''}">LV ${r.lvl}</b></div>
          <button class="btn sm ${done || run ? '' : 'pri'}" data-r="${r.id}" ${done || run || lock ? 'disabled' : ''} style="margin-top:8px">${done ? 'Complete ✓' : run ? 'Researching…' : lock ? 'Locked' : 'Start project'}</button></div>`; }).join('')}</div>`;
    $$('[data-r]', el).forEach(b => b.onclick = () => act(Research.start(b.dataset.r), 'Research started.'));
  },

  // ---------- FINANCE ----------
  finance(el){
    const inc = S.ledger.filter(l => l.a > 0 && S.day - l.d < 30).reduce((a, l) => a + l.a, 0);
    const exp = S.ledger.filter(l => l.a < 0 && S.day - l.d < 30).reduce((a, l) => a + l.a, 0);
    el.innerHTML = `<div class="ph"><div><h1>Finance</h1><p>All money is fictional in-game currency (₵).</p></div></div>
      <div class="grid g4"><div class="card stat"><span>Current balance</span><b class="${S.money < 0 ? 'd' : 'g'}">${fmt(S.money)}</b></div><div class="card stat"><span>Income (30 days)</span><b class="g">${fmt(inc)}</b></div><div class="card stat"><span>Expenses (30 days)</span><b class="d">${fmt(exp)}</b></div><div class="card stat"><span>Token portfolio</span><b class="bl">${fmt(Market.value())}</b></div></div>
      <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Running costs</h3>${[['Salaries / month', fmt(Recruit.payroll())], ['Headquarters / month', fmt(HQS[S.hq].upkeep * 30)], ['Research in progress', S.research.active.length + ' project(s)'], ['Equipment owned', S.inv.length + ' item(s)'], ['Daily burn', fmt(dailyCosts())], ['Weekly ' + (isGood() ? 'government retainer' : 'informant income'), '≈ ' + fmt(isGood() ? 400 + S.rep.trust * 60 : 300 + S.rep.influence * 70)]].map(([k, v]) => `<div class="kv"><span>${k}</span><b class="mono">${v}</b></div>`).join('')}</div>
        <div class="card"><h3>Ledger</h3><div class="feed">${S.ledger.slice(0, 40).map(l => `<div><em>D${l.d}</em><span class="sp">${esc(l.t)}</span><b class="mono ${l.a < 0 ? 'd' : 'g'}">${fmt(l.a)}</b></div>`).join('')}</div></div></div>
      <div class="card" style="margin-top:14px"><h3>CORALVAULT EXCHANGE · fictional tokens</h3><div class="scroll"><table class="tbl"><thead><tr><th>Token</th><th>Price</th><th>Trend</th><th>Held</th><th>Trade</th></tr></thead><tbody>${TOKENS.map(t => { const m = S.market.tokens[t.sym]; const ch = (m.p / m.h[Math.max(0, m.h.length - 10)] - 1) * 100;
        return `<tr><td><b class="mono">${t.sym}</b><div class="muted small">${t.name}</div></td><td class="mono">${m.p < 10 ? m.p.toFixed(3) : m.p.toFixed(2)}<div class="small ${ch >= 0 ? 'g' : 'd'}">${ch >= 0 ? '+' : ''}${ch.toFixed(1)}%</div></td><td style="width:160px">${this.spark(m.h, ch >= 0)}</td><td class="mono">${(S.market.hold[t.sym] || 0)}</td>
          <td><div class="row" style="gap:4px;flex-wrap:nowrap"><input class="inp mono" type="number" min="1" value="${m.p > 100 ? 1 : m.p > 5 ? 20 : 1000}" data-q="${t.sym}" style="width:96px" aria-label="Quantity"><button class="btn sm pri" data-tb="${t.sym}">Buy</button><button class="btn sm dan" data-ts="${t.sym}">Sell</button></div></td></tr>`; }).join('')}</tbody></table></div><p class="muted small">Prices are driven by the game's own economic engine and world events. Nothing here touches a real exchange.</p></div>`;
    const q = s => Math.floor(+$(`[data-q="${s}"]`, el).value);
    $$('[data-tb]', el).forEach(b => b.onclick = () => act(Market.buy(b.dataset.tb, q(b.dataset.tb)), 'Order filled.'));
    $$('[data-ts]', el).forEach(b => b.onclick = () => act(Market.sell(b.dataset.ts, q(b.dataset.ts)), 'Order filled.'));
  },
  spark(h, up){ const mn = Math.min(...h), mx = Math.max(...h), r = mx - mn || 1; const pts = h.map((v, i) => `${(i / (h.length - 1) * 150).toFixed(1)},${(40 - (v - mn) / r * 36).toFixed(1)}`).join(' '); return `<svg class="spark" viewBox="0 0 150 42" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${up ? '#00FF9C' : '#FF4057'}" stroke-width="1.5"/></svg>`; },

  // ---------- COMMS ----------
  comms(el){
    let sel = UI.commSel && S.comms.find(m => m.id === UI.commSel) ? UI.commSel : S.comms[0]?.id;
    const draw = () => {
      const m = S.comms.find(x => x.id === sel); if (m && !m.read) { m.read = true; UI.drawNav(); }
      el.innerHTML = `<div class="ph"><div><h1>Communications</h1><p>Secure messages from your team, clients, rivals and anonymous sources.</p></div><span class="sp"></span><button class="btn sm" id="markall">Mark all read</button></div>
        <div class="comms"><div class="inbox">${S.comms.map(x => `<div class="msg ${x.id === sel ? 'on' : ''} ${x.read ? '' : 'unread'}" data-id="${x.id}"><div class="row"><b>${esc(x.from)}</b><span class="sp"></span><span class="tag">${x.tag || ''}</span></div><div class="small">${esc(x.subject)}</div><p>${esc(x.body)}</p></div>`).join('') || '<p class="muted" style="padding:14px">No messages.</p>'}</div>
        <div class="thread">${m ? `<div class="muted small mono">DAY ${m.d} · ${esc((m.tag || '').toUpperCase())}</div><h2 style="margin:4px 0 12px">${esc(m.subject)}</h2><div class="muted small">${esc(m.from)}</div><div class="bubble">${esc(m.body)}</div>
          ${m.choices ? (m.resolved !== undefined ? `<div class="bubble me">${esc(m.choices[m.resolved].l)}</div>${m.replyText ? `<div class="bubble">${esc(m.replyText)}</div>` : ''}` : `<div class="row" style="margin-top:14px">${m.choices.map((c, i) => `<button class="btn blue" data-ch="${i}">${esc(c.l)}</button>`).join('')}</div>`) : ''}
          ${!m.choices ? `<form id="freply" class="row" style="margin-top:16px"><input class="inp" id="rtext" placeholder="Reply..." autocomplete="off"><button class="btn">Send</button></form><div id="rthread"></div>` : ''}` : '<p class="muted">Select a message.</p>'}</div></div>`;
      $$('.msg', el).forEach(x => x.onclick = () => { sel = x.dataset.id; UI.commSel = sel; draw(); });
      $$('[data-ch]', el).forEach(b => b.onclick = () => { Comms.choose(sel, +b.dataset.ch); Sound.play('ok'); UI.drawTop(); draw(); });
      $('#markall').onclick = () => { S.comms.forEach(x => x.read = true); UI.drawNav(); draw(); };
      const f = $('#freply'); if (f) f.onsubmit = e => { e.preventDefault(); const v = $('#rtext').value.trim(); if (!v) return; $('#rthread').insertAdjacentHTML('beforeend', `<div class="bubble me">${esc(v)}</div><div class="bubble">${esc(dialogue(m, v))}</div>`); $('#rtext').value = ''; };
    };
    draw();
  },

  // ---------- RIVALS ----------
  rivals(el){
    el.innerHTML = `<div class="ph"><div><h1>Rival Organizations</h1><p>Ten crews act on their own every day. Compete, negotiate, trade intel or form alliances.</p></div></div>
      <div class="grid g2">${RIVALS.map(r => { const w = S.world.rivals[r.id]; const rel = Math.round(w.rel);
        return `<div class="card"><div class="row"><div class="ava" style="color:${r.color}">${r.glyph}</div><div class="sp"><b>${r.name}</b>${w.ally ? ' <span class="tag g">ALLY</span>' : ''}<div class="muted small">${r.type} · ${COUNTRY[r.c].name} · ${r.spec}</div></div><div style="text-align:right"><div class="mono ${rel >= 30 ? 'g' : rel <= -30 ? 'd' : ''}">${rel >= 0 ? '+' : ''}${rel}</div><div class="muted small">relation</div></div></div>
          <div class="grid g3" style="gap:8px;margin:10px 0;font-size:12px"><div><span class="muted">Reputation ${Math.round(w.rep)}</span>${pct(w.rep, 'w')}</div><div><span class="muted">Size ${w.known ? Math.round(w.size) : '??'}</span>${pct(w.known ? w.size : 0, 'b')}</div><div><span class="muted">Leader</span><div>${w.known ? r.leader : '<i class="muted">unknown</i>'}</div></div></div>
          <div class="row" style="gap:6px"><button class="btn sm" data-ra="investigate" data-r="${r.id}" ${w.known ? 'disabled' : ''}>Investigate · ${fmt(3000 + r.size * 100)}</button><button class="btn sm" data-ra="negotiate" data-r="${r.id}">Negotiate · ${fmt(5000)}</button><button class="btn sm" data-ra="exchange" data-r="${r.id}">Trade intel</button><button class="btn sm" data-ra="compete" data-r="${r.id}">Compete</button><button class="btn sm pri" data-ra="ally" data-r="${r.id}" ${w.ally ? 'disabled' : ''}>Ally</button><button class="btn sm" data-open="${r.id}">Site</button></div></div>`; }).join('')}</div>`;
    $$('[data-ra]', el).forEach(b => b.onclick = () => act(Rivals.act(b.dataset.r, b.dataset.ra), 'Done.'));
    $$('[data-open]', el).forEach(b => b.onclick = () => { Browser.pending = 'crew://' + b.dataset.open; UI.go('browser'); });
  },

  // ---------- SETTINGS ----------
  options(el){
    const st = S.settings;
    el.innerHTML = `<div class="ph"><div><h1>Settings</h1><p>Saves live in this browser's local storage. They survive reloads and updates on this device, but don't sync to other devices. Export a code to back up or move a save.</p></div></div>
      <div class="grid g2"><div class="card"><h3>Save slots</h3>${[0, 1, 2].map(i => { const m = SaveManager.meta(i); return `<div class="slot" style="margin-bottom:8px"><span class="sl">SLOT ${i + 1}</span><div class="sp">${m ? `<b>${esc(m.alias)}</b> <span class="muted small">LV ${m.level} · Day ${m.day} · ${new Date(m.saved).toLocaleString()}</span>${i === S.slot ? ' <span class="tag g">CURRENT</span>' : ''}` : '<span class="muted">Empty</span>'}</div><button class="btn sm pri" data-sv="${i}">Save here</button>${m && i !== S.slot ? `<button class="btn sm" data-ld="${i}">Load</button>` : ''}</div>`; }).join('')}
        <p class="muted small">Autosave runs every in-game day and after each mission.</p></div>
      <div class="card"><h3>Game</h3>
        <div class="kv"><span>Sound effects</span><button class="btn sm" id="snd">${st.sound ? 'On' : 'Off'}</button></div>
        <div class="kv"><span>Game speed</span><b>${['Paused','Normal','Fast','','Very fast'][st.speed]}</b></div>
        <div class="kv"><span>Mode</span><b>${MODES.find(m => m.id === S.mode).name}</b></div>
        <div class="row" style="margin-top:14px"><button class="btn" id="exp">Export save code</button><button class="btn" id="quit">Save & quit to title</button><button class="btn dan" id="reset">Reset campaign</button></div>
        <textarea class="inp mono small" id="code" rows="4" style="margin-top:10px;display:none" readonly></textarea><button class="btn sm" id="copy" style="display:none;margin-top:6px">Copy code</button></div></div>
      <div class="card" style="margin-top:14px"><h3>About</h3><p class="small muted" style="margin:0">Global Hacker is a work of fiction. Every country, company, crew, network and transaction is invented and lives only inside the game. Nothing in it connects to real systems, and the puzzles are logic games, not hacking techniques.</p></div>`;
    $$('[data-sv]', el).forEach(b => b.onclick = () => { const i = +b.dataset.sv; const go = () => { SaveManager.save(i); UI.refresh(); }; if (i !== S.slot && SaveManager.meta(i)) confirmBox('Overwrite slot?', `Slot ${i + 1} already has a save.`, 'Overwrite', go, true); else go(); });
    $$('[data-ld]', el).forEach(b => b.onclick = () => confirmBox('Load slot?', 'Unsaved progress in the current game will be lost (it autosaves daily).', 'Load', () => { SaveManager.load(+b.dataset.ld); enterGame(); }));
    $('#snd').onclick = () => { st.sound = !st.sound; UI.refresh(); };
    $('#exp').onclick = () => { const c = $('#code'); c.value = SaveManager.exportCode(); c.style.display = 'block'; $('#copy').style.display = 'inline-block'; c.select(); };
    $('#copy').onclick = () => { navigator.clipboard.writeText($('#code').value).then(() => toast('Copied.', 'ok'), () => toast('Copy failed. Select the text and copy manually.', 'warn')); };
    $('#quit').onclick = () => { SaveManager.save(); clearInterval(clockT); Start.title(); };
    $('#reset').onclick = () => confirmBox('Reset campaign?', `This deletes the save in slot ${S.slot + 1} and returns to character creation. This cannot be undone.`, 'Reset', () => { const s = S.slot; SaveManager.del(s); clearInterval(clockT); S = null; Start.create(s); }, true);
  }
};

// safe free-text dialogue: keyword intent → in-character reply based on game state
function dialogue(m, text){
  const t = text.toLowerCase(); const e = S.employees.find(x => x.alias === m.from);
  if (e) {
    if (/(raise|money|salary|pay)/.test(t)) return e.trait === 'Greedy' ? 'Now we\'re talking. Make it official in Recruitment.' : 'I\'m fine for now. Thanks for asking.';
    if (/(mission|op|job|work)/.test(t)) return `I've done ${e.missions} ops with you. Put me on something that fits a ${e.roleName}.`;
    if (/(thank|good job|great|nice)/.test(t)) { e.loyalty = clamp(e.loyalty + 2, 0, 100); return 'Appreciated. Really.'; }
    return e.trait === 'Difficult' ? 'Is this important? I\'m busy.' : 'Got it.';
  }
  if (/(who|what are you)/.test(t)) return 'Names are a liability. Let\'s keep this about the work.';
  if (/(job|contract|work|mission)/.test(t)) return `There are ${S.missions.length} contracts on your board. Start with something your skills can handle.`;
  if (/(money|pay|price)/.test(t)) return `You hold ${fmt(S.money)}. ${S.money < 5000 ? 'That won\'t last long.' : 'Enough to make moves.'}`;
  if (/(threat|danger|heat|safe)/.test(t)) return `Current threat level reads ${threatLevel()[0]}. ${isGood() ? 'Stay vigilant.' : 'Watch your exposure.'}`;
  return pick(['Noted.', 'Understood. Will pass it along.', 'Copy that.', '...']);
}

// ---------- OPERATION VIEW (mission play) ----------
const Op = {
  start(m, approach, team){
    const ap = APPROACHES.find(a => a.id === approach);
    UI.inOp = true; if (UI.cleanup) { UI.cleanup(); UI.cleanup = null; }
    const main = $('#main'); main.scrollTop = 0; const t = TARGET[m.target];
    main.innerHTML = `<div class="page"><div class="ph"><div><div class="muted mono small">${m.arcade ? 'CHALLENGE MODE' : 'LIVE OPERATION · ' + ap.name.toUpperCase()}</div><h1>${esc(m.name)}</h1><p>${m.arcade ? 'Practice run. No consequences.' : `Target: ${t.name} · ${COUNTRY[t.c].name}`}</p></div><span class="sp"></span><button class="btn dan" id="abort">Abort</button></div>
      <div class="op"><div><div class="netmap" id="netmap"></div><div class="oplog" id="oplog"></div></div><div class="chal" id="chal"></div></div></div>`;
    const scores = []; let i = 0, clean = null;
    const log = (s, c) => { const l = $('#oplog'); if (!l) return; const d = document.createElement('div'); d.textContent = s; if (c) d.style.color = `var(--${c})`; l.appendChild(d); l.scrollTop = l.scrollHeight; };
    this.drawMap(m.ch.length, 0);
    log(`> initializing simulated operation "${m.name}"`); log(`> approach: ${ap.name} · team: ${team.length ? team.map(id => S.employees.find(e => e.id === id)?.alias).join(', ') : 'solo'}`, 'b');
    if (!m.arcade) log(`> intel on target: ${intelLevel(m.target)}/3 · HQ bonus +${hqBonus()}`, 'm');
    const ctxFor = type => { const skId = CH_INFO[type].sk; const sk = Math.max(S.player.skills[skId], ...m.sk.map(s => S.player.skills[s] * 0.5)); return {diff:m.diff, skill:S.player.skills[skId], time:ap.time * (1 + sk * 0.06) * (S.player.personality === 'methodical' ? 1.15 : 1) * (1 + eff('time')), sfx:k => Sound.play(k)}; };
    const next = () => {
      if (i >= m.ch.length) return finish();
      const type = m.ch[i], info = CH_INFO[type];
      $('#chal').innerHTML = `<div class="result"><div class="muted mono small">STAGE ${i + 1} OF ${m.ch.length}</div><div style="font-size:42px;margin:10px 0;color:var(--b)">${info.icon}</div><h2>${info.name}</h2><p class="muted">${info.brief}</p><p class="small muted">Linked skill: ${SKILL[info.sk].name} (LV ${S.player.skills[info.sk]})</p><button class="btn pri big" id="begin">Begin stage (Enter)</button></div>`;
      const go = () => { window.removeEventListener('keydown', ek); log(`> stage ${i + 1}: ${info.name.toLowerCase()} ...`); clean = Challenges[type]($('#chal'), ctxFor(type), (s, note) => { clean = null; scores.push(s); log(`  ${s >= 70 ? '✓' : s >= 45 ? '~' : '✕'} ${info.name}: ${s}/100 (${note})`, s >= 70 ? 'g' : s >= 45 ? 'w' : 'd'); S.stats.challenges++; this.drawMap(m.ch.length, i + 1, s); i++; setTimeout(next, 700); }); };
      const ek = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      window.addEventListener('keydown', ek); $('#begin').onclick = go; this.cleanStage = () => window.removeEventListener('keydown', ek);
    };
    const finish = () => {
      UI.inOp = false; this.cleanStage && this.cleanStage();
      if (m.arcade) { const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length); S.best = S.best || {}; m.ch.forEach((c, k) => S.best[c] = Math.max(S.best[c] || 0, scores[k])); gainXP(Math.round(avg / 8)); Sound.play(avg >= 70 ? 'win' : 'lose');
        $('#chal').innerHTML = `<div class="result"><div class="muted mono small">CHALLENGE COMPLETE</div><div class="scorering ${avg >= 70 ? 'g' : avg >= 45 ? 'w' : 'd'}">${avg}</div><p class="muted">${scores.join(' · ')}</p><p>+${Math.round(avg / 8)} XP</p><div class="row" style="justify-content:center"><button class="btn" id="again">Challenge menu</button><button class="btn pri" id="back">Back to missions</button></div></div>`;
        $('#again').onclick = () => { UI.go('missions'); Pages.arcade(); }; $('#back').onclick = () => UI.go('missions'); $('#abort').style.display = 'none'; UI.drawTop(); return; }
      const r = resolveMission(m, scores, approach, team);
      Sound.play(r.outcome === 'fail' ? 'lose' : 'win'); log(`> operation ${r.outcome.toUpperCase()} · final score ${r.final}`, r.outcome === 'fail' ? 'd' : 'g');
      this.drawMap(m.ch.length, m.ch.length + 1, r.final);
      const names = {trust:'Gov trust', public:'Public rep', cred:'Credibility', success:'Intel success', civil:'Civilian protection', under:'Underground rep', influence:'Influence', fear:'Fear', exposure:'Exposure', attention:'Attention'};
      $('#chal').innerHTML = `<div class="result"><div class="muted mono small">OPERATION ${r.outcome === 'fail' ? 'FAILED' : 'COMPLETE'}</div><div class="big-o glitch ${r.outcome === 'success' ? 'g' : r.outcome === 'partial' ? 'w' : 'd'}">${r.outcome === 'success' ? 'SUCCESS' : r.outcome === 'partial' ? 'PARTIAL' : 'FAILED'}</div><div class="scorering">${r.final}</div>
        <div style="max-width:420px;margin:12px auto;text-align:left">${[['Challenge average', r.avg], ['Team bonus', '+' + r.teamBonus], ['Intel bonus', '+' + r.intelB], ['HQ + equipment', '+' + (hqBonus() + Math.round(eff('score') * 0.5))]].map(([k, v]) => `<div class="kv"><span>${k}</span><b class="mono">${v}</b></div>`).join('')}
        <div class="kv"><span>Credits</span><b class="mono ${r.money < 0 ? 'd' : 'g'}">${r.money >= 0 ? '+' : ''}${fmt(r.money)}</b></div><div class="kv"><span>XP</span><b class="mono bl">+${r.xp}</b></div>
        ${r.changes.map(([k, v]) => `<div class="kv"><span>${names[k] || k}</span><b class="mono ${(v > 0) === (k !== 'exposure' && k !== 'attention') ? 'g' : 'd'}">${v > 0 ? '+' : ''}${v}</b></div>`).join('')}</div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="dash">Dashboard</button><button class="btn pri" id="back">Mission board</button></div></div>`;
      $('#abort').style.display = 'none'; $('#back').onclick = () => UI.go('missions'); $('#dash').onclick = () => UI.go('dashboard');
      SaveManager.save(S.slot, true); UI.drawTop(); UI.drawNav();
    };
    $('#abort').onclick = () => confirmBox('Abort operation?', m.arcade ? 'Leave challenge mode?' : 'Remaining stages score 0 and the mission resolves now.', 'Abort', () => { if (clean) clean(); clean = null; if (m.arcade) { UI.inOp = false; this.cleanStage && this.cleanStage(); UI.go('missions'); return; } while (scores.length < m.ch.length) scores.push(0); i = m.ch.length; finish(); }, true);
    next();
  },
  drawMap(n, done, lastScore){
    const el = $('#netmap'); if (!el) return; const W = 600, H = 300;
    const nodes = [{x:50, y:H / 2, l:'YOU'}]; for (let k = 0; k < n; k++) nodes.push({x:50 + (k + 1) * (W - 100) / (n + 1), y:H / 2 + (k % 2 ? -60 : 60), l:'L' + (k + 1)}); nodes.push({x:W - 50, y:H / 2, l:'CORE'});
    let bg = ''; const R = k => { const v = Math.sin(k * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }; for (let k = 0; k < 26; k++) { const x = R(k) * W, y = R(k + 100) * H; bg += `<circle cx="${x}" cy="${y}" r="2" fill="#1b2a3a"/>`; if (k) bg += `<line x1="${x}" y1="${y}" x2="${R(k - 1) * W}" y2="${R(k + 99) * H}" stroke="#0f1822"/>`; }
    const lines = nodes.slice(1).map((nd, k) => { const a = nodes[k]; const on = k < done; return `<line class="nm-line ${on ? 'on' : ''}" x1="${a.x}" y1="${a.y}" x2="${nd.x}" y2="${nd.y}"/>`; }).join('');
    const act = nodes[Math.min(done, nodes.length - 2)], nx = nodes[Math.min(done + 1, nodes.length - 1)];
    const packet = done <= n ? `<circle r="4" class="packet"><animateMotion dur="1.2s" repeatCount="indefinite" path="M${act.x},${act.y} L${nx.x},${nx.y}"/></circle>` : '';
    const ns = nodes.map((nd, k) => { const st = k === 0 || k <= done ? 'var(--g)' : k === done + 1 ? 'var(--b)' : '#2c3d52'; const bar = k > 0 && k <= n && k === done + 1;
      return `<g class="nm-node"><circle cx="${nd.x}" cy="${nd.y}" r="${k === 0 || k === nodes.length - 1 ? 16 : 13}" fill="#0c121a" stroke="${st}" stroke-width="2"/>${bar ? `<circle cx="${nd.x}" cy="${nd.y}" r="22" fill="none" stroke="var(--b)" opacity=".5"><animate attributeName="r" values="16;28;16" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0;.6" dur="1.6s" repeatCount="indefinite"/></circle>` : ''}<text x="${nd.x}" y="${nd.y + 4}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="${st}">${nd.l}</text>${k > 0 && k <= n ? `<rect x="${nd.x - 14}" y="${nd.y + 20}" width="28" height="4" fill="${k <= done ? 'var(--g)' : 'var(--d)'}" opacity="${k <= done ? .3 : .8}"/>` : ''}</g>`; }).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${bg}${lines}${packet}${ns}<text x="12" y="20" font-size="10" font-family="JetBrains Mono" fill="#8190A3">SIMULATED NETWORK MAP · ${done > n ? 'COMPLETE' : 'LAYER ' + Math.min(done + 1, n) + '/' + n}</text></svg>`;
  }
};
