// ===== GLOBAL HACKER :: game engine (logic only, no DOM) =====
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = () => Math.random().toString(36).slice(2, 9);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = n => (n < 0 ? '-' : '') + '₵' + Math.abs(Math.round(n)).toLocaleString('en-US');

const Bus = { h:{}, on(e, f){ (this.h[e] = this.h[e] || []).push(f); }, emit(e, d){ (this.h[e] || []).forEach(f => f(d)); } };

let S = null; // the one game state

// ---------- SaveManager ----------
const SaveManager = {
  KEY:'globalhacker2.slot.', SLOTS:3,
  ok(){ try { localStorage.setItem('gh.t', '1'); localStorage.removeItem('gh.t'); return true; } catch(e){ return false; } },
  meta(i){ try { const r = localStorage.getItem(this.KEY + i); if (!r) return null; const s = JSON.parse(r); return {alias:s.player.alias, org:s.player.org, campaign:s.player.campaign, level:s.player.level, day:s.day, money:s.money, saved:s.savedAt, auto:s.lastAuto}; } catch(e){ return null; } },
  save(i = S.slot, auto = false){
    if (!S) return false; S.slot = i; S.savedAt = Date.now(); if (auto) S.lastAuto = true; else S.lastAuto = false;
    try { localStorage.setItem(this.KEY + i, JSON.stringify(S)); localStorage.setItem('globalhacker2.last', String(i)); Bus.emit('saved', {auto}); return true; }
    catch(e){ Bus.emit('toast', {t:'Save failed: browser storage unavailable. Use Export in Settings.', k:'danger'}); return false; }
  },
  load(i){ try { const r = localStorage.getItem(this.KEY + i); if (!r) return false; S = migrate(JSON.parse(r)); S.slot = i; localStorage.setItem('globalhacker2.last', String(i)); return true; } catch(e){ return false; } },
  del(i){ try { localStorage.removeItem(this.KEY + i); } catch(e){} },
  last(){ try { const v = localStorage.getItem('globalhacker2.last'); return v === null ? null : +v; } catch(e){ return null; } },
  exportCode(){ return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); },
  importCode(code, slot){ const s = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!s.player || !s.v) throw new Error('bad'); S = migrate(s); S.slot = slot; this.save(slot); }
};
function migrate(s){ // keep old saves loading as the game grows
  s.settings = Object.assign({speed:1, sound:true, fx:true}, s.settings || {});
  s.ach = s.ach || []; s.keys = s.keys || 0; s.delegated = s.delegated || [];
  return s;
}

// ---------- GameEngine: new game ----------
function newGame(o){
  const c = COUNTRY[o.country];
  const g = {
    v:1, slot:o.slot, created:Date.now(), mode:o.mode,
    player:{alias:o.alias, org:o.org, country:o.country, city:o.city, avatar:o.avatar, spec:o.spec, logo:o.logo, personality:o.personality, alignment:o.alignment, campaign:o.campaign, level:1, xp:0, sp:1, skills:Object.fromEntries(SKILLS.map(s => [s.id, 0]))},
    money:o.mode === 'free' ? 1000000 : 15000, day:1, min:8 * 60,
    rep:o.campaign === 'good' ? {trust:10, public:10, cred:5, success:0, civil:10, attention:5, loyalty:50} : {under:5, influence:0, fear:0, exposure:5, loyaltyOrg:50, attention:5, loyalty:50},
    intel:{}, tstate:{}, missions:[], done:[], active:null, delegated:[],
    stats:{ok:0, partial:0, fail:0, earned:0, best:0, challenges:0},
    employees:[], candidates:[], hq:0, inv:[], research:{active:[], done:[]},
    world:{countries:{}, news:[], rivals:{}, recent:[]},
    market:{tokens:{}, hold:{}, priceMult:1, intelMult:1},
    ledger:[], log:[], comms:[], ach:[], keys:0,
    browser:{tabs:[], active:null, fav:['darknet://search','darknet://market'], hist:[]},
    settings:{speed:1, sound:true, fx:true}, storyFlags:{}
  };
  g.player.skills[o.spec] = 1;
  COUNTRIES.forEach(k => g.world.countries[k.id] = {stability:k.stability, cyber:k.cyber, tension:k.tension});
  RIVALS.forEach(r => g.world.rivals[r.id] = {rep:r.rep, size:r.size, rel:(r.type === 'Government-backed') === (o.campaign === 'good') ? 10 : -10, known:false});
  TARGETS.forEach(t => g.tstate[t.id] = {sec:t.sec, status:'Operational', alert:0});
  TOKENS.forEach(t => g.market.tokens[t.sym] = {p:t.p, h:Array.from({length:40}, () => t.p)});
  S = g;
  for (let i = 0; i < 20; i++) Market.tick();
  refreshMissions(true); Recruit.refresh();
  log(`${o.alias} came online in ${o.city}, ${c.name}.`);
  ledger('Starting capital', S.money);
  Comms.welcome();
  addNews('CNM News', `Markets open steady in ${c.name}; analysts watch rising tension between blocs.`);
  return g;
}

// ---------- helpers ----------
function log(t){ S.log.unshift({d:S.day, t}); S.log.length = Math.min(S.log.length, 60); Bus.emit('log'); }
function ledger(t, amt){ S.ledger.unshift({d:S.day, t, a:Math.round(amt)}); S.ledger.length = Math.min(S.ledger.length, 120); }
function addMoney(a, why){ S.money += a; if (why) ledger(why, a); if (a > 0) S.stats.earned += a; Bus.emit('money'); checkAch(); }
function addNews(src, t, kind = 'info'){ S.world.news.unshift({d:S.day, src, t, kind}); S.world.news.length = Math.min(S.world.news.length, 40); Bus.emit('news'); }
function isGood(){ return S.player.campaign === 'good'; }

