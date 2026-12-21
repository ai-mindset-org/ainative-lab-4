/* AIN4 harness v4 · full screen without the site menu, phases by arrows with a phase card, light sound, labelled links, shortcuts (01.12 night)
 * loads after story.js; talks to the engine through window.H4 and to the cards through window.H4X.
 * full screen: F (any keyboard layout) or ?full=1. inside the public wrapper the page asks the wrapper by postMessage to hide
 *   the AIM site header and its own bar; the wrapper answers with the state, Esc or a second F returns.
 * sound: WebAudio only, no files. nothing plays before the first gesture; M switches it off and on, the choice is remembered.
 * phase card: on every change of phase (arrows, edges of the graph, ▶) a large card over the graph for ~1.5 s, then the graph plays the phase.
 */
(() => {
  'use strict';
  const H = window.H4, A4 = window.AIN4;
  if (!H || !A4) return;
  const X = () => window.H4X || {};
  const $ = (id) => document.getElementById(id);
  const esc = A4.esc;
  const qs = new URLSearchParams(location.search);
  const L2 = !!window.F26L2;
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const IN_FRAME = window.parent !== window;
  const ORIGIN = location.origin && location.origin !== 'null' ? location.origin : '*';
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };

  // ---------- sound: short WebAudio tones, low volume, silent until the first gesture ----------
  const SND = { on: store.get('ain4-sound') !== 'off', ctx: null, master: null, armed: false, last: {} };
  function arm() {
    if (SND.armed) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { SND.ctx = new AC(); SND.master = SND.ctx.createGain(); SND.master.gain.value = 0.07; SND.master.connect(SND.ctx.destination); SND.armed = true; } catch { /* no audio */ }
  }
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, arm, { capture: true, passive: true }));
  const ready = () => SND.on && SND.armed && SND.ctx && (SND.ctx.state !== 'suspended' || (SND.ctx.resume(), true));
  const throttle = (k, ms) => { const n = performance.now(); if (SND.last[k] && n - SND.last[k] < ms) return false; SND.last[k] = n; return true; };
  function tone(freq, dur, { type = 'sine', vol = 1, at = 0, attack = 0.008 } = {}) {
    const c = SND.ctx, t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(SND.master); o.start(t); o.stop(t + dur + 0.05);
  }
  const sound = {
    // phase: two notes, the pitch climbs to the end of the stage
    phase(i) {
      if (!ready() || !throttle('phase', 300)) return;
      const sc = H.sc; const ph = sc && sc.phases[i]; if (!ph) return;
      const same = sc.phases.filter((p) => p.stage === ph.stage); const k = Math.max(0, same.indexOf(ph)); const f = 330 * 2 ** ((k * 2) / 12);
      tone(f, 0.22, { type: 'triangle', vol: 0.8 }); tone(f * 1.5, 0.3, { type: 'sine', vol: 0.45, at: 0.09 });
    },
    click() { if (!ready() || !throttle('click', 60)) return; tone(1400, 0.05, { type: 'square', vol: 0.18, attack: 0.002 }); tone(700, 0.08, { type: 'triangle', vol: 0.3, at: 0.03, attack: 0.002 }); },
    chord() { if (!ready() || !throttle('chord', 900)) return; [261.6, 329.6, 392, 523.3].forEach((f, j) => tone(f, 1.1, { type: 'sine', vol: 0.32, at: j * 0.03, attack: 0.08 })); },
    shoosh() {
      if (!ready() || !throttle('shoosh', 220)) return;
      const c = SND.ctx, t = c.currentTime, n = Math.floor(c.sampleRate * 0.32);
      const buf = c.createBuffer(1, n, c.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(); s.buffer = buf; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
      bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3800, t + 0.3);
      const g = c.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      s.connect(bp); bp.connect(g); g.connect(SND.master); s.start(t);
    },
  };
  function setSound(on, save) {
    SND.on = !!on; if (save) store.set('ain4-sound', SND.on ? 'on' : 'off');
    const b = $('soundBtn'); if (b) { b.textContent = SND.on ? '🔈' : '🔇'; b.setAttribute('aria-label', SND.on ? 'звук включён' : 'звук выключен'); b.setAttribute('aria-pressed', String(SND.on)); b.title = `звук ${SND.on ? 'включён' : 'выключен'} · M`; }
    if (SND.on && save) { arm(); setTimeout(() => { if (ready()) tone(660, 0.12, { type: 'triangle', vol: 0.5 }); }, 30); } // a person switched it on: that is the gesture
  }
  // an agent call clicks, a stop card «продолжить» does not need its own sound
  const flash = H.flashCall;
  H.flashCall = (o) => { sound.click(); setTimeout(() => sound.click(), 110); return flash(o); };

  // ---------- full screen: the harness without the site menu ----------
  let FULL = false;
  function setFull(on, from) {
    FULL = !!on;
    document.documentElement.classList.toggle('h-full', FULL);
    const b = $('fullBtn'); if (b) { b.setAttribute('aria-pressed', String(FULL)); b.textContent = FULL ? '⤡' : '⤢'; b.title = FULL ? 'вернуть меню сайта · F или Esc' : 'на весь экран без меню · F'; }
    if (IN_FRAME && from !== 'parent') { try { window.parent.postMessage({ type: 'ain4-harness:full', on: FULL }, ORIGIN); } catch { /* standalone */ } }
    setTimeout(() => window.dispatchEvent(new Event('resize')), 80);
  }
  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || (ORIGIN !== '*' && e.origin !== ORIGIN)) return;
    const d = e.data || {};
    if (d.type === 'ain4-harness:full-state') setFull(d.on, 'parent');
  });

  // ---------- help: every shortcut ----------
  const KEYS = [
    ['→', 'следующая фаза: карточка фазы на 1,5 с, затем граф проигрывает фазу'], ['←', 'шаг назад: конец прошлой фазы, состояние собирается заново'],
    ['пробел', 'плей и пауза'], ['F', 'весь экран без меню сайта; ещё раз F или Esc – вернуть'], ['M', 'звук: включить или выключить'],
    ['W', 'предпросмотр справа во всю ширину (когда он открыт)'], ['⌘K', 'поиск: люди, агенты, навыки, недели, фазы, файлы'],
    ['S', 'стопы: карточка-пояснение после каждой фазы'], ['R', 'история сначала'], ['End', 'сразу финал открытой стадии'],
    ['Esc', 'закрыть верхнее окно; без окон – выйти из полного экрана'], ['?', 'эта подсказка'],
  ];
  function helpOpen(v) {
    const box = $('help'); if (!box) return;
    box.hidden = !v;
    if (v) box.querySelector('.card').innerHTML = `<div class="st-hd"><span>шорткаты харнеса</span><button type="button" class="hx" aria-label="закрыть">×</button></div>
      <dl class="keys">${KEYS.map(([k, t]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(t)}</dd>`).join('')}</dl>
      <p class="cap">клик по правому краю графа – то же, что →, по левому – ←. звук включается после первого клика или клавиши; громкость низкая. guide → «шорткаты»</p>`;
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('#help .hx') || e.target.id === 'help') helpOpen(false);
    if (e.target.closest('#helpBtn')) helpOpen(true);
    if (e.target.closest('#soundBtn')) setSound(!SND.on, true);
    if (e.target.closest('#fullBtn')) setFull(!FULL);
  });

  const overlayOpen = () => ['preview', 'search', 'stageCard', 'intro', 'stop', 'help', 'l2Intro'].some((id) => { const el = $(id); return el && !el.hidden; });
  const typing = (e) => { const t = e.target; return t && (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable); };
  window.addEventListener('keydown', (e) => {
    if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (!$('help').hidden) { e.preventDefault(); e.stopImmediatePropagation(); helpOpen(false); return; }
      if (FULL && !OVL) { e.preventDefault(); setFull(false); } // OVL: was any window open a frame ago (their own Esc closes it first)
      return;
    }
    if (e.code === 'KeyF') { e.preventDefault(); setFull(!FULL); return; }
    if (e.code === 'KeyM') { e.preventDefault(); setSound(!SND.on, true); return; }
    if (e.key === '?' || (e.code === 'Slash' && e.shiftKey)) { e.preventDefault(); helpOpen($('help').hidden); return; }
    if (e.code === 'Space' || e.code === 'ArrowLeft') clearTimeout(HOLD); // the person pauses or steps back during the card
  }, true);

  // ---------- phase card over the graph; the graph waits for it, then plays the phase ----------
  let OVL = false, HOLD = 0, CARD_T = 0, lastIdx = null, lastT = 0, wasPlaying = false; const shownAt = {};
  document.addEventListener('click', (e) => { if (e.target.closest('#play')) clearTimeout(HOLD); }, true);
  const stopOpen = () => { const s = $('stop'); return s && !s.hidden; };
  const introOpen = () => { const s = $('intro'); return s && !s.hidden; };
  function phaseCard(i, dir) {
    const sc = H.sc; const ph = sc && sc.phases[i]; const el = $('phaseCard'); if (!ph || !el) return;
    const st = A4.STAGES[(ph.stage || 1) - 1] || {};
    const files = [...(((H.phaseFiles || {})[ph.id]) || [])];
    const arts = files.filter((p) => p.endsWith('.html')).length;
    const same = sc.phases.filter((p) => p.stage === ph.stage);
    el.className = `c-${st.c || 'blue'}${dir < 0 ? ' back' : ''}`;
    el.innerHTML = `<div class="pc-k">${dir < 0 ? '← назад' : '→ дальше'} · стадия ${ph.stage} · ${esc(st.name || '')} · ${same.indexOf(ph) + 1} из ${same.length}</div>
      <div class="pc-t"><b>фаза ${esc(ph.id.slice(1))}</b> · ${esc(ph.title)}</div>
      <div class="pc-w"><span>что появилось</span>${esc((ph.stop && ph.stop.title) || ph.title)}${files.length ? ` · ${files.length} ${files.length === 1 ? 'файл' : files.length < 5 ? 'файла' : 'файлов'}` : ''}${arts ? ` · артефакт ▦` : ''}</div>
      ${ph.principle ? `<div class="pc-p"><span>принцип</span>${esc(ph.principle)}</div>` : ''}`;
    el.hidden = false; el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
    clearTimeout(CARD_T); CARD_T = setTimeout(() => { el.classList.add('out'); CARD_T = setTimeout(() => { el.hidden = true; }, REDUCED ? 0 : 320); }, 1500);
    shownAt[i] = performance.now();
    sound.phase(i);
    if (['p09', 'p11'].includes(ph.id)) setTimeout(() => sound.chord(), 260);
  }
  function hold() {
    // the card stays 1.5 s, the graph starts the phase after it
    H.play(false); clearTimeout(HOLD);
    HOLD = setTimeout(() => { if (!stopOpen() && !overlayOpenBlocking()) H.play(true); }, 1500);
  }
  const overlayOpenBlocking = () => ['stageCard', 'intro', 'stop', 'search', 'help'].some((id) => { const el = $(id); return el && !el.hidden; });

  // ---------- labelled links: what a phase added (reads · writes · checks · hands over) ----------
  const VERB = { r: 'читает', w: 'пишет', c: 'проверяет', h: 'передаёт' };
  function verb(src, dst) {
    const s = String(src.id), d = String(dst.id);
    if (s.startsWith('agent:') || s.startsWith('run:')) return /^skills\//.test(d) ? 'r' : 'w';
    if (/^(evals|gates)\//.test(s) || /\{check\}|\{eval\}|\{gate\}/.test(s)) return 'c';
    if (/^(people|lab|decisions|drafts)\//.test(d) || /^drafts\//.test(s)) return 'h';
    if (s.endsWith('.html')) return 'r';
    return 'r';
  }
  let LAB_TM = null;
  function labelLinks(paths, ms = 5200) {
    const fx = H.fx && H.fx(), linkSel = H.links && H.links(); if (!fx || !linkSel) return;
    fx.selectAll('g.v4lab').remove(); if (LAB_TM) { LAB_TM.stop(); LAB_TM = null; }
    linkSel.classed('newlink', false);
    const set = new Set(paths); if (!set.size) return;
    const picked = [];
    const cand = [];
    linkSel.each(function (l) { const a = l.source, b = l.target; if (!a || !b || !Number.isFinite(a.x) || !Number.isFinite(b.x) || this.classList.contains('off')) return; if (set.has(a.id) || set.has(b.id)) cand.push({ el: this, a, b, v: verb(a, b), len: Math.hypot(a.x - b.x, a.y - b.y) }); });
    // one label per free spot: the longer links first, no label closer than 56 px to another; every verb gets a chance
    cand.sort((p, q) => q.len - p.len);
    const seen = new Set();
    for (const pass of [0, 1]) for (const c of cand) {
      if (picked.length >= 6 || picked.includes(c) || c.len < 60) continue;
      if (pass === 0 && seen.has(c.v)) continue;
      const mx = (c.a.x + c.b.x) / 2, my = (c.a.y + c.b.y) / 2;
      if (picked.some((q) => Math.hypot((q.a.x + q.b.x) / 2 - mx, (q.a.y + q.b.y) / 2 - my) < 56)) continue;
      picked.push(c); seen.add(c.v);
    }
    if (!picked.length) return;
    const g = fx.append('g').attr('class', 'v4lab');
    const rows = picked.map((p) => { p.el.classList.add('newlink', `v-${p.v}`); const t = g.append('g').attr('class', `vl v-${p.v}`); t.append('rect').attr('rx', 3); t.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').text(VERB[p.v]); return { ...p, t }; });
    const pos = () => rows.forEach((r) => { const x = (r.a.x + r.b.x) / 2, y = (r.a.y + r.b.y) / 2; r.t.attr('transform', `translate(${x},${y})`); const tx = r.t.select('text').node(); let w = 44; try { w = tx.getComputedTextLength() + 10; } catch { /* hidden */ } r.t.select('rect').attr('x', -w / 2).attr('y', -8).attr('width', w).attr('height', 16); });
    pos();
    LAB_TM = window.d3.timer((el) => { pos(); if (el > ms) { LAB_TM.stop(); LAB_TM = null; g.transition().duration(REDUCED ? 0 : 500).style('opacity', 0).remove(); rows.forEach((r) => r.el.classList.remove('newlink', `v-${r.v}`)); } });
  }

  // ---------- one loop: phase changes, event sounds, labels at the end of a phase ----------
  function tick() {
    OVL = overlayOpen();
    const sc = H.sc;
    if (sc && !L2 && H.t) {
      const t = H.t(), playing = H.playing();
      const i = sc.phases.findLastIndex((p) => p.start <= t + 1);
      if (lastIdx === null) lastIdx = i;
      else if (i !== lastIdx && i >= 0 && !introOpen()) {
        const fwd = i > lastIdx, ph = sc.phases[i];
        phaseCard(i, fwd ? 1 : -1);
        if (fwd && playing && t - ph.start < 600 && !REDUCED) hold();
        if (!fwd) labelLinks([...(((H.phaseFiles || {})[ph.id]) || [])]);
        lastIdx = i;
      } else if (i === lastIdx && playing && !wasPlaying && i >= 0 && !introOpen() && t - sc.phases[i].start < 80 && !(shownAt[i] && performance.now() - shownAt[i] < 2500)) {
        // the same phase starts again (the first phase, or a replay of it)
        phaseCard(i, 1); if (!REDUCED) hold();
      }
      if (playing && t > lastT && t - lastT < 1500) {
        for (const e of sc.events) {
          if (e.at <= lastT || e.at > t) continue;
          if (e.type === 'rename') sound.shoosh();
          else if (e.type === 'file' && /^(gates|decisions)\//.test(e.path)) sound.chord();
          else if (e.type === 'lane') sound.click();
        }
      }
      // the end of a phase: the links it added get their verbs for a few seconds
      const ph = sc.phases[i];
      if (ph && wasPlaying && !playing && Math.abs(t - ph.end) < 30) labelLinks([...(((H.phaseFiles || {})[ph.id]) || [])]);
      lastT = t; wasPlaying = playing;
    }
    requestAnimationFrame(tick);
  }

  // ---------- dossier: what opens when, artifacts and dashboards ----------
  function paintDossier() {
    const ob = $('openBox'), ab = $('artsBox'); const x = X();
    if (ob && x.WEEKS) {
      const lock = '<span class="lk" aria-hidden="true"></span>';
      ob.innerHTML = `<p class="d-lead">стадии харнеса открывались по неделям лабы: лекция Степана в понедельник, практика Дениса во вторник, воркшоп в среду, гости и кураторы в четверг и пятницу, разбор в субботу.</p>
        <ol class="opn">${x.WEEKS.map((w) => { const st = A4.STAGES[w.stage - 1] || {}; const open = A4.isOpen(w.stage); const guests = w.blocks.filter((b) => b.person && /гост|Буйкин/.test(b.who + b.kind));
          return `<li class="c-${w.c}${open ? '' : ' lock'}"><button type="button" class="opn-h" data-w="${w.n}"><b>${open ? '' : lock}${esc(w.when)}</b><span>${w.n < 4 ? `неделя ${w.n} · ${esc(w.name)}` : esc(w.name)} → стадия ${w.stage} · ${esc(st.name || '')}</span></button>
            <p>${esc(st.now || w.theme)}</p>
            ${w.skills.length ? `<div class="sk-l">${w.skills.map((id) => `<button type="button" class="sk" data-skill="${id}"><b>${esc(x.SK[id].title)}</b></button>`).join('')}</div>` : ''}
            ${guests.length ? `<div class="guests mini">${guests.map((b) => { const p = x.D.lab.find((y) => y.path === b.person); return p ? `<button type="button" class="guest" data-person="${esc(p.path)}">${p.avatar ? `<img src="assets/people/${esc(p.avatar)}.jpg" alt="">` : `<i>${esc(p.initials || '')}</i>`}<span><b>${esc(p.name)}</b><small>${esc(b.d)}</small></span></button>` : ''; }).join('')}</div>` : ''}</li>`; }).join('')}
          <li class="c-ink lock"><b>${lock}после лабы</b><span>стадия 5 · компания, которая улучшает себя</span><p>${esc((A4.STAGES[4] || {}).now || '')}</p></li></ol>`;
    }
    if (ab && x.ARTS) {
      ab.innerHTML = `<p class="d-lead">артефакты рождаются в фазах: у каждого вида рядом его источник .md, вид пересобирается из него. клик открывает живой макет справа.</p>
        <div class="arts">${x.ARTS.map((a) => { const ph = H.sc && H.sc.phases.find((p) => p.id === a.phase); const open = ph ? A4.isOpen(ph.stage) : true; return `<button type="button" class="art${open ? '' : ' lock'}" data-art="${esc(a.path)}"><b>▦ ${esc(a.title)}</b><small>фаза ${esc(a.phase.slice(1))}${ph ? ` · ${esc(ph.title)}` : ''}${open ? '' : ' · закрыто, предпросмотр'}</small></button>`; }).join('')}</div>`;
    }
  }
  document.addEventListener('click', (e) => {
    const box = e.target.closest('#openBox, #artsBox'); if (!box) return;
    const x = X();
    const sk = e.target.closest('[data-skill]'); if (sk && x.skillCard) { e.preventDefault(); x.skillCard(sk.dataset.skill); return; }
    const ar = e.target.closest('[data-art]'); if (ar && x.artifactCard) { e.preventDefault(); x.artifactCard(ar.dataset.art); return; }
    const pe = e.target.closest('[data-person]'); if (pe && x.personCard) { e.preventDefault(); x.personCard(pe.dataset.person); return; }
    const wk = e.target.closest('[data-w]'); if (wk && x.weekCard) { e.preventDefault(); x.weekCard(Number(wk.dataset.w)); }
  }, true);

  // ---------- start ----------
  setSound(SND.on, false);
  if (qs.get('full') === '1') setFull(true);
  const wait = setInterval(() => { if (H.sc && X().WEEKS && X().D && X().D.lab.length) { clearInterval(wait); paintDossier(); } }, 150);
  setTimeout(() => clearInterval(wait), 15000);
  requestAnimationFrame(tick);
  window.H4V = { setFull, full: () => FULL, sound: () => SND.on, audio: () => ({ armed: SND.armed, state: SND.ctx ? SND.ctx.state : 'none' }), setSound, labelLinks, phaseCard, keys: KEYS };
})();
