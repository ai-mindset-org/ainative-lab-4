/* AIN4 harness · layer 3 «эффект» (?layer=3, synonym ?layer=effect)
 * loads before app.js and answers the F26 layer interface (window.F26L2), so app.js stays unchanged.
 * the words follow Stepan Gershuni's lecture 1 (30.11): a process has a dashboard «было, план, факт».
 * panel tabs: эффект (five steps from «было» to Demo Day, each with its trace) · дашборд (was, plan, fact) · demo day (the bridge to 21.12).
 * under the graph: the journal of runs of the example, three mondays, one stop. every number of the example is «оценка».
 * state lives in the address: &tab=path|dash|demo · &step=1..5 · &play=1 · &intro=0
 */
(() => {
  'use strict';
  const qs = new URLSearchParams(location.search);
  if (!['3', 'effect'].includes(qs.get('layer'))) return;

  const pathOf = (d) => (d.file && d.file.path) || '';
  const top = (d) => pathOf(d).split('/')[0];
  // the dashboard of the example: metric · was · plan · fact (week 3). all numbers are an estimate
  const DASH = [
    ['время людей на отчёт в неделю', '4 ч', '1 ч', '1 ч 10 мин'],
    ['неподтверждённые факты, дошедшие до CEO, за месяц', '2–3', '0', '0'],
    ['отчёт готов', 'пн 15:00', 'пн 10:00', 'пн 09:40'],
    ['точки подтверждения человеком', '1, в конце', '2', '2'],
  ];
  const LOG = [['пн 07.12 09:00', 'ok', 'входы, 2 конфликта, черновик 9/10 · «да» 09:52'], ['пн 14.12 09:00', 'стоп', 'во входах CS имя клиента: автор не начал · Надя обезличила к 11:30'], ['пн 21.12 09:00', 'ok', '0 конфликтов, черновик 10/10 · «да» 09:40 · Demo Day']];
  const STEPS = [
    { k: 'было', q: 'как процесс идёт без агента?', t: 'письмо 23.11 и входы недели',
      a: 'Надя собирает заметки команд руками и пишет письмо к 15:00', b: 'цифра без источника, дата из неутверждённой заметки, CEO переспрашивает в чате',
      f: 'было · оценка', x: 'время людей: 4 ч в неделю\nнеподтверждённые факты до CEO: 2–3 в месяц\nготов: пн 15:00\nточка «да»: одна, в конце',
      hot: (d) => top(d) === 'raw', warm: (d) => /\{process\}/.test(pathOf(d)) || d.id === 'l3:was' },
    { k: 'план', q: 'что обещаем к Demo Day?', t: 'карта v2 и карточка процесса',
      a: 'карта из пяти полей v2: агент выгружает, сверяет, пишет черновик; человек подтверждает дважды', b: 'план записан цифрами до начала недели 2, иначе «стало лучше» нечем сравнить',
      f: 'план · оценка', x: 'время людей: 1 ч в неделю\nнеподтверждённые факты до CEO: 0\nготов: пн 10:00\nточки «да»: две – Engineering Lead и владелец',
      hot: (d) => top(d) === 'processes' || d.id === 'l3:plan', warm: (d) => top(d) === 'people' },
    { k: 'факт', q: 'что вышло на неделе 3?', t: 'журнал запусков и прогон критика',
      a: 'три понедельника в журнале: два ok и один стоп; критик ставит 9 и 10 из 10', b: 'факт берётся из журнала и прогонов, без пересказа',
      f: 'факт · неделя 3 · оценка', x: 'время людей: 1 ч 10 мин в неделю\nнеподтверждённые факты до CEO: 0\nготов: пн 09:40\nточки «да»: две',
      hot: (d) => ['logs', 'evals'].includes(top(d)) || d.id === 'l3:fact', warm: (d) => top(d) === 'dashboards' },
    { k: 'решение', q: 'оставить, поправить или выключить?', t: 'стоп 14.12 и решение недели',
      a: '14.12 во входах CS имя клиента: гейт остановил автора, до CEO оно не дошло', b: 'решение 19.12: рутину оставить, порог сверки не менять',
      f: 'журнал', x: LOG.map(([t, s, d]) => `${t}  ${s.padEnd(4)}  ${d}`).join('\n'),
      hot: (d) => top(d) === 'gates' || /keep the loop/.test(pathOf(d)) || top(d) === 'logs', warm: (d) => top(d) === 'routines' },
    { k: 'Demo Day', q: 'как показать за три минуты?', t: 'один процесс с результатом в деньгах',
      a: 'карта до и после, дашборд «было, план, факт», один стоп из журнала', b: 'деньги: сэкономленные часы людей × ставка компании. ставку вписывает сама компания',
      f: 'мост к 21.12', x: '(4 ч − 1 ч 10 мин) × 4,3 недели ≈ 12 ч в месяц (оценка)\n× ставка Product Lead = деньги в месяц\n+ отчёт на 5 часов раньше: решение CEO в понедельник утром',
      hot: (d) => /demo day/.test(pathOf(d)) || d.id === 'l3:demo', warm: (d) => pathOf(d) === 'company.md' || top(d) === 'dashboards' },
  ];
  const TABS = [['path', 'эффект'], ['dash', 'дашборд'], ['demo', 'demo day']];

  // ---------- state from the address ----------
  let tab = TABS.some(([k]) => k === qs.get('tab')) ? qs.get('tab') : 'path';
  let step = Math.min(STEPS.length, Math.max(1, parseInt(qs.get('step'), 10) || 1));
  function writeAddress() {
    const p = new URLSearchParams(location.search);
    ['tab', 'step', 'off', 'on', 'play', 'intro'].forEach((k) => p.delete(k));
    const q = `${p.toString()}&tab=${tab}${tab === 'path' ? `&step=${step}` : ''}`;
    try { history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`); } catch { /* a file:// page keeps its address */ }
  }

  // ---------- panel ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  document.body.classList.add('l2', 'l3');
  const home = location.pathname.split('/').pop() || './';
  const back = document.getElementById('l2link');
  if (back) { back.textContent = '← 1 · мир'; back.setAttribute('href', home); back.title = 'основной граф: сборка мира процесса по фазам'; }
  const l3link = document.getElementById('l3link');
  if (l3link) { l3link.textContent = '2 · рабочий контур'; l3link.setAttribute('href', '?layer=2'); l3link.title = 'слой 2: пять слоёв харнеса команды и полосы агентов'; }

  const dashTable = `<div class="tw"><table class="l3-dash"><tr><th>метрика</th><th>было</th><th>план</th><th>факт</th></tr>${DASH.map(([m, a, b, c]) => `<tr><td>${esc(m)}</td><td>${esc(a)}</td><td>${esc(b)}</td><td><b>${esc(c)}</b></td></tr>`).join('')}</table></div>`;
  const panel = document.createElement('div');
  panel.className = 'panel'; panel.id = 'l2P';
  panel.innerHTML = `<h2><span>стадия 4 · предпросмотр</span><button type="button" id="l2Play" class="l2-play" title="проиграть слой 3: пять шагов, дашборд, Demo Day">▶ проиграть</button><em id="l2Count">оценка</em></h2>
    <div class="l2-tabs" role="tablist">${TABS.map(([k, t]) => `<button type="button" role="tab" data-l2tab="${k}">${t}</button>`).join('')}</div>
    <div class="l2-body">
      <div class="l2-pane" data-l2pane="path">
        <div class="l2-rail">${STEPS.map((s, i) => `<button type="button" data-l2step="${i + 1}" title="${esc(s.q)}">${i + 1} ${esc(s.k)}</button>`).join('')}</div>
        <div class="l2-step" aria-live="polite"><span id="l2StepTag"></span><p class="l2-lead" id="l2StepA"></p><p id="l2StepB"></p></div>
        <div class="l3-file"><i id="l3FileName"></i><pre id="l3FileBody"></pre></div>
        <div class="l2-nav"><button type="button" id="l2Prev">← назад</button><button type="button" class="l2-go" id="l2Next">дальше →</button></div>
      </div>
      <div class="l2-pane" data-l2pane="dash">
        <h3>дашборд процесса · было, план, факт</h3>
        ${dashTable}
        <p class="cap">слова Степана на лекции 30.11: у процесса дашборд «было, план, факт». все цифры примера – оценка.</p>
      </div>
      <div class="l2-pane" data-l2pane="demo">
        <h3>Demo Day · пн 21.12</h3>
        <ol class="l3-demo"><li>карта из пяти полей до и после</li><li>дашборд «было, план, факт»</li><li>один стоп из журнала: гейт сработал</li><li>деньги: часы людей в месяц × ставка компании</li></ol>
        <div class="l3-file"><i>формула примера · оценка</i><pre>(4 ч − 1 ч 10 мин) × 4,3 недели ≈ 12 ч в месяц
× ставка Product Lead = деньги в месяц
ставку вписывает сама компания</pre></div>
        <p class="cap">один процесс с результатом в деньгах. лаба: <a href="https://ai-native.aimindset.org/" target="_blank" rel="noopener">ai-native.aimindset.org ↗</a></p>
      </div>
    </div>`;
  const colR = document.getElementById('colR');
  colR.insertBefore(panel, colR.firstChild);

  // under the graph: the journal of runs
  const pulse = document.createElement('div');
  pulse.id = 'l3Pulse';
  pulse.innerHTML = `<div class="l3-jh"><i>журнал</i><span>отчёт по понедельникам · пн 09:00 · пример</span></div>` +
    LOG.map(([t, s, d]) => `<div class="l3-jr${s === 'ok' ? '' : ' err'}"><b>${esc(t)}</b><span>${esc(s)}</span><small>${esc(d)}</small></div>`).join('') +
    '<p class="l3-help">стоп 14.12 – гейт «сверка до черновика»: имя клиента остановилось до CEO</p>';
  document.getElementById('colC').appendChild(pulse);

  // caption on the graph and a voxel number in the corner
  const cap = document.createElement('div');
  cap.id = 'l2Cap'; cap.setAttribute('aria-hidden', 'true');
  cap.innerHTML = '<span></span><b></b><small></small>';
  const stage = document.getElementById('stage');
  stage.appendChild(cap);
  // the voxel scene has its own slot at the top of the panel: it never covers the graph or its labels; it stands still and moves only under the cursor
  const slot = document.createElement('div');
  slot.className = 'vox-slot';
  slot.innerHTML = '<canvas id="l3Vox" class="vox" data-art="chislo"></canvas><small>цифра кейса из кубиков · наведи курсор</small>';
  panel.insertBefore(slot, panel.children[1]);
  if (window.AIN4) window.AIN4.vox(slot.querySelector('canvas'), 'chislo', { pad: 2, dur: 8, label: 'воксельная сцена: цифра кейса из кубиков' });
  function paintCap(st) {
    let t = '', a = '', b = '';
    if (tab === 'path') { t = `${step} · ${st.k}`; a = st.q; b = `след: ${st.t}`; }
    else if (tab === 'dash') { t = 'было · план · факт'; a = '4 ч → 1 ч 10 мин в неделю'; b = 'оценка примера'; }
    else { t = 'Demo Day · 21.12'; a = 'один процесс с результатом в деньгах'; b = 'часы людей × ставка компании'; }
    cap.children[0].textContent = t; cap.children[1].textContent = a; cap.children[2].textContent = b;
  }

  // ---------- graph ----------
  const G = { nodeSel: null, linkSel: null };
  const EFFECT = (d) => ['dashboards', 'logs', 'evals'].includes(top(d)) || /demo day/.test(pathOf(d)) || /^l3:/.test(d.id);
  function repaint() {
    if (!G.nodeSel) return;
    const byId = new Map(G.nodeSel.data().map((d) => [d.id, d]));
    const end = (x) => (x && typeof x === 'object' ? x : byId.get(x));
    const st = tab === 'path' ? STEPS[step - 1] : null;
    const keep = (d) => (st ? st.hot(d) || st.warm(d) : EFFECT(d));
    const hot = st ? st.hot : EFFECT;
    G.nodeSel.classed('l2dim', (d) => !keep(d));
    G.linkSel.classed('l2dim', (l) => { const a = end(l.source), b = end(l.target); return !(a && b && (hot(a) || hot(b))); });
    G.nodeSel.selectAll('circle.l2focus').remove();
    G.nodeSel.filter(hot).insert('circle', 'path').attr('class', 'l2focus').attr('r', 14);
  }

  function paintPanel() {
    panel.querySelectorAll('[data-l2tab]').forEach((b) => { const sel = b.dataset.l2tab === tab; b.classList.toggle('on', sel); b.setAttribute('aria-selected', sel); });
    panel.querySelectorAll('[data-l2pane]').forEach((p) => { p.hidden = p.dataset.l2pane !== tab; });
    document.body.classList.toggle('l2-tab-onto', tab !== 'path');
    const st = STEPS[step - 1];
    panel.querySelectorAll('[data-l2step]').forEach((b) => { const cur = +b.dataset.l2step === step; b.classList.toggle('on', cur); b.setAttribute('aria-current', cur ? 'step' : 'false'); });
    document.getElementById('l2StepTag').textContent = `шаг ${step} из ${STEPS.length} · ${st.k} · ${st.q}`;
    document.getElementById('l2StepA').textContent = st.a;
    document.getElementById('l2StepB').textContent = st.b;
    document.getElementById('l3FileName').textContent = `след · ${st.f}`;
    document.getElementById('l3FileBody').textContent = st.x;
    document.getElementById('l2Prev').disabled = step === 1;
    document.getElementById('l2Next').textContent = step === STEPS.length ? 'дашборд →' : 'дальше →';
    pulse.querySelectorAll('.l3-jr').forEach((r, i) => r.classList.toggle('hot', tab === 'path' && step === 4 && i === 1));
    paintCap(st);
    repaint();
  }
  function setTab(t) { tab = t; paintPanel(); writeAddress(); }
  function setStep(k) { step = Math.min(STEPS.length, Math.max(1, k)); paintPanel(); writeAddress(); }

  // ---------- play: five steps, the dashboard, Demo Day ----------
  let playing = false, playT = null;
  const playBtn = panel.querySelector('#l2Play');
  function stopPlay() { playing = false; clearTimeout(playT); playBtn.textContent = '▶ проиграть'; document.body.classList.remove('l2-playing'); }
  function play() {
    stopPlay(); playing = true; playBtn.textContent = '■ стоп'; document.body.classList.add('l2-playing');
    const seq = STEPS.map((_, i) => [4400, () => { tab = 'path'; step = i + 1; }]);
    seq.push([5200, () => { tab = 'dash'; }]);
    seq.push([0, () => { tab = 'demo'; }]);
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
    if (e.target.closest('#l2Next')) { if (step < STEPS.length) setStep(step + 1); else setTab('dash'); }
  });
  paintPanel();

  // ---------- start card «3 · эффект» ----------
  const intro = document.createElement('div');
  intro.id = 'l2Intro'; intro.setAttribute('role', 'dialog'); intro.setAttribute('aria-modal', 'true'); intro.setAttribute('aria-labelledby', 'l2InTitle');
  intro.innerHTML = `<div class="card">
    <div class="st-hd"><span>AI Mindset · AI Native 4 · неделя 3</span><span>fig. 3.0</span></div>
    <h3 id="l2InTitle">3 · эффект: было, план, факт</h3>
    <p>у процесса дашборд «было, план, факт» – слова Степана на лекции 30.11. журнал запусков показывает и «ok», и стоп. мост к Demo Day 21.12: один процесс с результатом в деньгах. цифры примера – оценка.</p>
    <ol class="l2-chain l3-chain">${STEPS.map((s, i) => `<li><b>${i + 1} ${esc(s.k)}</b><small>${esc(s.t)}</small></li>`).join('')}</ol>
    ${dashTable}
    <div class="l2-in-go"><button type="button" class="l2-go" id="l2InPlay">▶ проиграть · 35 с</button><button type="button" id="l2InSteps">по шагам →</button></div>
  </div>`;
  document.body.appendChild(intro);
  intro.hidden = qs.has('tab') || qs.has('step') || qs.get('intro') === '0' || qs.get('play') === '1';
  const closeIntro = (go) => { intro.hidden = true; if (go) go(); };
  intro.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    if (e.target.closest('#l2InPlay')) closeIntro(play);
    else if (e.target.closest('#l2InSteps')) closeIntro(() => { step = 1; setTab('path'); });
    else if (!e.target.closest('.card')) closeIntro();
  });
  window.addEventListener('keydown', (e) => {
    if (!intro.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeIntro(); }
      else if (e.key === 'Enter' || e.code === 'Space') { if (e.target.tagName === 'A') return; e.preventDefault(); e.stopPropagation(); closeIntro(play); }
      return;
    }
    if (e.key === 'Escape' && playing) stopPlay();
  }, true);
  if (!intro.hidden) intro.querySelector('#l2InPlay').focus();
  if (qs.get('play') === '1') setTimeout(play, 900);

  // ---------- what app.js asks for (the layer interface) ----------
  window.F26L2 = {
    layers: {
      l3was: { label: 'было', sym: 'square', fill: false, size: 120, glyph: '□', ax: 0.62, ay: 0.92 },
      l3plan: { label: 'план', sym: 'diamond', fill: false, size: 130, glyph: '◇', ax: 0.8, ay: 0.92 },
      l3fact: { label: 'факт', sym: 'square', fill: 'accent', size: 140, glyph: '■', ax: 0.98, ay: 0.92 },
      l3demo: { label: 'Demo Day', sym: 'star', fill: 'accent', size: 200, glyph: '★', ax: 0.98, ay: 0.62 },
    },
    veil: false,
    veilNarr: '',
    extend(nodes, links, files) {
      const paths = [...files.keys()];
      const dash = paths.find((p) => p.startsWith('dashboards/'));
      if (!dash) return;
      const demo = paths.find((p) => /demo day/.test(p));
      const map = paths.find((p) => /\{map\}/.test(p));
      const log = paths.find((p) => p.startsWith('logs/'));
      const raw = paths.find((p) => /ceo update – 2026-11-23/.test(p));
      const add = (id, layer, title, pad) => nodes.push({ id, layer, title, pad });
      const link = (a, b) => { if (a && b) links.push({ source: a, target: b, kind: 'wiki' }); };
      add('l3:was', 'l3was', 'было · 4 ч', 50); add('l3:plan', 'l3plan', 'план · 1 ч', 50); add('l3:fact', 'l3fact', 'факт · 1 ч 10', 60); add('l3:demo', 'l3demo', 'Demo Day · 21.12', 80);
      link('l3:was', dash); link('l3:plan', dash); link('l3:fact', dash); link('l3:was', raw); link('l3:plan', map); link('l3:fact', log);
      link('l3:demo', dash); link('l3:demo', demo);
    },
    paint(nodeSel, linkSel) { G.nodeSel = nodeSel; G.linkSel = linkSel; repaint(); },
    mount() { /* the build plays on the main page */ },
    ended() { /* nothing to hand over */ },
  };
})();
