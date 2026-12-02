// ain-art.js · код-арт линии «AI Native · агенты изменений» (13.11.2026)
// язык сайта конференции ain-conference.aimindset.org: воксельные люди (тела box/ellipsoid/cylinder/segment → кубики шагом .18,
// изометрия 30°, три грани ×1 / ×.7 / ×.85 – техника practice-m11/voxel-donor.js и scene-m11.js), лицо-знак из частиц и знаков ролей
// (visuals/voxel-mark.js, volume-mark/glyphs.js: агент △, человек ●, задача □). палитра сайта: slate #5e7492 и blue #78cff0.
// все рисунки – чистые функции времени t∈[0,1): петля без шва, покадровая съёмка через seek. window.AINART = {draw, mount, list, ready, PAL}
// фаза 2 (13.11): 25 рисунков, виды кубы | контур | точки | знаки, указатель раздвигает частицы, клик останавливает (AINART.mount), o.stage – шаг истории
(function () {
  'use strict';
  const PAL = { slate: '#5e7492', blue: '#78cff0', pale: '#7fd9e8', teal: '#0e8aa0', ink: '#172126', grey: '#68737a', light: '#d3d8db', ice: '#d8edf7', paper: '#f2f3f4', white: '#ffffff', night: '#101517' };
  const C = Math.cos(Math.PI / 6), S = 0.5, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, t) => { const s = clamp((t - a) / (b - a)); return s * s * (3 - 2 * s); };
  const fr = (v) => v - Math.floor(v);
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const shades = {};
  const shade = (c, k) => shades[c + k] || (shades[c + k] = 'rgb(' + hex(c).map((v) => Math.round(v * k)).join(',') + ')');

  // ── тела ──
  const box = (A, p, s, c) => A.push({ t: 'b', p, s, c });
  const ell = (A, p, s, c) => A.push({ t: 'e', p, s, c });
  const cyl = (A, p, s, c) => A.push({ t: 'c', p, s, c });
  const seg = (A, a, b, r, c) => A.push({ t: 's', a, b, r, c });
  const pyr = (A, p, s, c) => A.push({ t: 'p', p, s, c }); // p – центр основания, s = [ширина, высота, глубина]

  function voxelize(solids, step) {
    const cells = new Map(), O = 600, M = 1200;
    for (const o of solids) {
      let lo, hi;
      if (o.t === 's') { const r = o.r + step; lo = o.a.map((v, i) => Math.min(v, o.b[i]) - r); hi = o.a.map((v, i) => Math.max(v, o.b[i]) + r); }
      else if (o.t === 'p') { lo = [o.p[0] - o.s[0] / 2, Math.min(o.p[1], o.p[1] + o.s[1]), o.p[2] - o.s[2] / 2]; hi = [o.p[0] + o.s[0] / 2, Math.max(o.p[1], o.p[1] + o.s[1]), o.p[2] + o.s[2] / 2]; }
      else { lo = o.p.map((v, i) => v - Math.max(o.s[i], step) / 2); hi = o.p.map((v, i) => v + Math.max(o.s[i], step) / 2); }
      const l = lo.map((v) => Math.floor(v / step)), h = hi.map((v) => Math.ceil(v / step));
      for (let ix = l[0]; ix <= h[0]; ix++) for (let iy = l[1]; iy <= h[1]; iy++) for (let iz = l[2]; iz <= h[2]; iz++) {
        const x = (ix + 0.5) * step, y = (iy + 0.5) * step, z = (iz + 0.5) * step; let inn;
        if (o.t === 's') {
          const dx = o.b[0] - o.a[0], dy = o.b[1] - o.a[1], dz = o.b[2] - o.a[2], d = dx * dx + dy * dy + dz * dz;
          const q = d ? clamp(((x - o.a[0]) * dx + (y - o.a[1]) * dy + (z - o.a[2]) * dz) / d) : 0, ux = x - o.a[0] - q * dx, uy = y - o.a[1] - q * dy, uz = z - o.a[2] - q * dz, r = o.r + step * 0.35;
          inn = ux * ux + uy * uy + uz * uz <= r * r;
        } else if (o.t === 'p') {
          const f = 1 - (y - o.p[1]) / o.s[1];
          inn = f >= 0 && f <= 1 && Math.abs(x - o.p[0]) <= (o.s[0] / 2) * f + step * 0.2 && Math.abs(z - o.p[2]) <= (o.s[2] / 2) * f + step * 0.2;
        } else {
          const nx = (x - o.p[0]) / (Math.max(o.s[0], step) / 2), ny = (y - o.p[1]) / (Math.max(o.s[1], step) / 2), nz = (z - o.p[2]) / (Math.max(o.s[2], step) / 2);
          inn = o.t === 'e' ? nx * nx + ny * ny + nz * nz <= 1 : o.t === 'c' ? nx * nx + nz * nz <= 1 && Math.abs(ny) <= 1 : Math.abs(nx) <= 1 && Math.abs(ny) <= 1 && Math.abs(nz) <= 1;
        }
        if (inn) cells.set(((ix + O) * M + (iy + O)) * M + (iz + O), o.c);
      }
    }
    const out = [];
    cells.forEach((c, k) => {
      const f = (cells.has(k + M) ? 0 : 1) | (cells.has(k + 1) ? 0 : 2) | (cells.has(k + M * M) ? 0 : 4); if (!f) return;
      const iz = (k % M) - O, iy = (Math.floor(k / M) % M) - O, ix = Math.floor(k / (M * M)) - O;
      out.push([ix, iy, iz, c, f]);
    });
    out.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
    return out;
  }
  // сцена в прямоугольник: рамка по 8 углам bounds, кубики по глубине; fx(v, sx, sy) → [sx, sy, k, alpha] для разлёта в частицы.
  // вид mode: '' кубы · wire контур (грани цветом фона, рёбра цветом тела) · dots точки (кубик = частица) · signs знаки ролей (△ агент, ● человек, □ задача)
  const STEPK = { wire: 1.5, dots: 1.2, signs: 2.3 };
  function paint(ctx, sc, X, Y, W, H, fx, mode, tone) {
    const step = (sc.step || 0.18) * (STEPK[mode] || 1), vox = voxelize(sc.S, step), b = sc.b;
    const bg = tone === 'paper' ? '#f4f6f8' : tone === 'night' ? PAL.night : PAL.slate, vis = (c) => (tone === 'paper' ? (c === PAL.white || c === PAL.paper || c === bg ? PAL.slate : c === PAL.light || c === PAL.ice ? PAL.grey : c) : tone === 'night' ? (c === '#3b4d59' || c === PAL.night ? PAL.slate : c) : c === PAL.slate ? PAL.ice : c === PAL.grey ? PAL.light : c);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { const x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2], px = (x - z) * C, py = (x + z) * S - y; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    const u = Math.min(W / (x1 - x0), H / (y1 - y0)) * (sc.zoom || 1), cx = X + W / 2 - ((x0 + x1) / 2) * u, cy = Y + H / 2 - ((y0 + y1) / 2) * u, h = step * u, a = h * C;
    if (mode === 'wire') { ctx.lineWidth = Math.max(1, h * 0.09); ctx.lineJoin = 'round'; }
    for (const v of vox) {
      const wx = (v[0] + 0.5) * step, wy = (v[1] + 0.5) * step, wz = (v[2] + 0.5) * step;
      let sx = cx + (wx - wz) * C * u, sy = cy + ((wx + wz) * S - wy) * u, c = v[3], f = v[4];
      if (fx) { const r = fx(v, sx, sy, u, wx, wy, wz); if (r) { ctx.globalAlpha = r[3]; ctx.fillStyle = r[4] || (mode ? vis(c) : c); const k = h * r[2]; ctx.fillRect(r[0] - k / 2, r[1] - k / 2, k, k); ctx.globalAlpha = 1; continue; } }
      if (mode === 'dots') { const s = rnd(v[0] * 3.3 + v[1] * 7.7 + v[2] * 13.1), k = h * (0.4 + s * 0.34), q = vis(c); ctx.fillStyle = f & 1 ? q : shade(q, f & 2 ? 0.7 : 0.85); ctx.fillRect(sx - k / 2, sy - h / 2 - k / 2, k, k); continue; }
      if (mode === 'signs') { const role = c === PAL.teal || c === PAL.blue || c === PAL.pale ? 'agent' : c === PAL.white || c === PAL.light || c === PAL.ice || c === PAL.paper ? 'task' : 'human'; glyph(ctx, role, sx, sy - h / 2, h * 0.34, vis(c), Math.max(1.2, h * 0.1)); continue; }
      const wire = mode === 'wire', q = wire ? vis(c) : c;
      if (f & 1) { ctx.beginPath(); ctx.moveTo(sx, sy - h); ctx.lineTo(sx + a, sy - h / 2); ctx.lineTo(sx, sy); ctx.lineTo(sx - a, sy - h / 2); ctx.closePath(); ctx.fillStyle = wire ? bg : c; ctx.fill(); if (wire) { ctx.strokeStyle = q; ctx.stroke(); } }
      if (f & 2) { ctx.beginPath(); ctx.moveTo(sx - a, sy - h / 2); ctx.lineTo(sx, sy); ctx.lineTo(sx, sy + h); ctx.lineTo(sx - a, sy + h / 2); ctx.closePath(); ctx.fillStyle = wire ? bg : shade(c, 0.7); ctx.fill(); if (wire) { ctx.strokeStyle = shade(q, 0.8); ctx.stroke(); } }
      if (f & 4) { ctx.beginPath(); ctx.moveTo(sx + a, sy - h / 2); ctx.lineTo(sx, sy); ctx.lineTo(sx, sy + h); ctx.lineTo(sx + a, sy + h / 2); ctx.closePath(); ctx.fillStyle = wire ? bg : shade(c, 0.85); ctx.fill(); if (wire) { ctx.strokeStyle = shade(q, 0.9); ctx.stroke(); } }
    }
    return { u, cx, cy };
  }

  // ── человек: сидит (стул, руки на столе) или стоит (y0 – высота опоры, walk – фаза шага) ──
  function human(A, o) {
    const cx = o.pos[0], cz = o.pos[1], y0 = o.y || 0, L = Math.hypot(o.face[0], o.face[1]) || 1, dx = o.face[0] / L, dz = o.face[1] / L, px = -dz, pz = dx;
    const tc = o.torso, pc = o.pants, sc = o.skin, hc = o.hair, I = o.dark || PAL.ink, k = o.k || 1;
    let chest, hipY;
    if (o.sit) {
      const cc = o.chair || PAL.slate;
      box(A, [cx, 2.6, cz], [1.4, 0.22, 1.4], cc); box(A, [cx - dx * 0.65, 3.8, cz - dz * 0.65], [1.3 * Math.abs(px) + 0.25 * Math.abs(dx), 1.2, 1.3 * Math.abs(pz) + 0.25 * Math.abs(dz)], cc);
      box(A, [cx, 1.3, cz], [0.35, 2.6, 0.35], I); box(A, [cx, 0.1, cz], [1.25, 0.18, 0.3], I); box(A, [cx, 0.1, cz], [0.3, 0.18, 1.25], I);
      box(A, [cx + dx * 0.1, 2.85, cz + dz * 0.1], [1.25, 0.45, 1.1], pc);
      for (const sd of [1, -1]) {
        const hp = [cx + px * 0.42 * sd, 2.85, cz + pz * 0.42 * sd], kn = [cx + dx * 1.35 + px * 0.42 * sd, 2.85, cz + dz * 1.35 + pz * 0.42 * sd], ft = [kn[0], 0.35, kn[2]];
        seg(A, hp, kn, 0.22, pc); seg(A, kn, ft, 0.18, pc); box(A, [ft[0] + dx * 0.15, 0.12, ft[2] + dz * 0.15], [0.35, 0.2, 0.55], I);
      }
      box(A, [cx + dx * 0.32, 4.1, cz + dz * 0.32], [1.2, 0.85, 0.9], tc); chest = [cx + dx * 0.52, 4.85, cz + dz * 0.52]; box(A, chest, [1.35, 0.85, 1.0], tc);
      cyl(A, [cx + dx * 0.67, 5.6, cz + dz * 0.67], [0.42, 0.5, 0.42], sc);
      const hd = [cx + dx * 0.82, 6.65, cz + dz * 0.82]; ell(A, hd, [1.05, 1.25, 1.05], sc); ell(A, [hd[0] - dx * 0.1, hd[1] + 0.42, hd[2] - dz * 0.1], [1.12, 0.66, 1.12], hc);
      hipY = 5.0;
    } else {
      const w = o.walk == null ? 0 : Math.sin(o.walk * TAU) * 0.7;
      for (const sd of [1, -1]) {
        const hp = [cx + px * 0.36 * sd, y0 + 3.0 * k, cz + pz * 0.36 * sd], ft = [hp[0] + dx * w * sd, y0 + 0.3, hp[2] + dz * w * sd];
        seg(A, hp, ft, 0.24 * k, pc); box(A, [ft[0] + dx * 0.15, y0 + 0.12, ft[2] + dz * 0.15], [0.4, 0.22, 0.6], I);
      }
      box(A, [cx, y0 + 3.3 * k, cz], [1.2 * k, 0.6 * k, 0.95 * k], pc); box(A, [cx, y0 + 4.0 * k, cz], [1.2 * k, 0.9 * k, 0.9 * k], tc);
      chest = [cx + dx * 0.08, y0 + 4.8 * k, cz + dz * 0.08]; box(A, chest, [1.35 * k, 0.85 * k, 1.0 * k], tc);
      cyl(A, [cx + dx * 0.1, y0 + 5.5 * k, cz + dz * 0.1], [0.42 * k, 0.5 * k, 0.42 * k], sc);
      const hd = [cx + dx * 0.16, y0 + 6.5 * k, cz + dz * 0.16]; ell(A, hd, [1.05 * k, 1.25 * k, 1.05 * k], sc); ell(A, [hd[0] - dx * 0.1, hd[1] + 0.42 * k, hd[2] - dz * 0.1], [1.12 * k, 0.66 * k, 1.12 * k], hc);
      hipY = y0 + 4.95 * k;
    }
    for (const sd of [1, -1]) {
      const sh = [chest[0] + px * 0.68 * k * sd, hipY, chest[2] + pz * 0.68 * k * sd], hand = (sd > 0 ? o.lh : o.rh) || [sh[0] + px * 0.12 * sd + dx * 0.15, hipY - 1.9 * k, sh[2] + pz * 0.12 * sd + dz * 0.15];
      const el = [(sh[0] + hand[0]) / 2 + px * 0.25 * sd, Math.min(sh[1], hand[1]) + 0.12, (sh[2] + hand[2]) / 2 + pz * 0.25 * sd];
      seg(A, sh, el, 0.2 * k, tc); seg(A, el, hand, 0.17 * k, tc); box(A, hand, [0.36, 0.2, 0.36], sc);
    }
  }
  // агент: ступенчатая пирамида (треугольник знака) на плите, над вершиной парит кубик-сигнал
  function agent(A, p, o = {}) {
    const w = o.w || 2.4, h = o.h || 2.8, y = o.y || 0, c = o.c || PAL.teal, bob = Math.sin((o.t || 0) * TAU) * 0.18;
    box(A, [p[0], y + 0.12, p[1]], [w + 0.5, 0.24, w + 0.5], o.base || PAL.ink); pyr(A, [p[0], y + 0.24, p[1]], [w, h, w], c);
    if (o.eye !== false) box(A, [p[0], y + h + 0.75 + bob, p[1]], [0.4, 0.4, 0.4], o.eyeC || PAL.blue);
  }
  const P4 = (tone) => (tone === 'night' ? { ...PAL, ink: '#3b4d59', grey: '#7d8990' } : PAL);
  // череп: c – центр свода, k – масштаб (1 = сцена «череп»), ph – куда смотрит (0 → +x, π/2 → +z), jaw – отвисшая челюсть
  function skull(A, c, k, ph, p, jaw = 0) {
    const fx = Math.cos(ph), fz = Math.sin(ph), rx = -fz, rz = fx, at = (f, r, y) => [c[0] + (fx * f + rx * r) * k, c[1] + y * k, c[2] + (fz * f + rz * r) * k], e = (q, s, col) => ell(A, q, s.map((v) => v * k), col);
    e(c, [5.8, 5.4, 5.8], p.white); e(at(0.9, 0, -2.3), [4.0, 2.8, 4.0], p.white); e(at(1.2, 0, -3.5 - jaw), [3.1, 1.9, 3.1], p.light);
    for (const sd of [1, -1]) { e(at(2.35, 1.15 * sd, -0.55), [1.5, 1.6, 1.5], p.ink); e(at(1.6, 2.3 * sd, -1.6), [1.0, 1.4, 1.0], p.light); }
    e(at(2.75, 0, -1.85), [0.6, 1.0, 0.6], p.ink);
  }

  // ── сцены ──
  const SC = {
    // четверо за овальным столом, досье в центре, карточки идут по кругу от агента к людям
    stol(t, p) {
      const A = [];
      cyl(A, [0, 4.2, 0], [8.4, 0.55, 6.7], p.grey); cyl(A, [0, 4.5, 0], [7.6, 0.2, 5.9], p.slate);
      for (const [x, z] of [[-3, -2.1], [3, -2.1], [-3, 2.1], [3, 2.1]]) cyl(A, [x, 2.1, z], [0.45, 4.2, 0.45], p.ink);
      box(A, [0, 1.2, 0], [6.2, 0.2, 0.3], p.ink); box(A, [0, 1.2, 0], [0.3, 0.2, 4.4], p.ink);
      box(A, [-1.05, 4.7, 0.1], [1.9, 0.18, 2.3], p.light); box(A, [1.05, 4.7, 0.1], [1.9, 0.18, 2.3], p.light); box(A, [0, 4.72, 0.1], [0.3, 0.24, 2.4], p.ink);
      box(A, [-1.05, 4.86, 0.1], [1.6, 0.18, 2.0], p.white); box(A, [1.05, 4.86, 0.1], [1.6, 0.18, 2.0], p.white);
      [[-1.1, -0.5, p.slate], [-1.1, 0.5, p.slate], [1.1, -0.3, p.teal], [1.1, 0.6, p.slate]].forEach(([x, z, c]) => box(A, [x, 5.0, z + 0.1], [1.2, 0.18, 0.22], c));
      const path = [[2.5, -1.9], [-1.9, -2.0], [-2.6, 1.3], [0.6, 2.2], [2.6, 0.9]], N = path.length;
      for (let i = 0; i < 3; i++) { const q = fr(t + i / 3) * N, j = Math.floor(q), e = sm(0.15, 0.85, q - j), a = path[j], b = path[(j + 1) % N]; box(A, [lerp(a[0], b[0], e), 4.7, lerp(a[1], b[1], e)], [0.8, 0.18, 0.6], [p.blue, p.pale, p.white][i]); }
      agent(A, [2.9, -2.3], { y: 4.55, w: 1.0, h: 1.3, t, base: p.ink });
      human(A, { sit: 1, pos: [-5.4, 0], face: [1, 0], torso: p.teal, pants: p.ink, skin: p.light, hair: p.ink, chair: p.slate, lh: [-2.5, 4.72, -0.6], rh: [-2.4, 4.72, 0.8], dark: p.ink });
      human(A, { sit: 1, pos: [5.4, -0.2], face: [-1, 0], torso: p.slate, pants: p.grey, skin: p.grey, hair: p.ink, chair: p.ink, lh: [2.4, 4.72, 0.4], rh: [2.3, 4.72, -0.6], dark: p.ink });
      human(A, { sit: 1, pos: [0.4, -4.6], face: [0, 1], torso: p.blue, pants: p.slate, skin: p.light, hair: p.grey, chair: p.ink, lh: [-0.8, 4.72, -1.4], rh: [0.8, 4.72, -1.4], dark: p.ink });
      human(A, { sit: 1, pos: [-0.8, 4.4], face: [0, -1], torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, chair: p.slate, lh: [-1.2, 4.72, 1.5], rh: [0.8, 4.72, 1.5], dark: p.ink });
      return { S: A, b: [-7.5, 0, -6.5, 7.5, 8.2, 6.5], zoom: 1.38 };
    },
    // эстафета: человек бросает кубики-задачи, агент принимает
    estafeta(t, p) {
      const A = [], N = 3;
      for (let i = 0; i < N; i++) { const s = fr(t + i / N), x = lerp(-3.4, 3.6, s), y = 4.3 + Math.sin(s * Math.PI) * 2.6; box(A, [x, y, 0], [0.85, 0.85, 0.85], i % 2 ? p.white : p.blue); }
      const up = 4.6 + Math.sin(t * TAU * N) * 0.25;
      human(A, { pos: [-4.2, 0], face: [1, 0], torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, lh: [-2.9, up, -0.55], rh: [-2.9, up, 0.55], dark: p.ink });
      agent(A, [3.8, 0], { w: 3.4, h: 4.4, t: t * N, eye: false, base: p.ink });
      box(A, [0, 0.09, 0], [11.5, 0.18, 2.6], p.grey);
      return { S: A, b: [-5.6, 0, -1.8, 5.9, 8, 1.8] };
    },
    // конвейер с развилкой: голубое уходит агенту, белое – человеку на проверку
    konveyer(t, p) {
      const A = [], N = 6;
      box(A, [0.5, 2.2, 0], [13, 0.5, 2.0], p.ink); box(A, [0.5, 2.5, 0], [13, 0.18, 1.6], p.grey); box(A, [2.6, 2.2, 3.0], [2.0, 0.5, 4.2], p.ink); box(A, [2.6, 2.5, 3.0], [1.6, 0.18, 4.2], p.grey);
      for (const x of [-5.2, -1.5, 2.6, 6.2]) cyl(A, [x, 1.0, 0], [0.4, 2.0, 0.4], p.ink);
      cyl(A, [2.6, 1.0, 4.4], [0.4, 2.0, 0.4], p.ink);
      for (let i = 0; i < N; i++) {
        const s = fr(t / 2 + i / N), white = i % 3 === 0; let x = lerp(-6.0, 7.2, s), z = 0;
        if (white && x > 2.6) { z = (x - 2.6) * 1.05; x = 2.6; if (z > 4.6) continue; }
        box(A, [x, 3.1, z], [0.95, 0.95, 0.95], white ? p.white : p.blue);
      }
      agent(A, [8.6, 0], { w: 3.6, h: 5.2, t, base: p.ink });
      box(A, [2.6, 2.6, 5.6], [2.6, 1.3, 1.2], p.slate);
      human(A, { pos: [2.6, 7.4], face: [0, -1], torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, lh: [3.2, 3.45, 5.9], rh: [2.0, 3.45, 5.9], dark: p.ink });
      return { S: A, b: [-6.2, 0, -1.5, 10.6, 7.6, 8.2], zoom: 1.08 };
    },
    // лестница-эскалатор: ступени уходят вниз, человек поднимается, на пройденных ступенях стоят агенты
    lestnitsa(t, p) {
      const A = [], f = fr(t * 4), DX = 2.4, DY = 1.15, xs = (j) => -6 + (j - f) * DX, top = (j) => (j - f + 1) * DY;
      for (let j = -1; j <= 6; j++) { const h = top(j); if (h <= 0.05) continue; box(A, [xs(j), h / 2, 0], [DX, h, 3.4], [p.light, p.white][(j + Math.floor(t * 4) + 8) % 2]); if (j < 3 && j >= 0 && (j + Math.floor(t * 4)) % 2 === 0) agent(A, [xs(j), -1.0], { y: h, w: 1.1, h: 1.3, t, eye: false, base: p.ink }); }
      const e = sm(0.55, 1, f), x = lerp(xs(3), xs(4), e), y = lerp(top(3), top(4), e) + Math.sin(e * Math.PI) * 0.7;
      human(A, { pos: [x, 0.5], face: [1, 0], y, k: 0.82, walk: f, torso: p.teal, pants: p.ink, skin: p.light, hair: p.ink, dark: p.ink });
      return { S: A, b: [-6.5, 0, -1.9, 9.2, 10, 1.9] };
    },
    // узкое горлышко: очередь задач идёт к одному столу
    ochered(t, p) {
      const A = [], f = fr(t * 3);
      for (let i = -1; i < 9; i++) { const x = -8.4 + (i + f) * 1.35, hgt = 1 + ((i - Math.floor(t * 3) + 300) % 3); if (x > 2.5) continue; for (let k = 0; k < hgt; k++) box(A, [x, 0.5 + k * 1.02, 0], [0.95, 0.95, 0.95], [p.white, p.blue, p.pale][(k + i + 300 - Math.floor(t * 3)) % 3]); }
      box(A, [4.2, 3.9, 0], [3.4, 0.4, 3.0], p.grey); for (const [x, z] of [[3, -1.1], [5.4, -1.1], [3, 1.1], [5.4, 1.1]]) cyl(A, [x, 1.85, z], [0.35, 3.7, 0.35], p.ink);
      box(A, [3.3, 4.5, 0], [1.3, 0.8, 1.6], p.slate); box(A, [3.3, 4.95, 0], [1.0, 0.18, 1.3], p.ink);
      human(A, { sit: 1, pos: [7.4, 0], face: [-1, 0], torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, chair: p.ink, lh: [5.0, 4.25, 0.7], rh: [5.0, 4.25, -0.7], dark: p.ink });
      return { S: A, b: [-8.6, 0, -1.8, 8.8, 7.8, 1.8] };
    },
    // три стопки: агенту, команде, себе – карточки падают, стопка агента растёт быстрее всех
    stopki(t, p) {
      const A = [], col = (x, n, rate, cs) => {
        const f = fr(t * rate), topY = 1.3 + n * 0.42;
        for (let i = 0; i <= n; i++) { const y = topY - (i + f) * 0.42; if (y > 1.0) box(A, [x, y, 0], [2.6, 0.26, 1.9], cs[(i + Math.floor(t * rate)) % cs.length]); }
        if (rate) box(A, [x, topY + (1 - sm(0, 0.8, f)) * 4.2 + 0.0, 0], [2.6, 0.26, 1.9], cs[(Math.floor(t * rate) + cs.length - 1) % cs.length]);
        box(A, [x, 0.6, 0], [3.2, 1.2, 2.5], p.ink);
      };
      col(-4.4, 9, 3, [p.blue, p.pale, p.teal]); col(0, 5, 1, [p.light, p.slate]); col(4.4, 2, 0, [p.white, p.light]);
      agent(A, [-4.4, -2.6], { w: 1.6, h: 2.0, t, base: p.ink });
      human(A, { pos: [6.9, 0.4], face: [-1, 0], k: 0.78, torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, dark: p.ink });
      return { S: A, b: [-6.2, 0, -3.4, 8.0, 9.6, 1.6], zoom: 1.04 };
    },
    // стройка: башня растёт, блок ставит агент, блок несёт человек
    bashnya(t, p) {
      const A = [], f = fr(t * 2), B = 1.5, n = 5;
      for (let k = -1; k < n; k++) { const y = (k - f + 1) * B; if (y < -0.2) continue; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) box(A, [i * B, y + B / 2 - 0.05, j * B], [B - 0.12, B - 0.12, B - 0.12], (i + j + k + 60 + Math.floor(t * 2)) % 2 ? p.light : p.white); }
      const land = sm(0, 0.7, f), topY = (n - f) * B;
      box(A, [0, topY + B / 2 + (1 - land) * 3.4, 0], [B - 0.12, B - 0.12, B - 0.12], p.blue);
      box(A, [0, -0.4, 0], [9, 0.8, 7], p.slate);
      agent(A, [3.6, -1.6], { w: 2.2, h: 2.8, t: t * 2, base: p.ink });
      const cy = 3.9 + Math.sin(t * TAU * 2) * 0.12; box(A, [-2.9, cy + 0.55, 2.2], [1.0, 1.0, 1.0], p.pale);
      human(A, { pos: [-4.0, 2.2], face: [1, 0], k: 0.85, torso: p.teal, pants: p.ink, skin: p.light, hair: p.ink, lh: [-3.0, cy, 1.75], rh: [-3.0, cy, 2.65], dark: p.ink });
      return { S: A, b: [-5.2, 0, -3.6, 5.2, 10.4, 3.6] };
    },
    // дирижабль: компания на борту, внизу плывут кварталы
    dirizhabl(t, p) {
      const A = [], bob = Math.sin(t * TAU) * 0.3, y = 8.2 + bob, f = fr(t);
      for (let i = -1; i < 9; i++) { const x = -9 + (i + f) * 2.4, hgt = [1.2, 2.6, 0.8, 1.9][(i + 400 - Math.floor(t)) % 4]; for (const z of [-2.2, 1.6]) box(A, [x, (hgt * (z < 0 ? 1 : 0.6)) / 2, z], [1.5, hgt * (z < 0 ? 1 : 0.6), 1.5], z < 0 ? p.slate : p.grey); }
      ell(A, [0, y, 0], [12.5, 4.4, 4.4], p.light); ell(A, [-4.6, y, 0], [4.2, 3.5, 3.5], p.blue); ell(A, [-5.6, y, 0], [2.4, 2.3, 2.3], p.teal);
      box(A, [5.6, y + 1.5, 0], [1.8, 1.9, 0.3], p.slate); box(A, [5.6, y, 1.5], [1.8, 0.3, 1.6], p.slate); box(A, [5.6, y, -1.5], [1.8, 0.3, 1.6], p.slate);
      box(A, [-0.4, y - 2.75, 0], [4.6, 1.1, 1.5], p.ink); for (const x of [-1.9, -0.9, 0.1, 1.1]) box(A, [x, y - 2.6, 0.72], [0.5, 0.42, 0.2], p.pale);
      const a = t * TAU * 6; seg(A, [6.5, y + Math.cos(a) * 1.1, Math.sin(a) * 1.1], [6.5, y - Math.cos(a) * 1.1, -Math.sin(a) * 1.1], 0.12, p.ink);
      return { S: A, b: [-7.6, 0, -3.2, 7.6, 11, 3.2], zoom: 1.03 };
    },
    // череп: старый процесс. правая половина рассыпается в частицы (как у лица-знака)
    cherep(t, p, o) {
      const A = [], ph = Math.PI / 4 + (o && o.px != null ? -o.px * 0.62 : Math.sin(t * TAU) * 0.42), fx = Math.cos(ph), fz = Math.sin(ph), rx = -fz, rz = fx, B = p.white, D = p.ink, c = [0, 5.0, 0];
      const at = (f, r, y) => [c[0] + fx * f + rx * r, c[1] + y, c[2] + fz * f + rz * r];
      ell(A, c, [5.8, 5.4, 5.8], B); ell(A, at(0.9, 0, -2.3), [4.0, 2.8, 4.0], B); ell(A, at(1.2, 0, -3.5), [3.1, 1.9, 3.1], p.light);
      for (const sd of [1, -1]) { ell(A, at(2.35, 1.15 * sd, -0.55), [1.5, 1.6, 1.5], D); ell(A, at(1.6, 2.3 * sd, -1.6), [1.0, 1.4, 1.0], p.light); }
      ell(A, at(2.75, 0, -1.85), [0.6, 1.0, 0.6], D);
      for (let k = -3; k <= 3; k++) seg(A, at(2.72 - Math.abs(k) * 0.12, k * 0.36, -2.75), at(2.72 - Math.abs(k) * 0.12, k * 0.36, -3.5), 0.03, D);
      return { S: A, b: [-3.4, 1.2, -3.4, 3.4, 8.2, 3.4], step: 0.2, half: 1 };
    },
    // кварталы компании: волна проходит, отделы переходят на агентов
    kvartal(t, p) {
      const A = [], N = 7;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const d = (i + j) / (2 * N - 2), w = fr(t - d + 1), on = w < 0.45, base = 0.7 + rnd(i * 7 + j * 13) * 3.2, hgt = base + (on ? Math.sin((w / 0.45) * Math.PI) * 0.9 : 0);
        box(A, [(i - 3) * 1.7, hgt / 2, (j - 3) * 1.7], [1.25, hgt, 1.25], on ? (rnd(i + j * 5) > 0.5 ? p.blue : p.teal) : rnd(i * 3 + j) > 0.6 ? p.white : p.light);
      }
      box(A, [0, -0.3, 0], [12.6, 0.6, 12.6], p.slate);
      return { S: A, b: [-6.3, 0, -6.3, 6.3, 4.6, 6.3], step: 0.22 };
    },
    // сборка: блоки слетаются из россыпи в куб и расходятся снова
    sborka(t, p) {
      const A = [], N = 4, e = Math.pow(0.5 + 0.5 * Math.cos(t * TAU), 1.6), cs = [p.slate, p.blue, p.light, p.teal, p.white];
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
        const s = i * 16 + j * 4 + k, a = rnd(s) * TAU, r = (4 + rnd(s + 9) * 6) * e, y = (rnd(s + 5) - 0.3) * 9 * e;
        box(A, [(i - 1.5) * 1.3 + Math.cos(a) * r, 0.65 + k * 1.3 + y, (j - 1.5) * 1.3 + Math.sin(a) * r], [1.1, 1.1, 1.1], cs[(i + j * 2 + k * 3) % 5]);
      }
      return { S: A, b: [-5, -1, -5, 5, 7, 5], step: 0.22 };
    },
    // число из кубиков: пиксели моно-шрифта выдавлены в объём, по цифрам идёт волна
    chislo(t, p, o) {
      const A = [], txt = String(o.text || '1176').slice(0, 6), cv = document.createElement('canvas'); cv.width = txt.length * 8 + 2; cv.height = 13;
      const g = cv.getContext('2d', { willReadFrequently: true }); g.font = '700 12px "JetBrains Mono", monospace'; g.textBaseline = 'top'; g.fillText(txt, 1, 1);
      const d = g.getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height, wave = fr(t) * (W + 8) - 4;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (d[(y * W + x) * 4 + 3] < 110) continue; const k = clamp(1 - Math.abs(x - wave) / 3); box(A, [(x - W / 2) * 1, (H - y) * 1 + k * 0.6, 0], [1, 1, 2 + k * 1.2], k > 0.3 ? p.blue : y % 2 ? p.white : p.ice); }
      return { S: A, b: [-W / 2, 1, -1.5, W / 2, H, 1.5], step: 0.5 };
    },
    // подъём: люди один за другим поднимаются по лестнице к двери; на каждой ступени агент, он загорается, когда рядом человек. o.stage 0…1 – один человек на своей ступени.
    // лестница уходит от зрителя вправо вверх (ось −z): видны подступёнки и ступенчатая боковая стена
    podyom(t, p, o) {
      const A = [], DZ = 2.3, DY = 1.05, NS = 6, zs = (j) => 6.4 - j * DZ, top = (j) => (j < 0 ? 0 : (Math.min(j, NS - 1) + 1) * DY), one = o.stage != null;
      const who = one ? [clamp(o.stage) * (NS - 1)] : [0, 1, 2].map((i) => fr(t + i / 3) * (NS + 1) - 1);
      for (let j = 0; j < NS; j++) { const last = j === NS - 1, zc = zs(j) - (last ? DZ / 2 : 0), dz = DZ * (last ? 2 : 1);
        box(A, [0, top(j) / 2, zc], [3.8, top(j), dz], j % 2 ? p.light : p.white); box(A, [0.55, top(j) + 0.06, zc], [1.3, 0.14, dz], j % 2 ? p.pale : p.blue);
        if (!last) agent(A, [-1.25, zs(j)], { y: top(j), w: 0.9, h: 1.1, t, eye: who.some((q) => Math.abs(q - j) < 0.55), base: p.ink }); }
      const zd = zs(NS - 1) - DZ * 1.3, yd = top(NS - 1); for (const x of [-1.3, 1.3]) box(A, [x, yd + 2.2, zd], [0.4, 4.4, 0.4], p.ink); box(A, [0, yd + 4.55, zd], [3.0, 0.4, 0.4], p.ink); box(A, [0, yd + 2.2, zd - 0.12], [2.2, 4.3, 0.14], p.blue);
      who.forEach((q, i) => {
        const j = Math.floor(q), flat = j >= NS - 1, e = one ? 0 : flat ? q - j : sm(0.45, 1, q - j), z = flat ? zs(NS - 1) - (q - (NS - 1)) * DZ * 1.2 : lerp(zs(j), zs(j + 1), e), y = flat ? top(NS - 1) : lerp(top(j), top(j + 1), e) + Math.sin(e * Math.PI) * 0.55;
        const k = 0.8 * (one ? 1 : sm(-1, -0.72, q) * (1 - sm(NS - 0.42, NS - 0.08, q))); if (k < 0.16) return;
        human(A, { pos: [0.55, z], face: [0, -1], y, k, walk: one ? null : q - j, torso: [p.teal, p.blue, p.grey][i % 3], pants: p.ink, skin: p.light, hair: p.ink, dark: p.ink });
      });
      return { S: A, b: [-1.9, 0, -8.4, 1.9, 11.4, 7.6], zoom: 1.04 };
    },
    // сизиф: человек катит камень ручной работы в гору, полосы склона бегут вниз, агент ждёт наверху
    sizif(t, p) {
      const A = [], f = fr(t * 4), hY = (x) => 0.5 + (x + 7) * 0.4, bx = 2.3, by = hY(2.3) + 2.25, a0 = -t * TAU * 2;
      for (let i = 0; i < 28; i++) { const x = -7 + (i + 0.5) * 0.5; box(A, [x, hY(x) / 2, 0], [0.5, hY(x), 3.4], Math.floor((i + f * 8) / 4) % 2 ? p.light : p.white); }
      ell(A, [bx, by, 0], [4.5, 4.5, 3.9], p.grey);
      for (let q = 0; q < 6; q++) { const a = a0 + (q * TAU) / 6; ell(A, [bx + Math.cos(a) * 1.75, by + Math.sin(a) * 1.75, q % 2 ? 1.0 : -0.9], [1.3, 1.3, 1.3], q % 2 ? p.blue : p.ink); }
      human(A, { pos: [-1.5, 0], y: hY(-1.5), face: [1, 0], k: 0.85, walk: f, torso: p.teal, pants: p.ink, skin: p.light, hair: p.ink, lh: [bx - 2.2, by + 0.5, 0.6], rh: [bx - 2.25, by - 0.3, -0.6], dark: p.ink });
      for (let i = 0; i < 3; i++) { const s = fr(t * 4 + i / 3); box(A, [-2.2 - s * 2.2, hY(-1.5) + 6.2 + Math.sin(s * Math.PI) * 0.9 - s * 1.2, 0.4 - i * 0.4], [0.24, 0.24, 0.24], p.blue); }
      agent(A, [6.25, 0], { y: hY(6.25), w: 1.3, h: 1.6, t: t * 2, base: p.ink });
      return { S: A, b: [-7.2, 0, -1.9, 7.2, 10.2, 1.9] };
    },
    // тетрис: человек закидывает задачи рядами, агент ставит недостающую фигуру, стена уходит вниз
    tetris(t, p) {
      const A = [], cyc = t * 2, n = Math.floor(cyc), f = fr(cyc), gap = (m) => ((((m % 2) + 2) % 2) ? 5 : 1), pc = (m) => ((((m % 2) + 2) % 2) ? p.teal : p.blue);
      const cell = (i, lv, c) => { const y = lv - f + 0.5; if (y > -0.2) box(A, [i - 3, y, 0], [0.92, 0.92, 1.6], c); };
      for (let d = 0; d <= 5; d++) { const m = n - d, g = gap(m), gb = gap(m - 1), fall = d ? 0 : 1;
        for (let i = 0, w = 0; i < 7; i++) {
          if (Math.abs(i - gb) <= 1) cell(i, 4 - d, pc(m - 1));
          else if (i === g) { if (d) cell(i, 4 - d, pc(m)); }
          else { const drop = fall ? (1 - sm(0, 1, clamp((f - w * 0.07) / 0.36))) * 7 : 0; w++; if (drop < 6.6) cell(i, 4 - d + drop, (i + m) % 2 ? p.white : p.light); }
        } }
      const g = gap(n), drop = (1 - sm(0.45, 0.92, f)) * 7; if (f > 0.45 && drop < 6.6) { cell(g, 4 + drop, pc(n)); for (const i of [g - 1, g, g + 1]) cell(i, 5 + drop, pc(n)); }
      box(A, [0, -0.4, 0], [9.4, 0.8, 3.2], p.ink);
      const up = 5.0 + sm(0, 0.16, f) * (1 - sm(0.28, 0.5, f)) * 2.2;
      human(A, { pos: [-6.4, 0], face: [1, 0], k: 0.82, torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, lh: [-5.3, up, 0.5], rh: [-5.3, up, -0.5], dark: p.ink });
      agent(A, [6.3, 0], { w: 2.2, h: 2.9, t: cyc, base: p.ink });
      return { S: A, b: [-7.6, 0, -1.7, 7.8, 10.4, 1.7] };
    },
    // песочные часы: время ручной работы уходит кубиками, потом часы переворачиваются. o.stage 0…1 – сколько уже высыпалось
    chasy(t, p, o) {
      const A = [], one = o.stage != null, fl = one || t < 0.84 ? 1 : Math.max(0.06, Math.abs(Math.cos(((t - 0.84) / 0.16) * Math.PI))), s = one ? clamp(o.stage) : clamp(t / 0.8), K = (v) => Math.cbrt(clamp(v, 0.001, 1)), Yc = 5.2, yy = (y) => Yc + (y - Yc) * fl;
      box(A, [0, yy(0.25), 0], [5.6, Math.max(0.2, 0.5 * fl), 5.6], p.ink); box(A, [0, yy(10.15), 0], [5.6, Math.max(0.2, 0.5 * fl), 5.6], p.ink);
      for (const [x, z] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) seg(A, [x, yy(0.5), z], [x, yy(9.9), z], 0.13, p.grey);
      box(A, [0, yy(5.2), 0], [1.1, Math.max(0.2, 0.36 * fl), 1.1], p.blue);
      const r = 1 - s, ht = 4.3 * K(r), hb = 3.9 * K(s);
      if (r > 0.004) pyr(A, [0, yy(5.5 + ht), 0], [4.6 * K(r), -Math.max(0.2, ht * fl), 4.6 * K(r)], p.white);
      if (s > 0.004) pyr(A, [0, yy(0.5), 0], [4.8 * K(s), Math.max(0.2, hb * fl), 4.8 * K(s)], p.white);
      if (fl === 1 && s > 0.004 && r > 0.004) for (let i = 0; i < 5; i++) box(A, [0, lerp(5.0, 0.6 + hb, fr(t * 10 + i / 5)), 0], [0.3, 0.3, 0.3], p.blue);
      human(A, { sit: 1, pos: [4.4, -4.4], face: [0, 1], torso: p.teal, pants: p.ink, skin: p.light, hair: p.ink, chair: p.ink, dark: p.ink });
      return { S: A, b: [-3.3, 0, -5.6, 5.6, 10.6, 3.3] };
    },
    // йорик: человек держит череп старого процесса на вытянутой руке, череп щёлкает челюстью, агент смотрит
    yorik(t, p, o) {
      const A = [], nod = Math.sin(t * TAU * 2) * 0.1, c = [2.1, 7.0 + nod, 0.5], jaw = 0.5 * Math.max(0, Math.sin(t * TAU * 2)) * (0.5 + 0.5 * Math.sin(t * TAU * 12));
      human(A, { pos: [-1.5, 0.6], face: [1, 0], torso: p.teal, pants: p.ink, skin: p.light, hair: p.ink, lh: [c[0] - 0.05, c[1] - 1.72, c[2] + 0.1], rh: [-0.6, 4.5, -0.1], dark: p.ink });
      skull(A, c, 0.4, 1.15 + (o.px != null ? -o.px * 0.7 : Math.sin(t * TAU) * 0.45), p, jaw);
      agent(A, [5.0, -1.0], { w: 1.9, h: 2.4, t: t * 2, base: p.ink });
      return { S: A, b: [-3.2, 0, -2.4, 6.4, 8.8, 2.4] };
    },
    // почта: письма сыплются на стол, человек поднял руки, агент забирает пачку за пачкой
    pochta(t, p) {
      const A = [], wave = Math.sin(t * TAU * 4) * 0.3;
      box(A, [0, 3.9, 0], [5.6, 0.4, 3.4], p.grey); for (const [x, z] of [[-2.4, -1.3], [2.4, -1.3], [-2.4, 1.3], [2.4, 1.3]]) cyl(A, [x, 1.85, z], [0.35, 3.7, 0.35], p.ink);
      for (let i = 0; i < 10; i++) box(A, [-0.2 + (rnd(i) - 0.5) * 2.2, 4.25 + i * 0.2, (rnd(i + 5) - 0.5) * 1.5], [1.5, 0.16, 1.0], i % 3 ? p.white : p.ice);
      for (let i = 0; i < 8; i++) { const s = fr(t * 2 + i / 8), k = 1 - s * 0.55; box(A, [-0.2 + (rnd(i + 20) - 0.5) * 5 * k, lerp(13.5, 6.3, s * s), (rnd(i + 30) - 0.5) * 3 * k], [1.4, 0.16, 0.95], i % 2 ? p.white : p.ice); }
      for (let i = 0; i < 3; i++) { const s = fr(t * 2 + i / 3); box(A, [lerp(0.6, 6.3, s), 6.3 + Math.sin(s * Math.PI) * 2.6 - s * 2.6, 0], [1.3, 0.18, 0.9], p.blue); }
      agent(A, [6.9, 0], { w: 2.8, h: 3.6, t: t * 2, eye: false, base: p.ink });
      human(A, { sit: 1, pos: [-4.6, 0], face: [1, 0], torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, chair: p.ink, lh: [-3.3, 7.9 + wave, 1.1], rh: [-3.3, 7.9 - wave, -1.1], dark: p.ink });
      return { S: A, b: [-6.4, 0, -2.3, 8.6, 12.6, 2.3] };
    },
    // жонглёр: пять задач в воздухе, среди них затесался агент; две уже на полу
    zhongler(t, p) {
      const A = [], N = 5, L = [-0.707, 0.707], hb = Math.sin(t * TAU * 10) * 0.22;
      for (let i = 0; i < N; i++) { const a = (t * 2 + i / N) * TAU, X = Math.sin(a) * 2.7, Y = 8.3 + Math.sin(2 * a) * 1.5, q = [L[0] * X, Y, L[1] * X]; if (i === 0) pyr(A, [q[0], q[1] - 0.45, q[2]], [0.95, 1.05, 0.95], p.teal); else box(A, q, [0.72, 0.72, 0.72], [p.white, p.blue, p.ice, p.pale][i - 1]); }
      human(A, { pos: [0, 0], face: [0.707, 0.707], torso: p.light, pants: p.ink, skin: p.grey, hair: p.ink, lh: [L[0] * 2.1, 6.5 + hb, L[1] * 2.1], rh: [-L[0] * 2.1, 6.5 - hb, -L[1] * 2.1], dark: p.ink });
      box(A, [1.9, 0.36, 1.2], [0.72, 0.72, 0.72], p.white); box(A, [2.5, 0.36, -0.2], [0.72, 0.72, 0.72], p.blue);
      box(A, [0, -0.2, 0], [7, 0.4, 5], p.grey);
      return { S: A, b: [-3.3, 0, -3.3, 3.3, 10.6, 3.3] };
    },
    // домино согласований: человек толкнул первую плиту, волна дошла до агента, он удержал; плиты встают обратно
    domino(t, p) {
      const A = [], N = 7, D = 1.55, Hh = 3.8, back = sm(0.8, 1, t), x1 = -5.2;
      for (let i = 0; i < N; i++) { const x0 = x1 + i * D, th = sm(0.1 + i * 0.085, 0.27 + i * 0.085, t) * (1 - back) * (i === N - 1 ? 0.52 : 1.06), c = i === 0 ? p.blue : i % 2 ? p.white : p.light;
        for (let z = -0.9; z < 0.95; z += 0.2) seg(A, [x0, 0.3, z], [x0 + Math.sin(th) * Hh, 0.3 + Math.cos(th) * Hh, z], 0.19, c); }
      const push = sm(0.02, 0.12, t) * (1 - sm(0.2, 0.4, t)) * 0.9;
      human(A, { pos: [-7.5, 0], face: [1, 0], k: 0.8, torso: p.teal, pants: p.ink, skin: p.light, hair: p.ink, lh: [-6.3 + push, 3.6, 0.3], rh: [-6.3 + push, 3.6, -0.3], dark: p.ink });
      agent(A, [x1 + (N - 1) * D + 2.75, 0], { w: 2.8, h: 3.8, t: t * 2, base: p.ink });
      box(A, [0, -0.2, 0], [17.4, 0.4, 3.2], p.grey);
      return { S: A, b: [-8.6, 0, -1.6, 8.6, 6.8, 1.6] };
    },
  };

  // ── плоские рисунки ──
  function glyph(ctx, role, x, y, r, c, lw = 1.6) {
    ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.fillStyle = c;
    if (role === 'human') { ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, TAU); ctx.fill(); }
    else if (role === 'agent') { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.95, y + r * 0.78); ctx.lineTo(x - r * 0.95, y + r * 0.78); ctx.closePath(); ctx.stroke(); }
    else ctx.strokeRect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
  }
  const roleC = (role, tone) => (tone === 'paper' ? { human: PAL.ink, agent: PAL.teal, task: PAL.slate } : { human: PAL.white, agent: PAL.blue, task: tone === 'night' ? PAL.slate : PAL.ice })[role];
  let MASK = null;
  const ready = new Promise((ok) => {
    const im = new Image(); im.onload = () => {
      const N = 250, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 130) n++;
      const lumMode = n > N * N * 0.9, on = (x, y) => { if (x < 0 || y < 0 || x >= N || y >= N) return false; const i = (y * N + x) * 4; return lumMode ? d[i] + d[i + 1] + d[i + 2] < 380 : d[i + 3] > 130; };
      let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (on(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      MASK = { on, x0, x1, y0, y1, N }; ok();
    }; im.onerror = () => ok(); im.src = (window.AINART_BASE || '') + 'assets/aim-logo.png';
  });
  const FACE = {}, OBL = {}, OSK = {};
  // указатель раздвигает частицы: точка уходит от него по радиусу, a – сила 0…1
  const away = (x, y, o, R, q = 0.6) => { if (o.mx == null) return [x, y, 0]; const dx = x - o.mx, dy = y - o.my, d = Math.hypot(dx, dy); if (d > R) return [x, y, 0]; const a = 1 - d / R, m = (a * a * R * q) / (d || 1); return [x + dx * m, y + dy * m, a]; };
  function oblData(W, H, seed) {
    const key = seed + '|' + Math.round(W) + '|' + Math.round(H); if (OBL[key]) return OBL[key];
    const blobs = [[0.2, 0.58, 0.2, 0.19], [0.42, 0.4, 0.26, 0.25], [0.67, 0.5, 0.24, 0.23], [0.5, 0.68, 0.36, 0.19], [0.84, 0.64, 0.15, 0.15]];
    const cw = W * 0.54, ch = Math.min(H * 0.94, cw * 1.1), cx0 = W * 0.01, cy0 = (H - ch) / 2, dots = [], n = Math.round(clamp((cw * ch) / 110, 420, 1500));
    for (let i = 0; dots.length < n && i < n * 5; i++) { const u = rnd(i * 1.7 + seed), v = rnd(i * 3.9 + seed * 2 + 0.5); if (blobs.some(([a, b, rx, ry]) => ((u - a) / rx) ** 2 + ((v - b) / ry) ** 2 <= 1)) dots.push([cx0 + u * cw, cy0 + v * ch, rnd(i * 7.3 + 1)]); }
    const cols = W > H * 1.6 ? 4 : 3, rows = H > W * 0.95 ? 5 : 4, gx = (W * 0.37) / cols, gy = (H * 0.84) / rows, ns = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const s = rnd(i * 5.3 + j * 11.7 + seed + 40); ns.push(s < 0.1 ? null : { x: W * 0.61 + (i + 0.5 + (rnd(s * 3) - 0.5) * 0.45) * gx, y: H * 0.08 + (j + 0.5 + (rnd(s * 8) - 0.5) * 0.45) * gy, s, role: s < 0.38 ? 'human' : s < 0.66 ? 'agent' : 'task' }); }
    const E = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = ns[j * cols + i]; if (!a) continue; [[1, 0], [0, 1], [1, 1]].forEach(([dx, dy], q) => { const b = i + dx < cols && j + dy < rows ? ns[(j + dy) * cols + i + dx] : null; if (b && rnd(a.s * (q + 2) * 9) > (q === 2 ? 0.55 : 0.2)) E.push([a, b]); }); }
    const live = ns.filter(Boolean), flows = []; for (let i = 0; i < 44; i++) flows.push({ s: rnd(i * 2.3 + seed + 70), y0: cy0 + ch * (0.3 + rnd(i * 4.1 + 3) * 0.42), to: live[Math.floor(rnd(i + 9.5) * live.length)] });
    if (Object.keys(OBL).length > 16) for (const q in OBL) delete OBL[q];
    return (OBL[key] = { dots, ns: live, E, flows, x1: cx0 + cw * 0.9 });
  }
  function oskData() {
    if (OSK.d) return OSK.d;
    const g = 0.088, up = [], lo = [], eye = (x, y) => ((Math.abs(x) - 0.36) / 0.23) ** 2 + ((y + 0.1) / 0.25) ** 2 < 1, nose = (x, y) => y > 0.16 && y < 0.44 && Math.abs(x) < (y - 0.16) * 0.4;
    const inUp = (x, y) => ((x / 0.84) ** 2 + ((y + 0.3) / 0.8) ** 2 <= 1 || (y > 0.2 && y < 0.74 && Math.abs(x) < 0.6 - (y - 0.2) * 0.3)) && !eye(x, y) && !nose(x, y);
    const inLo = (x, y) => y > 0.82 && y < 1.2 && Math.abs(x) < 0.52 - (y - 0.82) * 0.5;
    let row = 0;
    for (let y = -1.12; y < 1.22; y += g, row++) { const teeth = (y > 0.58 && y < 0.74) || (y > 0.82 && y < 0.96); let col = 0;
      for (let x = -0.924 + (teeth ? 0 : (row % 2) * g * 0.5); x < 0.93; x += g, col++) {
        const s = rnd(x * 31.7 + y * 57.3 + 2);
        if (inUp(x, y)) { if (teeth && col % 2) continue; const edge = !inUp(x + g, y) || !inUp(x - g, y) || !inUp(x, y + g) || !inUp(x, y - g); up.push({ x, y, s, tooth: teeth, role: teeth || edge ? 'task' : s < 0.24 ? 'human' : s < 0.56 ? 'agent' : 'task' }); }
        else if (inLo(x, y)) { if (teeth && col % 2) continue; lo.push({ x, y, s, tooth: teeth, role: teeth ? 'task' : s < 0.35 ? 'agent' : 'task' }); }
      } }
    return (OSK.d = { up, lo, g });
  }
  function faceData(seed) {
    if (FACE[seed]) return FACE[seed];
    const m = MASK, dots = [], nodes = [], cxm = (m.x0 + m.x1) / 2, cym = (m.y0 + m.y1) / 2, hh = (m.y1 - m.y0) / 2, split = cxm + (m.x1 - m.x0) * 0.02;
    for (let y = m.y0; y <= m.y1; y += 1) for (let x = m.x0; x <= m.x1; x += 1) {
      if (!m.on(x, y)) continue; const s = rnd(x * 3.1 + y * 17.3 + seed), edge = !m.on(x - 3, y) || !m.on(x + 3, y) || !m.on(x, y - 3) || !m.on(x, y + 3);
      if (x < split) { if (s < 0.5) dots.push([(x - cxm + rnd(s * 9) - 0.5) / hh, (y - cym + rnd(s * 5) - 0.5) / hh, s]); }
      else if ((edge && x % 4 === 0 && y % 4 === 0) || (!edge && x % 7 === 0 && y % 7 === 0 && s < 0.8) ) nodes.push({ x: (x - cxm + (edge ? 0 : (rnd(s * 3) - 0.5) * 4)) / hh, y: (y - cym + (edge ? 0 : (rnd(s * 7) - 0.5) * 4)) / hh, s, edge, role: edge ? 'task' : s < 0.26 ? 'human' : s < 0.55 ? 'agent' : 'task' });
    }
    const edges = []; nodes.forEach((a, i) => { const near = nodes.map((b, j) => [j, (a.x - b.x) ** 2 + (a.y - b.y) ** 2]).filter((q) => q[0] !== i).sort((q, w) => q[1] - w[1]); (a.edge ? [near[3 + Math.floor(a.s * 9)]] : near.slice(0, 2).concat([near[6 + Math.floor(a.s * 14)]])).forEach((q) => { if (q && q[1] < 0.5) edges.push([i, q[0]]); }); });
    return (FACE[seed] = { dots, nodes, edges });
  }
  const FLAT = {
    // лицо-знак: слева облако точек (сырой контекст), справа знаки ролей и связи (собранная система)
    litso(ctx, X, Y, W, H, t, tone, o = {}) {
      if (!MASK) return; const F = faceData(7), sc = Math.min(W / 1.75, H / 2.12), cx = X + W / 2, cy = Y + H / 2, k = sc / 300, R = Math.min(W, H) * 0.24;
      const dc = tone === 'paper' ? [PAL.blue, PAL.slate, PAL.teal] : tone === 'night' ? [PAL.blue, PAL.slate, PAL.pale] : [PAL.blue, PAL.white, PAL.ice];
      for (const [x, y, s] of F.dots) { const w = Math.sin((t + s) * TAU), z = (s - 0.5) * 0.1 * w, sz = (1.6 + s * 2.6) * k * 2; ctx.globalAlpha = 0.5 + 0.45 * Math.sin((t * 2 + s * 7) * TAU) ** 2; ctx.fillStyle = dc[s < 0.16 ? 0 : s < 0.34 ? 1 : 2]; const [px, py] = away(cx + (x + z) * sc, cy + y * sc + w * 1.2 * k, o, R); ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz); }
      ctx.globalAlpha = tone === 'paper' ? 0.3 : 0.38; ctx.strokeStyle = tone === 'paper' ? PAL.slate : PAL.ice; ctx.lineWidth = Math.max(0.6, 0.8 * k); ctx.beginPath();
      for (const [a, b] of F.edges) { const p = F.nodes[a], q = F.nodes[b]; ctx.moveTo(cx + p.x * sc, cy + p.y * sc); ctx.lineTo(cx + q.x * sc, cy + q.y * sc); } ctx.stroke(); ctx.globalAlpha = 1;
      for (const n of F.nodes) { const nx = cx + n.x * sc, ny = cy + n.y * sc, r = (n.edge ? 5.2 : n.role === 'human' ? 6.4 : 5.6) * k * (1 + 0.14 * Math.sin((t + n.s) * TAU)) * (1 + away(nx, ny, o, R)[2] * 0.9); glyph(ctx, n.role, nx, ny, r, roleC(n.role, tone), Math.max(1.2, 1.7 * k)); }
      for (let i = 0; i < 14; i++) { const e = F.edges[Math.floor(rnd(i + 3) * F.edges.length)]; if (!e) continue; const p = F.nodes[e[0]], q = F.nodes[e[1]], f = fr(t * 2 + rnd(i)); ctx.fillStyle = tone === 'paper' ? PAL.teal : PAL.white; ctx.fillRect(cx + lerp(p.x, q.x, f) * sc - 3 * k, cy + lerp(p.y, q.y, f) * sc - 3 * k, 6 * k, 6 * k); }
    },
    // сеть ролей: агенты ходят по связям, берут задачу и несут человеку
    set(ctx, X, Y, W, H, t, tone, o) {
      const cols = 6, rows = Math.max(3, Math.round((cols * H) / W)), ns = [], seed = o.seed || 3, gx = W / cols, gy = H / rows, k = Math.min(gx, gy) / 150;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const s = rnd(i * 5.3 + j * 11.7 + seed); if (s < 0.14) { ns.push(null); continue; } ns.push({ x: X + (i + 0.5 + (rnd(s * 3) - 0.5) * 0.5) * gx, y: Y + (j + 0.5 + (rnd(s * 8) - 0.5) * 0.5) * gy, s, role: s < 0.36 ? 'human' : s < 0.62 ? 'agent' : 'task' }); }
      const E = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = ns[j * cols + i]; if (!a) continue; [[1, 0], [0, 1], [1, 1]].forEach(([dx, dy], q) => { const b = i + dx < cols && j + dy < rows ? ns[(j + dy) * cols + i + dx] : null; if (b && rnd(a.s * (q + 2) * 9) > (q === 2 ? 0.6 : 0.25)) E.push([a, b]); }); }
      ctx.strokeStyle = tone === 'paper' ? PAL.slate : PAL.ice; ctx.globalAlpha = 0.6; ctx.lineWidth = Math.max(2, 3.2 * k); ctx.beginPath(); for (const [a, b] of E) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); } ctx.stroke(); ctx.globalAlpha = 1;
      for (const n of ns) if (n) glyph(ctx, n.role, n.x, n.y, (n.role === 'task' ? 23 : 26) * k * (1 + 0.1 * Math.sin((t + n.s) * TAU)) * (1 + away(n.x, n.y, o, Math.min(W, H) * 0.3)[2] * 0.45), roleC(n.role, tone), Math.max(2.4, 4.6 * k));
      E.forEach(([a, b], i) => { if (i % 3) return; const f = sm(0.1, 0.9, fr(t + rnd(i))), x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f), r = 10 * k; ctx.fillStyle = tone === 'paper' ? PAL.teal : PAL.blue; ctx.fillRect(x - r, y - r, r * 2, r * 2); });
    },
    // маршрут: нить процесса со станциями, точка идёт сверху вниз
    marshrut(ctx, X, Y, W, H, t, tone, o) {
      const n = o.n || 6, at = (v) => [X + W * 0.5 + Math.sin(v * 5.2 + 0.6) * W * 0.3 * (0.5 + 0.5 * Math.sin(v * 2.1)), Y + H * (0.04 + v * 0.92)], k = Math.min(W, H) / 520, line = tone === 'paper' ? PAL.slate : PAL.ice;
      ctx.strokeStyle = line; ctx.lineWidth = 5 * k; ctx.globalAlpha = 0.75; ctx.beginPath(); for (let i = 0; i <= 160; i++) { const [x, y] = at(i / 160); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.globalAlpha = 1;
      for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, [x, y] = at(v), role = ['task', 'agent', 'agent', 'human', 'task', 'agent'][i % 6], hot = Math.abs(fr(t) - v) < 0.5 / n; ctx.fillStyle = tone === 'paper' ? '#ffffff' : tone === 'night' ? PAL.night : PAL.slate; ctx.beginPath(); ctx.arc(x, y, 36 * k, 0, TAU); ctx.fill(); glyph(ctx, role, x, y, (hot ? 31 : 23) * k, roleC(role, tone), (hot ? 6 : 4.2) * k); }
      const [x, y] = at(fr(t)); ctx.fillStyle = tone === 'paper' ? PAL.ink : PAL.white; ctx.fillRect(x - 14 * k, y - 14 * k, 28 * k, 28 * k);
    },
    // облако: слева сырой контекст россыпью частиц, справа собранная система знаков и связей; частицы потоком уходят из облака к знакам
    oblako(ctx, X, Y, W, H, t, tone, o) {
      const D = oblData(W, H, o.seed || 3), k = Math.min(W, H) / 520, R = Math.min(W, H) * 0.26, paper = tone === 'paper', oo = o.mx == null ? o : { mx: o.mx - X, my: o.my - Y };
      const dc = paper ? [PAL.blue, PAL.slate, PAL.teal] : tone === 'night' ? [PAL.blue, PAL.slate, PAL.pale] : [PAL.blue, PAL.white, PAL.ice];
      for (const [x, y, s] of D.dots) { const w = Math.sin((t + s) * TAU), [px, py] = away(x + w * 7 * k, y + Math.cos((t * 2 + s * 3) * TAU) * 5 * k, oo, R), sz = (2 + s * 3.4) * k * 1.7; ctx.globalAlpha = 0.42 + 0.52 * Math.sin((t * 2 + s * 7) * TAU) ** 2; ctx.fillStyle = dc[s < 0.16 ? 0 : s < 0.36 ? 1 : 2]; ctx.fillRect(X + px - sz / 2, Y + py - sz / 2, sz, sz); }
      ctx.strokeStyle = paper ? PAL.slate : PAL.ice; ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(1.4, 2.6 * k); ctx.beginPath(); for (const [a, b] of D.E) { ctx.moveTo(X + a.x, Y + a.y); ctx.lineTo(X + b.x, Y + b.y); } ctx.stroke();
      ctx.fillStyle = paper ? PAL.teal : PAL.blue;
      for (const fl of D.flows) for (let j = 0; j < 4; j++) {
        const f = fr(t * 2 + fl.s - j * 0.016), e = sm(0, 1, f), q = 1 - e, ax = D.x1, ay = fl.y0, bx = fl.to.x, by = fl.to.y, mx = lerp(ax, bx, 0.5);
        const x = q * q * q * ax + 3 * q * q * e * mx + 3 * q * e * e * mx + e * e * e * bx, y = q * q * q * ay + 3 * q * q * e * ay + 3 * q * e * e * by + e * e * e * by, [px, py] = away(x, y, oo, R, 0.35), sz = (5 - j) * 1.7 * k * (0.6 + e * 0.6);
        ctx.globalAlpha = (1 - j * 0.22) * sm(0, 0.1, f) * (1 - sm(0.9, 1, f)); ctx.fillRect(X + px - sz / 2, Y + py - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
      for (const n of D.ns) glyph(ctx, n.role, X + n.x, Y + n.y, (n.role === 'task' ? 19 : 22) * k * (1 + 0.1 * Math.sin((t + n.s) * TAU)) * (1 + away(n.x, n.y, oo, R)[2] * 0.5), roleC(n.role, tone), Math.max(2, 4 * k));
      D.E.forEach(([a, b], i) => { if (i % 3) return; const f = sm(0.1, 0.9, fr(t + rnd(i))), r = 7 * k; ctx.fillStyle = paper ? PAL.ink : PAL.white; ctx.fillRect(X + lerp(a.x, b.x, f) - r, Y + lerp(a.y, b.y, f) - r, r * 2, r * 2); });
    },
    // оскал: череп из знаков ролей, челюсть стучит от смеха, зрачки следят за указателем (без него катаются в разные стороны)
    oskal(ctx, X, Y, W, H, t, tone, o) {
      const D = oskData(), sc = Math.min(W / 1.95, H / 2.66), cx = X + W / 2, cy = Y + H / 2 - 0.1 * sc, k = sc / 300, paper = tone === 'paper', R = Math.min(W, H) * 0.22;
      const jaw = 0.12 * Math.sqrt(Math.max(0, Math.sin(t * TAU * 2))) * (0.5 + 0.5 * Math.sin(t * TAU * 18)), bone = paper ? PAL.ink : PAL.white, lw = Math.max(1.1, 1.9 * k);
      const put = (n, dy) => { const [x, y, a] = away(cx + n.x * sc, cy + (n.y + dy) * sc, o, R, 0.45), r = D.g * sc * (n.tooth ? 0.42 : 0.3) * (1 + 0.14 * Math.sin((t + n.s) * TAU)) * (1 + a * 0.6); glyph(ctx, n.role, x, y, r, n.tooth ? bone : roleC(n.role, tone), n.tooth ? lw * 1.3 : lw); };
      ctx.globalAlpha = 0.28; ctx.strokeStyle = paper ? PAL.slate : PAL.ice; ctx.lineWidth = Math.max(0.7, 1 * k); ctx.beginPath();
      D.up.forEach((n, i) => { const m = D.up[i + 1]; if (m && m.y === n.y && m.x - n.x < D.g * 1.2) { ctx.moveTo(cx + n.x * sc, cy + n.y * sc); ctx.lineTo(cx + m.x * sc, cy + m.y * sc); } }); ctx.stroke(); ctx.globalAlpha = 1;
      for (const n of D.up) put(n, 0); for (const n of D.lo) put(n, jaw);
      for (const sd of [-1, 1]) { const ex = cx + sd * 0.36 * sc, ey = cy - 0.1 * sc, r = 0.085 * sc; let dx, dy; if (o.mx != null) { const vx = o.mx - ex, vy = o.my - ey, d = Math.hypot(vx, vy) || 1, q = Math.min(1, d / (sc * 0.5)); dx = (vx / d) * q; dy = (vy / d) * q; } else { const a = t * TAU * 2 * sd; dx = Math.cos(a); dy = Math.sin(a); } ctx.fillStyle = paper ? PAL.teal : PAL.blue; ctx.fillRect(ex + dx * 0.1 * sc - r, ey + dy * 0.12 * sc - r, r * 2, r * 2); }
    },
  };

  const list = [
    ['stol', 'стол', 'четверо за столом, карточки идут по кругу от агента к людям', 'разбор, команда, встреча'],
    ['litso', 'лицо', 'лицо-знак: слева облако точек, справа знаки ролей и связи', 'знак, обложка, итог'],
    ['estafeta', 'эстафета', 'человек бросает кубики-задачи, агент принимает', 'передать работу агенту'],
    ['konveyer', 'конвейер', 'лента с развилкой: голубое агенту, белое человеку на проверку', 'кто проверяет результат'],
    ['lestnitsa', 'лестница', 'ступени уходят вниз, человек поднимается, на пройденных стоят агенты', 'стадии, шаги, рост'],
    ['ochered', 'очередь', 'очередь задач к одному столу', 'узкое горлышко'],
    ['stopki', 'стопки', 'три стопки: агенту, команде, себе', 'раздать работу'],
    ['bashnya', 'башня', 'башня растёт: блок ставит агент, блок несёт человек', 'стройка, запуск, три недели'],
    ['dirizhabl', 'дирижабль', 'воздушный корабль плывёт над кварталами', 'компания, курс, конференция'],
    ['cherep', 'череп', 'воксельный череп, правая половина рассыпается в частицы', 'старый процесс, ручная работа'],
    ['kvartal', 'кварталы', 'блоки-отделы, по ним проходит волна перехода', 'перестройка компании'],
    ['sborka', 'сборка', 'блоки слетаются из россыпи в куб', 'из хаоса в систему'],
    ['chislo', 'цифра', 'число из кубиков, по цифрам идёт волна', 'цифра кейса'],
    ['set', 'сеть', 'агенты ходят по связям между людьми и задачами', 'роли, связи, контекст'],
    ['marshrut', 'маршрут', 'нить процесса со станциями ролей', 'программа, шаги'],
    ['oblako', 'облако', 'слева россыпь сырого контекста, справа система знаков, частицы перетекают', 'контекст в систему, вход в тему'],
    ['oskal', 'оскал', 'череп из знаков ролей: стучит челюстью и следит зрачками за указателем', 'старый процесс, который смеётся последним'],
    ['podyom', 'подъём', 'люди идут по лестнице к двери, на каждой ступени агент', 'стадии зрелости, путь, история по шагам'],
    ['sizif', 'сизиф', 'человек катит камень в гору, агент ждёт наверху', 'ручная работа по кругу'],
    ['tetris', 'тетрис', 'человек закидывает задачи рядами, агент ставит недостающую фигуру', 'закрыть хвосты, разгрести бэклог'],
    ['chasy', 'часы', 'песочные часы: время уходит кубиками и переворачивается', 'часы ручной работы, дедлайн'],
    ['yorik', 'йорик', 'человек держит череп старого процесса, череп щёлкает челюстью', 'прощание с ручным отчётом'],
    ['pochta', 'почта', 'письма сыплются на стол, агент забирает пачку за пачкой', 'входящие, поддержка, почта'],
    ['zhongler', 'жонглёр', 'пять задач в воздухе, среди них затесался агент', 'всё на одном человеке'],
    ['domino', 'домино', 'плиты согласований падают по цепочке, агент удержал последнюю', 'согласования, цепочка, риск'],
  ].map(([key, ru, what, when]) => ({ key, ru, what, when, flat: !!FLAT[key] }));

  // o: seed, text, half, stage (0…1 – шаг истории), mode ('' | wire | dots | signs), mx/my (указатель в пикселях холста), hold (стоп по клику)
  function draw(ctx, key, X, Y, W, H, t, tone, o = {}) {
    t = fr(t); tone = tone || 'slate'; ctx.save();
    const ptr = o.mx != null && o.my != null;
    if (FLAT[key]) FLAT[key](ctx, X, Y, W, H, t, tone, ptr ? o : { ...o, mx: null });
    else if (SC[key]) {
      const sc = SC[key](t, P4(tone), ptr ? { ...o, px: clamp((o.mx - X - W / 2) / (W / 2), -1, 1), py: clamp((o.my - Y - H / 2) / (H / 2), -1, 1) } : o), R = Math.min(W, H) * 0.2, id = (v) => rnd(v[0] * 3.3 + v[1] * 7.7 + v[2] * 13.1);
      // половина сцены в частицы: кубики справа от оси разлетаются квадратами, дальше от оси – сильнее
      const hfx = sc.half || o.half ? (v, sx, sy, u, wx, wy, wz) => { const d = (wx - wz) * C; if (d < 0.15) return null; const s = id(v), a = clamp(d / 2.6), w = Math.sin((t + s) * TAU); if (s > 1 - a * 0.55) return [0, 0, 0, 0]; return [sx + (a * a * 46 + w * 5 * a) * (0.4 + s) * (u / 60), sy + (s - 0.5) * a * 52 * (u / 60) + w * 3, 0.5 + s * 0.6, 0.95 - a * 0.45, s < 0.2 ? PAL.blue : s < 0.42 ? (tone === 'paper' ? PAL.slate : PAL.ice) : null]; } : null;
      // указатель: кубики рядом с ним рассыпаются в частицы и расходятся по радиусу
      const pfx = ptr ? (v, sx, sy) => { const dx = sx - o.mx, dy = sy - o.my, d = Math.hypot(dx, dy); if (d > R) return null; const s = id(v), a = 1 - d / R, m = (a * a * R * (0.3 + s * 0.6)) / (d || 1), w = Math.sin((t * 3 + s) * TAU) * 2.5 * a; return [sx + dx * m + w, sy + dy * m - w, 0.45 + s * 0.5, 1 - a * 0.3, s < 0.22 ? PAL.blue : null]; } : null;
      paint(ctx, sc, X, Y, W, H, hfx && pfx ? (...q) => hfx(...q) || pfx(...q) : hfx || pfx, o.mode, tone);
    }
    ctx.restore();
  }
  // живой холст: петля, указатель раздвигает частицы, клик (или пробел) останавливает и запускает, вне экрана не рисуется.
  // AINART.mount(canvas, 'oblako', { tone, mode, dur, pad, o }) → { state, set(k, v), stop() }
  function mount(cv, key, opt = {}) {
    const g = cv.getContext('2d'), dur = opt.dur || 6, still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), rec = list.find((x) => x.key === key);
    const st = { key, tone: opt.tone || 'slate', mode: opt.mode || '', hold: !!opt.hold, acc: (opt.pose ?? (still ? 0.3 : 0)) * dur, mx: null, my: null, vis: true, raf: 0, last: 0, dead: false };
    const render = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(opt.dpr || 2, window.devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const pad = (opt.pad || 0) * d; g.clearRect(0, 0, w, h);
      draw(g, st.key, pad, pad, w - pad * 2, h - pad * 2, st.acc / dur, st.tone, { seed: 3, ...(opt.o || {}), mode: st.mode, mx: st.mx, my: st.my, hold: st.hold });
      if (st.hold && opt.badge !== false) { const q = 13 * d, ink = st.tone === 'paper' ? PAL.ink : PAL.white; g.fillStyle = ink; g.fillRect(q, q, q * 0.34, q * 1.1); g.fillRect(q * 1.62, q, q * 0.34, q * 1.1); g.font = `600 ${q}px "JetBrains Mono", ui-monospace, monospace`; g.textBaseline = 'middle'; g.fillText('стоп · клик запускает', q * 2.6, q * 1.58); }
    };
    const tick = (now) => { st.raf = 0; if (st.dead) return; const dt = st.last ? Math.min(0.1, (now - st.last) / 1000) : 0; st.last = now; if (!st.hold && !still) st.acc += dt; render(); if (st.vis && !((still || st.hold) && st.mx == null)) st.raf = requestAnimationFrame(tick); };
    const kick = () => { if (!st.raf && !st.dead) { st.last = 0; st.raf = requestAnimationFrame(tick); } };
    const pos = (e) => { const r = cv.getBoundingClientRect(); st.mx = ((e.clientX - r.left) / r.width) * cv.width; st.my = ((e.clientY - r.top) / r.height) * cv.height; kick(); };
    const toggle = () => { st.hold = !st.hold; cv.setAttribute('aria-pressed', String(st.hold)); if (opt.onhold) opt.onhold(st.hold); kick(); };
    cv.addEventListener('pointermove', pos); cv.addEventListener('pointerdown', pos); cv.addEventListener('pointerleave', () => { st.mx = st.my = null; kick(); });
    cv.addEventListener('click', toggle); cv.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
    cv.tabIndex = 0; cv.setAttribute('role', 'button'); cv.setAttribute('aria-pressed', String(st.hold)); cv.setAttribute('aria-label', (rec ? rec.ru + ': ' + rec.what : key) + '. клик или пробел останавливает и запускает движение'); cv.style.cursor = 'pointer'; cv.style.touchAction = 'pan-y';
    let io = null; if ('IntersectionObserver' in window) { io = new IntersectionObserver((es) => es.forEach((e) => { st.vis = e.isIntersecting; if (st.vis) kick(); }), { rootMargin: '120px' }); io.observe(cv); }
    ready.then(kick);
    return { state: st, set: (k, v) => { st[k] = v; kick(); }, stop: () => { st.dead = true; cancelAnimationFrame(st.raf); if (io) io.disconnect(); } };
  }
  window.AINART = { draw, mount, list, ready, PAL, glyph, roleC };
})();
