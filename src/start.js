// ===== GLOBAL HACKER :: boot, title screen, character creation =====
const Start = {
  boot(){
    const lines = ['GH-OS v5.0','[ OK ] connecting to darknet ...','[ OK ] loading world: 14 countries, 43 targets, 10 crews','[ !! ] this is a game. nothing real gets hacked.','','> press any key'];
    $('#app').innerHTML = `<div class="title-screen"><pre class="boot" id="boot"></pre></div>`;
    let i = 0; const el = $('#boot'); let skip = false;
    const done = () => { if (skip) return; skip = true; window.removeEventListener('keydown', done); this.title(); };
    window.addEventListener('keydown', done); el.onclick = done;
    const step = () => { if (skip) return; if (i >= lines.length) { setTimeout(done, 500); return; } el.textContent += lines[i++] + '\n'; setTimeout(step, 170); };
    step();
  },
  title(){
    const ok = SaveManager.ok(); const last = SaveManager.last();
    const slots = [0, 1, 2].map(i => ({i, m:SaveManager.meta(i)}));
    $('#app').innerHTML = `<div class="title-screen"><div class="tbox">
      <div><div class="muted mono small"><span class="dot"></span>SECURE CHANNEL ESTABLISHED</div>
        <div class="logo-big" style="margin-top:14px">GLOBAL<br><i>HACKER</i></div>
        <p class="tagline">Start with one laptop. Hack your way to the top. Hero or criminal: your call.</p>
        <div class="row">${last !== null && SaveManager.meta(last) ? `<button class="btn pri big" id="cont">Resume · ${esc(SaveManager.meta(last).alias)}</button>` : ''}<button class="btn ${last !== null && SaveManager.meta(last) ? '' : 'pri'} big" id="newg">New game</button><button class="btn big" id="imp">Import save</button></div>
        ${ok ? '' : '<p class="w small" style="margin-top:14px">Browser storage is blocked here, so saves will not persist between sessions. Use Settings → Export to keep a save code.</p>'}
      </div>
      <div class="slots"><div class="muted small mono">SAVE SLOTS</div>${slots.map(({i, m}) => `<div class="slot"><span class="sl">SLOT ${i + 1}</span>${m ? `<div class="sp"><b>${esc(m.alias)}</b> <span class="tag ${m.campaign === 'good' ? 'b' : 'd'}">${m.campaign === 'good' ? 'GOV' : 'SYNDICATE'}</span><div class="muted small">${esc(m.org)} · LV ${m.level} · Day ${m.day} · ${fmt(m.money)}</div></div><button class="btn sm pri" data-load="${i}">Load</button><button class="btn sm dan" data-del="${i}" title="Delete">✕</button>` : `<div class="sp muted">Empty</div><button class="btn sm" data-new="${i}">New</button>`}</div>`).join('')}</div>
    </div></div>`;
    const firstEmpty = () => { const e = slots.find(s => !s.m); return e ? e.i : 0; };
    $('#cont') && ($('#cont').onclick = () => this.loadSlot(last));
    $('#newg').onclick = () => { const i = firstEmpty(); if (slots[i].m) confirmBox('Overwrite slot?', `All slots are full. Slot ${i + 1} will be overwritten when you finish creating your hacker.`, 'Continue', () => this.create(i), true); else this.create(i); };
    $('#imp').onclick = () => this.importDlg();
    $$('[data-load]').forEach(b => b.onclick = () => this.loadSlot(+b.dataset.load));
    $$('[data-new]').forEach(b => b.onclick = () => this.create(+b.dataset.new));
    $$('[data-del]').forEach(b => b.onclick = () => confirmBox('Delete save?', `Slot ${+b.dataset.del + 1} will be erased permanently.`, 'Delete', () => { SaveManager.del(+b.dataset.del); this.title(); }, true));
  },
  importDlg(){
    const m = modal(`<h2>Import save code</h2><p class="muted small">Paste a code exported from Settings.</p><textarea class="inp mono" rows="5" id="code"></textarea><div class="row" style="margin-top:10px"><label class="f" style="margin:0">Into slot</label><select class="inp" id="islot" style="width:auto">${[0,1,2].map(i => `<option value="${i}">Slot ${i + 1}</option>`).join('')}</select><span class="sp"></span><button class="btn" data-x>Cancel</button><button class="btn pri" id="go">Import</button></div>`);
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('#go').onclick = () => { try { SaveManager.importCode($('#code').value, +$('#islot').value); closeModal(); enterGame(); } catch(e){ toast('That code could not be read.', 'danger'); } };
  },
  loadSlot(i){ if (SaveManager.load(i)) enterGame(); else toast('Could not load that slot.', 'danger'); },

  create(slot){
    const st = {slot, step:0, alias:'', org:'', avatar:AVATARS[0], logo:{glyph:LOGO_GLYPHS[0], color:LOGO_COLORS[0]}, country:'usa', city:COUNTRY.usa.cities[0], spec:'net', personality:'methodical', alignment:0, campaign:null, mode:'career'};
    const steps = ['Who are you?','Where are you from?','Your style','Pick a side'];
    const draw = () => {
      const s = st.step;
      let body = '';
      if (s === 0) body = `<div class="grid g2"><div>
          <div class="fld"><label class="f" for="alias">Hacker alias</label><input class="inp mono" id="alias" maxlength="18" value="${esc(st.alias)}" placeholder="e.g. NIGHTJAR"></div>
          <div class="fld"><label class="f" for="org">Crew name</label><input class="inp" id="org" maxlength="28" value="${esc(st.org)}" placeholder="e.g. Obsidian Lattice"></div>
          <div class="fld"><label class="f">Avatar</label><div class="glyphs" id="avs">${AVATARS.map(a => `<button data-a="${a}" class="${a === st.avatar ? 'on' : ''}">${a}</button>`).join('')}</div></div></div>
        <div><div class="fld"><label class="f">Crew logo</label><div class="glyphs" id="lgs">${LOGO_GLYPHS.map(a => `<button data-g="${a}" class="${a === st.logo.glyph ? 'on' : ''}">${a}</button>`).join('')}</div></div>
          <div class="fld"><label class="f">Logo color</label><div class="swatches" id="lcs">${LOGO_COLORS.map(c => `<button data-c="${c}" style="background:${c}" class="${c === st.logo.color ? 'on' : ''}" aria-label="color ${c}"></button>`).join('')}</div></div>
          </div></div>`;
      if (s === 1) { const c = COUNTRY[st.country]; body = `<div class="choice c3" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${COUNTRIES.map(k => `<button class="opt ${k.id === st.country ? 'on' : ''}" data-cty="${k.id}"><b>${k.name}</b><span>${k.bloc}</span></button>`).join('')}</div>
        <div class="card row" style="margin-top:14px"><div class="sp"><b>${c.name}</b><div class="muted small">${c.blurb}</div></div><select class="inp" id="city" style="width:auto">${c.cities.map(x => `<option ${x === st.city ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`; }
      if (s === 2) body = `<div class="fld"><label class="f">Best skill</label><div class="choice c5">${SKILLS.map(k => `<button class="opt ${k.id === st.spec ? 'on' : ''}" data-sp="${k.id}"><b>${k.name}</b></button>`).join('')}</div></div>
        <div class="fld"><label class="f">Personality</label><div class="choice c2" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${PERSONALITIES.map(k => `<button class="opt ${k.id === st.personality ? 'on' : ''}" data-pe="${k.id}"><b>${k.name}</b><span>${k.desc}</span></button>`).join('')}</div></div>`;
      if (s === 3) body = `<div class="camp"><button class="campc good ${st.campaign === 'good' ? 'on' : ''}" data-cp="good"><span class="tag b">GOOD</span><h2>Cyber Defender</h2><p class="muted">Work for ${COUNTRY[st.country].name}. Stop hackers, protect banks and power grids.</p></button>
          <button class="campc evil ${st.campaign === 'evil' ? 'on' : ''}" data-cp="evil"><span class="tag d">EVIL</span><h2>Underground Hacker</h2><p class="muted">Work for yourself. Rob banks, steal data, build a crime empire. Don't get caught.</p></button></div>
        <div class="row small" style="margin-top:16px"><span class="muted">Mode:</span>${MODES.map(k => `<button class="btn sm ${k.id === st.mode ? 'pri' : ''}" data-md="${k.id}" title="${k.desc}">${k.name}</button>`).join('')}<span class="muted">${MODES.find(k => k.id === st.mode).desc}</span></div>`;
      $('#app').innerHTML = `<div class="title-screen" style="place-items:start center"><div class="wiz"><div class="row"><div><div class="muted mono small">STEP ${s + 1} / 4</div><h1 style="font-size:24px;margin-top:4px">${steps[s]}</h1></div><span class="sp"></span><button class="btn sm" id="cancel">Back to title</button></div>
        <div class="steps" style="margin-top:14px">${steps.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>${body}
        <div class="row" style="margin-top:22px"><button class="btn" id="prev" ${s === 0 ? 'disabled' : ''}>← Back</button><span class="sp"></span><span class="w small" id="err"></span><button class="btn pri big" id="next">${s === 3 ? 'Start playing ▶' : 'Next →'}</button></div></div></div>`;
      bind();
    };
    const bind = () => {
      $('#cancel').onclick = () => this.title();
      $('#prev').onclick = () => { st.step--; draw(); };
      $('#next').onclick = () => {
        const err = m => { $('#err').textContent = m; Sound.play('err'); };
        if (st.step === 0) { if (st.alias.trim().length < 2) return err('Alias needs at least 2 characters.'); if (st.org.trim().length < 2) return err('Name your organization.'); }
        if (st.step === 3) { if (!st.campaign) return err('Pick a path: Good or Evil.'); const g = newGame({...st, alias:st.alias.trim(), org:st.org.trim()}); SaveManager.save(slot); enterGame(true); return; }
        st.step++; draw();
      };
      const a = $('#alias'); if (a) { a.oninput = () => { st.alias = a.value;  }; $('#org').oninput = e => { st.org = e.target.value;  }; if (!st.alias) a.focus(); }
      $$('[data-a]').forEach(b => b.onclick = () => { st.avatar = b.dataset.a; draw(); });
      $$('[data-g]').forEach(b => b.onclick = () => { st.logo.glyph = b.dataset.g; draw(); });
      $$('[data-c]').forEach(b => b.onclick = () => { st.logo.color = b.dataset.c; draw(); });
      $$('[data-cty]').forEach(b => b.onclick = () => { st.country = b.dataset.cty; st.city = COUNTRY[st.country].cities[0]; draw(); });
      $('#city') && ($('#city').onchange = e => st.city = e.target.value);
      $$('[data-sp]').forEach(b => b.onclick = () => { st.spec = b.dataset.sp; draw(); });
      $$('[data-pe]').forEach(b => b.onclick = () => { st.personality = b.dataset.pe; draw(); });
      $('#align') && ($('#align').oninput = e => { st.alignment = +e.target.value; $('#alv').textContent = alignLabel(st.alignment); });
      $$('[data-cp]').forEach(b => b.onclick = () => { st.campaign = b.dataset.cp; draw(); });
      $$('[data-md]').forEach(b => b.onclick = () => { st.mode = b.dataset.md; draw(); });
    };
    draw();
  }
};
function alignLabel(v){ return v <= -60 ? 'Ruthless' : v <= -20 ? 'Pragmatic' : v < 20 ? 'Neutral' : v < 60 ? 'Principled' : 'Idealist'; }

function enterGame(fresh){
  UI.inOp = false; UI.page = 'dashboard'; UI.shell(); startClock();
  const h = (location.hash || '').slice(1); UI.go(Pages[h] && !fresh ? h : 'dashboard');
  if (fresh) setTimeout(() => modal(`<div class="result"><div style="font-size:44px">⌨</div><h2>Welcome, ${esc(S.player.alias)}.</h2>
    <p class="muted" style="font-size:16px">Pick a job. Smash the keyboard to hack.<br>Earn money, level up, hire a crew.</p>
    <button class="btn pri big" onclick="closeModal();UI.go('missions')">Show me a job ▶</button></div>`), 300);
}
