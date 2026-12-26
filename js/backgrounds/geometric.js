'use strict';
{
  const add = (id, name, colors, painter, seeded) =>
    defineBackground(id, { name, group: 'Geometric', colors, paint: painter, seeded });
  // Squares inside squares, each one a bit darker
  add('squares', 'Squares', [[0, 'Color']], (c, N, [base]) => {
    for (let i = 0; i <= 7; i++) {
      const inset = Math.round(i * 0.048 * N);
      c.fillStyle = blend(base, '#000000', i / 14);
      c.fillRect(inset, inset, N - 2 * inset, N - 2 * inset);
    }
  });

  // Thin lines that fall straight and bend towards the bottom right corner
  add('lines', 'Lines', [[0, 'Background'], [1, 'Lines']], (c, N, [base, ink]) => {
    c.fillStyle = base; c.fillRect(0, 0, N, N);
    c.strokeStyle = ink; c.lineWidth = N * 0.008;
    const count = 24;
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * N / count, t = i / count;
      c.beginPath();
      c.moveTo(x, -N * 0.02);
      c.lineTo(x, N * (0.3 + 0.25 * t));
      c.bezierCurveTo(x, N * (0.72 + 0.14 * t), x + (N - x) * 0.3, N * (0.9 + 0.08 * t), N * 1.02, N * (0.93 + 0.08 * t));
      c.stroke();
    }
  });

  // Kaleidoscope star: sixteen triangles around the center and a few dots
  add('star', 'Star', [[0, 'Dark'], [1, 'Accent'], [2, 'Middle'], [3, 'Light']], (c, N, [dark, a, mid, light]) => {
    const edge = [[0,0],[.25,0],[.5,0],[.75,0],[1,0],[1,.25],[1,.5],[1,.75],[1,1],[.75,1],[.5,1],[.25,1],[0,1],[0,.75],[0,.5],[0,.25]];
    const inks = [dark, a, light, mid]; // repeats every quarter turn, like a pinwheel
    edge.forEach((point, i) => {
      const next = edge[(i + 1) % edge.length];
      c.fillStyle = c.strokeStyle = inks[i % inks.length];
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(N/2, N/2); c.lineTo(point[0]*N, point[1]*N); c.lineTo(next[0]*N, next[1]*N); c.closePath();
      c.fill(); c.stroke();
    });
    c.fillStyle = light;
    [[.15,.15,.032], [.82,.25,.016], [.4,.6,.014], [.73,.72,.028]].forEach(([x, y, r]) => {
      c.beginPath(); c.arc(x*N, y*N, r*N, 0, 7); c.fill();
    });
  });

  // A tiled ball over rays of light
  add('mirrorball', 'Disco ball', [[0, 'Background'], [1, 'Tiles'], [2, 'Rays'], [3, 'Light']], (c, N, [base, a, b, light], seed) => {
    const r = rng(seed), x = N * 0.5, y = N * 0.46, radius = N * 0.32;
    c.fillStyle = base; c.fillRect(0, 0, N, N);
    for (let i = 0; i < 14; i++) {
      const from = i / 14 * Math.PI * 2 + 0.2;
      c.fillStyle = i === 3 || i === 9 ? b : blend(base, a, i % 2 ? 0.28 : 0.1);
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, N * 1.2, from, from + Math.PI / 14 * 1.3); c.fill();
    }
    c.save();
    c.beginPath(); c.arc(x, y, radius, 0, 7); c.clip();
    const tile = radius / 2.5;
    const inks = [a, b, light, blend(a, light, 0.5), blend(a, b, 0.5), blend(base, a, 0.4)];
    const above = [];
    for (let row = 0, left; row < 5; row++) for (let col = 0; col < 5; col++) {
      // Never the same color as the tile to the left or above
      const free = inks.filter(ink => ink !== left && ink !== above[col]);
      c.fillStyle = left = above[col] = free[Math.floor(r() * free.length)];
      c.fillRect(x - radius + col * tile, y - radius + row * tile, tile + 1, tile + 1);
    }
    c.restore();
  }, true);

  // Hearts inside hearts, drawn in square pixels with ordered dithering
  add('heart', 'Pixel heart', [[0, 'Dark'], [1, 'Accent'], [2, 'Top']], (c, N, [dark, a, top]) => {
    const n = 76, s = N / n;
    const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    const inside = (u, v) => (u*u + v*v - 1) ** 3 - u*u * v*v*v <= 0;
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
      const u = (col + 0.5) / n * 2 - 1, v = 1 - (row + 0.5) / n * 2 - 0.04;
      // Size of the heart that passes through this pixel
      let low = 0.01, high = 4;
      for (let i = 0; i < 14; i++) {
        const k = (low + high) / 2;
        if (inside(u / k, v / k)) high = k; else low = k;
      }
      const wave = low < 0.2 ? 0 : 0.5 - 0.62 * Math.cos((low - 0.2) / 0.34 * Math.PI * 2);
      const on = wave > (bayer[(row % 4) * 4 + col % 4] + 0.5) / 16;
      c.fillStyle = on ? blend(top, a, Math.min(1, row / n * 1.8)) : dark;
      c.fillRect(Math.floor(col * s), Math.floor(row * s), Math.ceil(s), Math.ceil(s));
    }
  });

  // Loose thin strokes: circles, ellipses and one bent line
  add('lineart', 'Line art', [[0, 'Background'], [1, 'Line']], (c, N, [base, ink], seed) => {
    const r = rng(seed), v = (from, to) => (from + r() * (to - from)) * N;
    c.fillStyle = base; c.fillRect(0, 0, N, N);
    c.strokeStyle = ink; c.lineWidth = N * 0.008; c.lineJoin = 'round';
    const x = v(0.42, 0.58), y = v(0.5, 0.6), big = v(0.34, 0.42);
    c.beginPath(); c.arc(x, y, big, 0, 7); c.stroke();
    const ex = x + v(-0.08, 0.08), ey = y - big * 0.7, width = v(0.2, 0.27);
    for (const k of [1, 0.77]) { c.beginPath(); c.ellipse(ex, ey, width * k, width * k * 0.58, 0, 0, 7); c.stroke(); }
    const bend = v(0.25, 0.42);
    c.beginPath(); c.moveTo(-N * 0.02, v(0.05, 0.12)); c.lineTo(bend, v(0.05, 0.12)); c.lineTo(bend + v(0.03, 0.08), ey + v(0.05, 0.1)); c.stroke();
  }, true);

  const triangle = (c, N, points, from, to, x1) => {
    const g = c.createLinearGradient(0, 0, x1 * N, 0);
    g.addColorStop(0, from); g.addColorStop(1, to);
    c.fillStyle = g;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x * N, y * N));
    c.fill();
  };
  const all = [[0, 'Background'], [1, 'Outer'], [2, 'Inner'], [3, 'Tip']];

  add('triangles', 'Triangles', all, (c, N, [bg, outer, inner, tip]) => {
    c.fillStyle = bg; c.fillRect(0, 0, N, N);
    // Same base on the left edge, four different tips
    [
      [1, bg, outer], [0.66, bg, blend(outer, '#ffffff', 0.12)],
      [0.4, blend(bg, inner, 0.4), blend(outer, inner, 0.3)], [0.18, inner, tip],
    ].forEach(([x, from, to]) => triangle(c, N, [[0, 0], [x, 0.5], [0, 1]], from, to, x));
  });

  add('rays', 'Rays', all, (c, N, [bg, a, b, light]) => {
    c.fillStyle = bg; c.fillRect(0, 0, N, N);
    const edge = [0, 0.3, 0.62, 0.85, 1];
    [[a, blend(bg, a, 0.3)], [blend(bg, a, 0.5), a], [blend(a, b, 0.6), b], [a, light]].forEach(([from, to], i) => {
      for (const y of [0, 1]) triangle(c, N, [[1, 0.5], [edge[i], y], [edge[i + 1], y]], from, to, 1);
    });
  });

  add('stripes', 'Stripes', [[0, 'Main'], [1, 'Glow']], (c, N, [base, glow], seed) => {
    const r = rng(seed);
    const g = c.createRadialGradient(N*0.3, N*0.5, 0, N*0.5, N*0.5, N*0.8);
    g.addColorStop(0, glow); g.addColorStop(1, base);
    c.fillStyle = g; c.fillRect(0, 0, N, N);
    const step = N / 43;
    for (let x = 0; x < N; x += step) {
      const l = c.createLinearGradient(x, 0, x + step, 0);
      l.addColorStop(0, css(mix(rgb(glow), [255,255,255], 0.3), (0.3 + r() * 0.35) * (1 - x / N * 0.7)));
      l.addColorStop(1, base + '00');
      c.fillStyle = l; c.fillRect(x, 0, step, N);
    }
  }, true);

  add('columns', 'Columns', [[0, 'Top'], [1, 'Middle'], [2, 'Bottom'], [3, 'Shine']], (c, N, [a, b, d, light], seed) => {
    const w = N / 6, r = rng(seed);
    for (let i = 0; i < 6; i++) {
      const mid = 0.45 + r() * 0.35;
      const v = c.createLinearGradient(0, 0, 0, N);
      v.addColorStop(0, a); v.addColorStop(mid - 0.32, a);
      v.addColorStop(mid, b); v.addColorStop(1, d);
      c.fillStyle = v; c.fillRect(i * w, 0, w + 1, N);
      const h = c.createLinearGradient(i * w, 0, (i + 1) * w, 0);
      h.addColorStop(0, css(rgb(light), 0.2)); h.addColorStop(1, light + '00');
      c.fillStyle = h; c.fillRect(i * w, N * 0.2, w, N * 0.8);
      for (let j = 0; j < 6; j++) {
        c.fillStyle = css(r() > 0.5 ? [255,255,255] : [0,0,0], r() * 0.07);
        c.fillRect(i * w, j * w, w, w);
      }
    }
  }, true);

  add('grid', 'Grid', [[0, 'Bottom left'], [1, 'Top right'], [2, 'Bottom right']], (c, N, [a, b, d]) => {
    const A = rgb(a), B = rgb(b), C = rgb(d), TL = mix(A, B, 0.25);
    const at = (u, v) => css(mix(mix(TL, B, u), mix(A, C, u), v));
    const cols = 6, rows = 4;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x0 = Math.round(i*N/cols), y0 = Math.round(j*N/rows);
      const x1 = Math.round((i+1)*N/cols), y1 = Math.round((j+1)*N/rows);
      const g = c.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, at(Math.max(0, i/5 - 0.06), j/3));
      g.addColorStop(1, at(Math.min(1, i/5 + 0.06), j/3));
      c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
  });
}