// ---------- Effects: equipment + research + personality ----------
function eff(k){
  let v = 0;
  S.inv.forEach(id => { const it = MARKET_ITEMS.find(m => m.id === id); if (it && it.eff[k]) v += it.eff[k]; });
  S.research.done.forEach(id => { const r = RESEARCH.find(m => m.id === id); if (r && r.eff[k]) v += r.eff[k]; });
  return v;
}
function hqBonus(){ return HQS[S.hq].bonus; }

// ---------- PlayerManager: XP, levels, ranks ----------
const xpNeed = l => Math.round(120 * Math.pow(l, 1.45));
function rankIndex(l = S.player.level){ let r = 0; RANK_LEVELS.forEach((v, i) => { if (l >= v) r = i; }); return r; }
function rankName(l){ return RANKS[S.player.campaign][rankIndex(l)]; }
function gainXP(n, why){
  const p = S.player; p.xp += Math.round(n);
  while (p.xp >= xpNeed(p.level)) {
    p.xp -= xpNeed(p.level); const oldR = rankIndex(); p.level++; p.sp += 2;
    log(`Level up: ${p.level}. +2 skill points.`);
    Bus.emit('toast', {t:`LEVEL ${p.level} · +2 skill points`, k:'ok'});
    if (rankIndex() > oldR) { Bus.emit('promotion', rankName()); Comms.promotion(); }
  }
  Bus.emit('xp'); checkAch();
}
function spendSkill(id){ const p = S.player; if (p.sp < 1 || p.skills[id] >= 5) return false; const need = p.skills[id] + 1; if (p.level < [0,1,3,6,10,14][need]) return false; p.sp--; p.skills[id]++; log(`Trained ${SKILL[id].name} to level ${p.skills[id]}.`); checkAch(); return true; }
const skillReqLevel = n => [0,1,3,6,10,14][n];
function orgLevel(){ return 1 + Math.floor((S.employees.length * 2 + S.hq * 3 + S.done.length) / 6); }

// ---------- reputation ----------
function repChange(d){
  Object.entries(d).forEach(([k, v]) => { if (S.rep[k] !== undefined) S.rep[k] = clamp(S.rep[k] + v, 0, 100); });
  Bus.emit('rep');
}
function threatLevel(){ const v = isGood() ? S.rep.attention : (S.rep.exposure * 0.6 + S.rep.attention * 0.4); return v < 25 ? ['LOW','ok'] : v < 50 ? ['GUARDED','info'] : v < 75 ? ['ELEVATED','warn'] : ['CRITICAL','danger']; }
function repHeadline(){ return isGood() ? Math.round((S.rep.trust + S.rep.public + S.rep.cred) / 3) : Math.round((S.rep.under + S.rep.influence + S.rep.fear) / 3); }

// ---------- Intel ----------
function intelLevel(id){ return S.intel[id] || 0; }
function intelCost(id){ const t = TARGET[id]; const base = 800 + t.sec * 40 + t.imp * 500; let m = S.market.intelMult * (1 - eff('intelDisc')); if (S.player.personality === 'analytical') m *= 0.75; return Math.round(base * m * (1 + intelLevel(id) * 0.6)); }
function buyIntel(id){
  if (intelLevel(id) >= 3) return 'Intel already complete.';
  const c = intelCost(id); if (S.money < c) return 'Not enough credits.';
  addMoney(-c, `Intel package: ${TARGET[id].name}`); S.intel[id] = intelLevel(id) + 1; gainXP(15, 'intel');
  log(`Bought intel on ${TARGET[id].name} (level ${S.intel[id]}).`); checkAch(); return null;
}
function recon(id){ // free, costs time, adds alert
  advanceTime(180);
  const t = S.tstate[id]; const chance = 0.55 + S.player.skills.net * 0.07 + (S.player.personality === 'analytical' ? 0.1 : 0) - (t.sec - 50) / 200;
  if (Math.random() < chance) { if (intelLevel(id) < 3) S.intel[id] = intelLevel(id) + 1; gainXP(20); t.alert = clamp(t.alert + 5, 0, 100); log(`Recon on ${TARGET[id].name} succeeded.`); checkAch(); return {ok:true}; }
  t.alert = clamp(t.alert + 15, 0, 100); if (!isGood()) repChange({exposure:2}); log(`Recon on ${TARGET[id].name} was noticed.`); return {ok:false};
}
function vulnsOf(id){ // deterministic per target
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return [VULNS[h % VULNS.length], VULNS[(h >> 3) % VULNS.length], VULNS[(h >> 7) % VULNS.length]].filter((v, i, a) => a.indexOf(v) === i);
}

