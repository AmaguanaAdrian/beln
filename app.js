/* Mi negrita — Rosa generativa 3D y carrusel de recuerdos. */
(() => {
  'use strict';

  const MEMORIES = [
    {
      src: 'fotos/recuerdo-1.jpg',
      thumb: 'fotos/thumb-recuerdo-1.jpg',
      label: 'Recuerdo I',
      caption: '«Un instante contigo basta para iluminar toda mi noche.»'
    },
    {
      src: 'fotos/recuerdo-2.jpg',
      thumb: 'fotos/thumb-recuerdo-2.jpg',
      label: 'Recuerdo II',
      caption: '«Tu sonrisa es el lugar donde siempre encuentro calma.»'
    },
    {
      src: 'fotos/recuerdo-3.jpg',
      thumb: 'fotos/thumb-recuerdo-3.jpg',
      label: 'Recuerdo III',
      caption: '«Incluso sin palabras, tu mirada lo dice todo.»'
    },
    {
      src: 'fotos/recuerdo-4.jpg',
      thumb: 'fotos/thumb-recuerdo-4.jpg',
      label: 'Recuerdo IV',
      caption: '«Cualquier paisaje se vuelve mágico si estás a mi lado.»'
    },
    {
      src: 'fotos/recuerdo-5.jpg',
      thumb: 'fotos/thumb-recuerdo-5.jpg',
      label: 'Recuerdo V',
      caption: '«Donde estés tú, ahí siempre vuelve mi pensamiento.»'
    },
    {
      src: 'fotos/recuerdo-6.jpg',
      thumb: 'fotos/thumb-recuerdo-6.jpg',
      label: 'Recuerdo VI',
      caption: '«En cada silencio, te llevo conmigo, mi negrita.»'
    }
  ];


  const PALETTES = {
    neonRose: {
      accent: '#fb2c6d', nebula: '136,14,62,0.22',
      petals: ['#54031c', '#82062d', '#b30b42', '#df1659', '#f82c74', '#ff4f93', '#ff77b1', '#ffa4cc', '#ffd1e6', '#fff2f8'],
      stem: ['#053b2c', '#0d6e52', '#17a97e', '#6bf7cb'],
      embers: ['#ff669e', '#ffb3d1', '#ffd9a0', '#ffffff']
    },
    violet: {
      accent: '#f032e6', nebula: '98,20,148,0.24',
      petals: ['#2e065c', '#5b0ca3', '#8c17d9', '#c81be8', '#f029b8', '#ff4599', '#ff79c6', '#8ce9ff', '#38ecff', '#e8ffff'],
      stem: ['#05381b', '#0a7a38', '#15d160', '#8cffb3'],
      embers: ['#38ecff', '#f029b8', '#b967ff', '#ffffff']
    },
    golden: {
      accent: '#f59e0b', nebula: '130,74,12,0.22',
      petals: ['#4a1803', '#7a2c05', '#ad4606', '#d96d08', '#f59514', '#ffb42e', '#ffcf5c', '#ffe494', '#fff3c4', '#ffffff'],
      stem: ['#2b2e0c', '#545c17', '#8a9427', '#d8de6c'],
      embers: ['#ffb732', '#ffe082', '#ff8a4c', '#ffffff']
    },
    sapphire: {
      accent: '#38bdf8', nebula: '18,66,148,0.24',
      petals: ['#091347', '#10297d', '#1945b8', '#2468eb', '#3390ff', '#4ab8ff', '#78d8ff', '#a8ecff', '#d9f8ff', '#ffffff'],
      stem: ['#06313d', '#0c5c6e', '#1497ad', '#6ef0ff'],
      embers: ['#38bdf8', '#a5f3fc', '#818cf8', '#ffffff']
    },
    aurora: {
      accent: '#a855f7', nebula: '62,42,136,0.24',
      petals: ['#ff3377', '#ff6b3d', '#ffd23f', '#52f295', '#1ce8d5', '#29a8ff', '#6c5ce7', '#c43dff', '#ff47c2', '#ffe6ff'],
      stem: ['#06423d', '#0f7d72', '#26cfa9', '#99ffea'],
      embers: ['#52f295', '#29a8ff', '#ff47c2', '#ffffff']
    }
  };

  const SYMBOL_SETS = {
    code: Array.from('01{}<>/;=+*#'),
    math: Array.from('∑π∞λφ∂∫√Δ≈'),
    poetic: Array.from('♥✦✧·°❀*⋆'),
    spark: Array.from('✦·✧◦')
  };

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const goldenAngle = 2.399963229728653;
  const petalCount = 30;
  const pivotY = -12;
  const tau = Math.PI * 2;

  function seededRandom(seed) {
    return () => {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    palette: 'neonRose',
    symbols: 'code',
    dedication: 'Mi negrita',
    customDedication: false,
    caption: true,
    bloom: 0.88,
    speed: motionPreference.matches ? 0 : 0.45,
    glow: 1.15,
    paused: false,
    cinemaMode: false,
    fireflies: true,
    rotY: -0.28,
    rotX: 0.34,
    velX: 0,
    velY: 0,
    zoom: 1,
    targetZoom: 1,
    pointerX: 0,
    pointerY: 0,
    pointerEnergy: 0,
    time: 0,
    formation: 0,
    scatter: 0
  };

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d', { alpha: false });
  const atlasCanvas = document.createElement('canvas');
  const atlasCtx = atlasCanvas.getContext('2d');
  const cell = 48;
  let glyphCount = 0;
  let dedicationColumns = [];
  const rows = 18;

  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rebuildAtlas() {
    const palette = PALETTES[state.palette];
    const symbols = SYMBOL_SETS[state.symbols];
    const dedication = state.customDedication
      ? Array.from(state.dedication.trim()).filter((ch) => !/\s/u.test(ch)) : [];
    const glyphs = [...new Set([...symbols, ...dedication])];
    dedicationColumns = dedication.map((ch) => glyphs.indexOf(ch));
    glyphCount = glyphs.length;
    atlasCanvas.width = cell * glyphCount;
    atlasCanvas.height = cell * rows;
    const colors = [...palette.petals, ...palette.stem, ...palette.embers];

    colors.forEach((color, row) => {
      const [r, g, b] = rgb(color);
      const cy = row * cell + cell / 2;
      glyphs.forEach((glyph, col) => {
        const cx = col * cell + cell / 2;
        const isSpark = state.symbols === 'spark' && col < symbols.length;
        const halo = atlasCtx.createRadialGradient(cx, cy, 0.5, cx, cy, cell * 0.44);
        halo.addColorStop(0, 'rgba(' + [Math.min(r + 90, 255), Math.min(g + 90, 255), Math.min(b + 90, 255), isSpark ? 0.55 : 0.34] + ')');
        halo.addColorStop(0.32, 'rgba(' + [r, g, b, isSpark ? 0.34 : 0.21] + ')');
        halo.addColorStop(0.68, 'rgba(' + [r, g, b, 0.055] + ')');
        halo.addColorStop(1, 'rgba(' + [r, g, b, 0] + ')');
        atlasCtx.fillStyle = halo;
        atlasCtx.fillRect(col * cell, row * cell, cell, cell);

        atlasCtx.save();
        atlasCtx.textAlign = 'center';
        atlasCtx.textBaseline = 'middle';
        atlasCtx.font = state.symbols === 'code'
          ? '600 21px "JetBrains Mono", monospace'
          : '600 21px "Inter", "Segoe UI Symbol", sans-serif';
        atlasCtx.shadowColor = color;
        atlasCtx.shadowBlur = 9;
        atlasCtx.fillStyle = color;
        atlasCtx.fillText(glyph, cx, cy + 1);
        const mix = row >= 7 ? 0.65 : row >= 4 ? 0.38 : 0.2;
        atlasCtx.shadowBlur = 2;
        atlasCtx.fillStyle = 'rgb(' + [r, g, b].map((v) => Math.round(v + (255 - v) * mix)) + ')';
        atlasCtx.fillText(glyph, cx, cy + 1);
        atlasCtx.restore();
      });
    });

    const [r, g, b] = rgb(palette.accent);
    const root = document.documentElement.style;
    root.setProperty('--accent', palette.accent);
    root.setProperty('--accent-glow', 'rgba(' + [r, g, b, 0.45] + ')');
    root.setProperty('--accent-soft', 'rgba(' + [r, g, b, 0.22] + ')');
  }

  // Coordenadas del ejemplo en unidades de su cámara (distancia 455).
  function evaluatePetal(p) {
    const { petal, t, u, v } = p;
    const width = Math.pow(v, 0.48) * Math.pow(Math.sin(v * Math.PI), 0.42);
    const phi = petal * goldenAngle + u * width * (1.95 - 0.88 * t) * 0.5;
    const openness = 0.20 + 0.80 * state.bloom;
    const attach = 2.2 + 9.2 * Math.pow(t, 1.25);
    const spread = Math.pow(v, 0.72) * (13.5 + 65 * Math.pow(t, 1.12) * openness);
    const bowl = Math.sin(v * Math.PI) * (5.5 + 16.5 * Math.pow(t, 0.85)) * (1 - 0.52 * u * u);
    const lip = Math.max(0, (v - 0.58) / 0.42);
    const curl = lip * lip * (6.5 + 25 * t * openness) * (0.45 + 0.55 * Math.cos(u * Math.PI * 0.9));
    const ruffle = Math.sin(u * Math.PI * 2.5 + petal * 1.9) * Math.pow(v, 2.4) * (2 + 4.8 * t);
    const radius = attach + spread + bowl + curl + ruffle;
    const height = 74 + 38 * Math.sin(t * Math.PI * 0.82 + 0.18);
    const tilt = Math.min(1.24, 0.10 + 0.82 * Math.pow(t, 1.18) * state.bloom);
    const drop = lip * lip * (4.5 + 23 * t * openness) * (0.5 + 0.5 * Math.cos(u * Math.PI * 0.75));
    const peak = (1 - u * u) * 6.5 * Math.sin(v * Math.PI * 0.85);
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const ny = 0.25 + 0.55 * Math.sin(tilt) + lip * 0.35;
    const normalRadius = Math.sqrt(Math.max(0.01, 1 - ny * ny * 0.45));
    const normalLength = Math.hypot(normalRadius, ny);
    p.tx = radius * cos;
    p.ty = 26 - 17 * Math.pow(t, 1.2) + height * Math.sin(v * Math.PI * 0.54) * Math.cos(tilt) - drop + peak - pivotY;
    p.tz = radius * sin;
    p.nx = cos * normalRadius / normalLength;
    p.ny = ny / normalLength;
    p.nz = sin * normalRadius / normalLength;
  }

  function stemCenter(s) {
    return {
      x: Math.sin(s * Math.PI * 1.12) * 14 + s * 7,
      y: 8 - s * 192 - pivotY,
      z: Math.cos(s * Math.PI * 0.85) * 8 - 8
    };
  }

  let particles = [];
  function buildParticles(count, startDispersed = false) {
    const rand = seededRandom(137507);
    const next = [];
    const emberCount = Math.round(clamp(count * 0.055, 160, 280));
    const coreCount = Math.round(count * 0.032);
    const sepalCount = Math.round(count * 0.048);
    const stemCount = Math.round(count * 0.075);
    const leafCount = Math.round(count * 0.068);
    const petalBudget = count - emberCount - coreCount - sepalCount - stemCount - leafCount;
    function add(p) {
      const angle = rand() * tau;
      const radius = 130 + rand() * 260;
      const altitude = (rand() - 0.5) * 280;
      if (p.kind === 'petal') evaluatePetal(p);
      const dispersed = startDispersed && p.kind !== 'ember';
      p.x = dispersed ? Math.cos(angle) * radius : p.tx;
      p.y = dispersed ? altitude : p.ty;
      p.z = dispersed ? Math.sin(angle) * radius : p.tz;
      p.vx = dispersed ? -Math.sin(angle) * 34 : 0;
      p.vy = 0;
      p.vz = dispersed ? Math.cos(angle) * 34 : 0;
      p.phase = rand() * tau;
      p.shimmer = 1.4 + rand() * 2.4;
      p.seed = Math.floor(rand() * 120);
      p.delay ??= 0.4 + rand() * 0.4;
      p.order = next.length;
      next.push(p);
    }

    const weights = Array.from({ length: petalCount }, (_, i) => 0.52 + 0.95 * Math.pow(i / (petalCount - 1), 0.85));
    const weightSum = weights.reduce((sum, w) => sum + w, 0);
    let accumulated = 0;
    for (let petal = 0; petal < petalCount; petal++) {
      const t = petal / (petalCount - 1);
      const previous = Math.round(accumulated * petalBudget / weightSum);
      accumulated += weights[petal];
      const size = Math.round(accumulated * petalBudget / weightSum) - previous;
      for (let i = 0; i < size; i++) {
        const rim = rand() < 0.32;
        const side = rim && rand() >= 0.72;
        const u = side ? (rand() < 0.5 ? -1 : 1) * (0.86 + rand() * 0.14) : rand() * 2 - 1;
        const v = rim ? (side ? 0.25 + rand() * 0.75 : 0.84 + rand() * 0.16) : Math.pow(rand(), 0.72);
        add({
          kind: 'petal', petal, t, u, v, rim,
          color: clamp(t * 0.55 + v * 0.42 + (rim ? 0.18 : 0) - 0.08, 0, 0.999),
          size: rim ? 0.95 + rand() * 0.45 : 0.74 + rand() * 0.42,
          delay: t * 0.85 + v * 0.18,
          hasLetter: rim || (v > 0.42 && rand() < 0.58)
        });
      }
    }

    for (let i = 0; i < coreCount; i++) {
      const f = i / coreCount;
      const a = i * goldenAngle;
      const r = 1.5 + Math.sqrt(f) * 14;
      add({ kind: 'core', tx: r * Math.cos(a), ty: 57 + Math.sin(f * Math.PI) * 32 + (rand() - 0.5) * 12, tz: r * Math.sin(a),
        color: 0.75 + rand() * 0.24, size: 0.75 + rand() * 0.5, delay: rand() * 0.25 });
    }

    const receptacle = Math.round(sepalCount * 0.35);
    for (let i = 0; i < sepalCount; i++) {
      const v = rand();
      const calyx = i < receptacle;
      const a = calyx ? rand() * tau : ((i - receptacle) % 5) / 5 * tau + 0.35 + (rand() * 2 - 1) * (1 - v) * 0.34;
      const r = calyx ? 4.5 + Math.sin(v * Math.PI) * 9.5 : 10 + v * 36;
      const y = calyx ? 15 - v * 22 : 11 + Math.sin(v * Math.PI * 0.7) * 7 - v * v * 28;
      add({ kind: 'stem', tx: r * Math.cos(a), ty: y - pivotY, tz: r * Math.sin(a),
        nx: Math.cos(a), ny: calyx ? -0.2 : 0.5, nz: Math.sin(a), color: 0.25 + v * 0.55, size: 0.72 + rand() * 0.36 });
    }

    for (let i = 0; i < stemCount; i++) {
      const thorn = i < 48;
      const thornIndex = Math.floor(i / 8);
      const s = thorn ? 0.16 + thornIndex / 6 * 0.72 : rand();
      const d = (i % 8) / 7;
      const c = stemCenter(s);
      const a = thorn ? thornIndex * 2.15 + 0.6 : rand() * tau;
      const r = thorn ? 4 + d * 7.5 : 4.4 - s * 1.1;
      add({ kind: 'stem', tx: c.x + r * Math.cos(a), ty: c.y - (thorn ? d * d * 4.5 : 0), tz: c.z + r * Math.sin(a),
        nx: Math.cos(a), ny: 0, nz: Math.sin(a), color: thorn ? 0.65 + d * 0.34 : 0.18 + (1 - s) * 0.52 + Math.cos(a) * 0.15,
        size: 0.68 + rand() * 0.36, delay: 0.4 + s * 0.55 });
    }

    const leaves = [
      { s: 0.36, yaw: 0.42, roll: 0.28, length: 68, width: 27 },
      { s: 0.61, yaw: 3.48, roll: -0.32, length: 78, width: 31 }
    ];
    for (let i = 0; i < leafCount; i++) {
      const leaf = leaves[i % leaves.length];
      const c = stemCenter(leaf.s);
      const a = leaf.yaw;
      const edge = rand() < 0.38;
      const u = edge ? (rand() < 0.5 ? -1 : 1) * (0.9 + rand() * 0.1) : rand() * 2 - 1;
      const v = edge ? 0.08 + rand() * 0.92 : Math.pow(rand(), 0.85);
      const contour = Math.sin(Math.pow(v, 0.72) * Math.PI);
      const lx = 8 + v * leaf.length;
      const lz = u * contour * (1 + 0.11 * Math.abs(Math.sin(v * Math.PI * 8.5))) * leaf.width * 0.5;
      const ly = Math.sin(v * Math.PI * 0.75) * 14 - v * v * 22 + Math.abs(u) * 4.5 * contour;
      add({
        kind: 'stem', tx: c.x + lx * Math.cos(a) - lz * Math.sin(a), ty: c.y + ly + lz * Math.sin(leaf.roll) * 0.4,
        tz: c.z + lx * Math.sin(a) + lz * Math.cos(a), nx: -Math.sin(a) * 0.35, ny: 0.85, nz: Math.cos(a) * 0.35,
        color: 0.22 + v * 0.55 + (edge ? 0.22 : 0), size: edge ? 0.82 + rand() * 0.35 : 0.68 + rand() * 0.34,
        delay: 0.55 + leaf.s * 0.35 + v * 0.22
      });
    }

    for (let i = 0; i < emberCount; i++) {
      const a = rand() * tau;
      const r = 55 + rand() * 195;
      const y = (rand() - 0.5) * 340;
      add({ kind: 'ember', tx: r * Math.cos(a), ty: y, tz: r * Math.sin(a), angle: a, radius: r,
        orbit: (rand() < 0.5 ? -1 : 1) * (0.12 + rand() * 0.25), rise: 7 + rand() * 14, color: rand(), size: 0.65 + rand() * 0.75 });
    }

    particles = next;
    document.getElementById('particleBadge').textContent = formatCount(count);
  }

  const formatCount = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const starRandom = seededRandom(90210);
  const stars = Array.from({ length: 160 }, () => ({
    x: starRandom(), y: starRandom(), size: 0.6 + starRandom() * 1.6,
    alpha: 0.12 + starRandom() * 0.48, speed: 0.5 + starRandom() * 2.2, phase: starRandom() * tau,
    dx: (starRandom() - 0.5) * 0.002, dy: -0.0015 - starRandom() * 0.003
  }));

  function renderBackground(target, w, h) {
    const t = state.time;
    target.globalCompositeOperation = 'source-over';
    target.globalAlpha = 1;
    target.fillStyle = '#040308';
    target.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.48;
    const grad = target.createRadialGradient(cx, cy, 10, cx, cy, Math.max(11, Math.max(w, h) * 0.68));
    grad.addColorStop(0, 'rgba(' + PALETTES[state.palette].nebula + ')');
    grad.addColorStop(0.45, 'rgba(12, 8, 24, 0.14)');
    grad.addColorStop(1, 'rgba(4, 3, 8, 0)');
    target.fillStyle = grad;
    target.fillRect(0, 0, w, h);
    target.fillStyle = '#ebe6ff';

    for (const star of stars) {
      const x = (((star.x + t * star.dx) % 1 + 1) % 1) * w;
      const y = (((star.y + t * star.dy) % 1 + 1) % 1) * h;
      target.globalAlpha = star.alpha * (0.55 + 0.45 * Math.sin(t * star.speed + star.phase));
      target.beginPath();
      target.arc(x, y, star.size, 0, tau);
      target.fill();
    }

    target.globalAlpha = 1;
  }

  let viewW = 0;
  let viewH = 0;
  let dpr = 1;
  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function triggerRebloom() {
    if (state.paused) setPaused(false);
    state.scatter = 0.68;
    state.formation = 0;

    for (const p of particles) {
      const dx = p.x + (Math.random() - 0.5) * 18;
      const dy = p.y - 25 + (Math.random() - 0.5) * 18;
      const dz = p.z + (Math.random() - 0.5) * 18;
      const length = Math.hypot(dx, dy, dz) || 1;
      const burst = 140 + Math.random() * 240;
      p.vx = (dx * burst - dz * 95) / length;
      p.vy = dy * burst / length + (Math.random() - 0.35) * 90;
      p.vz = (dz * burst + dx * 95) / length;
    }

    sound.playSparkleChord();
  }

  function stepPhysics(dt) {
    state.time += dt;
    if (state.scatter > 0) state.scatter = Math.max(0, state.scatter - dt);
    else state.formation += dt;
    if (!isDragging) {
      const frame = Math.min(2, dt * 60);
      state.rotY += state.velY * frame - state.speed * 0.36 * dt;
      state.rotX = clamp(state.rotX + state.velX * frame, -1.18, 1.25);
      const inertia = Math.pow(0.015, dt);
      state.velY *= inertia;
      state.velX *= inertia;
    }
    state.zoom += (state.targetZoom - state.zoom) * Math.min(1, dt * 8);
    state.pointerEnergy *= Math.pow(0.012, dt);
    const t = state.time;
    const breathe = 1 + Math.sin(t * 1.35) * 0.018;
    const swayX = Math.sin(t * 0.85) * 3.2;
    const swayZ = Math.cos(t * 0.68) * 2.4;
    const damping = Math.pow(state.scatter ? 0.24 : 0.022, dt);
    const emberDamping = Math.pow(0.18, dt);

    for (const p of particles) {
      if (p.kind === 'ember') {
        p.angle += p.orbit * dt;
        p.ty += p.rise * dt;
        if (p.ty > 200) { p.ty = -195; p.y = -195; }
        const x = Math.cos(p.angle) * p.radius + Math.sin(t + p.phase) * 12;
        const z = Math.sin(p.angle) * p.radius + Math.cos(t * 0.8 + p.phase) * 12;
        p.vx = (p.vx + (x - p.x) * 2.2 * dt) * emberDamping;
        p.vy = (p.vy + (p.ty - p.y) * 2.2 * dt) * emberDamping;
        p.vz = (p.vz + (z - p.z) * 2.2 * dt) * emberDamping;
      } else {
        if (!state.scatter) {
          const ramp = clamp((state.formation - p.delay * 0.72) * 1.45, 0.04, 1);
          const height = clamp((p.ty + 180) / 310, 0, 1);
          const dx = p.tx * breathe + swayX * height * height - p.x;
          const dy = p.ty * breathe + Math.sin(t * 1.6 + p.phase) * 1.1 - p.y;
          const dz = p.tz * breathe + swayZ * height * height - p.z;
          const spring = 14.5 * ramp + 3;
          const swirl = dx * dx + dy * dy + dz * dz > 120 ? 2.6 * ramp : 0;
          p.vx += (dx * spring - dz * swirl) * dt;
          p.vy += dy * spring * dt;
          p.vz += (dz * spring + dx * swirl) * dt;
        }

        p.vx *= damping;
        p.vy *= damping;
        p.vz *= damping;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
  }

  const depthBins = new Int32Array(256);
  const nextInDepth = new Int32Array(6000);

  function render(target, w, h, cursor = true) {
    renderBackground(target, w, h);
    const t = state.time;
    const cosY = Math.cos(state.rotY);
    const sinY = Math.sin(state.rotY);
    const cosX = Math.cos(state.rotX);
    const sinX = Math.sin(state.rotX);
    const cx = w * 0.5;
    const cy = h * (h < 470 ? 0.43 : 0.46);
    const focal = 1.06 * Math.min(w * 1.28, h * (h < 470 ? 0.77 : 0.96));
    const distance = 455 / state.zoom;
    const baseGlyphs = SYMBOL_SETS[state.symbols].length;
    const aurora = state.palette === 'aurora';
    depthBins.fill(-1);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.kind === 'ember' && !state.fireflies) continue;
      const x = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y = p.y * cosX - z1 * sinX;
      const z = p.y * sinX + z1 * cosX;
      const depth = distance - z;
      if (depth < 35) continue;
      const scale = focal / depth;
      let sx = cx + x * scale;
      let sy = cy - y * scale;
      if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

      if (cursor && state.pointerEnergy > 0.02 && !isDragging) {
        const dx = sx - state.pointerX;
        const dy = sy - state.pointerY;
        const distanceToCursor = Math.hypot(dx, dy);
        if (distanceToCursor > 1 && distanceToCursor < 92) {
          const repulsion = (1 - distanceToCursor / 92) ** 2 * 22 * state.pointerEnergy / distanceToCursor;
          sx += dx * repulsion;
          sy += dy * repulsion;
        }
      }

      p.sx = sx;
      p.sy = sy;
      const depthFade = clamp((z + 220) / 360, 0.24, 1.05);
      const twinkle = 0.78 + 0.22 * Math.sin(t * p.shimmer + p.phase);
      const wave = 0.5 + 0.5 * Math.sin(t * 2.1 - (p.t || 0) * 5.2 + p.phase * 0.35);
      const ded = p.hasLetter && dedicationColumns.length > 0;
      const ambientGlyph = (p.seed + Math.floor((t + p.phase) * (0.24 + p.shimmer * 0.09))) % baseGlyphs;
      p.col = ded ? dedicationColumns[p.order % dedicationColumns.length] : ambientGlyph;

      if (p.kind === 'petal' || p.kind === 'stem') {
        const nx = p.nx * cosY - p.nz * sinY;
        const nz1 = p.nx * sinY + p.nz * cosY;
        const ny = p.ny * cosX - nz1 * sinX;
        const nz = p.ny * sinX + nz1 * cosX;
        const light = Math.max(0, nx * 0.44 + ny * 0.72 + nz * 0.54);
        if (p.kind === 'petal') {
          const rim = Math.pow(1 - clamp(Math.abs(nz), 0, 1), 1.65);
          const warmth = p.t < 0.32 ? (1 - p.t / 0.32) * 0.42 : 0;
          const energy = 0.24 + light * 0.48 + rim * 0.46 + warmth + wave * 0.16;
          const tone = aurora ? (p.t * 0.75 + p.v * 0.35 + t * 0.12 + p.petal * 0.03) % 1
            : clamp(p.color * 0.68 + energy * 0.38 - 0.12, 0, 0.999);
          p.row = Math.floor(tone * 10);
          p.opacity = clamp((0.18 + energy * 0.46) * depthFade * twinkle * state.glow * (p.rim ? 1.24 : 0.88) * (ded ? 1.26 : 1), 0.06, 0.96);
          p.drawSize = scale * p.size * (ded ? 15.5 : 13.8) * (0.88 + state.glow * 0.16);
        } else {
          p.row = 10 + Math.floor(clamp(p.color * 0.65 + light * 0.45, 0, 0.999) * 4);
          p.opacity = clamp((0.24 + light * 0.48) * depthFade * twinkle * state.glow, 0.08, 0.9);
          p.drawSize = scale * p.size * 12.6 * (0.88 + state.glow * 0.14);
        }
      } else if (p.kind === 'core') {
        p.row = aurora ? Math.floor(((t * 0.25 + p.color) % 1) * 10) : Math.min(9, 7 + Math.floor(p.color * 3));
        p.opacity = clamp((0.42 + wave * 0.42) * depthFade * twinkle * state.glow, 0.1, 0.98);
        p.drawSize = scale * p.size * 14.5 * (0.85 + state.glow * 0.2);
      } else {
        p.row = 14 + Math.floor(p.color * 4);
        const life = Math.sin(clamp((p.ty + 195) / 395, 0, 1) * Math.PI);
        p.opacity = clamp(life * (0.3 + 0.65 * twinkle) * depthFade * state.glow, 0.02, 0.96);
        p.drawSize = scale * p.size * 13.2 * (0.9 + state.glow * 0.2);
      }

      const bucket = clamp(Math.floor((z + 260) * 255 / 520), 0, 255);
      nextInDepth[i] = depthBins[bucket];
      depthBins[bucket] = i;
    }

    target.globalCompositeOperation = 'lighter';
    for (const head of depthBins) {
      for (let i = head; i !== -1; i = nextInDepth[i]) {
        const p = particles[i];
        const size = p.drawSize;
        if (size < 1.2 || p.opacity <= 0.02) continue;
        target.globalAlpha = p.opacity;
        target.drawImage(atlasCanvas, p.col * cell, p.row * cell, cell, cell, p.sx - size / 2, p.sy - size / 2, size, size);
      }
    }

    if (cursor && state.pointerEnergy > 0.02 && !isDragging) {
      const [r, g, b] = rgb(PALETTES[state.palette].accent);
      const halo = target.createRadialGradient(state.pointerX, state.pointerY, 2, state.pointerX, state.pointerY, 72);
      halo.addColorStop(0, 'rgba(255,255,255,' + (0.22 * state.pointerEnergy) + ')');
      halo.addColorStop(0.35, 'rgba(' + [r, g, b, 0.14 * state.pointerEnergy] + ')');
      halo.addColorStop(1, 'rgba(' + [r, g, b, 0] + ')');
      target.globalAlpha = 1;
      target.fillStyle = halo;
      target.fillRect(state.pointerX - 72, state.pointerY - 72, 144, 144);
    }

    target.globalAlpha = 1;
    target.globalCompositeOperation = 'source-over';
  }

  class CinematicSoundscape {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverb = null;
      this.running = false;
      this.chordTimer = null;
      this.arpTimer = null;
      this.chordIndex = 0;
      this.padNodes = [];
    }

    createImpulseResponse(ctx, seconds = 3.6, decay = 2.6) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const impulse = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env;
        }
      }
      return impulse;
    }

    ensureContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;

        // Convolver reverb estéreo cálido
        this.reverb = this.ctx.createConvolver();
        this.reverb.buffer = this.createImpulseResponse(this.ctx, 3.6, 2.5);

        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0.58;
        const dryGain = this.ctx.createGain();
        dryGain.gain.value = 0.62;

        // Filtro cálido maestro
        this.warmFilter = this.ctx.createBiquadFilter();
        this.warmFilter.type = 'lowpass';
        this.warmFilter.frequency.value = 2600;

        this.warmFilter.connect(dryGain);
        this.warmFilter.connect(this.reverb);
        this.reverb.connect(wetGain);

        dryGain.connect(this.master);
        wetGain.connect(this.master);
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }

    toggle() {
      if (this.running) {
        this.stop();
        return false;
      }
      this.start();
      return true;
    }

    start() {
      if (!this.ensureContext()) return;
      this.running = true;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.24, now, 1.1);

      // Progresión romántica lenta: Fmaj7 -> Dm9 -> Bbmaj7 -> C9sus4
      const chords = [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [146.83, 220.0, 261.63, 329.63], // Dm9
        [116.54, 174.61, 220.0, 293.66], // Bbmaj7
        [130.81, 196.0, 233.08, 293.66]  // C9sus
      ];

      const playPadChord = () => {
        if (!this.running || !this.ctx) return;
        const t = this.ctx.currentTime;
        const notes = chords[this.chordIndex % chords.length];
        this.chordIndex++;

        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const env = this.ctx.createGain();

          osc.type = 'sine';
          osc2.type = 'triangle';
          osc.frequency.value = freq;
          osc2.frequency.value = freq * 2;
          osc2.detune.value = (idx % 2 === 0 ? 5 : -5);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(340, t);
          filter.frequency.linearRampToValueAtTime(760, t + 4.2);
          filter.frequency.linearRampToValueAtTime(320, t + 9.2);

          const peak = idx === 0 ? 0.085 : 0.052;
          env.gain.setValueAtTime(0.0001, t);
          env.gain.linearRampToValueAtTime(peak, t + 2.8);
          env.gain.setValueAtTime(peak, t + 5.8);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 9.8);

          const subGain = this.ctx.createGain();
          subGain.gain.value = 0.28;

          osc.connect(filter);
          osc2.connect(subGain);
          subGain.connect(filter);
          filter.connect(env);
          env.connect(this.warmFilter);

          osc.start(t);
          osc2.start(t);
          osc.stop(t + 10.0);
          osc2.stop(t + 10.0);
        });
      };

      // Arpegios delicados de celesta / arpa en escala pentatónica de Fa mayor
      const melodyScale = [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      let step = 0;

      const playCelestaNote = () => {
        if (!this.running || !this.ctx) return;
        const t = this.ctx.currentTime;
        const idx = (step + Math.floor(Math.random() * 3)) % melodyScale.length;
        step = (step + 1 + (Math.random() < 0.4 ? 1 : 0)) % melodyScale.length;
        const freq = melodyScale[idx];

        this.triggerBellNote(freq, 0.085, 3.8, t);

        // Ocasionalmente responde con una quinta o tercera suave
        if (Math.random() < 0.42) {
          const replyFreq = melodyScale[(idx + 2) % melodyScale.length];
          this.triggerBellNote(replyFreq, 0.052, 3.4, t + 0.48);
        }
      };

      playPadChord();
      playCelestaNote();
      this.chordTimer = window.setInterval(playPadChord, 8200);
      this.arpTimer = window.setInterval(playCelestaNote, 2150);
    }

    triggerBellNote(freq, volume, duration, startTime) {
      if (!this.ctx || !this.warmFilter) return;
      const t = startTime || this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      const env = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq * 2, t);
      g2.gain.value = 0.22;

      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(volume, t + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(this.warmFilter);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + duration + 0.1);
      osc2.stop(t + duration + 0.1);
    }

    playSparkleChord() {
      if (!this.running || !this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const base = this.ctx.currentTime;
      notes.forEach((f, i) => {
        this.triggerBellNote(f, 0.055, 2.8, base + i * 0.08);
      });
    }

    stop() {
      this.running = false;
      if (this.chordTimer) clearInterval(this.chordTimer);
      if (this.arpTimer) clearInterval(this.arpTimer);
      this.chordTimer = null;
      this.arpTimer = null;
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0.0001, now, 0.35);
      }
    }
  }

  const sound = new CinematicSoundscape();

  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let lastTap = 0;
  let pinchDist = 0;
  let pinchZoom = 1;
  let dragMoved = false;
  const pointers = new Map();

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 1) {
      isDragging = true;
      dragMoved = false;
      state.velX = state.velY = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      state.pointerX = e.clientX;
      state.pointerY = e.clientY;
      state.pointerEnergy = 1;

    } else if (pointers.size === 2) {
      isDragging = false;
      dragMoved = true;
      lastTap = 0;
      const p = Array.from(pointers.values());
      pinchDist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      pinchZoom = state.targetZoom;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    state.pointerX = e.clientX;
    state.pointerY = e.clientY;
    state.pointerEnergy = Math.min(1, state.pointerEnergy + 0.18);


    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointers.size === 2) {
      const p = Array.from(pointers.values());
      const dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      if (pinchDist > 10) {
        state.targetZoom = clamp(pinchZoom * (dist / pinchDist), 0.60, 1.88);
      }
      return;
    }

    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 5) dragMoved = true;
    lastX = e.clientX;
    lastY = e.clientY;

    state.velY = dx * 0.0064;
    state.velX = dy * 0.0046;
    state.rotY += state.velY;
    state.rotX = clamp(state.rotX + state.velX, -1.18, 1.25);
  });

  function releasePointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (pointers.size !== 0) return;
    isDragging = false;
    if (e.type === 'pointercancel' || e.pointerType !== 'touch' || dragMoved) return;
    const now = performance.now();
    if (lastTap && now - lastTap < 310) {
      triggerRebloom();
      lastTap = 0;
    } else {
      lastTap = now;
    }
  }

  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('dblclick', (event) => {
    if (event.sourceCapabilities?.firesTouchEvents) return;
    triggerRebloom();
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.targetZoom = clamp(state.targetZoom * (e.deltaY > 0 ? 0.93 : 1.07), 0.60, 1.88);
  }, { passive: false });

  const galleryModal = document.getElementById('galleryModal');
  const galleryBackdrop = document.getElementById('galleryBackdrop');
  const galleryImage = document.getElementById('galleryImage');
  const stageAmbientBg = document.getElementById('stageAmbientBg');
  const galleryCaption = document.getElementById('galleryCaption');
  const galleryCounter = document.getElementById('galleryCounter');
  const galleryStage = document.getElementById('galleryStage');
  const thumbStrip = document.getElementById('thumbStrip');
  const btnMemories = document.getElementById('btnMemories');
  const btnCloseGallery = document.getElementById('btnCloseGallery');
  const btnPrevPhoto = document.getElementById('btnPrevPhoto');
  const btnNextPhoto = document.getElementById('btnNextPhoto');
  const btnSlideshow = document.getElementById('btnSlideshow');
  const slideshowIcon = document.getElementById('slideshowIcon');
  const slideshowLabel = document.getElementById('slideshowLabel');

  let galleryOpen = false;
  let currentPhotoIdx = 0;
  let slideshowTimer = null;
  let photoSwitchTimer = null;
  let galleryReturnFocus = null;

  const thumbButtons = MEMORIES.map((mem, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'thumb-item';
    btn.setAttribute('aria-label', `Ver ${mem.label}`);
    btn.innerHTML = `<img src="${mem.thumb}" alt="${mem.label}" />`;
    btn.addEventListener('click', () => showPhoto(idx));
    thumbStrip.appendChild(btn);
    return btn;
  });

  function showPhoto(index, instant = false) {
    currentPhotoIdx = (index + MEMORIES.length) % MEMORIES.length;
    const item = MEMORIES[currentPhotoIdx];
    window.clearTimeout(photoSwitchTimer);
    galleryCounter.textContent = `${currentPhotoIdx + 1} / ${MEMORIES.length}`;
    galleryCaption.textContent = item.caption;
    stageAmbientBg.style.backgroundImage = `url("${item.src}")`;
    thumbButtons.forEach((b, i) => b.classList.toggle('active', i === currentPhotoIdx));

    if (instant) {
      galleryImage.classList.remove('switching');
      galleryImage.src = item.src;
      galleryImage.alt = item.label;
      return;
    }

    galleryImage.classList.add('switching');
    photoSwitchTimer = window.setTimeout(() => {
      galleryImage.src = item.src;
      galleryImage.alt = item.label;
      galleryImage.classList.remove('switching');
    }, 150);
  }

  function setSlideshow(running) {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    btnSlideshow.classList.toggle('playing', running);
    slideshowIcon.textContent = running ? '❚❚' : '▶';
    slideshowLabel.textContent = running ? 'Pausa' : 'Auto';
    if (running) {
      slideshowTimer = window.setInterval(() => showPhoto(currentPhotoIdx + 1), 4200);
    }
  }

  function openGallery(startIndex = 0) {
    galleryReturnFocus = document.activeElement;
    galleryOpen = true;
    syncCarousel();
    setPanelOpen(false);
    showPhoto(startIndex, true);
    galleryModal.classList.remove('hidden');
    btnMemories.classList.add('active');
    btnCloseGallery.focus();
    sound.playSparkleChord();
  }

  function closeGallery() {
    galleryOpen = false;
    setSlideshow(false);
    galleryModal.classList.add('hidden');
    btnMemories.classList.remove('active');
    syncCarousel();
    if (galleryReturnFocus instanceof HTMLElement) galleryReturnFocus.focus();
  }

  btnMemories.addEventListener('click', () => openGallery(carouselIndex));
  btnCloseGallery.addEventListener('click', closeGallery);
  galleryBackdrop.addEventListener('click', closeGallery);
  btnPrevPhoto.addEventListener('click', () => showPhoto(currentPhotoIdx - 1));
  btnNextPhoto.addEventListener('click', () => showPhoto(currentPhotoIdx + 1));
  btnSlideshow.addEventListener('click', () => setSlideshow(!slideshowTimer));

  // Gesto swipe izquierda / derecha en teléfono dentro de la galería
  let swipeStartX = 0;
  galleryStage.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) swipeStartX = e.touches[0].clientX;
  }, { passive: true });
  galleryStage.addEventListener('touchend', (e) => {
    if (!swipeStartX) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    swipeStartX = 0;
    if (Math.abs(dx) > 42) {
      showPhoto(dx < 0 ? currentPhotoIdx + 1 : currentPhotoIdx - 1);
    }
  }, { passive: true });


  const byId = (id) => document.getElementById(id);
  const studioPanel = byId('studioPanel');
  const btnTogglePanel = byId('btnTogglePanel');
  const btnAudio = byId('btnAudio');
  const btnPanelAudio = byId('btnPanelAudio');
  const btnPause = byId('btnPause');
  const btnCinema = byId('btnCinema');
  const btnExitCinema = byId('btnExitCinema');
  const dedicationInput = byId('dedicationInput');
  const dedicationRibbon = byId('dedicationRibbon');
  const clearDedication = byId('clearDedication');
  const toastEl = byId('toast');
  const memoryCarousel = byId('memoryCarousel');
  const memoryPreview = byId('memoryPreview');
  const memoryImage = byId('memoryImage');
  const memoryCaption = byId('memoryCaption');
  const chkCarousel = byId('chkCarousel');
  const paletteButtons = [...document.querySelectorAll('[data-palette]')];
  const symbolButtons = [...document.querySelectorAll('[data-charset]')];

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  // Un solo botón muestra la foto actual. Entre cambios queda sin contenido visible.
  const visibleFor = 4800;
  const betweenPhotos = 900;
  let carouselIndex = 0;
  let carouselTimer = null;
  let memoryHover = false;
  let memoryFocus = false;

  const preloaded = MEMORIES.map((memory) => {
    const img = new Image();
    img.src = memory.src;
    return img;
  });

  function showMemory() {
    const item = MEMORIES[carouselIndex];
    memoryImage.src = item.src;
    memoryCaption.textContent = item.caption;
    memoryPreview.setAttribute('aria-label', 'Abrir ' + item.label + ' en la galería. ' + item.caption);
    memoryPreview.classList.remove('is-between');
  }

  function syncCarousel() {
    window.clearTimeout(carouselTimer);
    const hidden = !chkCarousel.checked || state.cinemaMode || galleryOpen;
    memoryCarousel.hidden = hidden;
    if (hidden) return;
    showMemory();

    if (document.hidden || state.paused || motionPreference.matches || memoryHover || memoryFocus) return;
    carouselTimer = window.setTimeout(() => {
      memoryPreview.classList.add('is-between');
      const upcoming = (carouselIndex + 1) % MEMORIES.length;
      carouselTimer = window.setTimeout(() => {
        // Si un archivo todavía se está cargando, deja visible el recuerdo actual.
        if (!preloaded[upcoming].complete) {
          syncCarousel();
          return;
        }
        // Salta los recursos fallidos sin detener el carrusel.
        for (let step = 1; step < MEMORIES.length; step++) {
          const next = (carouselIndex + step) % MEMORIES.length;
          if (preloaded[next].naturalWidth > 0) {
            carouselIndex = next;
            break;
          }
        }
        syncCarousel();
      }, betweenPhotos);
    }, visibleFor);
  }

  memoryPreview.addEventListener('mouseenter', () => { memoryHover = true; syncCarousel(); });
  memoryPreview.addEventListener('mouseleave', () => { memoryHover = false; syncCarousel(); });
  memoryPreview.addEventListener('focus', () => { memoryFocus = true; syncCarousel(); });
  memoryPreview.addEventListener('blur', () => { memoryFocus = false; syncCarousel(); });
  memoryPreview.addEventListener('click', () => openGallery(carouselIndex));
  chkCarousel.addEventListener('change', syncCarousel);
  document.addEventListener('visibilitychange', syncCarousel);
  motionPreference.addEventListener('change', syncCarousel);

  function setPanelOpen(open) {
    studioPanel.classList.toggle('collapsed', !open);
    studioPanel.inert = !open;
    btnTogglePanel.classList.toggle('active', open);
    btnTogglePanel.setAttribute('aria-expanded', String(open));
  }

  function setCinemaMode(enabled) {
    if (enabled) setPanelOpen(false);
    state.cinemaMode = enabled;
    document.body.classList.toggle('cinema-mode', enabled);
    byId('topActions').inert = enabled;
    btnExitCinema.classList.toggle('hidden', !enabled);
    syncCarousel();
    (enabled ? btnExitCinema : btnCinema).focus();
  }

  function setPaused(paused) {
    state.paused = paused;
    btnPause.textContent = paused ? 'Reanudar' : 'Pausar';
    btnPause.setAttribute('aria-pressed', String(paused));
    syncCarousel();
  }

  function updateActiveButtons(buttons, active) {
    for (const btn of buttons) {
      const selected = btn === active;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    }
  }

  function updateDedication() {
    state.dedication = dedicationInput.value.trim();
    state.customDedication = dedicationInput.value !== dedicationInput.defaultValue && state.dedication.length > 0;
    const visible = state.caption && state.customDedication;
    dedicationRibbon.textContent = visible ? '« ' + state.dedication + ' »' : '';
    dedicationRibbon.hidden = !visible;
    dedicationRibbon.classList.toggle('visible', visible);
    clearDedication.hidden = !dedicationInput.value;
    rebuildAtlas();
  }

  function toggleAudio() {
    const active = sound.toggle();
    btnAudio.setAttribute('aria-pressed', String(active));
    btnPanelAudio.setAttribute('aria-pressed', String(active));
    btnAudio.classList.toggle('active', active);
    btnPanelAudio.textContent = active ? 'Audio activo' : 'Audio apagado';
    byId('iconAudioOff').classList.toggle('hidden', active);
    byId('iconAudioOn').classList.toggle('hidden', !active);
    showToast(active ? 'Música ambiental activada' : 'Audio silenciado');
  }

  function capturePng() {
    try {
      const out = document.createElement('canvas');
      out.width = viewW * 2;
      out.height = viewH * 2;
      const context = out.getContext('2d', { alpha: false });
      context.setTransform(2, 0, 0, 2, 0, 0);
      render(context, viewW, viewH, false);

      context.textAlign = 'center';
      context.shadowColor = 'rgba(255,160,200,0.45)';
      context.shadowBlur = 12;
      context.fillStyle = 'rgba(255,248,252,0.95)';
      context.font = '600 28px "Cormorant Garamond", Georgia, serif';
      context.fillText('Mi negrita', viewW / 2, viewH - 58, viewW * 0.86);
      context.font = 'italic 19px "Cormorant Garamond", Georgia, serif';
      const caption = state.caption && state.customDedication ? state.dedication : 'Incluso sin hablar, pienso en ti.';
      context.fillText('« ' + caption + ' »', viewW / 2, viewH - 30, viewW * 0.86);

      const link = document.createElement('a');
      link.download = 'mi-negrita-rosa-generativa.png';
      link.href = out.toDataURL('image/png');
      link.click();
      showToast('Captura PNG guardada');
    } catch (error) {
      console.error(error);
      showToast('No se pudo guardar la captura');
    }
  }

  function bindRange(id, target, onChange) {
    const input = byId(id);
    input.addEventListener('input', () => onChange(Number(input.value), byId(target)));
    return input;
  }

  btnTogglePanel.addEventListener('click', () => setPanelOpen(studioPanel.inert));
  byId('btnClosePanel').addEventListener('click', () => {
    setPanelOpen(false);
    btnTogglePanel.focus();
  });
  btnCinema.addEventListener('click', () => setCinemaMode(true));
  btnExitCinema.addEventListener('click', () => setCinemaMode(false));
  btnAudio.setAttribute('aria-pressed', 'false');
  btnAudio.addEventListener('click', toggleAudio);
  btnPanelAudio.addEventListener('click', toggleAudio);
  btnPause.addEventListener('click', () => setPaused(!state.paused));
  byId('btnRebloom').addEventListener('click', () => {
    triggerRebloom();
    showToast('Renaciendo en luz...');
  });
  byId('btnSavePng').addEventListener('click', capturePng);

  paletteButtons.forEach((btn) => btn.addEventListener('click', () => {
    state.palette = btn.dataset.palette;
    updateActiveButtons(paletteButtons, btn);
    rebuildAtlas();
  }));
  symbolButtons.forEach((btn) => btn.addEventListener('click', () => {
    state.symbols = btn.dataset.charset;
    updateActiveButtons(symbolButtons, btn);
    rebuildAtlas();
  }));
  dedicationInput.addEventListener('input', updateDedication);
  clearDedication.addEventListener('click', () => {
    dedicationInput.value = '';
    updateDedication();
    dedicationInput.focus();
  });
  byId('chkCaption').addEventListener('change', (event) => {
    state.caption = event.target.checked;
    updateDedication();
  });
  byId('chkFireflies').addEventListener('change', (event) => {
    state.fireflies = event.target.checked;
  });

  bindRange('bloomSlider', 'bloomValue', (value, label) => {
    state.bloom = value;
    label.textContent = Math.round(value * 100) + '%';
    for (const p of particles) {
      if (p.kind !== 'petal') continue;
      evaluatePetal(p);
      if (state.paused) {
        p.x = p.tx;
        p.y = p.ty;
        p.z = p.tz;
      }
    }
  });
  const speedSlider = bindRange('speedSlider', 'speedValue', (value, label) => {
    state.speed = value;
    label.textContent = value.toFixed(2) + '×';
  });
  speedSlider.value = state.speed;
  byId('speedValue').textContent = state.speed.toFixed(2) + '×';
  bindRange('glowSlider', 'glowValue', (value, label) => {
    state.glow = value;
    label.textContent = value.toFixed(2);
  });
  let densityTimer = null;
  bindRange('densitySlider', 'densityValue', (value, label) => {
    label.textContent = formatCount(value);
    window.clearTimeout(densityTimer);
    densityTimer = window.setTimeout(() => buildParticles(value), 90);
  });

  window.addEventListener('keydown', (e) => {
    if (galleryOpen) {
      if (e.key === 'Escape') closeGallery();
      if (e.key === 'ArrowRight') showPhoto(currentPhotoIdx + 1);
      if (e.key === 'ArrowLeft') showPhoto(currentPhotoIdx - 1);
      if (e.key === 'Tab') {
        const buttons = [...galleryModal.querySelectorAll('button')];
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const key = e.key.toLowerCase();
    if (key === 'h') setCinemaMode(!state.cinemaMode);
    if (key === 'm') toggleAudio();
    if (key === 'r') triggerRebloom();
    if (key === 'g' && !state.cinemaMode) openGallery(carouselIndex);
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      setPaused(!state.paused);
    }
  });

  let lastFrame = 0;
  let fpsSeconds = 0;
  let fpsFrames = 0;
  const fpsCounter = byId('fpsCounter');
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = lastFrame ? (now - lastFrame) / 1000 : 0;
    lastFrame = now;
    if (!state.paused) stepPhysics(Math.min(dt, 0.05));
    render(ctx, viewW, viewH);

    fpsSeconds += dt;
    fpsFrames += 1;
    if (fpsSeconds >= 0.5) {
      fpsCounter.textContent = Math.round(fpsFrames / fpsSeconds);
      fpsSeconds = fpsFrames = 0;
    }
  }

  window.addEventListener('resize', resize);
  resize();
  setPanelOpen(false);
  updateActiveButtons(paletteButtons, paletteButtons[0]);
  updateActiveButtons(symbolButtons, symbolButtons[0]);
  rebuildAtlas();
  if (document.fonts) {
    const codeFont = document.fonts.load('600 21px "JetBrains Mono"');
    codeFont.then((faces) => { if (faces.length) rebuildAtlas(); }).catch(() => {});
  }
  buildParticles(4500, !motionPreference.matches);
  syncCarousel();

  if (window.innerWidth >= 1180 && !motionPreference.matches) {
    window.setTimeout(() => {
      if (!state.cinemaMode && !galleryOpen && document.activeElement === document.body) setPanelOpen(true);
    }, 1400);
  }
  requestAnimationFrame(animate);
})();
