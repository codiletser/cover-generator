'use strict';
{
  const stops = (g, list) => { list.forEach(([at, col]) => g.addColorStop(at, col)); return g; };
  const fill = (c, style, N) => { c.fillStyle = style; c.fillRect(0, 0, N, N); };
  const spot = (c, N, x, y, radius, color) => fill(c, stops(
    c.createRadialGradient(x*N, y*N, 0, x*N, y*N, radius*N), [[0, color], [1, color + '00']]), N);
  const four = [[0, 'Base'], [1, 'Accent'], [2, 'Second accent'], [3, 'Light']];
  const add = (id, name, colors, painter, seeded) =>
    defineBackground(id, { name, group: 'Gradients', colors, paint: painter, seeded });

  add('waves', 'Waves', four.slice(0, 3), (c, N, [base, a, b], seed) => {
    const r = rng(seed), cols = [rgb(a), rgb(b)];
    fill(c, base, N);
    const p = () => (r() * 1.6 - 0.3) * N;
    for (let i = 0; i < 6; i++) {
      const col = i === 4 ? mix(rgb(base), [0,0,0], 0.4) : cols[i % 2];
      const soft = (18 + r() * 40) * N / 600;
      // Without ctx.filter, draw the shape small, blur it and scale it up
      const layer = HAS_FILTER ? null : canvas(150, 150), x = layer ? layer.getContext('2d') : c;
      if (layer) x.scale(150 / N, 150 / N); else c.filter = `blur(${soft}px)`;
      const g = x.createLinearGradient(p(), p(), p(), p());
      g.addColorStop(0, css(col, 0.95)); g.addColorStop(1, css(col, 0));
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(p(), -0.2 * N);
      x.bezierCurveTo(p(), p(), p(), p(), p(), 1.2 * N);
      x.bezierCurveTo(p(), p(), p(), p(), p(), -0.2 * N);
      x.fill();
      if (layer) c.drawImage(boxBlur(layer, soft * 150 / N), 0, 0, N, N);
    }
    c.filter = 'none';
  }, true);

  add('mist', 'Mist', four, (c, N, [base, a, b, light], seed) => {
    const r = rng(seed), jitter = v => v + (r() - 0.5) * 0.3;
    fill(c, base, N);
    spot(c, N, jitter(0.05), jitter(0.6), 0.6, a);
    spot(c, N, jitter(0.95), jitter(0.45), 0.6, b);
    spot(c, N, jitter(0.85), jitter(1), 0.6, light);
    spot(c, N, jitter(0.5), jitter(0.55), 0.4, blend(a, light, 0.55));
  }, true);

  add('glow', 'Glow', four.slice(0, 3), (c, N, [base, a, b]) => {
    fill(c, stops(c.createLinearGradient(0, 0, N, N), [[0, base], [0.5, blend(base, a, 0.55)], [1, b]]), N);
    spot(c, N, 1, 0, 0.75, a);
    spot(c, N, 0, 1, 0.75, a);
    spot(c, N, 1, 1, 0.55, blend(b, '#000000', 0.55));
  });

  add('split', 'Split', [[3, 'Edge'], [1, 'Accent'], [2, 'Middle']], (c, N, [, a, b, light]) => {
    [
      [[0.08, light], [0.3, a], [0.5, b], [0.8, a]],
      [[0, light], [0.2, a], [0.5, b], [0.7, a], [0.85, light]],
    ].forEach((list, i) => {
      c.fillStyle = stops(c.createLinearGradient(0, 0, 0, N), list);
      c.fillRect(i * N/2, 0, N/2 + 1, N);
    });
  });

  add('bars', 'Bars', [[0, 'Base'], [1, 'Accent'], [3, 'Light']], (c, N, [base, a, , light]) => {
    fill(c, base, N);
    const tops = [0.3, 0.42, 0.38, 0.32, 0.24, 0.14, 0.34, 0.4, 0.46], w = N / tops.length;
    tops.forEach((top, i) => {
      c.fillStyle = stops(c.createLinearGradient(0, top*N, 0, N), [[0, a + '00'], [0.5, a], [1, light]]);
      c.fillRect(Math.floor(i*w), top*N, Math.ceil(w), N);
    });
  });

  add('disc', 'Disc', [[0, 'Base'], [2, 'Accent'], [3, 'Light']], (c, N, [base, , b, light]) => {
    fill(c, base, N);
    c.save();
    c.translate(N/2, N/2); c.rotate(-0.55);
    c.fillStyle = stops(c.createConicGradient(0, 0, 0),
      [[0, b], [0.14, base], [0.36, light], [0.5, b], [0.64, base], [0.86, light], [1, b]]);
    c.beginPath(); c.ellipse(0, 0, N*0.78, N*0.42, 0, 0, 7); c.fill();
    c.fillStyle = light;
    c.beginPath(); c.ellipse(0, 0, N*0.24, N*0.11, 0, 0, 7); c.fill();
    c.restore();
  });

  add('cone', 'Cone', [[0, 'Base'], [2, 'Accent'], [3, 'Light']], (c, N, [base, , b, light]) => {
    fill(c, stops(c.createConicGradient(-Math.PI/4, N/2, N/2),
      [[0, light], [0.2, b], [0.5, base], [0.5001, light], [0.7, b], [1, base]]), N);
  });

  add('halo', 'Halo', four, (c, N, [base, a, b, light]) => {
    fill(c, stops(c.createLinearGradient(0, 0, 0, N), [[0, blend(base, a, 0.6)], [0.55, light], [0.9, b]]), N);
    fill(c, stops(c.createRadialGradient(N*0.5, N*0.72, 0, N*0.5, N*0.72, N*0.55),
      [[0, light], [0.36, light], [0.5, a], [0.68, base], [0.8, base], [1, base + '00']]), N);
  });

  add('solid', 'Solid', [[0, 'Color']], (c, N, [base]) => fill(c, base, N));
}