// ---------- MissionEngine ----------
function missionDifficulty(t){ const st = S.tstate[t.id]; return clamp(Math.round((st.sec - 35) / 13 + st.alert / 40), 1, 5); }
function genMission(opts = {}){
  const side = S.player.campaign; const lvl = S.player.level;
  let pool = MISSION_TEMPLATES[side].filter(m => !m.big || lvl >= 6);
  if (opts.ind) { const f = pool.filter(m => m.ind.includes(opts.ind)); if (f.length) pool = f; }
  const tpl = pick(pool);
  let targets = TARGETS.filter(t => tpl.ind.includes(t.t));
  if (opts.ind) targets = targets.filter(t => t.t === opts.ind).concat(targets).slice(0, 99);
  // early game: prefer softer targets
  const cap = 52 + lvl * 6;
  const soft = targets.filter(t => S.tstate[t.id].sec <= cap);
  const target = pick(soft.length ? soft : targets);
  const diff = missionDifficulty(target);
  const issuerTpl = pick(ISSUERS[side]);
  const homeC = COUNTRY[side === 'good' ? S.player.country : target.c].name;
  const base = (2500 + target.imp * 1800) * (0.6 + diff * 0.45) * (tpl.big ? 2.2 : 1) * (1 + lvl * 0.06);
  const m = {
    id:uid(), tpl:MISSION_TEMPLATES[side].indexOf(tpl), cat:tpl.cat, name:tpl.name.replace('{T}', target.name), desc:tpl.desc.replace(/\{T\}/g, target.name),
    target:target.id, issuer:issuerTpl.replace('{C}', homeC), diff, ch:(() => { const x = shuffle(tpl.ch); return tpl.big || diff >= 5 ? ['breach', x[0], 'breach'] : diff >= 3 ? ['breach', x[0]] : ['breach']; })(), sk:tpl.sk,
    hours:ri(2, 6) * (tpl.big ? 3 : 1), reward:Math.round(base / 100) * 100, xp:Math.round(60 + diff * 35 + (tpl.big ? 80 : 0)),
    expires:S.day + ri(4, 9), story:opts.story || null, special:opts.special || null
  };
  m.cons = isGood() ? `Failure costs government trust and may embolden attackers on ${target.name}.` : `Expect exposure +${Math.round(4 + diff * 2)}. ${target.name} raises its security after any attempt.`;
  return m;
}
function refreshMissions(force){
  S.missions = S.missions.filter(m => m.expires >= S.day);
  const want = 5 + Math.min(3, Math.floor(S.player.level / 4));
  while (S.missions.length < want) S.missions.push(genMission());
  if (force) Bus.emit('missions');
}
function missionsForTarget(id){ return S.missions.filter(m => m.target === id); }
function offerMissionOn(id){ // browser: "find mission opportunity" on a specific target
  const t = TARGET[id]; const m = genMission({ind:t.t});
  if (m.target !== id) { m.target = id; m.name = m.name.replace(/(on |at |via |for |: |Shield |Restore )[^:]*$/,'$1' + t.name); }
  m.desc = m.desc; m.diff = missionDifficulty(t);
  S.missions.unshift(m); return m;
}
// Score -> outcome. scores: array 0-100 from challenges.
function resolveMission(m, scores, approach, team){
  const ap = APPROACHES.find(a => a.id === approach) || APPROACHES[1];
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const teamBonus = team.reduce((a, id) => { const e = S.employees.find(x => x.id === id); return a + (e ? (m.sk.includes(e.role) ? e.skill * 1.6 : e.skill * 0.6) : 0); }, 0);
  const intelB = intelLevel(m.target) * 3;
  const final = clamp(Math.round(avg + teamBonus + intelB + hqBonus() + eff('score') * 0.5), 0, 100);
  const outcome = final >= 70 ? 'success' : final >= 45 ? 'partial' : 'fail';
  const heatMul = ap.heat * (1 - eff('heat'));
  let money = 0, xp = 0; const changes = [];
  const rewardMul = ap.reward * (1 + eff('reward')) * (S.player.personality === 'reckless' ? 1.2 : 1);
  if (outcome === 'success') { money = m.reward * rewardMul * (0.9 + final / 500); xp = m.xp * (1 + final / 200); }
  else if (outcome === 'partial') { money = m.reward * rewardMul * 0.4; xp = m.xp * 0.6; }
  else { money = S.mode === 'free' ? 0 : -Math.round(m.reward * 0.15 * (S.player.personality === 'reckless' ? 1.5 : 1)); xp = m.xp * 0.25; }
  money = Math.round(money);
  const t = S.tstate[m.target];
  let rep = {};
  if (isGood()) {
    if (outcome === 'success') rep = {trust:4 + m.diff, public:2, cred:2 + (m.cat === 'Global Conflict' ? 4 : 0), success:5, civil:m.cat === 'National Defense' ? 4 : 1, attention:Math.round(2 * heatMul)};
    else if (outcome === 'partial') rep = {trust:1, success:1, attention:Math.round(1 * heatMul)};
    else rep = {trust:-(4 + m.diff), public:-3, cred:-2, attention:Math.round(2 * heatMul)};
    if (outcome !== 'fail') { t.status = 'Secured'; t.alert = clamp(t.alert - 10, 0, 100); }
    else { t.status = 'Compromised'; }
  } else {
    if (outcome === 'success') rep = {under:4 + m.diff, influence:2 + Math.floor(m.diff / 2), fear:m.cat.includes('Under') ? 2 : 1, exposure:Math.round((3 + m.diff) * heatMul), attention:Math.round(3 * heatMul)};
    else if (outcome === 'partial') rep = {under:1, exposure:Math.round((4 + m.diff) * heatMul), attention:Math.round(2 * heatMul)};
    else rep = {under:-3, fear:-2, exposure:Math.round((6 + m.diff * 2) * heatMul), attention:Math.round(4 * heatMul)};
    t.sec = clamp(t.sec + (outcome === 'fail' ? 4 : 2), 20, 99); t.alert = clamp(t.alert + 20, 0, 100);
    t.status = outcome === 'fail' ? 'Lockdown' : 'Breached';
  }
  repChange(rep);
  Object.entries(rep).forEach(([k, v]) => v && changes.push([k, v]));
  addMoney(money, `${outcome === 'fail' ? 'Losses' : 'Payout'}: ${m.name}`);
  gainXP(xp);
  // team experience & loyalty
  team.forEach(id => { const e = S.employees.find(x => x.id === id); if (!e) return; e.missions++; e.xp += 1; if (e.xp >= 3 + e.skill) { e.xp = 0; if (e.skill < 10) { e.skill++; log(`${e.alias} improved to skill ${e.skill}.`); } } e.loyalty = clamp(e.loyalty + (outcome === 'fail' ? -6 : 3), 0, 100); });
  S.stats[outcome === 'success' ? 'ok' : outcome === 'partial' ? 'partial' : 'fail']++;
  S.stats.best = Math.max(S.stats.best, final);
  S.done.unshift({name:m.name, target:m.target, outcome, score:final, money, day:S.day, cat:m.cat});
  S.done.length = Math.min(S.done.length, 50);
  S.missions = S.missions.filter(x => x.id !== m.id);
  log(`Mission "${m.name}" ${outcome.toUpperCase()} (score ${final}).`);
  addNews(pick(['CNM News','BBZ News','Darknet chatter']), newsForOutcome(m, outcome));
  if (m.story) Story.advance(m, outcome);
  refreshMissions(true); checkAch();
  return {final, avg:Math.round(avg), teamBonus:Math.round(teamBonus), intelB, outcome, money, xp:Math.round(xp), changes};
}
function newsForOutcome(m, o){
  const t = TARGET[m.target];
  if (isGood()) return o === 'fail' ? `${t.name} confirms a security incident; officials under pressure.` : `Authorities say an attempted intrusion at ${t.name} was contained.`;
  return o === 'fail' ? `${t.name} thwarts an intrusion attempt; investigators chase a new crew.` : `${t.name} investigating "irregularities". An unknown crew is suspected.`;
}
// delegation: team runs the op over days, no challenges
function delegate(m, team, approach){
  const days = Math.max(1, Math.round(m.hours / 3));
  S.delegated.push({m, team, approach, done:S.day + days});
  team.forEach(id => { const e = S.employees.find(x => x.id === id); if (e) e.busy = S.day + days; });
  S.missions = S.missions.filter(x => x.id !== m.id); log(`Delegated "${m.name}" to the team (${days} days).`);
}
function tickDelegated(){
  S.delegated = S.delegated.filter(d => {
    if (S.day < d.done) return true;
    const pw = d.team.reduce((a, id) => { const e = S.employees.find(x => x.id === id); return a + (e ? e.skill * (d.m.sk.includes(e.role) ? 9 : 5) : 0); }, 0);
    const base = clamp(20 + pw - d.m.diff * 8 + eff('delegate') + rnd(-12, 12), 0, 100);
    const r = resolveMission(d.m, [base], d.approach, []);
    Comms.push({from:'Team lead', subject:`Delegated op: ${d.m.name}`, body:`The team finished the operation. Outcome: ${r.outcome.toUpperCase()} with a score of ${r.final}. ${r.money >= 0 ? 'We banked ' + fmt(r.money) + '.' : 'It cost us ' + fmt(-r.money) + '.'}`, tag:'Ops'});
    Bus.emit('toast', {t:`Delegated op finished: ${r.outcome.toUpperCase()}`, k:r.outcome === 'fail' ? 'danger' : 'ok'});
    return false;
  });
}

