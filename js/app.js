'use strict';
const $ = s => document.querySelector(s);
const cv = $('#cv');
const GROUPS = ['Photo', 'Stock', 'Gradients', 'Geometric'];

let panel = 'Layout';
let group = 'Photo';
let current = 'title';
const state = {};
for (const [id, layout] of Object.entries(LAYOUTS))
  state[id] = Object.fromEntries(layout.fields.map(f => [f[0], f[3]]));

function render(target = cv) {
  const c = target.getContext('2d');
  c.textBaseline = 'alphabetic';
  logo.brand = LAYOUTS[current].brand;
  logo.layout = current;
  LAYOUTS[current].render(c, target.width, state[current]);
  cv.classList.toggle('drag', bg.type === 'photo' && !!photo.img);
}

/* ---------- small builders ---------- */
function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
function select(options, value, onchange) {
  const s = el('select', {}, ...Object.entries(options).map(([v, t]) => el('option', { value: v }, t)));
  s.value = value;
  s.onchange = () => onchange(s.value);
  return s;
}
const field = (label, input) => el('label', {}, label, input);
const button = (label, onclick, pressed) => {
  const b = el('button', { type: 'button', textContent: label, onclick });
  if (pressed !== undefined) b.setAttribute('aria-pressed', pressed);
  return b;
};
const slider = (min, max, value, onvalue) =>
  el('input', { type: 'range', min, max, step: (max - min) / 100, value, oninput: e => onvalue(+e.target.value) });
const color = (value, onvalue) => el('input', { type: 'color', value, oninput: e => onvalue(e.target.value) });
const update = () => { build(); render(); };
const thumb = (node, title, onclick, pressed) => {
  const b = el('button', { type: 'button', title, onclick }, node, el('span', {}, title));
  b.setAttribute('aria-pressed', !!pressed);
  return b;
};

function loadImage(file, done) {
  if (!file || !file.type.startsWith('image/')) return;
  const r = new FileReader();
  r.onload = () => { const i = new Image(); i.onload = () => done(i, r.result); i.src = r.result; };
  r.readAsDataURL(file);
}

// Soft band color sampled from the top of the photo
function suggestBand() {
  const a = canvas(24, 24).getContext('2d');
  a.drawImage(photo.img, 0, 0, photo.img.width, photo.img.height / 3, 0, 0, 24, 24);
  const d = a.getImageData(0, 0, 24, 24).data, sum = [0,0,0];
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k];
  const avg = sum.map(v => v / 576);
  const gray = 0.299*avg[0] + 0.587*avg[1] + 0.114*avg[2];
  const soft = mix(avg, [gray,gray,gray], 0.2);
  state.band.band = hex(mix(soft, [255,255,255], Math.max(0, (165 - gray) / (255 - gray || 1))));
}

function usePhoto(img, credit = null) {
  Object.assign(photo, { img, credit, zoom: 1, x: 0.5, y: 0.5 });
  bg.type = 'photo'; panel = 'Background'; group = 'Photo';
  suggestBand(); update();
}
const setPhoto = file => loadImage(file, img => usePhoto(img));