// Modern flat shapes
{
  const colors = [[0, 'Base'], [1, 'Accent'], [2, 'Second accent'], [3, 'Light']];
  const add = (id, name, paint, seeded) =>
    defineBackground(id, { name, group: 'Geometric', colors, paint, seeded });

  add('rings', 'Rings', (c, N, [base, a, b, light], seed) => {
    const r = rng(seed), x = N * (0.6 + r() * 0.35), y = N * (0.6 + r() * 0.35);
    c.fillStyle = base; c.fillRect(0, 0, N, N);
    const ring = [a, base, b, base, light, base];
    for (let i = 12; i > 0; i--) {
      c.fillStyle = ring[i % ring.length];
      c.beginPath(); c.arc(x, y, N * 0.085 * i, 0, 7); c.fill();
    }
  }, true);

  add('blocks', 'Blocks', (c, N, palette, seed) => {
    const r = rng(seed), n = 4, s = N / n;
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
      const first = Math.floor(r() * 4), second = (first + 1 + Math.floor(r() * 3)) % 4;
      const shape = Math.floor(r() * 4), turn = Math.floor(r() * 4);
      c.save();
      c.translate((col + 0.5) * s, (row + 0.5) * s); c.rotate(turn * Math.PI / 2);
      c.fillStyle = palette[first]; c.fillRect(-s/2 - 0.5, -s/2 - 0.5, s + 1, s + 1);
      c.fillStyle = palette[second];
      c.beginPath();
      if (shape === 0) { c.moveTo(-s/2, -s/2); c.arc(-s/2, -s/2, s, 0, Math.PI/2); }
      if (shape === 1) c.arc(0, s/2, s/2, Math.PI, 0);
      if (shape === 2) { c.moveTo(-s/2, -s/2); c.lineTo(s/2, s/2); c.lineTo(-s/2, s/2); }
      c.fill();
      c.restore();
    }
  }, true);

  add('swirl', 'Swirl', (c, N, [base, a, b, light]) => {
    c.fillStyle = light; c.fillRect(0, 0, N, N);
    const ox = -0.12 * N, oy = -0.08 * N, count = 14, from = -0.75, to = 2;
    const polar = (angle, r) => [ox + Math.cos(angle) * r, oy + Math.sin(angle) * r];
    const inks = [b, blend(light, a, 0.35), b, base, blend(b, light, 0.35), a];
    for (let i = 0; i < count; i++) {
      const start = from + (to - from) * i / count, end = from + (to - from) * (i + 1) / count;
      const g = c.createLinearGradient(ox, oy, ...polar((start + end) / 2 + 0.2, N * 1.5));
      g.addColorStop(0.1, light); g.addColorStop(0.55, inks[i % inks.length]); g.addColorStop(1, inks[(i + 3) % inks.length]);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(ox, oy);
      c.quadraticCurveTo(...polar(start + 0.7, N * 0.85), ...polar(start, N * 2));
      c.lineTo(...polar(end, N * 2));
      c.quadraticCurveTo(...polar(end + 0.7, N * 0.85), ox, oy);
      c.fill();
    }
  });

  add('circles', 'Circles', (c, N, [base, a, , light]) => {
    c.fillStyle = base; c.fillRect(0, 0, N, N);
    const s = N / 3;
    const at = t => t < 0.5 ? blend(base, a, Math.max(0, t) * 2) : blend(a, light, Math.min(1, t) * 2 - 1);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const t = (row + col) / 4, x = col * s, y = row * s;
      const g = c.createLinearGradient(x, y, x + s, y + s);
      g.addColorStop(0, at(t - 0.1)); g.addColorStop(1, at(t + 0.3));
      c.fillStyle = g;
      c.beginPath(); c.arc(x + s/2, y + s/2, s/2, 0, 7); c.fill();
    }
  });

  add('dots', 'Halftone', (c, N, [base, a, b]) => {
    c.fillStyle = base; c.fillRect(0, 0, N, N);
    const n = 24, s = N / n;
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
      const t = (col + row) / (2 * n - 2);
      c.fillStyle = blend(b, a, t);
      c.beginPath(); c.arc((col + 0.5) * s, (row + 0.5) * s, s * 0.52 * t * t, 0, 7); c.fill();
    }
  });
}