// ---------- RecruitmentEngine ----------
const Recruit = {
  make(){
    const role = pick(ROLES); const skill = clamp(ri(1, 3 + Math.floor(S.player.level / 3)), 1, 10); const trait = pick(TRAITS);
    let sal = 1800 + skill * 900 + ri(-300, 600); if (trait === 'Greedy') sal *= 1.3; if (S.player.personality === 'charismatic') sal *= 0.85;
    const f = pick(FIRST), l = pick(LAST);
    return {id:uid(), name:`${f} ${l}`, alias:pick(HANDLES) + ri(1, 99), c:pick(COUNTRIES).id, age:ri(19, 52), role:role.id, roleName:role.name, skill, exp:ri(1, 4 + skill), salary:Math.round(sal / 50) * 50, trait,
      loyalty:trait === 'Loyal' ? ri(70, 90) : ri(40, 70), rel:trait === 'Unreliable' ? ri(25, 50) : ri(55, 90), amb:trait === 'Ambitious' ? ri(75, 95) : ri(20, 70), risk:ri(5, trait === 'Paranoid' ? 20 : 60), missions:0, xp:0, hired:0, busy:0};
  },
  refresh(){ const n = 4 + eff('cands') + Math.floor(S.player.level / 5); S.candidates = Array.from({length:n}, () => this.make()); S.lastRecruit = S.day; },
  hire(id, offer){
    const c = S.candidates.find(x => x.id === id); if (!c) return 'Gone.';
    if (S.employees.length >= HQS[S.hq].slots) return 'Headquarters full. Upgrade to add desks.';
    const fee = Math.round(c.salary * 0.5); if (S.money < fee) return `Signing fee ${fmt(fee)} required.`;
    const ratio = offer / c.salary;
    if (ratio < 0.85 || (ratio < 1 && Math.random() > (ratio - 0.8) * 4)) { c.mood = 'insulted'; return `${c.alias} declined the offer.`; }
    c.salary = Math.round(offer); c.loyalty = clamp(c.loyalty + Math.round((ratio - 1) * 40), 0, 100); c.hired = S.day;
    addMoney(-fee, `Signing fee: ${c.alias}`); S.employees.push(c); S.candidates = S.candidates.filter(x => x.id !== id);
    log(`Hired ${c.name} "${c.alias}" as ${c.roleName}.`); gainXP(25);
    Comms.push({from:c.alias, subject:'Ready to work', body:this.voice(c, 'hello'), tag:'Team'}); checkAch(); return null;
  },
  fire(id){ const e = S.employees.find(x => x.id === id); if (!e) return; S.employees = S.employees.filter(x => x.id !== id); S.employees.forEach(o => o.loyalty = clamp(o.loyalty - 3, 0, 100)); log(`Let ${e.alias} go.`); if (!isGood() && e.loyalty < 40) { repChange({exposure:5}); Comms.push({from:'Anonymous tip', subject:'Loose ends', body:`${e.alias} left bitter. Word is they are talking to people they shouldn't.`, tag:'Alert'}); } },
  bonus(id){ const e = S.employees.find(x => x.id === id); const amt = Math.round(e.salary * 0.5); if (S.money < amt) return 'Not enough credits.'; addMoney(-amt, `Bonus: ${e.alias}`); e.loyalty = clamp(e.loyalty + 12, 0, 100); return null; },
  promote(id){ const e = S.employees.find(x => x.id === id); if (e.skill >= 10) return 'Already at the top.'; e.salary = Math.round(e.salary * 1.25 / 50) * 50; e.skill++; e.amb = clamp(e.amb - 20, 0, 100); e.loyalty = clamp(e.loyalty + 10, 0, 100); log(`Promoted ${e.alias}.`); return null; },
  voice(e, kind){
    const t = e.trait;
    const lines = {
      hello:{Loyal:`Glad to be on board. I don't switch sides. Point me at the work.`, Ambitious:`Thanks. Just so you know, I plan to run a department someday.`, Greedy:`Payment lands on the first, right? Then we'll get along fine.`, Unreliable:`hey. i'm in. might be late some days lol`, Brilliant:`I looked at your last three ops. I have notes. Many notes.`, Difficult:`I'll do the job. Don't micromanage me.`, Steady:`Looking forward to it. I'll keep things running quietly.`, Paranoid:`Wiped my old handles before joining. You should rotate yours too.`},
    };
    return (lines[kind] || lines.hello)[t] || 'Ready.';
  },
  payroll(){ return S.employees.reduce((a, e) => a + e.salary, 0); }
};