/* ---------- panels ---------- */
function layoutPanel(form) {
  const brand = LAYOUTS[current].brand;
  form.append(el('div', { className: 'chips two' }, ...Object.entries(BRANDS).map(([key, b]) =>
    button(b.name, () => {
      if (key !== brand) current = Object.keys(LAYOUTS).find(id => LAYOUTS[id].brand === key);
      update();
    }, key === brand))));
  form.append(el('div', { className: 'thumbs' }, ...Object.entries(LAYOUTS).filter(([, l]) => l.brand === brand).map(([id, l]) => {
    logo.brand = l.brand;
    logo.layout = id;
    const node = canvas(240, 240), c = node.getContext('2d');
    l.render(c, 240, state[id]);
    return thumb(node, l.name, () => { current = id; update(); }, id === current);
  })));
  const s = state[current];
  for (const [key, type, label, , extra] of LAYOUTS[current].fields) {
    const set = v => { s[key] = v; render(); };
    if (type === 'preset') {
      const custom = !extra.includes(s[key]);
      const options = Object.fromEntries([...extra.map(v => [v, v]), ['', 'Custom…']]);
      form.append(field(label, select(options, custom ? '' : s[key], v => { s[key] = v; update(); })));
      if (custom) form.append(field('Custom ' + label.toLowerCase(),
        el('input', { type: 'text', value: s[key], oninput: e => set(e.target.value) })));
    } else if (type === 'select') form.append(field(label, select(extra, s[key], set)));
    else if (type === 'color') {
      // extra: suggested colors shown above the free picker
      if (extra) form.append(el('p', {}, 'Suggested'), el('div', { className: 'dots' }, ...extra.map(value => {
        const b = el('button', { type: 'button', title: value, onclick: () => { s[key] = value; update(); } });
        b.style.background = value;
        b.setAttribute('aria-pressed', s[key] === value);
        return b;
      })));
      form.append(field(label, color(s[key], set)));
    }
    else if (type === 'ink') {
      // extra: suggested colors built from the current settings; '' keeps the automatic color
      const pickInk = value => { s[key] = value; update(); };
      const auto = button('Automatic', () => pickInk(''), !s[key]);
      const input = color(s[key] || (lum(s.band) < 0.42 ? '#ffffff' : '#000000'), set);
      input.onchange = update;
      form.append(field(label, input), el('div', { className: 'dots' }, ...extra(s).map(value => {
        const b = el('button', { type: 'button', title: value, onclick: () => pickInk(value) });
        b.style.background = value;
        b.setAttribute('aria-pressed', s[key] === value);
        return b;
      })), el('div', { className: 'tools' }, auto));
    }
    else form.append(field(label, el('input', { type: 'text', value: s[key], oninput: e => set(e.target.value) })));
  }
}

const thumbCache = new Map();
function cachedSwatch(type, colors, seed) {
  const key = type + colors + seed;
  if (!thumbCache.has(key)) thumbCache.set(key, swatch(type, colors, seed));
  return thumbCache.get(key);
}

function backgroundPanel(form) {
  const pick = el('div', { className: 'pick' }), dock = el('div', { className: 'dock' });
  pickerPanel(pick);
  colorsDock(dock);
  form.append(pick, dock);
}

function pickerPanel(form) {
  form.append(el('div', { className: 'chips four' }, ...GROUPS.map(g =>
    button(g, () => {
      group = g;
      if (g === 'Photo') bg.type = 'photo';
      update();
    }, g === group))));

  if (group === 'Stock') {
    for (const [section, items] of Object.entries(STOCK)) {
      form.append(el('h2', {}, section), el('div', { className: 'thumbs' }, ...items.map(([name, type, palette, seed]) => {
        const colors = Array.isArray(palette) ? palette : PALETTES[palette];
        return thumb(cachedSwatch(type, colors, seed), name,
          () => { Object.assign(bg, { type, colors: [...colors], seed }); update(); },
          bg.type === type && bg.seed === seed && String(bg.colors) === String(colors));
      })));
    }
  } else if (group !== 'Photo') {
    form.append(el('div', { className: 'thumbs' }, ...Object.entries(BACKGROUNDS)
      .filter(([, b]) => b.group === group)
      .map(([id, b]) => {
        const node = canvas(120, 120);
        node.getContext('2d').drawImage(cachedSwatch(id, bg.colors, bg.seed), 0, 0);
        return thumb(node, b.name, () => { bg.type = id; update(); }, bg.type === id);
      })));
  }

  if (group === 'Photo') {
    form.append(dropZone());
    photoGallery(form);
  }
}

