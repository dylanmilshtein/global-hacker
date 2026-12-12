// ===== GLOBAL HACKER :: BrowserSimulator (internal fictional sites only) =====
function searchIndex(q){
  q = q.toLowerCase().trim();
  const items = TARGETS.map(t => ({id:t.id, url:'site://' + t.id, name:t.name, c:t.c, ind:INDUSTRIES[t.t], t:t.t, sec:S.tstate[t.id].sec, imp:t.imp, status:S.tstate[t.id].status}))
    .concat(RIVALS.map(r => ({id:r.id, url:'crew://' + r.id, name:r.name, c:r.c, ind:'Hacker group', t:'rival', sec:40 + r.rep / 2, imp:Math.ceil(r.rep / 20), status:r.type})));
  if (!q || q === '*') return items;
  return items.filter(x => [x.name, COUNTRY[x.c].name, x.ind, x.t, x.status].join(' ').toLowerCase().includes(q));
}
const Browser = {
  pending:null, split:false, min:false,
  ensure(){ const b = S.browser; if (!b.tabs.length) { b.tabs.push({id:uid(), url:'darknet://search', pin:false}); b.active = b.tabs[0].id; } },
  tab(){ return S.browser.tabs.find(t => t.id === S.browser.active) || S.browser.tabs[0]; },
  open(url, newTab = true){
    const b = S.browser; Sound.play('open');
    if (newTab) { const t = {id:uid(), url, pin:false}; b.tabs.push(t); b.active = t.id; } else { this.tab().url = url; }
    b.hist.unshift({url, d:S.day, title:this.title(url)}); b.hist.length = Math.min(b.hist.length, 80);
    this.draw(true);
  },
  close(id){
    const b = S.browser; const el = $(`.tab[data-id="${id}"]`);
    const fin = () => { const i = b.tabs.findIndex(t => t.id === id); b.tabs.splice(i, 1); if (!b.tabs.length) b.tabs.push({id:uid(), url:'darknet://search'}); if (b.active === id) b.active = (b.tabs[i] || b.tabs[i - 1] || b.tabs[0]).id; this.draw(); };
    if (el) { el.classList.add('closing'); setTimeout(fin, 170); } else fin();
  },
  title(url){
    if (url.startsWith('site://')) { const t = TARGET[url.slice(7)]; return t ? t.name : 'Not found'; }
    if (url.startsWith('crew://')) { const r = RIVAL[url.slice(7)]; return r ? r.name : 'Not found'; }
    return ({'darknet://search':'DARKNET SEARCH','darknet://market':'Darknet Market','news://nexuswire':'Nexus Wire','hacker.network://jobs':'HACKER NETWORK','darknet://history':'History','darknet://favorites':'Favorites','me://org':S.player.org})[url.split('?')[0]] || url;
  },
  page(el){
    this.ensure(); if (this.pending) { const p = this.pending; this.pending = null; setTimeout(() => this.open(p), 0); }
    el.innerHTML = `<div class="ph"><div><h1>Hacker Browser</h1><p>Your window into a fictional darknet. Every site here is simulated inside the game.</p></div><span class="sp"></span>
      <button class="btn sm" id="bterm">${this.split ? 'Hide terminal' : 'Open terminal alongside'}</button></div>
      <div class="bsplit ${this.split ? 'two' : ''}"><div class="bwin ${this.min ? 'min' : ''}" id="bwin"></div><div id="bside"></div></div>`;
    $('#bterm').onclick = () => { this.split = !this.split; UI.go('browser'); };
    let cleanTerm = null;
    if (this.split) { const t = Term.create($('#bside'), {id:9, mode:'cmd'}); Term.inst = [t]; Term.focused = 0; t.el.style.height = 'calc(100vh - 140px)'; const key = e => t.key(e); window.addEventListener('keydown', key); cleanTerm = () => { window.removeEventListener('keydown', key); t.destroy(); }; }
    this.draw();
    return () => cleanTerm && cleanTerm();
  },
  draw(loading){
    const w = $('#bwin'); if (!w) return; const b = S.browser; const cur = this.tab();
    const tabs = b.tabs.slice().sort((x, y) => (y.pin ? 1 : 0) - (x.pin ? 1 : 0));
    const isFav = b.fav.includes(cur.url);
    w.innerHTML = `<div class="tabs">${tabs.map(t => `<div class="tab ${t.id === cur.id ? 'on' : ''} ${t.pin ? 'pin' : ''}" data-id="${t.id}" title="${esc(this.title(t.url))}"><span>${t.pin ? '📌' : this.icon(t.url)}</span><span class="tt">${esc(this.title(t.url))}</span>${t.pin ? '' : `<button class="x" data-close="${t.id}" aria-label="Close tab">×</button>`}</div>`).join('')}<button class="newtab" id="newtab" title="New tab">+</button><span class="sp"></span><button class="newtab" id="bmin" title="${this.min ? 'Restore' : 'Minimize'}">${this.min ? '▢' : '–'}</button></div>
      <div class="addr"><button class="nb" id="bhome" title="Search home">⌂</button><button class="nb" id="breload" title="Reload">↻</button><span class="lock">◈ SIM</span><form id="aform"><input id="aurl" value="${esc(cur.url)}" spellcheck="false" aria-label="Address"></form>
        <button class="nb ${isFav ? 'on' : ''}" id="bfav" title="Favorite">${isFav ? '★' : '☆'}</button><button class="nb ${cur.pin ? 'on' : ''}" id="bpin" title="Pin tab">📌</button><button class="nb" id="bhist" title="History">⟲</button></div>
      <div class="favbar">${b.fav.map(u => `<button data-go="${esc(u)}">${this.icon(u)} ${esc(this.title(u))}</button>`).join('')}<button data-go="news://nexuswire">📰 Nexus Wire</button><button data-go="hacker.network://jobs">⊕ Hacker Network</button><button data-go="darknet://favorites">★ All favorites</button></div>
      <div class="bview" id="bview">${loading ? '<div class="bload"></div>' : ''}</div>`;
    $$('.tab', w).forEach(t => t.onclick = e => { if (e.target.dataset.close) return; b.active = t.dataset.id; this.draw(); });
    $$('[data-close]', w).forEach(x => x.onclick = () => this.close(x.dataset.close));
    $('#newtab').onclick = () => this.open('darknet://search');
    $('#bmin').onclick = () => { this.min = !this.min; w.classList.toggle('min', this.min); this.draw(); };
    $('#bhome').onclick = () => this.open('darknet://search', false);
    $('#breload').onclick = () => this.draw(true);
    $('#bfav').onclick = () => { const i = b.fav.indexOf(cur.url); if (i >= 0) b.fav.splice(i, 1); else b.fav.push(cur.url); this.draw(); };
    $('#bpin').onclick = () => { cur.pin = !cur.pin; this.draw(); };
    $('#bhist').onclick = () => this.open('darknet://history');
    $('#aform').onsubmit = e => { e.preventDefault(); let u = $('#aurl').value.trim(); if (!u.includes('://')) u = 'darknet://search?q=' + encodeURIComponent(u); this.open(u, false); };
    $$('[data-go]', w).forEach(x => x.onclick = () => this.open(x.dataset.go));
    if (!this.min) this.render($('#bview'), cur.url);
  },
  icon(u){ return u.startsWith('site://') ? '◉' : u.startsWith('crew://') ? '☠' : u.includes('market') ? '⚑' : u.startsWith('news') ? '📰' : u.startsWith('hacker.network') ? '⊕' : '◎'; },
  render(v, url){
    const [base, qs] = url.split('?'); const params = new URLSearchParams(qs || '');
    const go = (u, nt = false) => this.open(u, nt);
    if (base === 'darknet://search') return this.search(v, params.get('q') || '', params.get('cat') || '');
    if (base.startsWith('site://')) return TARGET[base.slice(7)] ? this.site(v, base.slice(7)) : this.notFound(v, url);
    if (base.startsWith('crew://')) return RIVAL[base.slice(7)] ? this.crew(v, base.slice(7)) : this.notFound(v, url);
    if (base === 'darknet://market') { v.insertAdjacentHTML('beforeend', '<div class="site"></div>'); Pages.market(v.lastChild, true); return; }
    if (base === 'news://nexuswire') return this.news(v);
    if (base === 'hacker.network://jobs') { v.insertAdjacentHTML('beforeend', '<div class="site"></div>'); Pages.recruitment(v.lastChild, true); return; }
    if (base === 'me://org') { v.insertAdjacentHTML('beforeend', '<div class="site"></div>'); Pages.organization(v.lastChild); return; }
    if (base === 'darknet://history') { v.insertAdjacentHTML('beforeend', `<div class="site"><h2>History</h2><div class="feed" style="max-height:none;margin-top:10px">${S.browser.hist.map(h => `<div><em>D${h.d}</em><a href="#" data-u="${esc(h.url)}">${esc(h.title)}</a><span class="muted mono small">${esc(h.url)}</span></div>`).join('') || '<p class="muted">Empty.</p>'}</div><button class="btn sm" id="hclr" style="margin-top:10px">Clear history</button></div>`); $$('[data-u]', v).forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.u, false); }); $('#hclr').onclick = () => { S.browser.hist = []; this.draw(); }; return; }
    if (base === 'darknet://favorites') { v.insertAdjacentHTML('beforeend', `<div class="site"><h2>Favorites</h2>${S.browser.fav.map(u => `<div class="kv"><a href="#" data-u="${esc(u)}">${esc(this.title(u))}</a><span class="mono">${esc(u)}</span></div>`).join('') || '<p class="muted">Star a page to save it.</p>'}</div>`); $$('[data-u]', v).forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.u, false); }); return; }
    this.notFound(v, url);
  },
  notFound(v, url){ v.insertAdjacentHTML('beforeend', `<div class="dsearch"><h2 class="d">404</h2><p class="muted">No simulated host answers at <code>${esc(url)}</code>. This browser only reaches sites inside the game world.</p><button class="btn" id="nf">Back to search</button></div>`); $('#nf').onclick = () => this.open('darknet://search', false); },
  search(v, q, cat){
    const cats = [['','All'],['bank','Banks'],['gov','Government'],['news','News'],['crypto','Crypto exchanges'],['stock','Stock markets'],['infra','Infrastructure'],['tech','Tech'],['social','Social'],['private','Private'],['intel','Intelligence'],['health','Healthcare'],['rival','Hacker groups']];
    let r = searchIndex(q); if (cat) r = r.filter(x => x.t === cat);
    const showRes = q || cat;
    v.insertAdjacentHTML('beforeend', `<div class="dsearch"><h2>DARKNET<i>/</i>SEARCH</h2><p class="muted small">Indexing ${TARGETS.length + RIVALS.length} organizations across ${COUNTRIES.length} nations</p>
      <form id="sform"><input class="inp mono" id="sq" value="${esc(q)}" placeholder="search banks, ministries, exchanges, crews, countries..." autocomplete="off"><button class="btn pri">Search</button></form>
      <div class="chips">${cats.map(([k, l]) => `<button data-cat="${k}" class="${cat === k && showRes ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      ${showRes ? `<div class="res"><p class="muted small">${r.length} result(s)</p>${r.map(x => this.resItem(x)).join('') || '<div class="empty">No organizations match.</div>'}</div>` : `<div class="res"><p class="muted small">Trending in the underground</p>${shuffle(searchIndex('')).slice(0, 4).map(x => this.resItem(x)).join('')}</div>`}`);
    const sq = $('#sq'); if (!q) sq.focus();
    $('#sform').onsubmit = e => { e.preventDefault(); this.tab().url = 'darknet://search?q=' + encodeURIComponent(sq.value); this.draw(true); };
    $$('[data-cat]', v).forEach(b => b.onclick = () => { this.tab().url = `darknet://search?q=${encodeURIComponent(sq.value)}&cat=${b.dataset.cat}`; if (!b.dataset.cat && !sq.value) this.tab().url = 'darknet://search?q=*'; this.draw(true); });
    $$('[data-open]', v).forEach(b => b.onclick = e => { this.open(b.dataset.open, !e.shiftKey ? true : false); });
  },
  resItem(x){
    const isT = x.t !== 'rival'; const ms = isT ? missionsForTarget(x.id).length : 0; const vul = isT ? vulnsOf(x.id) : [];
    return `<div class="ritem"><div><div class="url">${x.url}</div><h4 data-open="${x.url}">${esc(x.name)}</h4><div class="muted small">${COUNTRY[x.c].name} · ${x.ind} · importance ${'●'.repeat(x.imp)}${'○'.repeat(5 - x.imp)}</div>
      <div class="meta"><span class="tag ${secCls(x.sec)}">SEC ${Math.round(x.sec)}</span><span class="tag">${esc(x.status)}</span>${isT ? `<span class="tag b">INTEL ${intelLevel(x.id)}/3</span>` : ''}${intelLevel(x.id) >= 1 ? vul.slice(0, 2).map(z => `<span class="tag w">${z}</span>`).join('') : isT ? '<span class="tag">vulnerabilities: unknown</span>' : ''}${ms ? `<span class="tag g">${ms} mission${ms > 1 ? 's' : ''}</span>` : ''}</div></div>
      <div><button class="btn sm blue" data-open="${x.url}">Open in tab</button></div></div>`;
  },
  site(v, id){
    const t = TARGET[id], st = S.tstate[id], c = COUNTRY[t.c], il = intelLevel(id), vul = vulnsOf(id); const ms = missionsForTarget(id);
    const circ = 2 * Math.PI * 46; const col = `var(--${secCls(st.sec)})`;
    const ab = t.name.split(' ').map(w => w[0]).join('').slice(0, 3);
    v.insertAdjacentHTML('beforeend', `<div class="site"><div class="site-hd"><div class="site-logo" style="color:${c.color};border-color:${c.color}66">${ab}</div><div class="sp"><div class="muted mono small">site://${id}</div><h2 style="font-size:24px">${esc(t.name)}</h2><div class="muted">${c.name} · ${INDUSTRIES[t.t]}</div></div>
      <div class="secgauge"><svg width="110" height="110"><circle cx="55" cy="55" r="46" fill="none" stroke="#1b2634" stroke-width="8"/><circle cx="55" cy="55" r="46" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - st.sec / 100)}"/></svg><b style="color:${col}">${Math.round(st.sec)}</b></div></div>
      <div class="grid g2"><div class="card"><h3>Target profile</h3><p style="margin-top:0">${t.d}</p>
        ${[['Country', c.name], ['Industry', INDUSTRIES[t.t]], ['Security level', Math.round(st.sec) + '/100'], ['Importance', ['Minor','Low','Moderate','High','Critical'][t.imp - 1]], ['Network complexity', t.cx], ['Current status', st.status], ['Alert level', Math.round(st.alert) + '%'], ['Intelligence available', ['None','Limited','Substantial','Complete'][il]]].map(([k, val]) => `<div class="kv"><span>${k}</span><b>${val}</b></div>`).join('')}</div>
        <div class="card"><h3>Known vulnerabilities <span class="tag">abstract game attributes</span></h3>
          ${vul.map((z, i) => `<div class="kv"><span>#${i + 1}</span><b class="${il > i ? 'w' : 'locked'}">${il > i ? z : 'REDACTED-INTEL'}</b></div>`).join('')}
          <p class="muted small">Each intel level reveals one weakness and adds +3 to mission scores here.</p>
          <div class="row" style="margin-top:10px"><button class="btn blue" id="buyi" ${il >= 3 ? 'disabled' : ''}>Buy intel · ${il >= 3 ? 'complete' : fmt(intelCost(id))}</button><button class="btn" id="rec" ${il >= 3 ? 'disabled' : ''}>Run recon (3h)</button></div></div></div>
      <div class="card" style="margin-top:14px"><h3>Mission opportunities</h3>${ms.length ? ms.map(m => Pages.mrow(m)).join('') : '<p class="muted">No open contracts on this target right now.</p>'}<div class="row" style="margin-top:10px"><button class="btn pri" id="findm">${isGood() ? 'Request a tasking on this target' : 'Ask brokers for a contract here'}</button><button class="btn sm" id="tterm">Recon from terminal</button></div></div></div>`);
    $('#buyi').onclick = () => { if (act(buyIntel(id), 'Intel acquired.')) this.draw(); };
    $('#rec').onclick = () => { const r = recon(id); toast(r.ok ? 'Recon succeeded. Intel improved.' : 'Recon was noticed. Alert raised.', r.ok ? 'ok' : 'warn'); UI.drawTop(); this.draw(); };
    $('#findm').onclick = () => { if (ms.length >= 2) return toast('There are already open contracts here.', 'warn'); const cost = 500; if (S.money < cost) return toast('Costs ' + fmt(cost), 'danger'); addMoney(-cost, 'Contract brokerage fee'); offerMissionOn(id); toast('New contract posted to your Missions board.', 'ok'); this.draw(); UI.drawNav(); };
    $('#tterm').onclick = () => { this.split = true; UI.go('browser'); setTimeout(() => { const t = Term.inst[0]; if (t) { t.input.value = 'recon ' + id; t.input.focus(); } }, 50); };
    $$('.mrow', v).forEach(r => r.onclick = () => Pages.briefing(S.missions.find(m => m.id === r.dataset.m)));
  },
  crew(v, id){
    const r = RIVAL[id], w = S.world.rivals[id];
    v.insertAdjacentHTML('beforeend', `<div class="site"><div class="site-hd"><div class="site-logo" style="color:${r.color};border-color:${r.color}66;font-size:28px">${r.glyph}</div><div class="sp"><div class="muted mono small">crew://${id}</div><h2 style="font-size:24px">${r.name}</h2><div class="muted">${r.type} · ${COUNTRY[r.c].name}</div></div></div>
      <div class="grid g2"><div class="card"><h3>Crew dossier</h3>${[['Specialization', r.spec], ['Leadership', w.known ? r.leader : 'unknown (investigate)'], ['Size', w.known ? Math.round(w.size) + ' members' : '??'], ['Reputation', Math.round(w.rep)], ['Financial strength', w.known ? r.fin : '??'], ['Relationship with you', Math.round(w.rel)]].map(([k, val]) => `<div class="kv"><span>${k}</span><b>${val}</b></div>`).join('')}</div>
      <div class="card"><h3>Public board</h3><p class="mono small muted">${pick([`"${r.name} doesn't negotiate with amateurs."`, `"Recruiting. Serious operators only."`, `"We saw what ${esc(S.player.org)} did. Not bad."`, `"Our ${r.spec.toLowerCase()} speaks for itself."`])}</p><button class="btn" onclick="UI.go('rivals')">Manage relations →</button></div></div></div>`);
  },
  news(v){
    v.insertAdjacentHTML('beforeend', `<div class="site"><div class="site-hd"><div class="site-logo" style="color:var(--t)">NW</div><div><h2 style="font-size:26px;font-family:Georgia,serif">Nexus Wire</h2><div class="muted small">Global newswire · Sim day ${S.day}</div></div></div>
      ${S.world.news.map((n, i) => `<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="muted small mono">DAY ${n.d} · ${esc(n.src)}</div><div style="font-size:${i === 0 ? 20 : 15}px;font-family:Georgia,serif;margin-top:4px">${esc(n.t)}</div></div>`).join('')}</div>`);
  }
};