// ---------- EconomyEngine ----------
const Market = {
  tick(){
    Object.entries(S.market.tokens).forEach(([sym, t]) => { const def = TOKENS.find(x => x.sym === sym); const drift = (def.p - t.p) / def.p * 0.01; t.p = Math.max(0.01, t.p * (1 + drift + (Math.random() - 0.5) * 2 * def.vol)); t.h.push(t.p); if (t.h.length > 60) t.h.shift(); });
    S.market.priceMult += (1 - S.market.priceMult) * 0.05; S.market.intelMult += (1 - S.market.intelMult) * 0.05;
  },
  buy(sym, qty){ const t = S.market.tokens[sym]; const cost = t.p * qty; if (qty <= 0 || cost > S.money) return 'Not enough credits.'; addMoney(-cost, `Bought ${qty} ${sym}`); S.market.hold[sym] = (S.market.hold[sym] || 0) + qty; return null; },
  sell(sym, qty){ const h = S.market.hold[sym] || 0; if (qty <= 0 || qty > h) return 'Not enough tokens.'; const t = S.market.tokens[sym]; addMoney(t.p * qty, `Sold ${qty} ${sym}`); S.market.hold[sym] = h - qty; return null; },
  value(){ return Object.entries(S.market.hold).reduce((a, [s, q]) => a + q * S.market.tokens[s].p, 0); },
  price(it){ return Math.round(it.price * S.market.priceMult / 10) * 10; },
  buyItem(id){ const it = MARKET_ITEMS.find(x => x.id === id); if (S.inv.includes(id)) return 'Already owned.'; if (S.player.level < it.lvl) return `Requires level ${it.lvl}.`; const p = this.price(it); if (S.money < p) return 'Not enough credits.'; addMoney(-p, `Darknet: ${it.name}`); S.inv.push(id); log(`Acquired ${it.name}.`); return null; }
};
function dailyCosts(){ return Recruit.payroll() / 30 + HQS[S.hq].upkeep; }
function upgradeHQ(){ const n = S.hq + 1; if (!HQS[n]) return 'Already at the top.'; if (S.money < HQS[n].cost) return 'Not enough credits.'; if (orgLevel() < n * 2 && S.mode !== 'free') return `Organization level ${n * 2} required.`; addMoney(-HQS[n].cost, `HQ upgrade: ${HQS[n].name}`); S.hq = n; log(`Moved into: ${HQS[n].name}.`); gainXP(60); checkAch(); return null; }

// ---------- ResearchEngine ----------
const Research = {
  maxSlots(){ return orgLevel() >= 5 ? 2 : 1; },
  start(id){ const r = RESEARCH.find(x => x.id === id); if (S.research.done.includes(id) || S.research.active.find(a => a.id === id)) return 'Already researched.'; if (S.research.active.length >= this.maxSlots()) return 'All research slots busy.'; if (S.player.level < r.lvl) return `Requires level ${r.lvl}.`; if (S.money < r.cost) return 'Not enough credits.'; addMoney(-r.cost, `Research: ${r.name}`); S.research.active.push({id, left:Math.ceil(r.days * (1 - eff('resSpeed')))}); return null; },
  tick(){ S.research.active = S.research.active.filter(a => { a.left--; if (a.left > 0) return true; S.research.done.push(a.id); const r = RESEARCH.find(x => x.id === a.id); log(`Research complete: ${r.name}.`); gainXP(80); Bus.emit('toast', {t:`Research complete: ${r.name}`, k:'ok'}); checkAch(); return false; }); }
};