// One box to click or drag a photo onto; the page-wide drop handler also receives the drop
function dropZone() {
  const zone = el('label', { className: 'drop' },
    el('b', {}, photo.img ? 'Replace photo' : 'Add your photo'),
    el('span', {}, 'Drag it here or click to choose'),
    el('input', { type: 'file', accept: 'image/*', onchange: e => setPhoto(e.target.files[0]) }));
  zone.ondragenter = zone.ondragover = () => zone.classList.add('over');
  zone.ondragleave = e => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('over'); };
  zone.ondrop = () => zone.classList.remove('over');
  return zone;
}

function colorsDock(dock) {
  const blur = field('Blur', slider(0, 100, bg.blur, v => { bg.blur = v; render(); }));
  // Blur and overlay work on every background
  const layer = el('div', { className: 'row' }, blur,
    field('Overlay', slider(0, 90, bg.overlay, v => { bg.overlay = v; render(); })),
    field('Overlay color', color(bg.overlayColor, v => { bg.overlayColor = v; render(); })));
  if (bg.type === 'photo') {
    const row = el('div', { className: 'row' }, field('Photo filter', select({ none: 'Original', bw: 'Black & white', tint: 'Tinted' },
      bg.filter, v => { bg.filter = v; update(); })));
    if (bg.filter === 'tint' && current !== 'band')
      row.append(field('Tint color', color(bg.tint, v => { bg.tint = v; render(); })));
    dock.append(row);
    if (photo.img) dock.append(field('Zoom (drag the cover to move)',
      slider(1, 3, photo.zoom, v => { photo.zoom = v; render(); })));
    dock.append(layer);
    return;
  }
  const type = BACKGROUNDS[bg.type];
  dock.append(el('div', { className: 'row' }, ...type.colors.map(([i, label]) => {
    const input = color(bg.colors[i], v => { bg.colors[i] = v; render(); });
    input.onchange = update;
    return field(label, input);
  })));
  dock.append(layer);
  const tools = el('div', { className: 'tools' },
    button('Rotate colors', () => {
      const used = type.colors.map(([i]) => i);
      const values = used.map(i => bg.colors[i]);
      used.forEach((i, k) => bg.colors[i] = values[(k + 1) % values.length]);
      update();
    }));
  if (type.seeded) tools.append(button('Shuffle shape', () => { bg.seed += 1; update(); }));
  dock.append(tools, el('div', { className: 'palettes' }, ...Object.entries(PALETTES).map(([name, list]) => {
    const b = el('button', { type: 'button', title: name, onclick: () => { bg.colors = [...list]; update(); } },
      ...list.map(col => { const i = el('i'); i.style.background = col; return i; }));
    b.setAttribute('aria-pressed', String(bg.colors) === String(list));
    return b;
  })));
}

function aboutPanel(form) {
  const section = (title, ...lines) => form.append(el('h2', {}, title), ...lines.map(t => el('p', {}, t)));
  section('About', 'Cover Generator makes playlist covers in your browser. Free to use, no sign-up.');
  const link = (name, href) => el('a', { href, target: '_blank', rel: 'noopener' }, name);
  form.append(el('h2', {}, 'Credits'),
    el('p', {}, 'Made by ', link('codiletser', 'https://github.com/codiletser'), '.'),
    el('p', {}, 'Made with love for Mimi \u2665'),
    el('p', {}, 'Source code: ', link('github.com/codiletser/cover-generator', 'https://github.com/codiletser/cover-generator'), '.'));
  section('Tips',
    'Pick a layout, then a background, then adjust its colors. Changing one keeps the others.',
    'Spotify styles are made for photos: Background, then Photo.',
    'Use | to break a title into two lines.',
    'Blur helps text stand out over busy photos.',
    'Drop an image anywhere on the page to use it as the background.',
    'Spotify JPG saves a light file ready to upload as a playlist image.');
  section('Legal',
    'Apple, the Apple logo and Apple Music are trademarks of Apple Inc. Spotify and its logo are trademarks of Spotify AB. This project is not affiliated with, sponsored or endorsed by either.',
    'Fair use: the logos are shown only to identify the style of each platform, in a free, non-commercial tool for personal playlist covers. No ownership is claimed and no right to use these trademarks is granted. Follow each brand\u2019s guidelines.',
    'Default logos are loaded from Wikimedia Commons. Suggested photos are loaded from Unsplash under the Unsplash License.',
    'You are responsible for the covers you make and the images you add. This tool is provided as is, without warranty.',
    'Rights holders can request a change or removal by opening an issue in the GitHub repository.',
    'Your images and logos stay in this browser. The app only connects to Google Fonts, Unsplash and Wikimedia Commons.');
  form.append(el('p', {}, 'Inspired by Apple Music and Spotify playlist covers and ',
    el('a', { href: 'https://coverx.vercel.app/', target: '_blank', rel: 'noopener' }, 'CoverX'), ' by Slowlydev.'));
}

