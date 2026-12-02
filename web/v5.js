/* AIN4 harness v5 · 02.12 · одна система.
 * the right column follows the step card: five layers of the folder (контекст, правила, навыки, карта, замер)
 * light up as the phase writes its files; weeks in one row each, stage 2 previewed today (проверки и гейты);
 * fewer buttons on top, a shorter dossier. ?v=4 shows the v4 view. */
(() => {
  const H = window.H4, A4 = window.AIN4; if (!H || !A4) return;
  const qs = new URLSearchParams(location.search);
  if (qs.get('v') === '4') return;
  document.body.classList.add('v5');
  const $ = (id) => document.getElementById(id);
  const esc = A4.esc;

  // the folder is assembled from five layers; Denis's six steps (01.12) land on them
  const LY = [
    { n: 1, k: 'контекст', c: 'blue', dirs: ['company.md', 'context', 'raw', 'notes', 'lab', 'people', 'projects', 'meetings'], show: 'company.md · context/ · raw/ · notes/', d: 'что за компания, где цифры, что можно', denis: 'контент, сырьё, проекции' },
    { n: 2, k: 'правила', c: 'violet', dirs: ['AGENTS.md', 'CLAUDE.md', 'README.md', 'rules', 'gates'], show: 'AGENTS.md · rules/ · gates/', d: 'что агент читает всегда и где останавливается', denis: 'правила' },
    { n: 3, k: 'навыки', c: 'orange', dirs: ['skills', 'tools', '.claude', '.agents'], show: 'skills/ · tools/', d: 'повторяемая работа файлом: вход, шаги, выход', denis: '' },
    { n: 4, k: 'карта', c: 'green', dirs: ['tasks', 'processes', 'decisions'], show: 'tasks/ · processes/', d: 'задача, процесс, кто делает, где человек говорит «да»', denis: 'задача' },
    { n: 5, k: 'замер', c: 'ink', dirs: ['runs', 'evals', 'logs', 'routines', 'dashboards', 'drafts', 'bin'], show: 'runs/ · evals/ · logs/ · dashboards/', d: 'прогон, проверка, журнал, цифра до и после', denis: 'прогон' },
  ];
  const layerOf = (p) => { const top = String(p).split('/')[0]; return LY.find((l) => l.dirs.includes(top)) || null; };
  const WK = [
    { n: 1, t: '1 · мир', when: '30.11–05.12', what: 'контекст, задача, первый запуск', st: 1, c: 'blue', tag: 'сейчас' },
    { n: 2, t: '2 · я', when: '07–12.12', what: 'навыки, проверки, гейты', st: 2, c: 'violet', tag: 'превью сегодня', href: '?layer=2' },
    { n: 3, t: '3 · компания', when: '14–19.12', what: 'общий контекст, полосы агентов', st: 3, c: 'green' },
    { n: 4, t: 'Demo Day', when: '21.12', what: 'было · план · факт', st: 4, c: 'orange', href: '?layer=3', tag: 'превью' },
  ];

  // ---------- panel «05 · из чего собрана папка» ----------
  const anchor = $('stepP') || $('lanesP');
  const panel = document.createElement('div');
  panel.className = 'panel'; panel.id = 'layersP';
  panel.innerHTML = `<h2><span>05 · из чего собрана папка</span><em id="lyCount">0</em></h2>
    <ol id="lyList" class="ly">${LY.map((l) => `<li class="c-${l.c}" data-ly="${l.n}" tabindex="0" title="${esc(l.d)}${l.denis ? ` · у Дениса: ${esc(l.denis)}` : ''}"><i>${l.n}</i><b>${esc(l.k)}</b><small>${esc(l.show)}</small><em>0</em></li>`).join('')}</ol>
    <p id="lyNow" class="ly-now">пустая папка: слои заполняются по фазам</p>
    <div class="ly-wk">${WK.map((w) => `<a class="wk5 c-${w.c}${A4.isOpen(w.st) ? ' open' : ''}" data-st="${w.st}" href="${w.href || '#'}" title="${esc(w.what)}"><b>${esc(w.t)}</b><span>${esc(w.when)}</span><small>${esc(w.what)}</small>${w.tag ? `<em>${esc(w.tag)}</em>` : ''}</a>`).join('')}</div>`;
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(panel, anchor); else ($('colR') || document.body).appendChild(panel);

  panel.addEventListener('click', (e) => {
    const w = e.target.closest('.wk5');
    if (w) { if (w.getAttribute('href') === '#') { e.preventDefault(); A4.stageCard(Number(w.dataset.st)); } return; }
    const li = e.target.closest('[data-ly]'); if (li) layerCard(Number(li.dataset.ly));
  });
  panel.addEventListener('keydown', (e) => { const li = e.target.closest('[data-ly]'); if (li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); layerCard(Number(li.dataset.ly)); } });

  function files() { const S = H.S || {}; return S.files ? [...S.files.keys()] : []; }
  function layerCard(n) {
    const l = LY[n - 1]; const fs = files().filter((p) => layerOf(p) === l).sort();
    H.openCard(`${l.n} · ${l.k}`, `слой папки · ${fs.length} файлов сейчас`,
      `<p class="d-lead">${esc(l.d)}.</p><dl class="why"><dt>папки</dt><dd><code>${esc(l.show)}</code></dd>${l.denis ? `<dt>у Дениса</dt><dd>${esc(l.denis)}</dd>` : ''}</dl>
      ${fs.length ? `<div class="cls">${fs.map((p) => `<a class="cl" data-p="${esc(p)}">${esc(p)}</a>`).join('')}</div>` : '<p class="cap">в этом слое пока пусто: файлы появятся в следующих фазах</p>'}`);
  }

  let sig = '';
  function paint() {
    const S = H.S || {}; const fs = files();
    const s = `${S.phase}|${fs.length}`; if (s === sig) return; sig = s;
    const cnt = LY.map(() => 0); fs.forEach((p) => { const l = layerOf(p); if (l) cnt[l.n - 1]++; });
    const now = new Set(); const pf = (H.phaseFiles || {})[S.phase];
    if (pf) [...pf].forEach((p) => { const l = layerOf(p); if (l) now.add(l.n); });
    [...panel.querySelectorAll('#lyList li')].forEach((li, i) => {
      li.querySelector('em').textContent = cnt[i];
      li.classList.toggle('on', cnt[i] > 0); li.classList.toggle('cur', now.has(i + 1));
    });
    $('lyCount').textContent = `${fs.length} файлов`;
    const ph = (H.meta().phases || []).find((p) => p.id === S.phase);
    $('lyNow').innerHTML = S.phase === 'done' ? 'стадия 1 собрана: все пять слоёв на месте'
      : ph ? `фаза ${esc(ph.id.slice(1))} пишет в ${[...now].map((n) => `<b class="c-${LY[n - 1].c}">${esc(LY[n - 1].k)}</b>`).join(' и ') || 'папку'}` : 'пустая папка: слои заполняются по фазам';
  }
  setInterval(paint, 400); paint();

  // ---------- shorter top and dossier ----------
  const qa = document.querySelector('#anketaP h2 span'); if (qa) qa.textContent = '04 · компания · пример ACME Labs';
  const dossier = document.querySelector('#dashP h2 span'); if (dossier) dossier.textContent = '06 · лаба';
})();