// ---------- Communications + NPC voice ----------
const Comms = {
  push(m){ S.comms.unshift(Object.assign({id:uid(), d:S.day, read:false}, m)); S.comms.length = Math.min(S.comms.length, 60); Bus.emit('comms'); },
  welcome(){
    const p = S.player;
    if (isGood()) this.push({from:'Deputy Director Hale', subject:'Welcome to the service', tag:'Gov', body:`${p.alias}, your clearance came through this morning. ${p.org} is now a registered contractor of ${COUNTRY[p.country].name}'s National Cyber Command. Start small: check the Missions board, buy intel before you go in blind, and keep the public safe. We're watching your numbers.`, choices:[{l:'Understood, Director.', fx:{trust:2}, reply:'Good. Don\'t make me regret the signature.'},{l:'I work my way.', fx:{cred:2, trust:-1}, reply:'Results first, then. Just don\'t embarrass the ministry.'}]});
    else this.push({from:'Broker "Mute"', subject:'heard you\'re new', tag:'Underground', body:`word travels. ${p.alias}, running something called ${p.org}? cute. i move contracts for people who don't sign their names. finish a few jobs clean and the real work comes to you. get sloppy and the heat finds you instead. check the board.`, choices:[{l:'Send me something real.', fx:{under:2}, reply:'patience. prove it on the small stuff first.'},{l:'What\'s your cut?', fx:{influence:1}, reply:'15%. already priced in. welcome to the economy.'}]});
    this.push({from:'SYSTEM', subject:'Workstation online', tag:'System', body:'Your workstation is ready. Tip: open the Terminal and just start typing in FREE mode, or type "help" in COMMAND mode. The Hacker Browser\'s DARKNET SEARCH indexes every known organization.'});
  },
  promotion(){ const r = rankName(); this.push({from:isGood() ? 'Deputy Director Hale' : 'Broker "Mute"', subject:'New standing: ' + r, tag:isGood() ? 'Gov' : 'Underground', body:isGood() ? `Congratulations, ${r}. The ministry is opening bigger files to you. Expect harder assignments and a closer eye from foreign services.` : `look at you. ${r}. bigger contracts are open now. so is a bigger target on your back.`}); },
  choose(msgId, i){
    const m = S.comms.find(x => x.id === msgId); if (!m || m.resolved) return; const c = m.choices[i]; m.resolved = i;
    if (c.fx) repChange(c.fx); if (c.money) addMoney(c.money, c.why || m.subject); if (c.act) NPC.act(c.act, m);
    if (c.reply) m.replyText = c.reply; Bus.emit('comms');
  },
  unread(){ return S.comms.filter(m => !m.read).length; }
};
const NPC = {
  act(a, m){
    if (a.type === 'raise') { const e = S.employees.find(x => x.id === a.id); if (!e) return; if (a.ok) { e.salary = Math.round(e.salary * 1.2 / 50) * 50; e.loyalty = clamp(e.loyalty + 15, 0, 100); m.replyText = `${e.alias}: Appreciated. You won't regret it.`; } else { e.loyalty = clamp(e.loyalty - 20, 0, 100); m.replyText = `${e.alias}: Noted.`; } }
    if (a.type === 'poach') { const e = S.employees.find(x => x.id === a.id); if (!e) return; if (a.ok) { const c = Math.round(e.salary * 1.5); if (S.money < c) { m.replyText = 'You can\'t cover the counter-offer. They walk.'; Recruit.fire(e.id); return; } addMoney(-c, `Retention: ${e.alias}`); e.loyalty = clamp(e.loyalty + 20, 0, 100); m.replyText = `${e.alias} stays.`; } else { S.employees = S.employees.filter(x => x.id !== e.id); log(`${e.alias} left for ${RIVAL[a.rival].name}.`); S.world.rivals[a.rival].rel -= 5; m.replyText = `${e.alias} packed up and left.`; } }
    if (a.type === 'contract') { const mm = genMission({special:true}); mm.reward = Math.round(mm.reward * 1.6); mm.name = '★ ' + mm.name; mm.expires = S.day + 5; S.missions.unshift(mm); m.replyText = 'Contract added to your Missions board (expires in 5 days).'; Bus.emit('missions'); }
    if (a.type === 'alliance') { S.world.rivals[a.rival].rel = clamp(S.world.rivals[a.rival].rel + 25, -100, 100); m.replyText = `${RIVAL[a.rival].name} logs the agreement.`; }
  }
};
// story arcs (one per campaign in Phase 1, more later)
const Story = {
  start(){
    if (S.storyFlags.ghost) return; S.storyFlags.ghost = 1;
    const m = genMission({story:'ghost1'}); m.name = 'The Ghost Network, part 1: Echoes'; m.desc = `Matching signatures turned up at ${TARGET[m.target].name} and two other targets in different countries. Someone is building something. Find out who.`; m.reward = Math.round(m.reward * 1.4); m.expires = S.day + 12; m.ch = ['breach', 'pattern', 'breach'];
    S.missions.unshift(m);
    this.msg('The Ghost Network', `Three unrelated organizations, three countries, one shared fingerprint. ${isGood() ? 'The Director wants this run down quietly.' : 'Somebody\'s muscling into our territory, and nobody knows their name.'} Story contract added to your board.`);
  },
  advance(m, outcome){
    if (m.story === 'ghost1') {
      if (outcome === 'fail') { this.msg('The Ghost Network', 'The trail went cold. They noticed you. You\'ll get another shot when they surface again.'); S.storyFlags.ghost = 0; return; }
      S.storyFlags.ghost = 2;
      Comms.push({from:'Unknown sender', subject:'We noticed you', tag:'Story', body:`You followed our echoes well, ${S.player.alias}. We are the Ghost Network. We are not your enemy. Not yet. Choose how you'd like to proceed.`,
        choices:[{l:'Offer to cooperate', fx:isGood() ? {cred:3, trust:-3} : {influence:6}, act:{type:'contract'}, reply:'Then here is a contract. Consider it an audition.'},
                 {l:'Expose them publicly', fx:isGood() ? {public:6, trust:3} : {exposure:6, fear:3}, reply:'Brave. Loud. We will remember it.'},
                 {l:'Trace them in silence', fx:isGood() ? {success:4} : {under:3}, reply:'(No reply. The channel closes.)'}]});
    }
  },
  msg(s, b){ Comms.push({from:'Story', subject:s, body:b, tag:'Story'}); }
};