let photoStatus = '';

function photoGallery(form) {
  const link = (name, href) => el('a', { href, target: '_blank', rel: 'noopener' }, name);
  form.append(el('p', {}, 'Want more? Get great free backgrounds from ',
    link('Unsplash', 'https://unsplash.com/wallpapers'), ' or ', link('Pexels', 'https://www.pexels.com/search/abstract%20background/'),
    ', then drag them into the box.'));

  form.append(el('h2', {}, 'Suggested photos'));
  if (photoStatus) form.append(el('p', {}, photoStatus));
  form.append(el('div', { className: 'results' }, ...PHOTOS.map(item => {
    const node = el('img', { src: item.thumb, alt: item.name, loading: 'lazy' });
    return thumb(node, item.name, () => {
      photoStatus = 'Loading photo…'; build();
      loadRemote(item.url, img => { photoStatus = ''; usePhoto(img, item.credit); },
        () => { photoStatus = 'That photo could not be loaded. Check your connection.'; build(); });
    }, photo.credit?.link === item.credit.link);
  })));

  const c = photo.credit;
  if (c) form.append(el('p', {}, 'Photo by ',
    el('a', { href: c.link, target: '_blank', rel: 'noopener' }, c.name), ' on ',
    el('a', { href: c.viaLink, target: '_blank', rel: 'noopener' }, c.via)));
}

const logoInput = (label, key) => field(label, el('input', { type: 'file', accept: 'image/png,image/svg+xml',
  onchange: e => loadImage(e.target.files[0], (img, url) => {
    logo.images[key] = prepareLogo(img);
    try { localStorage.setItem(logoStore(key), url); } catch {}
    update();
  }) }));

// Official brand pages; their guidelines say how each logo may be used
const LOGO_PAGES = {
  apple: 'https://artists.apple.com/support/1117-apple-music-marketing-tools',
  spotify: 'https://newsroom.spotify.com/media-kit/logo-and-brand-assets/',
};

function optionsPanel(form) {
  const brand = LAYOUTS[current].brand;
  const show = el('input', { type: 'checkbox', checked: logo.show, onchange: e => { logo.show = e.target.checked; render(); } });
  const choices = { auto: 'Automatic', white: 'White', black: 'Black' };
  form.append(
    field('Text color', select(choices, textColor, v => { textColor = v; render(); })),
    el('label', {}, el('input', { type: 'checkbox', checked: textShadow, onchange: e => { textShadow = e.target.checked; render(); } }), 'Text shadow'),
    el('label', {}, show, 'Show logo'),
    el('p', {}, logo.images[current] ? 'This layout uses a logo you uploaded.'
      : logo.images[brand] ? `Using your ${BRANDS[brand].name} logo.`
      : logo.online[brand] ? `Using the ${BRANDS[brand].name} logo from Wikimedia Commons.` : `No ${BRANDS[brand].name} logo yet.`),
    logoInput(`Other logo for ${LAYOUTS[current].name} (SVG or PNG)`, current),
    ...(logo.images[current] ? [button('Remove that logo', () => {
      delete logo.images[current];
      try { localStorage.removeItem(logoStore(current)); } catch {}
      update();
    })] : []),
    logoInput(`${BRANDS[brand].name} logo for all its layouts`, brand),
    el('p', {}, 'Brand assets and usage rules: ',
      el('a', { href: LOGO_PAGES[brand], target: '_blank', rel: 'noopener' }, `official ${BRANDS[brand].name} page`),
      '.'),
    field('Logo color', select(choices, logo.color, v => { logo.color = v; render(); })),
    el('p', {}, 'The logo follows the platform of the layout. Services may remove covers that carry a logo you do not own.'),
  );
}

