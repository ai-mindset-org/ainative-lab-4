/* AIN4 harness v3 · story, cards on the right, agents, weeks, people, search extras (01.12 evening)
 * loads after app.js; talks to the engine through window.H4 and answers it through window.H4X.
 * story: the right edge of the graph plays one phase and pauses on its caption; the left edge returns to the end of the previous phase.
 * the closed stages 2–5 play a short preview on the entry card without opening the graph.
 * agent calls here are demonstrative: nothing runs, the graph shows who calls, what is read and what is written.
 */
(() => {
  'use strict';
  const H = window.H4, A4 = window.AIN4;
  if (!H || !A4) return;
  const esc = A4.esc;
  const $ = (id) => document.getElementById(id);
  const qs = new URLSearchParams(location.search);
  const L2 = !!window.F26L2;
  let SC = null; // the full scenario: all five stages (the page plays only the open ones)

  // ---------- data from the full scenario ----------
  const D = { born: new Map(), names: new Map(), finalOf: new Map(), phaseOf: new Map(), lab: [], renames: {}, files: new Map() };
  const fmOf = (text) => { const m = /^---\n([\s\S]*?)\n---/.exec(text || ''); const o = {}; if (m) m[1].split('\n').forEach((l) => { const i = l.indexOf(':'); if (i > 0 && !/^\s/.test(l)) o[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, ''); }); return o; };
  function index(sc) {
    // rename chains first: every name a file had, oldest first
    const chains = [];
    for (const e of sc.events) if (e.type === 'rename') {
      const c = chains.find((x) => x[x.length - 1] === e.from);
      if (c) c.push(e.to); else chains.push([e.from, e.to]);
      (D.renames[phaseAt(sc, e.at)] ||= []).push([e.from, e.to]);
    }
    for (const c of chains) { const fin = c[c.length - 1]; D.names.set(fin, c); c.forEach((n) => D.finalOf.set(n, fin)); }
    for (const e of sc.events) {
      if (e.type !== 'file' && e.type !== 'rename') continue;
      const fin = D.finalOf.get(e.type === 'file' ? e.path : e.to) || (e.type === 'file' ? e.path : e.to);
      if (!D.born.has(fin)) D.born.set(fin, phaseAt(sc, e.at));
      D.files.set(fin, e.content);
    }
    for (const [p, text] of D.files) if (p.startsWith('lab/')) { const fm = fmOf(text); D.lab.push({ path: p, ...fm, line: (/^- в лабе: (.*)$/m.exec(text) || [])[1] || '', go: (/^- с чем идти: (.*)$/m.exec(text) || [])[1] || '' }); }
    const GR = ['ведущие', 'команда', 'гости'];
    D.lab.sort((a, b) => GR.indexOf(a.group) - GR.indexOf(b.group));
  }
  const phaseAt = (sc, at) => { let id = null; for (const p of sc.phases) if (p.start <= at) id = p.id; return id; };
  const phase = (id) => SC && SC.phases.find((p) => p.id === id);
  const phaseNo = (id) => (id ? id.slice(1) : '');
  const stageOf = (id) => (phase(id) || {}).stage || 1;
  const finalName = (p) => D.finalOf.get(p) || p;
  // the name the file has right now on the graph (it may still carry its early name)
  function current(fin) {
    if (H.S.files.has(fin)) return fin;
    const chain = D.names.get(fin) || [];
    for (let i = chain.length - 1; i >= 0; i--) if (H.S.files.has(chain[i])) return chain[i];
    return null;
  }
  const glyphOf = (p) => H.LAYERS[H.layerOf(p)].glyph;
  const short = (p) => { const f = H.S.files.get(p); return f && f.fm && f.fm.name && /^(lab|people)\//.test(p) ? f.fm.name : H.bare(H.base(p)); }; // people chips in Russian, as on the graph
  const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

  // ---------- weeks: lab plan, Stepan's lecture (section 8) and Denis's practices ----------
  const WEEKS = [
    { n: 1, name: 'мир', when: '30.11–05.12', stage: 1, c: 'blue', open: true, theme: 'контекст задачи: рабочая среда, свой агент, первый запуск, карта процесса', blocks: [
      { d: 'пн 30.11', kind: 'лекция', who: 'Степан Гершуни', person: 'lab/{person} Stepan Gershuni.md', t: 'мир: что произошло, рынок и пять уровней AI-native компании', what: 'шкала пяти уровней, агент = модель + обвязка, домашка – карточка процесса', phase: 'p05' },
      { d: 'вт 01.12', kind: 'практика', who: 'Денис Смирнов', person: 'lab/{person} Denis Smirnov.md', t: 'рабочая среда, контекст и агент с коннекторами', what: 'карточка задачи из четырёх полей, папка из пяти разделов, запуск в Codex, сверка в парах', phase: 'p07', denis: true },
      { d: 'ср 02.12', kind: 'воркшоп', who: 'Алекс с командой: Саша Васильев, Анка Ставенски, Миша Яценко', t: 'карта процесса и командное демо AI Mindset', what: 'карта из пяти полей: шаги, кто делает, что агенту, где человек подтверждает, цифра', phase: 'p08' },
      { d: 'пт 04.12', kind: 'гость', who: 'открытый слот', t: 'кейс под запрос аудитории', what: 'гость выбирается по вопросам участников' },
      { d: 'сб 05.12', kind: 'office hours', who: 'Алекс, Степан, кураторы', t: 'тройки показывают карты процесса', what: 'по пять минут на карту, главный вопрос – точка подтверждения', phase: 'p09' },
    ], skills: ['task-card', 'first-run', 'process-map'] },
    { n: 2, name: 'я', when: '07–12.12', stage: 2, c: 'violet', theme: 'личный контекстный слой: всё, что делаешь второй раз, становится скиллом', blocks: [
      { d: 'пн 07.12', kind: 'лекция', who: 'Степан Гершуни', t: 'я: шесть слоёв личной AI-системы', what: 'харнес, старшая и дешёвые модели, агент ничего не отправляет сам' },
      { d: 'вт 08.12', kind: 'практика', who: 'Денис Смирнов', person: 'lab/{person} Denis Smirnov.md', t: 'скиллы, проекты и личный digital brain', what: 'наблюдение из первой практики становится правилом «если …, ассистент делает …»; обещан навык создания контекстного слоя' },
      { d: 'ср 09.12', kind: 'воркшоп', who: 'Алекс и Виталий Клебан', person: 'lab/{person} Vitaly Kleban.md', t: 'прогон личного контура и эвалы', what: 'правило или скилл и журнал с тремя записями; свои evals' },
      { d: 'пт 11.12', kind: 'гость', who: 'Даниил Кравцов', person: 'lab/{person} Daniil Kravtsov.md', t: 'данные и AI в компании', what: 'откуда агенту брать данные компании' },
      { d: 'сб 12.12', kind: 'office hours', who: 'Алекс, Степан, кураторы', t: 'показ середины, молнии рабочих контуров', what: 'рабочий контур и прогон' },
    ], skills: ['collect-inputs', 'reconcile', 'report-draft', 'report-critic', 'personal-dash'] },
    { n: 3, name: 'компания', when: '14–19.12', stage: 3, c: 'green', theme: 'контекстный слой команды: общие файлы, права, источник у каждого факта', blocks: [
      { d: 'пн 14.12', kind: 'лекция', who: 'Степан Гершуни', t: 'компания: аудит процессов и OrgBrain', what: 'три способа прочитать процесс, онтология и статус фактов' },
      { d: 'вт 15.12', kind: 'практика', who: 'Денис Смирнов', t: 'OrgBrain на команду', what: 'общая папка, действующее решение и его история' },
      { d: 'ср 16.12', kind: 'воркшоп', who: 'Алекс и Дмитрий Буйкин', person: 'lab/{person} Dmitry Buykin.md', t: 'агенты в компании: guardrails, эвалы и петли с экспертами', what: 'гейты, подпись человека под решением агента' },
      { d: 'пт 18.12', kind: 'гость', who: 'Владимир Гусев', person: 'lab/{person} Vladimir Gusev.md', t: 'BB как настраиваемая мультимодельная OS для работы и жизни', what: 'много моделей в одной рабочей системе' },
      { d: 'сб 19.12', kind: 'office hours', who: 'Алекс, Степан, кураторы', t: 'клиника перед Demo Day и прогон показов', what: 'расчёт эффекта, план 30 и 90 дней' },
    ], skills: ['lanes', 'guardrails', 'routine-log', 'was-plan-fact'] },
    { n: 4, name: 'Demo Day', when: '21.12', stage: 4, c: 'orange', theme: 'один процесс с результатом: до и после, с цифрой', blocks: [
      { d: 'пн 21.12', kind: 'Demo Day', who: 'Степан Гершуни и Алекс', t: 'живые контуры', what: 'процесс до и после, журнал запусков, решение «оставить»' },
    ], skills: [] },
  ];

  // ---------- v4: skills of weeks 1–3 in detail: SKILL.md, inputs → outputs, who calls, the gate before release, an example run and its result (simulation) ----------
  const DQ = 'Денис, практика 01.12';
  const SK = {
    'task-card': { w: 1, name: 'task-card', title: 'карточка задачи', desc: 'карточка задачи из четырёх полей до запуска агента', use: 'новая задача агенту: «сделай отчёт», «собери цифры недели»',
      ins: ['company.md', 'raw/{raw} weekly inputs – 2026-11-23.csv'], outs: ['tasks/{task} weekly numbers card – 2026-12-01.md'], who: 'Надя, до первого запуска', gate: 'критерий проверки записан до запуска: «каждая цифра находится строкой во входах»',
      run: 'claude -p "прочитай AGENTS.md и заполни карточку задачи: три цифры недели для CEO"', got: 'карточка: кому – Наде к пн 10:00 · вид – три цифры и решение для CEO · источник – входы недели за 23.11 · критерий – строка во входах', phase: 'p07',
      quote: '«Для каждой нужно описать входные источники, алгоритм выполнения и критерии оценки результата.»' },
    'first-run': { w: 1, name: 'first-run', title: 'первый запуск', desc: 'одно поручение, один разрешённый источник, ответ в runs/', use: 'карточка задачи готова и нужен первый ответ агента',
      ins: ['AGENTS.md', 'tasks/{task} weekly numbers card – 2026-12-01.md', 'raw/{raw} weekly inputs – 2026-11-23.csv'], outs: ['runs/{run} first run codex – 2026-12-01.md', 'runs/{run} first run codex – 2026-12-01.html'], who: 'Надя в Codex (точно так же в Claude Code)', gate: 'точка A – ответ лежит в папке; точка B – пара нашла каждую цифру строкой в источнике',
      run: 'codex "прочитай AGENTS.md и карточку задачи. один прогон, ответ в runs/, назови путь"', got: 'три цифры с пометкой «измерено» и строкой входов; решение для CEO – честный пробел: во входах нет владельца data boundaries', phase: 'p07', art: 'runs/{run} first run codex – 2026-12-01.html',
      quote: '«Сообщение агента «готово» еще не показывает, что файл появился там, где вы ожидали, и содержит нужный текст.»' },
    'process-map': { w: 1, name: 'process-map', title: 'карта процесса', desc: 'карта из пяти полей: шаг, кто делает, что агенту, где «да» человека, цифра', use: 'процесс описан карточкой и нужен маршрут шагов на одну страницу',
      ins: ['processes/{process} weekly launch update.md', 'runs/{run} first run codex – 2026-12-01.md'], outs: ['processes/{map} launch update five fields.md', 'processes/{map} launch update five fields.html'], who: 'тройка на воркшопе ср 02.12, ведёт команда AI Mindset', gate: 'на карте отмечена хотя бы одна точка «да» человека, у цифры есть «было»',
      run: 'claude -p "по processes/ заполни карту из пяти полей; цвет шага: сам, готовит, человек"', got: 'четыре шага в три цвета, первый шаг агенту – сбор входов; в субботу тройка нашла вторую точку «да»', phase: 'p08', art: 'processes/{map} launch update five fields.html' },
    'collect-inputs': { w: 2, name: 'collect-inputs', title: 'сборщик', desc: 'сбор входов недели от Engineering, Sales и Customer Success в raw/', use: 'понедельник 09:00 или «собери входы за неделю»',
      ins: ['tools/{tool} team inputs.md'], outs: ['raw/{raw} weekly inputs – 2026-12-07.csv'], who: 'рутина пн 09:00', gate: 'источники только на чтение, без имён клиентов: [[{rule} sources read only]]; все пять источников на месте',
      run: 'claude -p "по skills/{skill} collect-inputs.md выгрузи неделю 49"', got: 'четыре строки каналов в raw/, строка в журнале: «выгружено 4 строки»', phase: 'p12', guest: 'lab/{person} Daniil Kravtsov.md', gnote: 'пт 11.12: откуда агенту брать данные компании' },
    'reconcile': { w: 2, name: 'reconcile', title: 'сверщик', desc: 'сверка входов с утверждённой целью и прошлыми решениями, список конфликтов', use: 'после collect-inputs, до черновика отчёта',
      ins: ['raw/{raw} weekly inputs – 2026-12-07.csv', 'raw/{raw} weekly inputs – 2026-11-23.csv', 'gates/{gate} reconcile before draft.md'], outs: ['notes/{check} reconcile – 2026-12-07.md'], who: 'строка сборщика в журнале', gate: 'конфликт, пропуск входа или имя клиента – «стоп», список уходит человеку',
      run: 'claude -p "по skills/{skill} reconcile.md сверь неделю 49 с утверждённой целью"', got: 'два конфликта с цитатой и файлом, статус «сверено с замечаниями»', phase: 'p12' },
    'report-draft': { w: 2, name: 'report-draft', title: 'автор', desc: 'черновик отчёта CEO: три цифры к цели, риски и одно решение', use: 'в журнале есть строка «сверено»',
      ins: ['notes/{check} reconcile – 2026-12-07.md', 'rules/{rule} numbers marked.md', 'processes/{process} weekly launch update.md'], outs: ['drafts/{draft} ceo update – 2026-12-07.md'], who: 'строка «сверено» в журнале', gate: 'гейт «сверка до черновика»; ничего не отправлять: [[{gate} owner sends report]]',
      run: 'claude -p "по skills/{skill} report-draft.md черновик за неделю 49, все цифры с пометкой"', got: 'демо 4 из 5, пилотные запросы 2 из 3, сценарии 2 из 3; решение для CEO: владелец data boundaries', phase: 'p12' },
    'report-critic': { w: 2, name: 'report-critic', title: 'критик', desc: 'проверка черновика по рубрике до владельца процесса', use: 'сразу после report-draft',
      ins: ['drafts/{draft} ceo update – 2026-12-07.md', 'evals/{eval} report rubric.md'], outs: ['evals/{eval} report run – 2026-12-07.md'], who: 'сразу после автора', gate: 'ниже 8 из 10 – назад автору с одной правкой',
      run: 'codex "по skills/{skill} report-critic.md оцени черновик недели 49 по рубрике"', got: 'hard gates G1–G4 пройдены, счёт 9/10, правка: у риска пометка «оценка»', phase: 'p12', guest: 'lab/{person} Vitaly Kleban.md', gnote: 'ср 09.12: свои evals и прогон личного контура' },
    'personal-dash': { w: 2, name: 'personal-dash', title: 'личный дашборд', desc: 'один файл дня Нади и три вида: утро, неделя, отчёт', use: 'утро Нади: «что сегодня, что ждёт человека, что сломалось»',
      ins: ['notes/{page} lead day.md'], outs: ['notes/{page} lead day.html'], who: 'Надя каждое утро', gate: 'дашборд только читает: ничего не отправляет и не правит источник',
      run: 'claude -p "прочитай notes/{page} lead day.md и обнови три вида дашборда"', got: 'утро: три дела и одно «да» до 10:00 · неделя по дням · отчёт с пометками', phase: 'p12', art: 'notes/{page} lead day.html' },
    'lanes': { w: 3, name: 'lanes', title: 'полосы агентов', desc: 'сборщик → сверщик → автор → критик через файлы и гейты', use: 'процесс повторяется каждую неделю и у шагов разные руки',
      ins: ['AGENTS.md', 'skills/{skill} collect-inputs.md', 'skills/{skill} reconcile.md', 'skills/{skill} report-draft.md', 'skills/{skill} report-critic.md'], outs: ['drafts/{draft} ceo update – 2026-12-07.md', 'evals/{eval} report run – 2026-12-07.md'], who: 'рутина пн 09:00, полосы друг за другом', gate: 'каждая полоса ждёт строку предыдущей в журнале; человек говорит «да» в одной точке',
      run: 'claude -p "запусти рутину по routines/: четыре полосы, каждая ждёт строку предыдущей в журнале"', got: 'четыре полосы за 40 минут, черновик 9/10 ждёт «да» владельца', phase: 'p13', guest: 'lab/{person} Vladimir Gusev.md', gnote: 'пт 18.12: много моделей в одной рабочей системе – своя модель на полосу' },
    'guardrails': { w: 3, name: 'guardrails', title: 'гейты и подпись человека', desc: 'проверки до передачи дальше: правило с остановкой и подпись под решением агента', use: 'агент передаёт результат человеку или другому агенту',
      ins: ['gates/{gate} reconcile before draft.md', 'gates/{gate} owner sends report.md', 'evals/{eval} report rubric.md'], outs: ['decisions/{decision} report approved – 2026-12-07.md'], who: 'любая полоса перед передачей', gate: 'без сверки нет черновика, без «да» нет отправки',
      run: 'claude -p "проверь черновик недели 49 по gates/ и рубрике, запиши решение"', got: '«да» владельца 09:52, решение записано файлом с датой', phase: 'p14', guest: 'lab/{person} Dmitry Buykin.md', gnote: 'ср 16.12: guardrails, эвалы и петли с экспертами' },
    'routine-log': { w: 3, name: 'routine-log', title: 'рутина и журнал', desc: 'расписание запуска и строка журнала на каждый запуск', use: 'процесс идёт сам по расписанию, а человеку нужна видимость',
      ins: ['routines/{routine} monday report.md'], outs: ['logs/{log} report runs.md', 'logs/{log} report runs.html'], who: 'расписание пн 09:00', gate: 'файл STOP в корне пропускает запуск; «стоп» пишется строкой, как и «ok»',
      run: 'cat routines/{routine}\\ monday\\ report.md  # пн 09:00, четыре полосы', got: '07.12 ok · 14.12 стоп: имя клиента во входах, автор не начал · 21.12 ok', phase: 'p14', art: 'logs/{log} report runs.html' },
    'was-plan-fact': { w: 3, name: 'was-plan-fact', title: 'было · план · факт', desc: 'дашборд процесса для CEO: было, план и факт на одной странице', use: 'нужно показать эффект процесса цифрой: Demo Day, разговор с CEO',
      ins: ['logs/{log} report runs.md', 'processes/{map} launch update five fields.md'], outs: ['dashboards/{dashboard} process was plan fact.md', 'dashboards/{dashboard} process was plan fact.html'], who: 'владелец процесса к Demo Day 21.12', gate: 'у каждой цифры пометка «измерено» или «оценка»; деньги считает сама компания',
      run: 'claude -p "по журналу и карте заполни строку «факт» за неделю 3"', got: '4 ч → 1 ч 10 мин в неделю, неподтверждённых фактов до CEO 0, отчёт к 09:40', phase: 'p15', art: 'dashboards/{dashboard} process was plan fact.html' },
  };
  const ARTS = [
    { path: 'runs/{run} first run codex – 2026-12-01.html', title: 'черновик отчёта ACME Labs', phase: 'p07' },
    { path: 'processes/{map} launch update five fields.html', title: 'карточка процесса и карта', phase: 'p08' },
    { path: 'notes/{page} lead day.html', title: 'личный дашборд · утро · неделя · отчёт', phase: 'p12' },
    { path: 'logs/{log} report runs.html', title: 'журнал запусков', phase: 'p14' },
    { path: 'dashboards/{dashboard} process was plan fact.html', title: 'дашборд замера · было · план · факт', phase: 'p15' },
  ];
  const personOf = (path) => D.lab.find((x) => x.path === path);
  const avatarHtml = (x) => (x.avatar ? `<img src="assets/people/${esc(x.avatar)}.jpg" alt="">` : `<i>${esc(x.initials || '')}</i>`);
  const guestChip = (path, note) => { const x = personOf(path); if (!x) return ''; return `<button type="button" class="guest" data-person="${esc(x.path)}">${avatarHtml(x)}<span><b>${esc(x.name)}</b><small>${esc(note || x.role)}</small></span></button>`; };
  const linkMd = (s) => esc(s).replace(/\[\[([^\]]+)\]\]/g, '<code>$1</code>');
  function artifactCard(path) {
    const a = ARTS.find((x) => x.path === path) || { title: H.bare(H.base(path)), phase: D.born.get(path) };
    const c = current(path);
    if (c) { H.openPreview(c); return; }
    const html = D.files.get(path) || '';
    const ph = phase(a.phase);
    H.openCard(`▦ ${a.title}`, `артефакт · ${ph ? `фаза ${phaseNo(ph.id)} · ${ph.title}` : ''}`,
      `${A4.isOpen(stageOf(a.phase)) ? '' : `<p class="locked">${lock}стадия ${stageOf(a.phase)} закрыта · живой макет из набора</p>`}
      <iframe class="art-frame" sandbox="allow-scripts" title="${esc(a.title)}" srcdoc="${esc(html)}"></iframe>
      <dl class="why">${row('файл', `<code>${esc(path)}</code>`)}${row('источник', `<code>${esc(path.replace(/\.html$/, '.md'))}</code> · один источник, вид пересобирается`)}${ph ? row('из фазы', `${phaseNo(ph.id)} · ${esc(ph.title)} ${stageChip(ph.stage)}`) : ''}</dl>`);
  }
  function skillCard(id) {
    const k = SK[id]; if (!k) return;
    const w = WEEKS.find((x) => x.n === k.w); const open = A4.isOpen(w.stage);
    const files = (list) => list.map(fileLink).join(' ');
    H.openCard(`○ ${k.title} · ${k.name}`, `навык недели ${k.w} · ${w.name} · ${w.when}${open ? '' : ' · предпросмотр'}`,
      `${open ? '' : `<p class="locked">${lock}закрыто до ${esc(w.when)} · предпросмотр навыка</p>`}
      <pre class="skillmd"><b>SKILL.md</b>
---
name: ${esc(k.name)}
description: "${esc(k.desc)}. Use when ${esc(k.use)}"
---</pre>
      <div class="io"><div><h5>входы</h5>${files(k.ins)}</div><b class="io-arr" aria-hidden="true">→</b><div><h5>выходы</h5>${files(k.outs)}</div></div>
      <dl class="why">${row('кто вызывает', esc(k.who))}${row('гейт перед выпуском', linkMd(k.gate))}${row('из фазы', `<a class="cl" data-ph="${esc(k.phase)}">${phaseNo(k.phase)} · ${esc((phase(k.phase) || {}).title || '')}</a> ${stageChip(stageOf(k.phase))}`)}</dl>
      <h4>пример запуска <small class="sim">симуляция</small></h4><pre class="runx">$ ${esc(k.run)}</pre>
      <p class="got"><b>что получилось</b>${esc(k.got)}</p>
      ${k.quote ? `<blockquote class="dq">${esc(k.quote)}<cite>${DQ}</cite></blockquote>` : ''}
      ${k.art ? `<div class="st-ft"><button type="button" class="go" data-art="${esc(k.art)}">открыть артефакт →</button></div>` : ''}
      ${k.guest ? `<h4>гость недели</h4>${guestChip(k.guest, k.gnote)}` : ''}
      <p class="cap">пример запуска показывает форму команды; на сайте ничего не запускается. настоящий запуск – своя папка: <code>bin/new.sh ~/company</code>, затем агент в ней</p>`);
  }

  // ---------- agents: who calls them, what they read and write (demonstration, nothing runs) ----------
  const AGENTS = [
    { id: 'no-rules', title: 'агент без правил', glyph: '?', stage: 1, phase: 'p01', who: 'Надя: «сделай отчёт для CEO за неделю»', tone: 'orange',
      reads: ['raw/{raw} ceo update – 2026-11-23.md', 'raw/{raw} last month report – 2026-10-26.md', 'raw/{raw} weekly inputs – 2026-11-23.csv', 'context/{context} systems.md'],
      writes: ['runs/{run} agent without rules – 2026-11-30.md'], log: 'взял октябрьский отчёт вместо входов недели: «1 из 5» без источника и неутверждённая дата', what: 'так начинает почти каждая папка: файлы как есть, задача одной фразой' },
    { id: 'personal', title: 'личный агент · Codex', glyph: '●', stage: 1, phase: 'p07', who: 'Надя по карточке задачи Дениса', tone: 'accent',
      reads: ['AGENTS.md', 'tasks/{task} weekly numbers card – 2026-12-01.md', 'raw/{raw} weekly inputs – 2026-11-23.csv'],
      writes: ['runs/{run} first run codex – 2026-12-01.md'], log: 'три цифры недели, каждая строкой во входах; решение для CEO оставлено человеку · точка A', what: 'одно поручение, один разрешённый источник, ответ в runs/' },
    { id: 'loader', lane: 'loader', title: 'сборщик', glyph: '●', stage: 3, skill: 'collect-inputs', who: 'рутина пн 09:00', tone: 'accent',
      reads: ['tools/{tool} team inputs.md', 'skills/{skill} collect-inputs.md'], writes: ['raw/{raw} weekly inputs – 2026-12-07.csv'], log: 'входы недели 49 в raw/, источники только на чтение', what: 'собирает входы команд за неделю' },
    { id: 'reconciler', lane: 'reconciler', title: 'сверщик', glyph: '●', stage: 3, skill: 'reconcile', who: 'после строки сборщика в журнале', tone: 'accent',
      reads: ['raw/{raw} weekly inputs – 2026-12-07.csv', 'raw/{raw} weekly inputs – 2026-11-23.csv', 'gates/{gate} reconcile before draft.md'], writes: ['notes/{check} reconcile – 2026-12-07.md'], log: '2 конфликта ушли Engineering Lead; стоп при конфликте или имени клиента', what: 'сверяет с утверждённой целью и прошлыми решениями' },
    { id: 'author', lane: 'author', title: 'автор', glyph: '●', stage: 3, skill: 'report-draft', who: 'после строки «сверено»', tone: 'accent',
      reads: ['notes/{check} reconcile – 2026-12-07.md', 'rules/{rule} numbers marked.md', 'processes/{process} weekly launch update.md'], writes: ['drafts/{draft} ceo update – 2026-12-07.md'], log: 'черновик: три цифры, риск и решение для CEO, ничего не отправлено', what: 'пишет черновик отчёта' },
    { id: 'critic', lane: 'critic', title: 'критик', glyph: '●', stage: 3, skill: 'report-critic', who: 'сразу после автора, до владельца процесса', tone: 'violet',
      reads: ['drafts/{draft} ceo update – 2026-12-07.md', 'evals/{eval} report rubric.md'], writes: ['evals/{eval} report run – 2026-12-07.md'], log: 'прогон по рубрике: 9/10, черновик уходит Наде', what: 'проверяет черновик по рубрике' },
  ];
  const agentById = (id) => AGENTS.find((a) => a.id === id || a.lane === id);
  const CALLS = []; // the call log of this page

  function invoke(id) {
    const a = agentById(id); if (!a) return;
    const reads = a.reads.map(current).filter(Boolean), writes = a.writes.map(current).filter(Boolean);
    const n = H.flashCall({ title: `${a.title} · симуляция`, reads, writes, tone: a.tone });
    const t = new Date().toTimeString().slice(0, 5);
    const missing = a.reads.length + a.writes.length - reads.length - writes.length;
    const line = { t, a, n, missing };
    CALLS.unshift(line); CALLS.length = Math.min(CALLS.length, 8);
    H.narrate(`журнал · ${a.title} (симуляция) · вызывает: ${a.who} · читает ${a.reads.length} · пишет ${a.writes.length} · ${a.log}`, 'вызов');
    paintAgents();
    return line;
  }

  // ---------- the right-hand cards ----------
  const row = (k, v) => (v ? `<dt>${esc(k)}</dt><dd>${v}</dd>` : '');
  const lock = '<span class="lk" aria-hidden="true"></span>';
  const stageChip = (n) => { const s = A4.STAGES[n - 1]; return s ? `<span class="chipst c-${s.c}${A4.isOpen(n) ? '' : ' lock'}">${A4.isOpen(n) ? '' : lock}стадия ${n} · ${esc(s.name)}</span>` : ''; };
  const fileLink = (fin) => { const c = current(fin); return c ? `<a class="cl" data-p="${esc(c)}">${glyphOf(fin)} ${esc(short(c))}</a>` : `<span class="cl off" title="появится позже">${glyphOf(fin)} ${esc(short(fin))}</span>`; };
  function principleHtml(id) { const ph = phase(id); return ph && ph.principle ? `<p class="pr"><b>принцип</b>${esc(ph.principle)}</p>` : ''; }

  function fileInfo(p) {
    if (!SC) return '';
    const fin = finalName(p);
    const bid = D.born.get(fin); const ph = phase(bid);
    const top = fin.includes('/') ? fin.split('/')[0] : '';
    const FI = A4.FOLDERS[top];
    const chain = D.names.get(fin) || [];
    const errs = A4.lint(p);
    const L = H.LAYERS[H.layerOf(p)];
    const person = p.startsWith('lab/') ? D.lab.find((x) => x.path === p) : null;
    return `<div class="ci">
      ${person ? personHead(person) : ''}
      <dl class="why">${row('что это', `${esc(L.label)} · ${esc(top ? `${top}/` : 'корень папки')}`)}${row('зачем', FI ? esc(FI[0]) : '')}${row('из фазы', ph ? `<a class="cl" data-ph="${esc(ph.id)}">${phaseNo(ph.id)} · ${esc(ph.title)}</a> ${stageChip(ph.stage)}` : '')}
      ${row('имя', errs.length ? `<span class="warn">${esc(errs.join(' · '))}</span>` : `<span class="ok">по конвенции</span>${FI ? ` · <code>${esc(FI[1])}</code>` : ''}`)}
      ${chain.length && chain[0] !== p ? row('было', chain.slice(0, chain.indexOf(p) < 0 ? -1 : chain.indexOf(p)).map((x) => `<s>${esc(x)}</s>`).join(' → ') || '') : ''}</dl>
      ${FI && FI[3] ? `<p class="pr"><b>принцип</b>${esc(FI[3])}</p>` : ph ? principleHtml(ph.id) : ''}</div>`;
  }
  function personHead(x) {
    const av = x.avatar ? `<img src="assets/people/${esc(x.avatar)}.jpg" alt="">` : `<i>${esc(x.initials || '')}</i>`;
    return `<div class="pc-head grp-${esc(x.group || '')}">${av}<div><b>${esc(x.name || '')}</b><small>${esc(x.role || '')}</small><em>${esc(x.group || '')}</em></div></div>`;
  }
  function personCard(path) {
    const x = D.lab.find((y) => y.path === path); if (!x) return;
    if (H.S.files.has(path)) { H.openPreview(path); return; }
    H.openCard(`⬡ ${x.name}`, `${x.group} · ${x.role}`, `${personHead(x)}<dl class="why">${row('в лабе', esc(x.line))}${row('с чем идти', esc(x.go))}${row('в папке', `файл <code>${esc(path)}</code> появится в фазе 10 «досье лабы»`)}</dl>`);
  }
  function folderCard(g) {
    const FI = A4.FOLDERS[g] || ['', '', 1];
    const now = [...H.S.files.keys()].filter((p) => (g ? p.startsWith(`${g}/`) : !p.includes('/'))).sort();
    const later = SC ? [...D.born.keys()].filter((p) => (g ? p.startsWith(`${g}/`) : !p.includes('/')) && !current(p)).sort() : [];
    H.openCard(`▸ ${g ? `${g}/` : './ · корень'}`, `раздел папки · ${now.length} файлов сейчас`,
      `<dl class="why">${row('зачем', esc(FI[0]))}${row('шаблон имени', `<code>${esc(FI[1])}</code>`)}${row('открывается', stageChip(FI[2] || 1))}${row('принцип', FI[3] ? esc(FI[3]) : '')}</dl>
      <h4>сейчас в разделе</h4>${now.length ? `<div class="cls">${now.map((p) => `<a class="cl" data-p="${esc(p)}">${glyphOf(p)} ${esc(short(p))}</a>`).join('')}</div>` : '<p class="cap">пока пусто</p>'}
      ${later.length ? `<h4>появится</h4><div class="cls">${later.map((p) => `<span class="cl off">${glyphOf(p)} ${esc(short(p))} <small>${phaseNo(D.born.get(p))}</small></span>`).join('')}</div>` : ''}`);
  }
  function ghostCard(key, title) {
    const fin = [...D.born.keys()].find((p) => [H.norm(p), H.norm(H.base(p)), H.norm(H.bare(H.base(p)))].includes(key));
    const ph = fin && phase(D.born.get(fin));
    const from = [...H.S.files.values()].filter((f) => f.links.includes(key)).map((f) => f.path);
    H.openCard(`◌ ${title}`, 'пунктир – файла ещё нет', `<dl class="why">${row('что это', 'ссылка из другого файла на файл, которого пока нет: план папки')}${row('появится', ph ? `фаза ${phaseNo(ph.id)} · ${esc(ph.title)} ${stageChip(ph.stage)}` : 'в примере не появляется: ссылку пишут заранее')}</dl>
      ${ph ? principleHtml(ph.id) : ''}${from.length ? `<h4>кто ссылается</h4><div class="cls">${from.map((p) => `<a class="cl" data-p="${esc(p)}">${glyphOf(p)} ${esc(short(p))}</a>`).join('')}</div>` : ''}`);
  }
  function agentCard(id) {
    const a = agentById(id); if (!a) return;
    const open = A4.isOpen(a.stage);
    H.openCard(`${a.glyph} ${a.title}`, `агент · ${a.skill ? `скилл ${a.skill} · ` : ''}стадия ${a.stage}`,
      `<p class="d-lead">${esc(a.what)}.</p>
      <dl class="why">${row('кто вызывает', esc(a.who))}${row('читает', a.reads.map(fileLink).join(' '))}${row('пишет', a.writes.map(fileLink).join(' '))}${row('стадия', stageChip(a.stage))}${a.phase ? row('из фазы', `${phaseNo(a.phase)} · ${esc((phase(a.phase) || {}).title || '')}`) : ''}</dl>
      ${open ? '' : '<p class="cap">стадия закрыта: файлы полосы появятся позже, вызов подсветит то, что уже есть в папке</p>'}
      <div class="st-ft"><button type="button" class="go" data-call="${esc(a.id)}">вызвать · показательно →</button></div>
      <p class="cap">симуляция: агент не запускается, граф показывает, кто вызывает, что читается и что пишется. настоящий запуск – режим Local и <code>bin/new.sh</code>, guide → «как развернуть на своих агентах»</p>`);
  }
  function weekCard(n, k) {
    const w = WEEKS.find((x) => x.n === n); if (!w) return;
    const b = k != null ? w.blocks[k] : null;
    const st = A4.STAGES[w.stage - 1];
    const open = A4.isOpen(w.stage);
    if (b) {
      H.openCard(`${open ? '▸' : '▢'} ${b.t}`, `неделя ${w.n} · ${w.name} · ${b.d} · ${b.kind}`,
        `${open ? '' : `<p class="locked">${lock}закрыто до ${esc(w.when)} · предпросмотр</p>`}${b.person && personOf(b.person) ? personHead(personOf(b.person)) : ''}<dl class="why">${row('когда', esc(`${b.d} · ${b.kind}`))}${row('ведёт', esc(b.who))}${row('что будет', esc(b.what))}${row('стадия', stageChip(w.stage))}${b.phase ? row('в харнесе', `<a class="cl" data-ph="${esc(b.phase)}">фаза ${phaseNo(b.phase)} · ${esc((phase(b.phase) || {}).title || '')}</a>`) : ''}</dl>
        ${b.denis ? denisHtml() : ''}${w.skills.length ? `<h4>навыки этой недели</h4><div class="sk-l">${w.skills.map((id) => `<button type="button" class="sk" data-skill="${id}"><b>${esc(SK[id].title)}</b><code>${esc(SK[id].name)}</code></button>`).join('')}</div>` : ''}`);
      return;
    }
    H.openCard(`${open ? '▸' : '▢'} неделя ${w.n} · ${w.name}`, `${w.when} · ${st ? st.name : ''}`,
      `${open ? '' : `<p class="locked">${lock}закрыто до ${esc(w.when)} · предпросмотр блоков</p>`}<p class="d-lead">${esc(w.theme)}</p>
      <ol class="wk-l">${w.blocks.map((x, i) => `<li data-w="${w.n}" data-k="${i}"><b>${esc(x.d)} · ${esc(x.kind)}</b><span>${esc(x.t)}</span><small>${esc(x.who)}</small></li>`).join('')}</ol>
      ${w.skills.length ? `<h4>навыки недели · клик – подробно</h4><div class="sk-l">${w.skills.map((id) => { const k = SK[id]; return `<button type="button" class="sk" data-skill="${id}"><b>${esc(k.title)}</b><code>${esc(k.name)}</code><small>${esc(k.desc)}</small></button>`; }).join('')}</div>` : ''}
      ${w.blocks.some((x) => x.person && /гост|Клебан|Буйкин/.test(x.who + x.kind)) ? `<h4>гости недели</h4><div class="guests">${w.blocks.filter((x) => x.person && /гост|Клебан|Буйкин/.test(x.who + x.kind)).map((x) => guestChip(x.person, `${x.d} · ${x.t}`)).join('')}</div>` : ''}`);
  }
  function denisHtml() {
    const ROWS = [['00–10', 'задача и результат', 'карточка из четырёх полей, строка в чат', 'у каждого получатель и один результат'], ['10–25', 'GitHub и рабочая папка', 'копия учебного репозитория, заметка, поручение, критерий', ''], ['25–60', 'запуск в Codex', 'одно поручение, ответ в Runs, действие чтения в журнале', 'A · ответ в папке'], ['60–80', 'коннектор и сверка в парах', 'один читает карточку, второй ищет строку в источнике', 'B · строка или пробел, наблюдение'], ['80–95', 'мини-практика GitHub', 'ветка, коммит, pull request с правкой правила', ''], ['95–110', 'фиксация и вопросы', 'заметка, поручение, карточка, наблюдение', ''], ['110–120', 'обратная связь', 'форма из трёх вопросов', '']];
    const Q = [['разделение', '«Основной принцип здесь – разделение.»'], ['сырьё', '«Главный принцип, который нужно вынести из этого раздела, – сырые данные сохраняются.»'], ['проекции', '«Самый важный принцип этой папки – ее можно удалить и собрать заново.»'], ['AGENTS.md', '«В нашем подходе входной точкой служит AGENTS.md – файл, в котором агент находит правила работы с папкой и ссылки на остальные материалы.»'], ['скилл', '«Скилл, или навык, – это инструкция.»'], ['проверка', '«Сообщение агента «готово» еще не показывает, что файл появился там, где вы ожидали, и содержит нужный текст.»'], ['пробел', '«Пробел полезнее уверенного дополнения, для которого нет основания.»']];
    return `<h4>практика 1 Дениса Смирнова · вт 01.12</h4>
      <p class="d-lead">по факту записаны первые 11 минут: рамка на три недели, сквозной пример, маршрут недель. дальше – план брифа; публикацию и часть технических шагов Денис перенёс, точка C не показана.</p>
      <table class="d-t dn"><tr><th>мин</th><th>блок по плану</th><th>точка</th></tr>${ROWS.map(([m, b, w, c]) => `<tr><td>${m}</td><td><b>${esc(b)}</b><small>${esc(w)}</small></td><td>${c ? `<span class="pt">${esc(c)}</span>` : '–'}</td></tr>`).join('')}</table>
      <h4>карточка задачи из четырёх полей</h4><ol class="d4"><li>кому и к какому моменту нужен результат</li><li>в каком виде</li><li>каким источником можно пользоваться</li><li>по какому признаку проверяем ответ – до запуска</li></ol>
      <h4>рабочая папка из пяти разделов</h4><div class="five"><span><b>Context</b>context/</span><span><b>Sources</b>raw/</span><span><b>Representations</b>notes/ · processes/</span><span><b>Tasks</b>tasks/</span><span><b>Runs</b>runs/</span></div>
      <h4>нейминг</h4><p>правил имён у Дениса нет; в харнесе их задаёт фаза 03: <code>{тип} суть – YYYY-MM-DD.md</code>. имена учебного репозитория – <code>AGENTS.md</code>, <code>task.md</code>, <code>sources/week-note.md</code>, <code>runs/risk-card.md</code></p>
      <h4>слова Дениса</h4>${Q.map(([k, q]) => `<blockquote class="dq"><b>${esc(k)}</b>${esc(q)}<cite>${DQ}</cite></blockquote>`).join('')}
      <h4>первый запуск по шагам Дениса</h4><ol class="d4"><li>открыть исходную заметку и строку, на которую опирается ответ</li><li>поручение агенту: прочитать AGENTS.md и задачу, один прогон, сохранить в runs/, назвать путь, исходник не менять</li><li>открыть файл по названному пути, проверить поля, цитату и ссылку</li><li>при остановке записать точку: не видит папку, не открывает источник, не создаёт файл, не сохраняет</li><li>следующий запуск: тот же вход, меняется одно правило, сравнение по тому же критерию</li></ol>
      <p class="cap">домашка к неделе 2: своя рутина в четырёх полях – для кого, результат, разрешённые источники, критерий качества</p>`;
  }
  function anketaCard() {
    if (!SC) return;
    const has = H.S.files.has('company.md');
    H.openCard('◉ ACME Labs · анкета компании', 'пример: компания вымышлена, цифры – оценка',
      `<dl class="why qa">${SC.questions.map((q) => row(q.q, esc(SC.answers[q.key] || ''))).join('')}</dl>
      <div class="cls">${has ? '<a class="cl" data-p="company.md">● company.md</a>' : '<span class="cl off">● company.md · фаза 05</span>'}${fileLink('processes/{process} weekly launch update.md')}${fileLink('context/{context} who calls the process.md')}</div>
      <p class="cap">анкета – восемь вопросов фазы 05 «анкета компании». свою компанию: перепиши <code>kit/answers.json</code> и собери папку <code>bin/new.sh ~/company</code></p>`);
  }
  function planCard() {
    const rest = A4.STAGES.filter((s) => s.n > 1);
    H.openCard('▸ план развития харнеса', 'стадии 2–5 · завтра показываем первую',
      `<p class="d-lead">стадия 1 собрана: папка, имена, правила, компания, процесс, первая задача и досье лабы. дальше харнес растёт по стадиям Степана.</p>
      ${rest.map((s) => { const ps = SC ? SC.phases.filter((p) => p.stage === s.n) : []; return `<div class="plan-st c-${s.c}"><b>${lock}${s.n} · ${esc(s.name)}</b><small>${esc(s.week)} · ${esc(s.when)}</small><p>${esc(s.now)}</p>${ps.length ? `<ul>${ps.map((p) => `<li><b>${phaseNo(p.id)} · ${esc(p.title)}</b>${esc(p.principle || '')}</li>`).join('')}</ul>` : ''}<code>${esc(s.folders)}</code></div>`; }).join('')}
      <p class="cap">подробно каждая стадия открывается в свою неделю; предпросмотр: стадия 2 – <a href="?layer=2">?layer=2</a>, стадия 4 – <a href="?layer=3">?layer=3</a></p>`);
  }
  // clicks inside any card
  document.addEventListener('click', (e) => {
    const box = e.target.closest('#preview, #story, #agentsBox, #weeksBox, #peopleBox, #principlesBox, #denisBox, #storyPlan, #openBox, #artsBox, #phaseCard');
    if (!box) return;
    const c = e.target.closest('[data-call]'); if (c) { e.preventDefault(); invoke(c.dataset.call); return; }
    const sk = e.target.closest('[data-skill]'); if (sk) { e.preventDefault(); skillCard(sk.dataset.skill); return; }
    const ar = e.target.closest('[data-art]'); if (ar) { e.preventDefault(); artifactCard(ar.dataset.art); return; }
    const pth = e.target.closest('a.cl[data-p], [data-person]'); if (pth) { e.preventDefault(); if (pth.dataset.person) personCard(pth.dataset.person); else H.openPreview(pth.dataset.p); return; }
    const ph = e.target.closest('[data-ph]'); if (ph) { e.preventDefault(); const i = H.meta().phases.findIndex((x) => x.id === ph.dataset.ph); if (i >= 0 && H.seek) { H.seek(H.meta().phases[i].end); step(i); } return; }
    const wk = e.target.closest('[data-w]'); if (wk) { e.preventDefault(); weekCard(Number(wk.dataset.w), wk.dataset.k != null ? Number(wk.dataset.k) : null); return; }
    const ag = e.target.closest('[data-agent]'); if (ag) { e.preventDefault(); agentCard(ag.dataset.agent); return; }
    if (e.target.closest('[data-plan]')) { e.preventDefault(); planCard(); }
  });

  // ---------- panels on the right: agents and weeks ----------
  function paintAgents() {
    const box = $('agentsBox'); if (!box) return;
    box.innerHTML = AGENTS.map((a) => {
      const open = A4.isOpen(a.stage);
      return `<div class="ag-row${open ? '' : ' lock'}"><button type="button" class="ag-i" data-agent="${a.id}" title="карточка агента справа"><i class="t-${a.tone}">${esc(a.glyph)}</i><span><b>${esc(a.title)}</b><small>${esc(a.who)}</small></span></button><span class="ag-st">${open ? `ст. ${a.stage}` : `${lock}ст. ${a.stage}`}</span><button type="button" class="ag-go" data-call="${a.id}" title="показательный вызов на графе">вызвать</button></div>`;
    }).join('') + (CALLS.length ? `<ol class="ag-log">${CALLS.map((c) => `<li><time>${c.t}</time><span><b>${esc(c.a.title)}</b> ${esc(c.a.log)}${c.missing ? ` <small>· ${c.missing} файл. ещё нет в папке</small>` : ''}</span></li>`).join('')}</ol>` : '<p class="cap">вызов – симуляция: подсветка на графе и строка в журнале, агент не запускается</p>');
  }
  function paintWeeks() {
    const box = $('weeksBox'); if (!box) return;
    box.innerHTML = WEEKS.map((w) => { const open = A4.isOpen(w.stage); return `<div class="wk c-${w.c}${open ? '' : ' lock'}"><button type="button" class="wk-h" data-w="${w.n}"><b>${w.n < 4 ? `${w.n} · ${esc(w.name)}` : esc(w.name)}</b><small>${open ? '' : lock}${esc(w.when)}</small></button>
      <div class="wk-b">${w.blocks.map((b, i) => `<button type="button" class="wk-x" data-w="${w.n}" data-k="${i}" title="${esc(b.t)}"><b>${esc(b.d.split(' ')[0])}</b><span>${esc(b.kind)}</span></button>`).join('')}</div></div>`; }).join('');
  }
  function paintPeople() {
    const box = $('peopleBox'); if (!box) return;
    const groups = [...new Set(D.lab.map((x) => x.group))];
    box.innerHTML = groups.map((g) => `<div class="pp-g"><h5>${esc(g)}</h5><div class="pp">${D.lab.filter((x) => x.group === g).map((x) => `<button type="button" class="pp-x grp-${esc(g)}" data-person="${esc(x.path)}">${x.avatar ? `<img src="assets/people/${esc(x.avatar)}.jpg" alt="">` : `<i>${esc(x.initials || '')}</i>`}<span><b>${esc(x.name)}</b><small>${esc(x.role)}</small></span></button>`).join('')}</div></div>`).join('');
  }
  function paintPrinciples() {
    const box = $('principlesBox'); if (!box || !SC) return;
    const by = (n) => SC.phases.filter((p) => p.stage === n);
    box.innerHTML = `<p class="d-lead">харнес зарождается по фазам: у каждой фазы появляется принцип. сначала порядок в папке, потом компания и процесс, потом люди и агенты.</p>
      ${A4.STAGES.map((s) => { const ps = by(s.n); if (!ps.length) return ''; return `<h4 class="c-${s.c}">${A4.isOpen(s.n) ? '' : lock}${s.n} · ${esc(s.name)}</h4><ol class="pr-l">${ps.map((p) => `<li data-ph="${A4.isOpen(s.n) ? p.id : ''}"><b>${phaseNo(p.id)}</b><span>${esc(p.principle || '')}</span><small>${esc(p.title)}</small></li>`).join('')}</ol>`; }).join('')}
      <h4>люди</h4><p>роли процесса (Надя Орлова – owner, Product Manager, CEO, Engineering Lead) появляются в фазах 06 и 09; люди лабы – в фазе 10. каждый файл человека: имя, роль, с чем к нему идти.</p>
      <h4>система</h4><p>папка = раздел; <code>AGENTS.md</code> читают Claude Code и Codex; скиллы – файлы в <code>skills/</code>; агенты работают полосами через файлы и гейты; журнал – строка на каждый запуск.</p>
      <h4>нейминг</h4><p><code>{тип} суть – YYYY-MM-DD.md</code>: имя по-английски, текст по-русски, дата в конце. фаза 03 переименовывает файлы на глазах; проверка на реальном списке – раздел «нейминг» ниже.</p>`;
  }

  // ---------- story caption over the graph ----------
  let STEP = -1;
  function stepHtml(i) {
    const phases = H.meta().phases;
    const ph = phases[i];
    const n = phases.length;
    const dots = phases.map((p, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}" title="${esc(p.title)}"></i>`).join('');
    if (!ph) return `<div class="sc-top"><span>шаг 0 из ${n} · контур выбран: стадия 1</span><span class="dots">${dots}</span></div><div class="sc-cols"><div class="sc-l"><h4>пустая папка ACME Labs</h4><p>клик по правому краю графа или <kbd>→</kbd> проигрывает следующую фазу и останавливается на подписи. левый край – шаг назад.</p></div></div>`;
    const files = [...((H.phaseFiles || {})[ph.id] || [])].map((p) => finalName(p));
    const ren = (D.renames[ph.id] || []);
    const naming = ren.length && ren.some(([a, b]) => /\{/.test(b));
    const items = naming
      ? `<ul class="ren">${ren.slice(0, 7).map(([a, b]) => `<li><s>${esc(a.split('/').pop())}</s><b>→</b><a class="cl" data-p="${esc(current(finalName(b)) || b)}">${esc(b.split('/').pop())}</a></li>`).join('')}</ul>`
      : ren.length ? `<ul class="ren">${ren.slice(0, 7).map(([a, b]) => `<li><s>${esc(a)}</s><b>→</b><span>${esc(b)}</span></li>`).join('')}</ul>${files.length ? `<div class="cls">${files.map(fileLink).join('')}</div>` : ''}`
        : files.length ? `<div class="cls">${files.slice(0, 12).map(fileLink).join('')}${files.length > 12 ? `<span class="cl off">…ещё ${files.length - 12}</span>` : ''}</div>` : '';
    return `<div class="sc-top"><span>шаг ${i + 1} из ${n} · фаза ${phaseNo(ph.id)} · ${esc(ph.title)}</span><span class="dots">${dots}</span></div>
      <div class="sc-cols"><div class="sc-l"><h4>${esc(ph.stop ? ph.stop.title : ph.title)}</h4>
      <p>${ph.stop ? md(ph.stop.lead) : ''}</p>
      ${ph.principle ? `<p class="pr"><b>принцип</b>${esc(ph.principle)}</p>` : ''}
      ${STEP_EXTRA[ph.id] ? STEP_EXTRA[ph.id]() : ''}</div>
      ${items ? `<div class="sc-r sc-what"><b>${naming ? 'переименовано: старое имя → тип, суть, дата' : ren.length ? 'разложено по разделам' : 'что появилось и зачем'}</b>${items}${ph.why && !naming ? `<p class="sc-why"><span>без этого</span>${md(ph.why.need || '')}</p>` : ''}</div>` : ''}</div>`;
  }
  const STEP_EXTRA = {
    p01: () => '<div class="sc-act"><button type="button" class="go" data-call="no-rules">показать, как агент путается →</button></div>',
    p06: () => '<div class="sc-act"><button type="button" data-agent="personal">кто вызывает · агент сейчас</button><button type="button" data-plan>агенты по стадиям</button></div>',
    p07: () => '<div class="sc-act"><button type="button" class="go" data-call="personal">первый запуск на графе →</button><button type="button" data-art="runs/{run} first run codex – 2026-12-01.html">черновик отчёта ▦</button><button type="button" data-skill="first-run">навык · первый запуск</button><button type="button" data-w="1" data-k="1">практика Дениса</button></div>',
    p08: () => '<div class="sc-act"><button type="button" class="go" data-art="processes/{map} launch update five fields.html">карточка процесса ▦</button><button type="button" data-skill="process-map">навык · карта процесса</button></div>',
    p10: () => '<div class="sc-act"><button type="button" class="go" data-plan>план развития: стадии 2–5 →</button></div>',
  };
  function showStory(html) {
    const el = $('story'); if (!el || L2) return;
    el.innerHTML = `<button type="button" class="sc-x" aria-label="свернуть подпись" title="свернуть">–</button>${html}`;
    el.hidden = false; el.classList.remove('min');
    fitInset();
  }
  // phone: the caption sits under the graph in the page flow, the graph keeps its whole stage
  const PHONE = window.matchMedia('(max-width:760px)');
  function placeStory() {
    const el = $('story'), st = $('stage'); if (!el || !st) return;
    if (PHONE.matches && el.parentNode === st) st.parentNode.insertBefore(el, st.nextSibling);
    else if (!PHONE.matches && el.parentNode !== st) st.appendChild(el);
  }
  function fitInset() {
    const el = $('story'); if (!el) return;
    placeStory();
    requestAnimationFrame(() => H.inset(el.hidden || PHONE.matches ? 0 : el.offsetHeight + 14));
  }
  window.addEventListener('resize', fitInset);
  function step(i) {
    STEP = i;
    showStory(stepHtml(i));
    const ph = H.meta().phases[i];
    // the moments the story points at: the confused agent, the renamed files
    if (ph && ph.id === 'p01') setTimeout(() => invoke('no-rules'), 350);
    if (ph && ph.id === 'p03') { const ren = (D.renames.p03 || []).map(([, b]) => b); H.highlightPaths(ren); setTimeout(() => H.highlightPaths([]), 3200); }
    if (ph && ph.id === 'p07') setTimeout(() => invoke('personal'), 350);
  }
  function onPhase(id) {
    if (L2) return;
    const el = $('story'); if (!el || el.hidden) return;
    const i = H.meta().phases.findIndex((p) => p.id === id);
    if (i >= 0 && i !== STEP && H.playing && H.playing()) { const ph = H.meta().phases[i]; el.querySelector('h4') && (el.innerHTML = `<button type="button" class="sc-x" aria-label="свернуть подпись">–</button><div class="sc-top"><span>фаза ${phaseNo(ph.id)} · ${esc(ph.title)} · идёт</span></div><div class="sc-cols"><div class="sc-l">${ph.principle ? `<p class="pr"><b>принцип</b>${esc(ph.principle)}</p>` : ''}</div></div>`); }
    if (id === 'done') showStory(`<div class="sc-top"><span>стадия 1 собрана · дальше закрыто</span></div><div class="sc-cols"><div class="sc-l"><h4>план развития харнеса</h4><p>стадии 2–5 закрыты и открываются по неделям лабы. кратко – в карточке справа, подробно – в свою неделю.</p><div class="sc-act"><button type="button" class="go" data-plan>план: стадии 2–5 →</button></div></div><div class="sc-r sc-what"><b>дальше по стадиям</b><ul class="ren plan">${A4.STAGES.filter((x) => x.n > 1).map((x) => `<li><s class="c-${x.c}">${x.n} · ${esc(x.name)}</s><b>·</b><span>${esc(x.week)} · ${esc(x.when)}</span></li>`).join('')}</ul></div></div>`);
  }
  document.addEventListener('click', (e) => { const x = e.target.closest('#story .sc-x'); if (x) { const el = $('story'); el.classList.toggle('min'); x.textContent = el.classList.contains('min') ? '+' : '–'; fitInset(); } });

  // ---------- the entry: choose the contour (stage); closed stages play a short preview without opening ----------
  let pv = null;
  function stagePlay(n) {
    const s = A4.STAGES[n - 1]; const box = $('inPlay'); if (!s || !box || !SC) { A4.stageCard(n); return; }
    if (pv) { clearInterval(pv); pv = null; }
    const ps = SC.phases.filter((p) => p.stage === n);
    const files = ps.flatMap((p) => [...D.born.entries()].filter(([, b]) => b === p.id).map(([f]) => [p, f]));
    const total = Math.max(10000, Math.min(18000, files.length * 900 + ps.length * 1200));
    document.querySelectorAll('#inStages .stg').forEach((b) => b.classList.toggle('cur', Number(b.dataset.stage) === n));
    box.hidden = false;
    box.className = `in-play c-${s.c}`;
    box.innerHTML = `<div class="ip-hd"><b>${lock}стадия ${n} · ${esc(s.name)}</b><span>краткий проигрыш · не открывается</span></div>
      <div class="ip-ph">${ps.map((p) => `<span data-id="${p.id}">${phaseNo(p.id)} · ${esc(p.title)}</span>`).join('')}</div>
      <div class="ip-files"></div><div class="ip-bar"><i></i></div>
      <p class="ip-cap">${esc(s.now)}</p><p class="ip-more">подробно – ${esc(s.week)} · ${esc(s.when)}</p>`;
    const list = box.querySelector('.ip-files'); const bar = box.querySelector('.ip-bar i');
    const t0 = performance.now(); let k = 0;
    pv = setInterval(() => {
      const el = performance.now() - t0; const f = Math.min(1, el / total);
      bar.style.width = `${f * 100}%`;
      while (k < files.length && k / files.length <= f) {
        const [p, path] = files[k++];
        box.querySelectorAll('.ip-ph span').forEach((x) => x.classList.toggle('on', x.dataset.id === p.id));
        list.insertAdjacentHTML('beforeend', `<span>${glyphOf(path)} ${esc(short(path))}</span>`);
        list.scrollTop = list.scrollHeight;
      }
      if (f >= 1) { clearInterval(pv); pv = null; box.querySelectorAll('.ip-ph span').forEach((x) => x.classList.add('on')); box.querySelector('.ip-more').classList.add('done'); }
    }, 120);
  }

  // ---------- search extras: people, agents, skills, week blocks, folders ----------
  function searchExtra(t) {
    const out = [];
    const hit = (s) => !t || String(s).toLowerCase().includes(t);
    for (const x of D.lab) if (hit(`${x.name} ${x.role} ${x.line} ${x.group}`)) out.push({ kind: 'card', glyph: '⬡', label: x.name, sub: `${x.group} · ${x.role}`, hit: '', score: t ? 80 : 0.6, open: () => personCard(x.path) });
    for (const a of AGENTS) if (hit(`${a.title} ${a.skill || ''} агент ${a.who}`)) out.push({ kind: 'card', glyph: '●', label: `агент · ${a.title}`, sub: `стадия ${a.stage} · ${a.who}`, hit: '', score: t ? 78 : 0.55, open: () => agentCard(a.id) });
    for (const w of WEEKS) {
      if (hit(`неделя ${w.n} ${w.name} ${w.theme}`)) out.push({ kind: 'card', glyph: '▤', label: w.n < 4 ? `неделя ${w.n} · ${w.name}` : w.name, sub: `${w.when}${A4.isOpen(w.stage) ? '' : ' · закрыто'}`, hit: '', score: t ? 75 : 0.5, open: () => weekCard(w.n) });
      w.blocks.forEach((b, k) => { if (t && hit(`${b.t} ${b.who} ${b.kind} ${b.d} ${b.what}`)) out.push({ kind: 'card', glyph: '▸', label: b.t, sub: `${b.d} · ${b.kind} · ${b.who}`, hit: '', score: 72, open: () => weekCard(w.n, k) }); });
      for (const id of w.skills) { const k = SK[id]; if (t && hit(`${k.title} ${k.name} ${k.desc} ${k.use} скилл навык`)) out.push({ kind: 'card', glyph: '○', label: `навык · ${k.title} · ${k.name}`, sub: `неделя ${w.n}${A4.isOpen(w.stage) ? '' : ' · закрыто'} · ${k.desc}`, hit: '', score: 70, open: () => skillCard(id) }); }
    }
    for (const g of Object.keys(A4.FOLDERS)) if (g && t && hit(`${g}/ ${A4.FOLDERS[g][0]}`)) out.push({ kind: 'card', glyph: '▸', label: `${g}/`, sub: A4.FOLDERS[g][0], hit: '', score: 66, open: () => folderCard(g) });
    for (const a of ARTS) if (t && hit(`${a.title} артефакт дашборд вид`)) out.push({ kind: 'card', glyph: '▦', label: `артефакт · ${a.title}`, sub: `фаза ${phaseNo(a.phase)}`, hit: '', score: 69, open: () => artifactCard(a.path) });
    if (hit('acme акме анкета компании company')) out.push({ kind: 'card', glyph: '◉', label: 'ACME Labs · анкета компании', sub: 'восемь ответов, пример', hit: '', score: t ? 74 : 0.7, open: anketaCard });
    if (t && hit('план развития стадии харнес')) out.push({ kind: 'card', glyph: '▸', label: 'план развития харнеса', sub: 'стадии 2–5', hit: '', score: 70, open: planCard });
    if (t && hit('практика дениса структура минуты точка карточка')) out.push({ kind: 'card', glyph: '▷', label: 'практика 1 Дениса · структура', sub: 'вт 01.12 · 120 минут', hit: '', score: 71, open: () => weekCard(1, 1) });
    return out;
  }

  window.H4X = { fileInfo, folderCard, ghostCard, agentCard, skillCard, artifactCard, weekCard, personCard, SK, ARTS, WEEKS, D, phaseFiles: () => H.phaseFiles, step, phase: onPhase, plan: () => { planCard(); onPhase('done'); }, searchExtra, stagePlay, invoke,
    ready: () => { if (!L2 && qs.get('intro') === '0') step(-1); } };

  fetch('scenario.json').then((r) => r.json()).then((sc) => {
    SC = sc; index(sc);
    paintAgents(); paintWeeks(); paintPeople(); paintPrinciples();
    const db = $('denisBox'); if (db) db.innerHTML = denisHtml();
  }).catch(() => {});
  $('anketaLink') && ($('anketaLink').onclick = anketaCard);
})();