// ---------- WorldSimulation + EventEngine ----------
function worldDay(){
  // countries drift
  Object.entries(S.world.countries).forEach(([id, c]) => { c.stability = clamp(c.stability + rnd(-1.5, 1.6), 20, 95); c.tension = clamp(c.tension + rnd(-1.8, 1.6), 5, 98); });
  // targets drift and recover
  Object.entries(S.tstate).forEach(([id, t]) => {
    t.alert = clamp(t.alert - 3, 0, 100); const base = TARGET[id].sec; t.sec = clamp(t.sec + (base - t.sec) * 0.04 + rnd(-0.6, 0.6), 20, 99);
    if (t.status !== 'Operational' && Math.random() < 0.25) t.status = t.status === 'Recovering' ? 'Operational' : 'Recovering';
    if (t.alert > 50 && t.status === 'Operational') t.status = 'Elevated';
  });
  // rivals act
  Object.entries(S.world.rivals).forEach(([id, r]) => {
    if (Math.random() < 0.12) { const t = pick(TARGETS); r.rep = clamp(r.rep + rnd(-2, 3), 10, 99); S.tstate[t.id].alert = clamp(S.tstate[t.id].alert + 10, 0, 100); addNews('Darknet chatter', `${RIVAL[id].name} claims an operation against ${t.name}.`, 'rival'); }
    if (r.rel < -40 && Math.random() < 0.05) { repChange(isGood() ? {public:-3} : {under:-3, exposure:3}); Comms.push({from:RIVAL[id].name, subject:'A message', tag:'Rival', body:isGood() ? `Your little agency is slow, ${S.player.alias}. We'll keep proving it in the press.` : `Stay out of our countries, ${S.player.alias}. Next time we leak your aliases.`}); }
  });
  // event engine: ~30%/day, avoid repeats
  if (Math.random() < 0.3) fireEvent();
  // NPC employee behaviour
  S.employees.forEach(e => {
    e.loyalty = clamp(e.loyalty + (e.trait === 'Loyal' ? 0.4 : 0) - (S.money < 0 ? 3 : 0) - (e.trait === 'Greedy' ? 0.3 : 0) + rnd(-0.6, 0.5), 0, 100);
    if (e.trait !== 'Loyal' && e.amb > 70 && Math.random() < 0.04 && !S.comms.find(m => m.raiseFor === e.id && m.resolved === undefined)) {
      Comms.push({from:e.alias, raiseFor:e.id, subject:'About my salary', tag:'Team', body:e.trait === 'Greedy' ? `I've seen what rival crews pay. I want 20% more, or I start listening to them.` : `I've carried ${e.missions} ops for you. I think I've earned a 20% raise.`, choices:[{l:'Approve the raise', act:{type:'raise', id:e.id, ok:true}},{l:'Refuse', act:{type:'raise', id:e.id, ok:false}}]});
    }
    if (e.loyalty < 35 && Math.random() < 0.06 && !S.comms.find(m => m.poachFor === e.id && m.resolved === undefined)) {
      const rv = pick(RIVALS); Comms.push({from:'Internal alert', poachFor:e.id, subject:`${rv.name} is courting ${e.alias}`, tag:'Alert', body:`Our monitoring shows ${rv.name} made ${e.alias} an offer. Their loyalty is low (${Math.round(e.loyalty)}). Counter-offer costs 1.5× their monthly salary.`, choices:[{l:'Counter-offer', act:{type:'poach', id:e.id, ok:true, rival:rv.id}},{l:'Let them go', act:{type:'poach', id:e.id, ok:false, rival:rv.id}}]});
    }
  });
}
function fireEvent(){
  const pool = EVENTS.filter(e => !S.world.recent.includes(e.id)); const ev = pick(pool);
  S.world.recent.push(ev.id); if (S.world.recent.length > 5) S.world.recent.shift();
  const c = pick(COUNTRIES), pair = pick(TENSIONS), r = pick(RIVALS), k = pick(TOKENS);
  const c1 = ev.id === 'war' || ev.id === 'peace' ? COUNTRY[pair[0]] : c, c2 = COUNTRY[pair[1]];
  const body = ev.body.replace('{C}', c1.name).replace('{C2}', c2.name).replace('{R}', r.name).replace('{K}', k.name);
  const e = ev.eff;
  if (e.ind) TARGETS.filter(t => t.t === e.ind).forEach(t => S.tstate[t.id].sec = clamp(S.tstate[t.id].sec + e.sec, 20, 99));
  if (e.allsec) TARGETS.forEach(t => S.tstate[t.id].sec = clamp(S.tstate[t.id].sec + e.allsec, 20, 99));
  if (e.stab) S.world.countries[c1.id].stability = clamp(S.world.countries[c1.id].stability + e.stab, 10, 99);
  if (e.tension) { S.world.countries[pair[0]].tension = clamp(S.world.countries[pair[0]].tension + e.tension, 5, 99); S.world.countries[pair[1]].tension = clamp(S.world.countries[pair[1]].tension + e.tension, 5, 99); }
  if (e.market) Object.values(S.market.tokens).forEach(t => t.p *= 1 + e.market);
  if (e.crash) S.market.tokens[k.sym].p *= 0.66; if (e.boom) S.market.tokens[k.sym].p *= 1.35;
  if (e.price) S.market.priceMult = clamp(S.market.priceMult + e.price, 0.6, 1.6);
  if (e.intelPrice) S.market.intelMult = clamp(S.market.intelMult + e.intelPrice, 0.5, 1.5);
  if (e.rival) S.world.rivals[r.id].rep = clamp(S.world.rivals[r.id].rep + e.rival, 0, 99);
  if (e.attention) repChange({attention:e.attention});
  if (e.missions) { const m = genMission({ind:e.missions}); m.name = '⚡ ' + m.name; m.reward = Math.round(m.reward * 1.3); m.expires = S.day + 4; S.missions.unshift(m); }
  addNews('Global event', `${ev.title.toUpperCase()}: ${body}`, ev.kind);
  Bus.emit('event', {title:ev.title, body});
  // government / broker reaction keyed to the actual event
  if (ev.kind === 'crisis' && Math.random() < 0.6) Comms.push({from:isGood() ? 'Deputy Director Hale' : 'Fixer Okoro', subject:isGood() ? 'Emergency tasking available' : 'Chaos is profitable', tag:isGood() ? 'Gov' : 'Underground', body:isGood() ? `With the ${ev.title.toLowerCase()} unfolding in ${c1.name}, we have a priority contract. Higher pay, tight deadline. Interested?` : `everybody's distracted by the ${ev.title.toLowerCase()} in ${c1.name}. i have a job that pays extra while the lights are flickering.`, choices:[{l:'Take the contract', act:{type:'contract'}},{l:'Pass', fx:isGood() ? {trust:-1} : {}, reply:'Your call.'}]});
}

