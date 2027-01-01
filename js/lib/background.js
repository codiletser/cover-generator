'use strict';
// Current background, shared by every layout
// Starts as the first stock item
const bg = { type: 'waves', colors: [...PALETTES['New music']], seed: 19, blur: 0, filter: 'none', tint: '#4b7ac0',
  overlay: 0, overlayColor: '#000000' };

// Ready-made backgrounds by section: [name, type, palette, seed]. They never change the layout.
const STOCK = {
  'Featured': [
    ['New music', 'waves', 'New music', 19], ['Station', 'triangles', 'Station', 1],
    ['Discovery', 'rays', 'Discovery', 1],
  ],
  'AutoMix': [
    ['Red', 'squares', ['#fa0018', '#ff5c6c', '#a00010', '#ffd0d4'], 1],
    ['Blue', 'squares', ['#4570da', '#8aa6ee', '#2a4a9a', '#d5e0fb'], 1],
    ['Olive', 'squares', ['#b0a400', '#d8cc33', '#6e6600', '#f3eeb0'], 1],
  ],
  'Genres': [
    ['Relax', 'lines', ['#d4ffe3', '#86f5b0', '#2fbf71', '#f2fff7'], 1],
    ['Eurodance', 'star', ['#520a30', '#f54d80', '#9a0048', '#f8c8c8'], 1],
    ['Disco', 'mirrorball', ['#04372a', '#08b86a', '#2c52c8', '#c2eedb'], 4],
    ['Viral', 'heart', ['#520a30', '#f54d80', '#cc3366', '#ffd1dc'], 1],
    ['Beach', 'lineart', ['#f2e6ae', '#fbbc2e', '#e08a00', '#fff8d8'], 3],
  ],
  'Country playlists': [
    ['Columns', 'columns', 'Midnight pink', 11],
    ['Grid', 'grid', ['#0b00a8', '#c8001e', '#e8ddf8', '#8070d8'], 1],
  ],
  'Modern': [
    ['Noir', 'rings', 'Black', 1], ['Paper', 'blocks', 'Ivory', 6],
    ['Swiss', 'blocks', 'Cobalt', 2], ['Halftone', 'dots', 'White', 1],
    ['Lime', 'rings', 'Lime', 3], ['Aurora', 'mist', 'Aurora', 21],
    ['Chrome', 'cone', 'Graphite', 1], ['Peach', 'blocks', 'Peach', 9],
  ],
  'Soft': [
    ['Emerald', 'stripes', 'Emerald', 3], ['Electric', 'stripes', 'Electric blue', 5],
    ['Violet', 'stripes', 'Violet', 9], ['Classical', 'waves', 'Classical', 7],
    ['Winter', 'waves', 'Winter', 12], ['Gold', 'glow', 'Gold', 1],
    ['Orange', 'mist', 'Orange', 5], ['Steel', 'glow', 'Steel blue', 1],
  ],
};

function swatch(type, colors, seed, size = 120) {
  const full = canvas(600, 600);
  BACKGROUNDS[type].paint(full.getContext('2d'), 600, colors, seed);
  const small = canvas(size, size);
  small.getContext('2d').drawImage(full, 0, 0, size, size);
  return small;
}

// Paints into a w x h canvas
function paintLayer(c, w, h, tint) {
  if (bg.type === 'photo') return drawPhoto(c, 0, 0, w, h, bg.filter, tint);
  const n = Math.min(1500, Math.max(w, h));
  const art = canvas(n, n);
  BACKGROUNDS[bg.type].paint(art.getContext('2d'), n, bg.colors, bg.seed);
  // Shapes keep their proportions (cropped to the box); color fields stretch to fit it
  if (['rings', 'blocks', 'dots', 'disc', 'circles', 'squares', 'star', 'mirrorball', 'heart', 'lineart'].includes(bg.type)) {
    const side = Math.max(w, h);
    c.drawImage(art, (w - side) / 2, (h - side) / 2, side, side);
  } else c.drawImage(art, 0, 0, w, h);
}

// A see-through color layer on top, so text reads better and the picture keeps its colors
function drawBackground(c, x, y, w, h, tint) {
  paintBackground(c, x, y, w, h, tint);
  if (!bg.overlay) return;
  c.fillStyle = css(rgb(bg.overlayColor), bg.overlay / 100);
  c.fillRect(x, y, w, h);
}

// Draws the background inside a box, blurred if asked
function paintBackground(c, x, y, w, h, tint = bg.tint) {
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (!bg.blur) {
    c.translate(x, y);
    paintLayer(c, w, h, tint);
  } else {
    // Blur a small copy so preview and export match; overscan hides soft edges
    const k = 600 / Math.max(w, h);
    const small = canvas(Math.round(w * k), Math.round(h * k));
    paintLayer(small.getContext('2d'), small.width, small.height, tint);
    const radius = bg.blur / 100 * 40;
    if (!HAS_FILTER) {
      c.drawImage(boxBlur(small, radius), x, y, w, h);
      c.restore();
      return;
    }
    const soft = canvas(small.width, small.height), s = soft.getContext('2d');
    const m = radius * 2;
    s.drawImage(small, 0, 0);
    s.filter = `blur(${radius}px)`;
    s.drawImage(small, -m, -m, small.width + m*2, small.height + m*2);
    c.drawImage(soft, x, y, w, h);
  }
  c.restore();
}
