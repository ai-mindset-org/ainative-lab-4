/* AIN4 harness · layer 2 «рабочий контур» (?layer=2, synonym ?layer=team)
 * loads before app.js and answers the F26 layer interface (window.F26L2), so app.js stays unchanged.
 * the finished build of the company folder, a start card «2 · рабочий контур», a caption on the graph, a play mode,
 * a voxel scene in the corner of the stage, and a panel with three tabs –
 * контур (five layers of the team harness: контекст, правила, скиллы, карта, замер – each lights its files),
 * полосы (four agent lanes and the human owner of the process: switches dim their nodes and name the consequence),
 * словарь (the five layers next to Stepan Gershuni's words from lecture 1, 30.11: контекст, инструменты, evals, скиллы).
 * state lives in the address: &tab=layers|lanes|words · &step=1..5 · &off=loader,reconciler,author,critic,owner · &play=1 · &intro=0
 */
(() => {
  'use strict';
  const qs = new URLSearchParams(location.search);
  if (!['2', 'team'].includes(qs.get('layer'))) return;

  const pathOf = (d) => (d.file && d.file.path) || '';
  const top = (d) => pathOf(d).split('/')[0];
  const isAny = (d, xs) => xs.includes(top(d)) || xs.includes(pathOf(d));
  // five layers of the team harness (wednesday deck, frame 7) · what it is in the example · without it · Stepan's word · level of his scale
  const STEPS = [
    { k: 'контекст', c: 'компания, уровень, системы, сырьё', st: 'контекст', lv: '3 · общий контекст',
      a: 'company.md, context/ и raw/: что за компания, где цифры, что можно', b: 'без него агент додумывает компанию и берёт цифры из головы',
      hot: (d) => pathOf(d) === 'company.md' || top(d) === 'context', warm: (d) => isAny(d, ['raw', 'notes', 'lab', 'projects']) },
    { k: 'правила', c: 'AGENTS.md, rules/, gates/', st: 'контекст (читается всегда)', lv: '2 · навыки команды',
      a: 'семь правил и два гейта: сверка до черновика, отправляет человек', b: 'без них агент уверенно пишет цифру, которой нет во входах, и отправляет сам',
      hot: (d) => isAny(d, ['AGENTS.md', 'CLAUDE.md', 'rules', 'gates']), warm: () => false },
    { k: 'навыки', c: 'skills/ и tools/', st: 'скиллы и инструменты', lv: '2 · навыки команды',
      a: 'четыре скилла полос и подключения: входы команд на чтение, Claude Code, Codex, MCP LMS', b: 'без них инструкция каждый раз приходит из чата и каждый раз немного другая',
      hot: (d) => isAny(d, ['skills', 'tools']) || /^agent:/.test(d.id), warm: () => false },
    { k: 'карта', c: 'карточка, карта из пяти полей, роли', st: '«процесс как продукт, у продукта есть owner»', lv: '3 · общий контекст',
      a: 'шаги, кто делает, что отдано агенту, где человек говорит «да», цифра до и после', b: 'без неё не видно, чьи руки на каком шаге и где ловится ошибка',
      hot: (d) => isAny(d, ['processes', 'people']) || d.id === 'l2:owner', warm: (d) => top(d) === 'decisions' },
    { k: 'замер', c: 'evals/, logs/, routines/, dashboards/', st: 'evals', lv: '4 · замкнутые циклы',
      a: 'рубрика, прогон критика, журнал запусков, рутина и дашборд «было, план, факт»', b: 'без него «стало лучше» звучит как мнение',
      hot: (d) => isAny(d, ['evals', 'logs', 'routines', 'dashboards', 'bin']), warm: () => false },
  ];
  // the lanes of the example: four agents and one human · what it does · what happens without it
  const LANES = [
    { k: 'loader', name: 'сборщик', kind: 'агент', skill: 'collect-inputs', map: 'входы недели → raw/', out: 'PM снова собирает входы руками: 30 минут каждую неделю (оценка)' },
    { k: 'reconciler', name: 'сверщик', kind: 'агент', skill: 'reconcile', map: 'сверка с целью и прошлыми решениями → список конфликтов', out: 'неподтверждённый факт доходит до CEO: 2–3 раза в месяц (оценка)' },
    { k: 'author', name: 'автор', kind: 'агент', skill: 'report-draft', map: 'черновик: три цифры, риски и решение для CEO → drafts/', out: 'владелец процесса пишет письмо сам с нуля' },
    { k: 'critic', name: 'критик', kind: 'агент', skill: 'report-critic', map: 'рубрика и счёт до человека → evals/', out: 'автор сам принимает свою работу' },
    { k: 'owner', name: 'владелец процесса', kind: 'человек', skill: 'гейт «отправляет человек»', map: 'Надя читает черновик, говорит «да» и отправляет', out: 'отчёт уходит без человека: гейт нарушен, CEO узнаёт об ошибке последним' },
  ];
  const ALL_ON = 'все полосы на месте: агенты готовят, человек подтверждает в одной точке';
  // Stepan's vocabulary next to ours, side by side
  const WORDS = [
    ['контекст', 'контекст', 'company.md, context/, raw/'],
    ['правила', 'контекст · то, что агент читает всегда', 'AGENTS.md, rules/, gates/'],
    ['навыки', 'скиллы · инструменты', 'skills/, tools/'],
    ['карта', '«процесс как продукт, у продукта есть owner»', 'processes/, people/'],
    ['замер', 'evals · дашборд «было, план, факт»', 'evals/, logs/, dashboards/'],
  ];
  const ENTITIES = [
    ['процесс', 'одна повторяемая работа компании с владельцем'],
    ['полоса', 'роль агента со своим скиллом и своей папкой'],
    ['гейт', 'правило с остановкой: дальше только после условия'],
    ['точка «да»', 'место на карте, где человек подтверждает'],
    ['прогон', 'один проход полосы, строка в журнале'],
  ];
  const TABS = [['layers', 'контур'], ['lanes', 'полосы'], ['words', 'словарь']];
  const STEPAN = 'обвязка агента у Степана на лекции 30.11: контекст, инструменты, evals, скиллы';

  // ---------- state from the address ----------
  const askedOff = (qs.get('off') || '').split(',').map((x) => x.trim()).filter((x) => LANES.some((b) => b.k === x));
  const on = {};
  for (const b of LANES) on[b.k] = !askedOff.includes(b.k);
  let offOrder = askedOff.filter((k, i) => askedOff.indexOf(k) === i);
  let tab = TABS.some(([k]) => k === qs.get('tab')) ? qs.get('tab') : 'layers';
  let step = Math.min(STEPS.length, Math.max(1, parseInt(qs.get('step'), 10) || 1));
  function writeAddress() {
    const p = new URLSearchParams(location.search);
    ['tab', 'step', 'off', 'on', 'play', 'intro'].forEach((k) => p.delete(k));
    const off = LANES.filter((b) => !on[b.k]).map((b) => b.k);
    const q = `${p.toString()}&tab=${tab}${tab === 'layers' ? `&step=${step}` : ''}${off.length ? `&off=${off.join(',')}` : ''}`;
    try { history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`); } catch { /* a file:// page keeps its address */ }
  }

  // ---------- panel ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  document.body.classList.add('l2', 'l2t');
  const home = location.pathname.split('/').pop() || './';
  const back = document.getElementById('l2link');
  if (back) { back.textContent = '← 1 · мир'; back.setAttribute('href', home); back.title = 'основной граф: сборка мира процесса по фазам'; }

  const panel = document.createElement('div');
  panel.className = 'panel'; panel.id = 'l2P';
  panel.innerHTML = `<h2><span>стадия 2 · предпросмотр</span><button type="button" id="l2Play" class="l2-play" title="проиграть слой 2: пять слоёв, полосы по одной, словарь">▶ проиграть</button><em id="l2Count"></em></h2>
    <div class="l2-tabs" role="tablist">${TABS.map(([k, t]) => `<button type="button" role="tab" data-l2tab="${k}">${t}</button>`).join('')}</div>
    <div class="l2-body">
      <div class="l2-pane" data-l2pane="layers">
        <div class="l2-rail l2-rail5">${STEPS.map((s, i) => `<button type="button" data-l2step="${i + 1}">${i + 1} ${s.k}</button>`).join('')}</div>
        <div class="l2-step" aria-live="polite"><span id="l2StepTag"></span><p class="l2-lead" id="l2StepA"></p><p id="l2StepB"></p></div>
        <dl class="why l2-st"><dt>у Степана</dt><dd id="l2StepS"></dd><dt>уровень</dt><dd id="l2StepL"></dd></dl>
        <div class="l2-nav"><button type="button" id="l2Prev">← назад</button><button type="button" class="l2-go" id="l2Next">дальше →</button></div>
      </div>
      <div class="l2-pane" data-l2pane="lanes">
        <div class="l2-list">${LANES.map((b) => `<button type="button" class="l2-b" data-b="${b.k}" aria-pressed="true"><i></i><span><b>${esc(b.name)} · ${esc(b.kind)}</b><small>${esc(b.map)}</small></span><em></em></button>`).join('')}</div>
        <div class="l2-out" aria-live="polite"><span id="l2Tag"></span><p id="l2Out"></p></div>
        <p class="cap">пунктир на графе – полоса выключена. «процесс как продукт, у продукта есть owner» – Степан, 30.11</p>
      </div>
      <div class="l2-pane" data-l2pane="words">
        <h3>пять слоёв и словарь Степана</h3>
        <p class="cap">${esc(STEPAN)}. ниже – соответствие, оба словаря про одну обвязку.</p>
        <div class="tw"><table class="l2-words"><tr><th>слой команды</th><th>у Степана</th><th>в папке</th></tr>${WORDS.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td><code>${esc(c)}</code></td></tr>`).join('')}</table></div>
        <h3>пять слов процесса</h3>
        <dl class="l2-dl l2-short">${ENTITIES.map(([w, d]) => `<dt>${esc(w)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>
      </div>
    </div>`;
  const colR = document.getElementById('colR');
  colR.insertBefore(panel, colR.firstChild);

  // under the graph: the order of the lanes and the one point where a human says «да»
  const routes = document.createElement('div');
  routes.id = 'l2Routes';
  routes.innerHTML = `<i>полосы</i>${LANES.map((b) => `<span><b>${esc(b.name)}</b> · ${esc(b.skill)}</span>`).join('')}`;
  document.getElementById('colC').appendChild(routes);

  // caption on the graph and a voxel scene in the corner: four at a table, cards go round from the agent to the people
  const cap = document.createElement('div');
  cap.id = 'l2Cap'; cap.setAttribute('aria-hidden', 'true');
  cap.innerHTML = '<span></span><b></b><small></small>';
  const stage = document.getElementById('stage');
  stage.appendChild(cap);
  // the voxel scene has its own slot at the top of the panel: it never covers the graph or its labels; it stands still and moves only under the cursor
  const slot = document.createElement('div');
  slot.className = 'vox-slot';
  slot.innerHTML = '<canvas id="l2Vox" class="vox" data-art="stol"></canvas><small>стол: карточки идут от агента к людям · наведи курсор</small>';
  panel.insertBefore(slot, panel.children[1]);
  if (window.AIN4) window.AIN4.vox(slot.querySelector('canvas'), 'stol', { pad: 2, dur: 8, label: 'воксельная сцена: стол: карточки идут от агента к людям' });
  let capBlock = null;
  function paintCap(st, n) {
    let t = '', a = '', b = '';
    if (tab === 'layers') { t = `${step} · ${st.k}`; a = st.a; b = `у Степана: ${st.st}`; }
    else if (tab === 'lanes') {
      const k = LANES.find((x) => x.k === capBlock);
      if (k) { t = `${on[k.k] ? '+' : '–'} ${k.name} · ${n}/${LANES.length}`; a = on[k.k] ? k.map : k.out; }
      else { t = `полосы · ${n}/${LANES.length}`; a = n === LANES.length ? ALL_ON : 'выключи полосу справа – на графе видно, что пропадает'; }
    } else { t = 'словарь'; a = 'контекст · правила · навыки · карта · замер'; b = STEPAN; }
    cap.hidden = !t;
    cap.children[0].textContent = t; cap.children[1].textContent = a; cap.children[2].textContent = b;
  }

  // ---------- graph ----------
  const G = { nodeSel: null, linkSel: null };
  const SKILL_LANE = { 'collect-inputs': 'loader', reconcile: 'reconciler', 'report-draft': 'author', 'report-critic': 'critic' };
  function blockOf(d) {
    if (!d) return null;
    if (d.block) return d.block;
    if (d.lane) return d.lane;
    const fm = (d.file && d.file.fm) || {};
    if (fm.lane) return fm.lane;
    if (top(d) === 'skills') return SKILL_LANE[fm.name] || null;
    if (/owner sends|report approved/.test(pathOf(d))) return 'owner';
    return null;
  }
  const isOff = (d) => { const k = blockOf(d); return !!k && on[k] === false; };
  function repaint() {
    if (!G.nodeSel) return;
    const byId = new Map(G.nodeSel.data().map((d) => [d.id, d]));
    const end = (x) => (x && typeof x === 'object' ? x : byId.get(x));
    G.nodeSel.classed('ghost', (d) => d.layer === 'ghost' || isOff(d)).classed('l2off', isOff);
    G.linkSel.classed('l2off', (l) => isOff(end(l.source)) || isOff(end(l.target)));
    const st = tab === 'layers' ? STEPS[step - 1] : null;
    const lanes = tab === 'lanes';
    const keep = (d) => (st ? st.hot(d) || st.warm(d) : lanes ? !!blockOf(d) : true);
    G.nodeSel.classed('l2dim', (d) => !keep(d));
    G.linkSel.classed('l2dim', (l) => { const a = end(l.source), b = end(l.target); if (st) return !(a && b && (st.hot(a) || st.hot(b))); if (lanes) return !(a && b && (blockOf(a) || blockOf(b))); return false; });
    G.nodeSel.selectAll('circle.l2focus').remove();
    if (st) G.nodeSel.filter(st.hot).insert('circle', 'path').attr('class', 'l2focus').attr('r', 14);
  }

  function paintPanel() {
    panel.querySelectorAll('[data-l2tab]').forEach((b) => { const sel = b.dataset.l2tab === tab; b.classList.toggle('on', sel); b.setAttribute('aria-selected', sel); });
    panel.querySelectorAll('[data-l2pane]').forEach((p) => { p.hidden = p.dataset.l2pane !== tab; });
    document.body.classList.toggle('l2-tab-onto', tab === 'words');
    for (const b of LANES) {
      const el = panel.querySelector(`.l2-b[data-b="${b.k}"]`);
      el.setAttribute('aria-pressed', on[b.k]);
      el.querySelector('em').textContent = on[b.k] ? 'вкл' : 'выкл';
    }
    const st = STEPS[step - 1];
    panel.querySelectorAll('[data-l2step]').forEach((b) => { const cur = +b.dataset.l2step === step; b.classList.toggle('on', cur); b.setAttribute('aria-current', cur ? 'step' : 'false'); });
    document.getElementById('l2StepTag').textContent = `слой ${step} из ${STEPS.length} · ${st.k} · ${st.c}`;
    document.getElementById('l2StepA').textContent = st.a;
    document.getElementById('l2StepB').textContent = st.b;
    document.getElementById('l2StepS').textContent = st.st;
    document.getElementById('l2StepL').textContent = st.lv;
    document.getElementById('l2Prev').disabled = step === 1;
    document.getElementById('l2Next').textContent = step === STEPS.length ? 'полосы →' : 'дальше →';
    const n = LANES.filter((b) => on[b.k]).length;
    document.getElementById('l2Count').textContent = `${n}/${LANES.length}`;
    const last = LANES.find((b) => b.k === offOrder[offOrder.length - 1]);
    document.getElementById('l2Tag').textContent = last ? `выключено · ${last.name}` : `${n} из ${LANES.length}`;
    document.getElementById('l2Out').textContent = last ? last.out : ALL_ON;
    panel.querySelector('.l2-out').classList.toggle('all', !last);
    paintCap(st, n);
    repaint();
  }
  const ring = (k) => { if (G.nodeSel) G.nodeSel.filter((d) => blockOf(d) === k).append('circle').attr('class', 'ring').attr('r', 6).on('animationend', function () { this.remove(); }); };
  function setTab(t) { tab = t; capBlock = null; paintPanel(); writeAddress(); }
  function setStep(k) { step = Math.min(STEPS.length, Math.max(1, k)); paintPanel(); writeAddress(); }

  // ---------- play: five layers, the lanes switched on one by one, the vocabulary ----------
  let playing = false, playT = null;
  const playBtn = panel.querySelector('#l2Play');
  function stopPlay() { playing = false; clearTimeout(playT); playBtn.textContent = '▶ проиграть'; document.body.classList.remove('l2-playing'); }
  function play() {
    stopPlay(); playing = true; playBtn.textContent = '■ стоп'; document.body.classList.add('l2-playing');
    const seq = STEPS.map((_, i) => [4200, () => { tab = 'layers'; step = i + 1; }]);
    seq.push([1600, () => { for (const b of LANES) on[b.k] = false; offOrder = LANES.map((b) => b.k).reverse(); capBlock = null; tab = 'lanes'; }]);
    for (const b of LANES) seq.push([2200, () => { on[b.k] = true; offOrder = offOrder.filter((x) => x !== b.k); capBlock = b.k; ring(b.k); }]);
    seq.push([2600, () => { capBlock = null; }]);
    seq.push([0, () => { tab = 'words'; }]);
    let i = 0;
    const tick = () => { if (!playing) return; const [ms, fn] = seq[i++]; fn(); paintPanel(); writeAddress(); if (i < seq.length) playT = setTimeout(tick, ms); else stopPlay(); };
    tick();
  }

  panel.addEventListener('click', (e) => {
    if (e.target.closest('#l2Play')) { if (playing) stopPlay(); else play(); return; }
    if (e.target.closest('a')) return;
    if (playing) stopPlay();
    const t = e.target.closest('[data-l2tab]');
    if (t) { setTab(t.dataset.l2tab); return; }
    const s = e.target.closest('[data-l2step]');
    if (s) { setStep(+s.dataset.l2step); return; }
    if (e.target.closest('#l2Prev')) { setStep(step - 1); return; }
    if (e.target.closest('#l2Next')) { if (step < STEPS.length) setStep(step + 1); else setTab('lanes'); return; }
    const b = e.target.closest('.l2-b');
    if (b) {
      const k = b.dataset.b;
      on[k] = !on[k];
      offOrder = offOrder.filter((x) => x !== k);
      if (!on[k]) offOrder.push(k);
      capBlock = k;
      paintPanel(); writeAddress(); ring(k);
    }
  });
  paintPanel();

  // ---------- start card «2 · рабочий контур» ----------
  const intro = document.createElement('div');
  intro.id = 'l2Intro'; intro.setAttribute('role', 'dialog'); intro.setAttribute('aria-modal', 'true'); intro.setAttribute('aria-labelledby', 'l2InTitle');
  intro.innerHTML = `<div class="card">
    <div class="st-hd"><span>AI Mindset · AI Native 4 · неделя 2</span><span>fig. 2.0</span></div>
    <h3 id="l2InTitle">2 · навыки команды: навык, проверка, гейт</h3>
    <p>папка недели 1 начинает работать без чата: повторяемая работа становится навыком, у результата появляется проверка, у отправки – гейт. слои те же пять, растут правила, навыки и замер. пример – тот же отчёт ACME Labs для CEO.</p>
    <ol class="l2-chain l2-chain5">${STEPS.map((s, i) => `<li><b>${i + 1} ${esc(s.k)}</b><small>${esc(s.c)}</small></li>`).join('')}</ol>
    <dl class="l2-ev"><dt>навык</dt><dd><code>skills/report-draft</code> – черновик: три цифры, риски и решение для CEO</dd><dt>проверка</dt><dd><code>evals/{eval} report rubric.md</code> – пять пунктов по 2 балла, от 8 из 10 черновик идёт человеку; прогон критика 07.12: 9/10</dd><dt>гейт</dt><dd><code>gates/{gate} owner sends report.md</code> – отправляет только владелец процесса после «да»</dd></dl>
    <p class="l2-then">ср 02.12: зачем рождаются гейты. ср 09.12: агент под контролем с Дмитрием Буйкиным, шесть проверок до записи</p>
    <div class="l2-calls"><i>полосы · стадия 3</i>${LANES.map((b) => `<span><b>${esc(b.name)}</b> · ${esc(b.kind)}</span>`).join('')}</div>
    <p class="l2-then">«процесс как продукт, у продукта есть owner» – Степан Гершуни, лекция 30.11</p>
    <div class="l2-in-go"><button type="button" class="l2-go" id="l2InPlay">▶ проиграть · 40 с</button><button type="button" id="l2InSteps">по слоям →</button></div>
  </div>`;
  document.body.appendChild(intro);
  intro.hidden = qs.has('tab') || qs.has('step') || qs.get('intro') === '0' || qs.get('play') === '1';
  const closeIntro = (go) => { intro.hidden = true; if (go) go(); };
  intro.addEventListener('click', (e) => {
    if (e.target.closest('#l2InPlay')) closeIntro(play);
    else if (e.target.closest('#l2InSteps')) closeIntro(() => { step = 1; setTab('layers'); });
    else if (!e.target.closest('.card')) closeIntro();
  });
  window.addEventListener('keydown', (e) => {
    if (!intro.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeIntro(); }
      else if (e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); closeIntro(play); }
      return;
    }
    if (e.key === 'Escape' && playing) stopPlay();
  }, true);
  if (!intro.hidden) intro.querySelector('#l2InPlay').focus();
  if (qs.get('play') === '1') setTimeout(play, 900);

  // ---------- what app.js asks for ----------
  window.F26L2 = {
    layers: {
      l2owner: { label: 'владелец · «да»', sym: 'hexagon', fill: true, size: 200, glyph: '⬡', ax: 0.36, ay: 0.7 },
    },
    veil: false,
    veilNarr: '',
    // one node the folder has no file for: the human owner of the process, linked to the gate and the approved report
    extend(nodes, links, files) {
      const paths = [...files.keys()];
      const gate = paths.find((p) => /owner sends/.test(p));
      if (!gate) return;
      nodes.push({ id: 'l2:owner', layer: 'l2owner', title: 'владелец процесса · «да»', block: 'owner', pad: 90 });
      for (const p of paths.filter((x) => /owner sends|report approved|ceo update – 2026-12|sales head/.test(x))) links.push({ source: 'l2:owner', target: p, kind: 'wiki' });
    },
    paint(nodeSel, linkSel) { G.nodeSel = nodeSel; G.linkSel = linkSel; repaint(); },
    mount() { /* the build plays on the main page */ },
    ended() { /* nothing to hand over */ },
  };
})();