// ---------- time ----------
function advanceTime(mins){
  S.min += mins;
  while (S.min >= 24 * 60) { S.min -= 24 * 60; newDay(); }
  Bus.emit('time');
}
function newDay(){
  S.day++;
  const cost = dailyCosts(); addMoney(-cost, null); if (cost) ledger('Daily payroll & upkeep', -cost);
  if (S.money < 0 && S.mode !== 'free') { repChange({loyalty:-3}); if (S.day % 3 === 0) Bus.emit('toast', {t:'You are in debt. Employee loyalty is falling.', k:'danger'}); }
  for (let i = 0; i < 6; i++) Market.tick();
  worldDay(); Research.tick(); tickDelegated();
  if (S.day - (S.lastRecruit || 0) >= 7) Recruit.refresh();
  S.employees.forEach(e => { if (e.busy && e.busy <= S.day) e.busy = 0; });
  if (!isGood()) repChange({exposure:-0.8}); repChange({attention:-0.5});
  refreshMissions(true);
  if (S.player.level >= 3 && !S.storyFlags.ghost) Story.start();
  // passive income (good: retainers; evil: informant network)
  if (S.day % 7 === 0) { const inc = isGood() ? 400 + S.rep.trust * 60 : 300 + S.rep.influence * 70; addMoney(inc, isGood() ? 'Weekly government retainer' : 'Weekly informant network'); }
  SaveManager.save(S.slot, true);
  Bus.emit('day');
}

// ---------- Achievements ----------
function checkAch(){
  if (!S) return; const has = id => S.ach.includes(id); const give = id => { if (!has(id)) { S.ach.push(id); const a = ACHIEVEMENTS.find(x => x.id === id); Bus.emit('toast', {t:`ACHIEVEMENT · ${a.name}`, k:'ach'}); gainXP(40); } };
  const done = S.stats.ok + S.stats.partial;
  if (done >= 1) give('first'); if (done >= 5) give('five'); if (done >= 20) give('twenty');
  if (S.stats.best >= 95) give('flawless'); if (S.money >= 1000000 && S.mode !== 'free') give('rich');
  if (S.employees.length >= 1) give('team'); if (S.employees.length >= 5) give('crew5');
  if (Object.values(S.player.skills).some(v => v >= 5)) give('skill5');
  if (rankIndex() >= 2) give('rank3'); if (rankIndex() >= 5) give('rank6');
  if (Object.values(S.intel).some(v => v >= 3)) give('intel'); if (S.keys >= 1000) give('typer');
  if (S.hq > 0) give('hq'); if (S.research.done.length) give('research');
}

// ---------- Rivals ----------
const Rivals = {
  act(id, kind){
    const r = S.world.rivals[id], d = RIVAL[id];
    if (kind === 'investigate') { const c = 3000 + d.size * 100; if (S.money < c) return 'Not enough credits.'; addMoney(-c, `Investigation: ${d.name}`); r.known = true; gainXP(30); log(`Investigated ${d.name}.`); return null; }
    if (kind === 'negotiate') { const c = 5000; if (S.money < c) return 'Not enough credits.'; addMoney(-c, `Negotiation: ${d.name}`); const ok = Math.random() < 0.55 + (S.player.personality === 'charismatic' ? 0.2 : 0); r.rel = clamp(r.rel + (ok ? 15 : -5), -100, 100); return ok ? null : `${d.name} rejected your overture.`; }
    if (kind === 'exchange') { if (r.rel < 30) return 'They need to trust you more (relationship 30+).'; const t = pick(TARGETS.filter(t => intelLevel(t.id) < 3)); if (t) S.intel[t.id] = intelLevel(t.id) + 1; r.rel -= 5; gainXP(20); return t ? null : 'Nothing left to trade.'; }
    if (kind === 'ally') { if (r.rel < 60) return 'Requires relationship 60+.'; r.ally = true; repChange(isGood() ? {cred:5} : {influence:5}); log(`Alliance formed with ${d.name}.`); return null; }
    if (kind === 'compete') { r.rel = clamp(r.rel - 15, -100, 100); r.rep = clamp(r.rep - 3, 0, 99); repChange(isGood() ? {cred:2, attention:3} : {fear:3, attention:4}); return null; }
  }
};
