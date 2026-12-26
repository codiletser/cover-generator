'use strict';
// By default the logo is loaded from its URL (only the address is stored here). The user can
// upload another per platform or per layout. `brand` and `layout` follow what is drawn.
const BRANDS = {
  apple:   { name: 'Apple Music', store: 'cover-logo', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0f/Apple_Music_Logo_%282026%29.svg' },
  spotify: { name: 'Spotify', store: 'cover-logo-spotify', url: 'https://upload.wikimedia.org/wikipedia/commons/a/a1/2024_Spotify_logo_without_text_%28black%29.svg' },
};
const logoStore = key => BRANDS[key] ? BRANDS[key].store : 'cover-logo-layout-' + key;
const logo = { images: {}, online: {}, brand: 'apple', layout: '', show: true, color: 'auto' };

function drawLogo(c, S, auto) {
  // A layout upload wins, then the platform upload and the online logo
  const img = logo.images[logo.layout] || logo.images[logo.brand] || logo.online[logo.brand];
  if (!logo.show || !img) return;
  // Apple Music sits top right, Spotify top left
  const left = logo.brand === 'spotify';
  const color = logo.color !== 'auto' ? logo.color : auto || ink(c, left ? 0.045 : 0.70, 0.035, 0.25, 0.065);
  const k = Math.min(S * 0.25 / img.width, S * (left ? 0.085 : 0.055) / img.height);
  const w = Math.ceil(img.width * k), h = Math.ceil(img.height * k);
  const off = canvas(w, h), o = off.getContext('2d');
  o.drawImage(img, 0, 0, w, h);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = { black: '#000', white: '#fff' }[color] || color;
  o.fillRect(0, 0, w, h);
  c.drawImage(off, left ? S * 0.04 : S * 0.955 - w, S * 0.042);
}

// Rasterise large first (SVG files are often tiny), then crop transparent borders
function prepareLogo(img) {
  const k = 1500 / img.width;
  const c = document.createElement('canvas');
  c.width = 1500; c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return trim(c);
}

function trim(img) {
  const c = canvas(img.width, img.height);
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let l = c.width, t = c.height, r = 0, b = 0;
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++)
    if (d[(j * c.width + i) * 4 + 3] > 8) {
      l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j);
    }
  if (r < l) return c;
  const o = canvas(r - l + 1, b - t + 1);
  o.getContext('2d').drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}


// Needs CORS, otherwise the cover could not be downloaded
function loadOnlineLogos(done) {
  for (const [key, brand] of Object.entries(BRANDS)) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { logo.online[key] = prepareLogo(img); done(); };
    img.src = brand.url;
  }
}
