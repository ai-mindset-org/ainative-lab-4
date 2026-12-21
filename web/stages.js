/* AIN4 harness v2 · five stages of Stepan Gershuni as layers of the harness (lecture 1, 30.11, part 2, slides 13–35)
 * loads before app.js: window.AIN4 = { STAGES, open, theme, vox, ... }
 * stage = level of the scale «Пять уровней AI-native компании». stages 1–4 are open since Demo Day (21.12), stage 5 starts after the lab:
 *   ?open=N in the address (1…5) or OPEN_DEFAULT below; the manifest marks every phase with its stage.
 * also here: theme (dark by default, light by the button, remembered), the voxel helper (still at rest, moves only under the cursor),
 * the stage rail, the card of a closed stage, the right-hand dossier (Stepan on the scales, cases, open materials, naming) and the naming check.
 */
(() => {
  'use strict';
  const qs = new URLSearchParams(location.search);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const $ = (id) => document.getElementById(id);

  // ---------- theme ----------
  const THEME_KEY = 'ain4-theme';
  const getTheme = () => { try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch { return 'dark'; } };
  const themeSubs = [];
  function setTheme(t, save) {
    document.documentElement.dataset.theme = t;
    if (save) { try { localStorage.setItem(THEME_KEY, t); } catch { /* private window: the choice lives until reload */ } }
    const b = $('themeBtn'); if (b) { b.textContent = t === 'light' ? '◑ тёмная' : '◐ светлая'; b.title = t === 'light' ? 'тёмная тема' : 'белая тема'; b.setAttribute('aria-pressed', String(t === 'light')); }
    themeSubs.forEach((f) => { try { f(t); } catch { /* a subscriber never breaks the switch */ } });
  }
  setTheme(getTheme(), false);
  const tone = () => (document.documentElement.dataset.theme === 'light' ? 'paper' : 'night');

  // ---------- voxels: rest pose without the cursor, motion and particles only under it ----------
  const scenes = [];
  function vox(cv, key, opt = {}) {
    if (!window.AINART || !cv) return null;
    try {
      const h = window.AINART.mount(cv, key, { tone: tone(), pad: opt.pad ?? 4, dur: opt.dur || 8, badge: false, hold: true, pose: opt.pose ?? 0.35, o: opt.o });
      // the scene's own click toggles motion; here the cursor decides: enter → move, leave → stand still where it is
      // v3: under the cursor the scene moves and scatters; without it the scene eases back to its rest pose and stands still
      const rest = h.state.acc; let back = 0;
      cv.addEventListener('pointerenter', () => { cancelAnimationFrame(back); h.set('hold', false); });
      cv.addEventListener('pointerleave', () => {
        h.set('hold', true);
        const loop = opt.dur || 8, from = h.state.acc, to = rest + Math.round((from - rest) / loop) * loop, t0 = performance.now();
        const tick = (t) => { const f = Math.min(1, (t - t0) / 700); const e = 1 - (1 - f) ** 3; h.set('acc', from + (to - from) * e); if (f < 1) back = requestAnimationFrame(tick); };
        back = requestAnimationFrame(tick);
      });
      cv.addEventListener('click', (e) => { e.stopImmediatePropagation(); }, true);
      cv.removeAttribute('role'); cv.tabIndex = -1; cv.setAttribute('aria-label', opt.label || 'воксельная сцена: двигается под курсором');
      scenes.push(h);
      return h;
    } catch { return null; }
  }
  themeSubs.push(() => scenes.forEach((h) => h.set('tone', tone())));

  // ---------- five stages ----------
  // common: what is shared in the company at this level (slide «Уровень определяется тем, что в компании общее»)
  const STAGES = [
    { n: 1, pv: 'карточка процесса по плагину Степана · папка из пяти слоёв · первый запуск', skill: 'плагин Степана Гершуни process-baseline: 20 минут разговора с агентом, страница результата и карточка процесса; агент Codex делает первый запуск по карточке задачи', gate: 'каждая цифра с пометкой «измерено» или «оценка»; источники только на чтение; отправляет человек', name: 'личные инструменты', common: 'подписка', week: 'неделя 1 · мир', when: '30.11–05.12', c: 'blue',
      now: 'неделя 1: задача и её контекст. личный сетап, компания и уровень, сырьё, карточка задачи и первый запуск, карточка процесса из домашки Степана, карта из пяти полей, тройки субботы.',
      folders: 'company.md · AGENTS.md · context/ · raw/ · notes/ · tasks/ · runs/ · processes/ · people/' },
    { n: 2, pv: 'скиллы collect-inputs и reconcile · гейт: сверка до черновика', skill: 'четыре скилла полос: collect-inputs (входы недели), reconcile (сверка с целью и прошлыми решениями), report-draft (черновик), report-critic (проверка автора)', gate: 'reconcile до черновика: факт без строки во входах становится пробелом; hard gates Дениса G1–G4 записаны правилами', name: 'навыки команды', common: 'подписка + навыки', week: 'неделя 2 · я', when: '07–12.12', c: 'violet', preview: '?layer=2',
      now: 'неделя 2: личный контекстный слой, правила и гейты, четыре скилла и подключения. лекция Степана 07.12 «шесть слоёв AI-native компании», практика Дениса 08.12 «личный контур и скилл», воркшоп 09.12 «агент под контролем» с Дмитрием Буйкиным, разбор 12.12 «эталон до сборки».',
      folders: 'rules/ · gates/ · skills/ · tools/' },
    { n: 3, pv: 'полосы агентов на общем контексте · одни файлы на всех', skill: 'сборщик, сверщик, автор и критик в своих полосах читают один контекст компании: company.md, context/, решения', gate: 'критик проверяет автора до человека; Надя Орлова говорит «да» в одной точке; сроки и доступы подтверждает Engineering Lead', name: 'общий контекст', common: 'подписка + навыки + контекст', week: 'неделя 3 · компания', when: '14–19.12', c: 'green',
      now: 'неделя 3: контекстный слой команды, полосы агентов читают одни файлы. лекция Степана 14.12 «один процесс за 90 дней», практика Дениса 15.12 «проверки и петля улучшения», показ кураторов 16.12, гости Даниил Кравцов 17.12 «one-prompt company» и Владимир Гусев 18.12 «BB как рабочая OS».',
      folders: 'полосы: сборщик · сверщик · автор · критик' },
    { n: 4, pv: 'evals TC-01…05 · журнал · дашборд «было, план, факт»', skill: 'рутина по понедельникам и прогон кейсов TC-01…TC-05: обычная неделя, риск, неполные входы, конфликт, чувствительные данные', gate: 'отчёт уходит CEO только после критика и «да» человека; исправленная ошибка становится правилом для всех агентов; цифра эффекта со ссылкой на журнал', name: 'замкнутые циклы решений', common: '+ решения', week: 'неделя 3 → Demo Day', when: '16–21.12', c: 'orange', preview: '?layer=3',
      now: 'к Demo Day 21.12: решение возвращается в процесс, исправленная ошибка становится правилом для всех агентов. журнал запусков, рутина, дашборд «было, план, факт», одна правка за цикл на тех же сценариях, один процесс с цифрой до и после.',
      folders: 'evals/ · logs/ · routines/ · dashboards/' },
    { n: 5, pv: 'система предлагает правку процесса, owner принимает', skill: 'петля цель → результат → правка: система сравнивает «было, ожидали, подтверждено» и предлагает поменять процесс', gate: 'правку принимает owner процесса; план 30 и 90 дней с владельцем на Demo Day', name: 'компания, которая улучшает себя', common: '+ улучшение', week: 'после лабы', when: '2027', c: 'ink',
      now: 'после лабы: система сама предлагает правку, человек принимает. в примере Степана пятница: «было, ожидали, подтверждено» стоят рядом. на Demo Day – план 30 и 90 дней с владельцем.',
      folders: 'петля: цель → результат → правка' },
  ];
  const OPEN_DEFAULT = 4;
  const asked = parseInt(qs.get('open'), 10);
  const layerStage = { 2: 2, team: 2, 3: 4, effect: 4 }[qs.get('layer')] || 0;
  // a layer page previews its stage on the finished build; the main page shows only the open stages
  const unlocked = Math.min(5, Math.max(1, Number.isFinite(asked) ? asked : OPEN_DEFAULT));
  const open = layerStage ? 5 : unlocked; // what the replay plays
  const isOpen = (n) => n <= unlocked; // what the rail and the cards show as open

  function railHtml(active) {
    return STAGES.map((s) => {
      const lk = !isOpen(s.n);
      return `<button type="button" class="stg c-${s.c}${lk ? ' lock' : ''}${s.n === active ? ' cur' : ''}" data-stage="${s.n}" title="${esc(`${s.n} · ${s.name} · ${s.week} ${s.when}`)}">`
        + `<b><i>${s.n}</i>${esc(s.name)}</b><em class="pv">${esc(s.pv)}</em><small>${lk ? (s.today ? `<span class="lk" aria-hidden="true"></span>${esc(s.today)} →` : `<span class="lk" aria-hidden="true"></span>закрыто · ${esc(s.week)} ${esc(s.when)}`) : s.n === active && s.n > unlocked ? `${esc(s.week)} · предпросмотр` : `${esc(s.week)} · открыто`}</small></button>`;
    }).join('');
  }
  function stageCard(n) {
    const s = STAGES[n - 1]; if (!s) return;
    const prev = STAGES[n - 2];
    const box = $('stageCard'); if (!box) return;
    box.querySelector('.card').innerHTML = `<div class="st-hd"><span>стадия ${s.n} из 5 · ${esc(s.week)} · ${esc(s.when)}</span><span>${isOpen(n) ? 'открыта' : 'закрыта'}</span></div>
      <h3 class="sc-t c-${s.c}"><i>${s.n}</i>${esc(s.name)}</h3>
      <p>${esc(s.now)}</p>
      <dl class="why"><dt>в компании общее</dt><dd>${esc(s.common)}</dd><dt>в папке</dt><dd>${esc(s.folders)}</dd><dt>скилл</dt><dd>${esc(s.skill)}</dd><dt>проверка · гейт</dt><dd>${esc(s.gate)}</dd>${prev && !isOpen(n) ? `<dt>откроется</dt><dd>после стадии ${prev.n} «${esc(prev.name)}»</dd>` : ''}</dl>
      <div class="sc-scale">${STAGES.map((x) => `<span class="c-${x.c}${x.n === n ? ' cur' : ''}${isOpen(x.n) ? '' : ' lock'}">${x.n}</span>`).join('')}</div>
      <div class="st-ft">${s.preview ? `<a class="pagelink2" href="${s.preview}">предпросмотр →</a>` : ''}<span class="sp"></span><button type="button" class="go" data-close>${isOpen(n) ? 'к сборке →' : 'вернуться к сборке'}</button></div>`;
    box.hidden = false;
    box.querySelector('[data-close]').focus();
  }
  function bindStageCard() {
    const box = $('stageCard'); if (!box) return;
    box.addEventListener('click', (e) => { if (e.target.closest('[data-close]') || !e.target.closest('.card')) box.hidden = true; });
    window.addEventListener('keydown', (e) => { if (!box.hidden && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); box.hidden = true; } }, true);
  }

  // ---------- Stepan on the scales: what he said 30.11, laid onto the five layers of the team harness ----------
  const HARNESS = [ // our layer · Stepan's word · stage where it opens · folder
    ['контекст', 'контекст', 1, 'company.md, context/, raw/'],
    ['правила', 'проверки · правило, которое читают все агенты', 2, 'AGENTS.md, rules/, gates/'],
    ['скиллы', 'скилы и инструменты', 2, 'skills/, tools/'],
    ['карта', '«процесс как продукт, у продукта есть owner»', 1, 'processes/, people/'],
    ['замер', 'проверки · дашборд «было, план, факт»', 4, 'evals/, logs/, dashboards/'],
  ];
  const PROBLEMS = [['сделанного больше, чем успевают проверить', 49], ['люди сопротивляются', 43], ['проверить может только эксперт', 42], ['не хватает навыков', 26], ['не могут показать результат', 22], ['данные разбросаны', 21]];
  const SAID = [ // what · Stepan · where it lands in the harness
    ['агент это модель плюс обвязка', 'модель у всех одна, обвязка ваша: контекст, скилы, инструменты, проверки', 'вся папка = обвязка'],
    ['процесс как продукт', '«у продукта всегда есть owner» (18:13); автоматизация – продукт, каждый прогон даёт версию', 'карточка процесса · owner'],
    ['дашборд процесса', '«было, план, факт» (18:32)', 'стадия 4 · dashboards/'],
    ['компания 100–150 человек', 'одна команда и один процесс, контекст со всей компании (17:57)', 'один процесс на лабу'],
    ['выбор модели', 'вручную по своим evals раз в два месяца (18:10)', 'evals/ · стадия 2'],
    ['как понять, что модель лучше', 'для своего процесса только свои evals (17:34)', 'рубрика критика'],
    ['одно решение без записи', 'агенты работают по-старому; ошибка становится правилом («правило 41»)', 'rules/ · стадия 2'],
  ];
  const WEEK = [ // the AI-native week of the slides
    ['пн', 'директор меняет приоритет, за ночь он доходит до продаж, поддержки и финансов'],
    ['ночь', 'обращения разбирают агенты; до утра доходят три решения, 231 закрыто без людей'],
    ['ср', 'агент ошибся в цифре: 4,2 млн из чата против 3,6 млн из учётной системы → правило 41'],
    ['пт', 'было 6 часов, ожидали 1 час, подтверждено 2 часа; система предлагает поднять порог'],
  ];
  function stepanHtml() {
    const acme = 1;
    return `<p class="d-lead">агент = модель + обвязка. <b>модель у всех одна, обвязка ваша.</b> харнес папки и есть обвязка одного процесса.</p>
      <div class="d-scale">${STAGES.map((s) => `<div class="c-${s.c}${isOpen(s.n) ? '' : ' lock'}"><i>${s.n}</i><b>${esc(s.name)}</b><small>общее: ${esc(s.common)}</small>${s.n === acme ? '<em>ACME 1 → 2</em>' : ''}</div>`).join('')}</div>
      <p class="cap">уровень определяется тем, что в компании общее · опрос зала 30.11: в среднем около 2,5 (оценка Степана на слух)</p>
      <h4>пять слоёв харнеса ↔ словарь Степана</h4>
      <table class="d-t"><tr><th>слой</th><th>у Степана</th><th>ст.</th></tr>${HARNESS.map(([a, b, n, f]) => `<tr title="${esc(f)}"><td><b>${esc(a)}</b><small>${esc(f)}</small></td><td>${esc(b)}</td><td><span class="dot c-${STAGES[n - 1].c}">${n}</span></td></tr>`).join('')}</table>
      <h4>что Степан сказал 30.11</h4>
      <dl class="d-dl">${SAID.map(([a, b, c]) => `<dt>${esc(a)}</dt><dd>${esc(b)}<small>${esc(c)}</small></dd>`).join('')}</dl>
      <h4>что мешает внедрению · 66 интервью, 58 компаний</h4>
      <div class="d-bars">${PROBLEMS.map(([t, v]) => `<div><span>${esc(t)}</span><i style="--w:${v * 2}%"></i><b>${v}</b></div>`).join('')}</div>
      <p class="cap">почти всё внутри компании. ответ харнеса: проверка до человека (критик, гейты) и цифра с пометкой</p>`;
  }
  // cases: only what Stepan's slides and his answers of 30.11 hold
  function casesHtml() {
    return `<div class="d-case c-orange"><b>уровни 4–5 · названы 30.11</b><div class="chips">${['Block', 'Stripe', 'Coinbase', 'Ramp', 'Spotify', 'Shopify'].map((x) => `<span>${x}</span>`).join('')}</div><small>ответ на вопрос «есть ли компании на уровне 4–5?» (17:50). разбор кейсов – лекция 07.12</small></div>
      <div class="d-case c-blue"><b>Anthropic · на слайдах лекции 1</b><ul><li>выручка на сотрудника за год: 1,4 → 6,6 млн долларов</li><li>до 30 000 изменений кода в день, в мае было 2 500</li><li>выпуск на человека за пять месяцев: инженеры ×5,1, аналитики ×3,1, юристы ×3,1, продажи ×1,7, бухгалтерия ×1,4</li></ul><small>уровень на слайде не назван</small></div>
      <div class="d-case c-violet"><b>неделя AI-native компании · пример слайдов</b><dl class="d-dl">${WEEK.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><small>четыре части: общий контекст с правами · агенты работают постоянно · к человеку идёт только решение · петля цель, результат, правка</small></div>
      <div class="d-case c-green"><b>10–15 человек</b><small>до уровня 4 за три недели реально – ответ Степана 30.11 (17:56)</small></div>`;
  }
  // materials handed out over three weeks: only what opens without a login (recordings and slides live in the lab's LMS)
  const GAVE = [ // week · what stayed as a rule · open materials: name, address, what it is for
    ['неделя 1 · мир', 'blue', ['агент = модель и обвязка, уровень видно по тому, что в компании общее', 'источники неизменны, проекции пересобираются', 'папка растёт из работы: нейминг ведёт агента, гейт держит качество', 'начни с одной роли или одного решения'], [
      ['AI-Native Plugin', 'https://github.com/Gerstep/ai-native-plugin', 'карточка процесса за 20 минут разговора'],
      ['ACME Labs', 'https://github.com/densmirnov/acme-labs', 'учебная компания трёх практик'],
      ['валидатор карточки', 'https://densmirnov.github.io/acme-labs/', 'проверка карточки задачи в браузере'],
      ['OpenAI Privacy Filter', 'https://openai.com/ru-RU/index/introducing-openai-privacy-filter/', 'убрать личное до отправки в модель'],
      ['нейминг волта', 'https://github.com/ai-mindset-org/pos-sprint/blob/main/practice/naming-convention-vault-structure.md', 'имена, по которым агент находит файл'],
      ['контур компании', 'https://ain4-infra.lab.aimindset.org/', 'машины, сервисы, владельцы']]],
    ['неделя 2 · я', 'violet', ['сначала рука, потом инструкция, потом скилл', 'надёжность держат границы, код и журнал решений экспертов', 'дай цель, эталон и бюджет, инструкции без пользы убери'], [
      ['Context Organizer', 'https://github.com/densmirnov/context-organizer', 'скилл: разложить свой контекст'],
      ['конструктор контекстного слоя', 'https://densmirnov.com/aim/contextlayer/', 'собрать слой по вопросам']]],
    ['неделя 3 · компания', 'green', ['частый процесс, низкая цена ошибки, цифра до старта, теневой режим', 'критерии до запуска, одна правка за цикл, те же сценарии', 'критичный запрет держи в коде', 'агенту нужны данные, действия и право взять задачу целиком', 'пространство остаётся, провайдеры меняются'], [
      ['ACME Labs, третья практика', 'https://github.com/densmirnov/acme-labs', 'evals и внешний контур'],
      ['Improvado', 'https://improvado.io/', 'данные компании для агента'],
      ['ссылки Даниила Кравцова', 'https://dkravt.ai/links/site/', 'материалы гостевой встречи'],
      ['BB', 'https://github.com/get-bb/bb', 'рабочая OS для агентов']]],
  ];
  function materialsHtml() {
    return GAVE.map(([w, c, ideas, links]) => `<div class="d-mat"><b>${esc(w)}</b><ul>${ideas.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <table class="d-t">${links.map(([n, u, d]) => `<tr><td><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(n)} ↗</a></td><td>${esc(d)}</td></tr>`).join('')}</table>`).join('')
      + `<p class="cap">всё по встречам, с местом в записи: <a href="https://turnover-ain4.lab.aimindset.org/" target="_blank" rel="noopener noreferrer">игра «Оборот» · AI-Native 4 ↗</a>. записи и слайды открываются в кабинете участника.</p>`;
  }

  // ---------- naming: the convention checked on the real list of files (the kit, or the folder opened in Local) ----------
  const TYPE_RE = /^\{([a-z-]+)\}\s+/;
  const DATE_END = /\s–\s\d{4}-\d{2}-\d{2}$/;
  const ROOT_OK = new Set(['README.md', 'AGENTS.md', 'CLAUDE.md', 'company.md', '.mcp.json', 'START-HERE.md']);
  function lint(path) {
    const parts = path.split('/'); const file = parts.pop(); const stem = file.replace(/\.[a-z0-9]+$/i, '');
    const out = [];
    if (/\u2014/.test(file)) out.push('длинное тире: нужно короткое –');
    if (/[А-Яа-яЁё]/.test(stem.replace(TYPE_RE, ''))) out.push('кириллица в имени: имена файлов по-английски');
    if (!parts.length) { if (!ROOT_OK.has(file)) out.push('в корне только точки входа'); return out; }
    if (parts[0] === 'bin' || /\.(mjs|js|json|css|html|csv)$/.test(file) && !TYPE_RE.test(stem)) { if (/\.csv$/.test(file)) out.push('нет типа {raw}'); return out; }
    if (!TYPE_RE.test(stem)) out.push('нет типа в фигурных скобках');
    if (/\d{4}-\d{2}-\d{2}/.test(stem) && !DATE_END.test(stem)) out.push('дата не в конце или без « – »');
    return out;
  }
  function namingHtml(paths, source) {
    const files = [...paths].sort();
    const bad = files.map((p) => [p, lint(p)]).filter(([, e]) => e.length);
    const dated = files.filter((p) => DATE_END.test(p.replace(/\.[a-z0-9]+$/i, ''))).length;
    const typed = files.filter((p) => TYPE_RE.test(p.split('/').pop())).length;
    const mark = (p) => { const f = p.split('/').pop(); const dir = p.slice(0, p.length - f.length); const m = /^(\{[a-z-]+\})(\s+)(.*?)((?:\s–\s\d{4}-\d{2}-\d{2})?)(\.[a-z0-9]+)$/i.exec(f);
      return `<span class="nm-dir">${esc(dir)}</span>${m ? `<span class="nm-type">${esc(m[1])}</span>${m[2]}<span class="nm-core">${esc(m[3])}</span><span class="nm-date">${esc(m[4])}</span><span class="nm-ext">${esc(m[5])}</span>` : `<span class="nm-core">${esc(f)}</span>`}`; };
    return `<p class="d-lead">шаблон: <code class="nm"><span class="nm-type">{тип}</span> <span class="nm-core">суть</span><span class="nm-date"> – YYYY-MM-DD</span>.md</code></p>
      <ul class="d-rules"><li>имя файла по-английски, текст внутри по-русски</li><li>тип в фигурных скобках первым словом: <code>{process}</code>, <code>{rule}</code>, <code>{raw}</code></li><li>дата в конце, после короткого тире <code>–</code>; без даты, если файл живёт долго</li><li>папка = раздел: тип файла совпадает с папкой</li><li><code>AGENTS.md</code> – точка входа агента, <code>CLAUDE.md</code> одной строкой <code>@AGENTS.md</code></li></ul>
      <div class="nm-sum"><span><b>${files.length}</b> файлов</span><span><b>${typed}</b> с типом</span><span><b>${dated}</b> с датой</span><span class="${bad.length ? 'warn' : 'ok'}"><b>${bad.length}</b> вне правила</span></div>
      <p class="cap">${esc(source)}</p>
      ${bad.length ? `<ul class="nm-bad">${bad.slice(0, 14).map(([p, e]) => `<li data-p="${esc(p)}"><span>${mark(p)}</span><small>${esc(e.join(' · '))}</small></li>`).join('')}${bad.length > 14 ? `<li><small>…ещё ${bad.length - 14}</small></li>` : ''}</ul>` : ''}
      <details class="nm-all"><summary>весь список · ${files.length}</summary><ul class="nm-list">${files.map((p) => `<li data-p="${esc(p)}">${mark(p)}</li>`).join('')}</ul></details>
      <h4>второй вариант · пять разделов Дениса</h4>
      <table class="d-t"><tr><th>Денис</th><th>в наборе</th></tr><tr><td>Context</td><td>company.md, context/, AGENTS.md</td></tr><tr><td>Sources</td><td>raw/</td></tr><tr><td>Representations</td><td>notes/, processes/</td></tr><tr><td>Tasks</td><td>tasks/</td></tr><tr><td>Runs</td><td>runs/, logs/</td></tr></table>
      <p class="cap">пять разделов удобны на одну задачу; папки по типам держат процесс на три недели. обе раскладки читаются одним AGENTS.md</p>`;
  }

  // ---------- folders: why the section exists, its name template, the stage it opens, the principle of its files ----------
  const FOLDERS = {
    '': ['точки входа: агент читает их первыми', 'AGENTS.md · CLAUDE.md → @AGENTS.md · company.md', 1, 'точка входа одна: агент читает AGENTS.md первым'],
    context: ['сетап, уровни шкалы, системы компании', '{context} суть.md', 1, 'компания описана файлами; чего нет в папке, агент не выдумывает'],
    raw: ['сырьё как есть: входы команд, письма, заметки. не правим', '{raw} суть – YYYY-MM-DD.csv', 1, 'сырьё хранится как пришло, правки идут в разобранное'],
    notes: ['разобранное: опись, сверки, страницы результата', '{index} · {check} · {page} суть – дата.md', 1, 'разобранное ссылается на сырьё, сырьё не меняется'],
    tasks: ['карточка задачи из четырёх полей, критерий до запуска', '{task} суть – YYYY-MM-DD.md', 1, 'задача из четырёх полей, критерий проверки до запуска'],
    runs: ['запуски агента: поручение, ответ, журнал чтения', '{run} суть – YYYY-MM-DD.md', 1, 'запуск оставляет файл: поручение, ответ, что прочитал'],
    processes: ['карточка процесса и карта из пяти полей', '{process} суть.md · {map} суть.md', 1, 'шаг, руки, «да» и цифра – на одной карте'],
    people: ['роли процесса: кто делает, кто говорит «да»', '{role} роль.md', 1, 'у процесса есть owner, и записано, кто говорит «да»'],
    lab: ['люди лабы: кто ведёт что', '{person} Name Surname.md', 1, 'лаба тоже контекст: люди и неделя рядом с процессом'],
    projects: ['лаба и Demo Day', '{project} суть.md', 1, 'у проекта есть дата и критерий готовности'],
    decisions: ['решения с датой решения', '{decision} суть – YYYY-MM-DD.md', 1, 'решение записано с датой, агент на него ссылается'],
    meetings: ['встречи: тройки, разборы', '{meeting} суть – YYYY-MM-DD.md', 1, 'встреча оставляет файл: что решили и кто делает'],
    rules: ['правила, которые агент читает всегда', '{rule} суть.md', 2, 'правило – договор с агентом, читается на каждом запуске; конвенция – правило про имена'],
    gates: ['места, где агент останавливается и ждёт', '{gate} суть.md', 2, 'гейт – правило с остановкой: дальше только после условия'],
    skills: ['повторяемая работа полосы', '{skill} имя-скилла.md', 2, 'что делаешь второй раз, становится скиллом'],
    tools: ['подключения: только чтение, ключи в окружении', '{tool} система.md', 2, 'подключение только на чтение, ключи в окружении'],
    drafts: ['черновики до «да» человека', '{draft} кому – YYYY-MM-DD.md', 3, 'черновик ждёт «да» человека, агент ничего не отправляет'],
    evals: ['рубрика и прогоны критика', '{eval} суть.md', 4, 'критик проверяет автора до человека'],
    logs: ['журнал: строка на каждый запуск', '{log} суть.md', 4, 'строка журнала на каждый запуск: и «ok», и «стоп»'],
    routines: ['расписание: когда и кто подтверждает', '{routine} когда.md', 4, 'расписание с точкой подтверждения и стоп-файлом'],
    dashboards: ['было · план · факт', '{dashboard} суть.md', 4, 'было, план и факт на одной странице'],
    bin: ['проверки кодом без модели', 'check.mjs', 4, 'что проверяется кодом, модели не отдаётся'],
  };

  window.AIN4 = { STAGES, open, isOpen, layerStage, railHtml, stageCard, bindStageCard, setTheme, getTheme, tone, onTheme: (f) => themeSubs.push(f), vox, stepanHtml, casesHtml, materialsHtml, namingHtml, lint, FOLDERS, esc };
})();