const PANELS = { Layout: layoutPanel, Background: backgroundPanel, Options: optionsPanel, About: aboutPanel };

function build() {
  const form = $('#fields');
  $('#tabs').replaceChildren(...Object.keys(PANELS).map(name =>
    button(name, () => { panel = name; build(); form.scrollTop = 0; const p = form.querySelector('.pick'); if (p) p.scrollTop = 0; }, name === panel)));
  const keep = form.querySelector('.pick')?.scrollTop || 0;
  form.className = panel === 'Background' ? 'split' : '';
  form.replaceChildren();
  PANELS[panel](form);
  if (panel === 'Background') form.querySelector('.pick').scrollTop = keep;
}

/* ---------- drag and drop ---------- */
let last = null, frame = 0;
cv.onpointerdown = e => { if (cv.classList.contains('drag')) { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); } };
cv.onpointerup = cv.onpointercancel = () => last = null;
cv.onpointermove = e => {
  if (!last) return;
  const clamp = v => Math.min(1, Math.max(0, v));
  photo.x = clamp(photo.x - (e.clientX - last[0]) / cv.clientWidth * 1.5);
  photo.y = clamp(photo.y - (e.clientY - last[1]) / cv.clientHeight * 1.5);
  last = [e.clientX, e.clientY];
  // At most one redraw per screen frame, so slow phones keep up with the finger
  frame ||= requestAnimationFrame(() => { frame = 0; render(); });
};
document.ondragover = e => e.preventDefault();
document.ondrop = e => { e.preventDefault(); setPhoto(e.dataTransfer.files[0]); };

/* ---------- export and reset ---------- */
function download(type, ext, size = 3000, tag = '') {
  const out = canvas(size, size);
  render(out);
  out.toBlob(b => {
    const a = el('a', { href: URL.createObjectURL(b), download: `cover-${current}-${bg.type}${tag}.${ext}` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, type, 0.92);
}
$('#png').onclick = () => download('image/png', 'png');
$('#jpg').onclick = () => download('image/jpeg', 'jpg');
// Spotify takes JPG up to 4 MB; 1000 px stays well under it
$('#spotify').onclick = () => download('image/jpeg', 'jpg', 1000, '-spotify');
// Reloading restores every default; the saved logo stays
$('#reset').onclick = () => location.reload();

/* ---------- start ---------- */
for (const key of [...Object.keys(BRANDS), ...Object.keys(LAYOUTS)]) {
  try {
    const saved = localStorage.getItem(logoStore(key));
    if (saved) { const i = new Image(); i.onload = () => { logo.images[key] = prepareLogo(i); update(); }; i.src = saved; }
  } catch {}
}
update();
loadOnlineLogos(update);
// Default background: the first suggested photo. Without a connection the stock one stays
loadRemote(PHOTOS[0].url, img => {
  if (photo.img || bg.type !== 'waves') return; // the user already chose
  Object.assign(photo, { img, credit: PHOTOS[0].credit });
  bg.type = 'photo'; group = 'Photo';
  suggestBand(); update();
}, () => { if (group === 'Photo' && bg.type === 'waves') { group = 'Stock'; update(); } });
Promise.all(['400 100px Inter', '600 100px Inter', '700 100px Inter', '500 100px Figtree', '800 100px Figtree', '700 100px "Sofia Sans Extra Condensed"', '900 100px Archivo']
  .map(f => document.fonts.load(f))).finally(update);
