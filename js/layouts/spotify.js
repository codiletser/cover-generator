'use strict';
// Spotify-style covers: saturated colors, their own fonts, one photo
{
  // Closest free matches to the Spotify typefaces
  const SANS = 'Figtree, ' + FONT;
  const WIDE = 'Archivo, ' + FONT;
  const NARROW = '"Sofia Sans Extra Condensed", ' + FONT;
  // name: [family, weight]
  const FONTS = { sans: [SANS, 800], medium: [SANS, 500], wide: [WIDE, 900], narrow: [NARROW, 700] };
  const FONT_NAMES = { sans: 'Rounded bold', medium: 'Rounded medium', wide: 'Wide heavy', narrow: 'Condensed' };
  const BRIGHT = ['#f037a5','#ffa42b','#ff7164','#f89ad0','#d8a6fb','#96c80f','#17d1a6','#fde54e','#c5b0d5','#8fbcf9','#afaffd','#ff4632'];
  const ACCENTS = ['#ffffff','#fde54e','#ff5fc4','#b388ff','#ff2d2d','#ffd27f','#1ed760','#121212'];
  const inkOn = fill => textColor !== 'auto' ? paint(textColor) : lum(fill) > 0.4 ? '#000' : '#fff';
  const inkName = fill => textColor !== 'auto' ? textColor : lum(fill) > 0.4 ? 'black' : 'white';
  const panel = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };

  defineLayout('photo', {
    brand: 'spotify',
    name: 'Cover Story',
    fields: [
      ['title','text','Title (use | for a new line)','Dance|Classics'],
      ['font','select','Font','sans', FONT_NAMES],
      ['size','select','Size','large',{large:'Large',medium:'Medium',small:'Small'}],
      ['pos','select','Position','bottom',{bottom:'Bottom left',low:'Bottom center',corner:'Top right',top:'Top, beside logo',middle:'Top center'}],
      ['accent','color','Text and logo color','#ffffff', ACCENTS],
    ],
    render(c, S, s) {
      drawBackground(c, 0, 0, S, S);
      const low = s.pos === 'bottom' || s.pos === 'low';
      if (low && bg.type === 'photo') {
        const g = c.createLinearGradient(0, S*0.55, 0, S);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
        panel(c, 0, S*0.55, S, S*0.45, g);
      }
      const [family, weight] = FONTS[s.font];
      const size = S * { large: 0.135, medium: 0.105, small: 0.072 }[s.size] * (s.font === 'narrow' ? 1.15 : 1);
      // [x, alignment, max width]
      const [x, align, max] = {
        bottom: [0.055, 'left', 0.9], low: [0.5, 'center', 0.9], corner: [0.955, 'right', 0.76],
        top: [0.155, 'left', 0.8], middle: [0.5, 'center', 0.9],
      }[s.pos];
      const lines = wrap(c, s.title, size, S*max, weight, family).filter(Boolean);
      const lh = size * 1.04;
      const first = low ? S*0.93 - (lines.length - 1) * lh
        : s.pos === 'middle' ? S*0.16 + size*0.75 : S*0.045 + size*0.75;
      lines.forEach((line, i) => text(c, line, S*x, first + i*lh, size, S*max, s.accent, weight, align, family));
      drawLogo(c, S, s.accent);
    },
  });

  defineLayout('thisis', {
    brand: 'spotify',
    name: 'This Is',
    fields: [
      ['head','text','Header','This Is'],
      ['name','text','Name','Artist Name'],
      ['fill','color','Color','#17d1a6', ['#17d1a6', ...BRIGHT.filter(v => v !== '#17d1a6')]],
    ],
    render(c, S, s) {
      panel(c, 0, 0, S, S, '#ffffff');
      panel(c, 0, S*0.5, S, S*0.5, s.fill);
      text(c, s.head.toUpperCase(), S/2, S*0.14, S*0.092, S*0.66, '#000', 900, 'center', WIDE);
      drawBackground(c, S*0.19, S*0.2, S*0.62, S*0.62);
      text(c, s.name, S/2, S*0.93, S*0.085, S*0.9, inkOn(s.fill), 800, 'center', SANS);
      drawLogo(c, S, 'black');
    },
  });

  defineLayout('frame', {
    brand: 'spotify',
    name: 'Spotlight',
    fields: [
      ['title','text','Title (use | for a new line)','megahits'],
      ['font','select','Font','sans', FONT_NAMES],
      ['fill','color','Color','#ff4632', ['#ff4632','#f037a5','#a7c55a','#c9e4dc', ...BRIGHT.slice(1, 9)]],
      ['border','select','Photo','frame',{frame:'With border',full:'Edge to edge'}],
    ],
    render(c, S, s) {
      panel(c, 0, 0, S, S, s.fill);
      const [family, weight] = FONTS[s.font];
      // Condensed letters are narrow, so they can be taller
      const size = S * (s.font === 'narrow' ? 0.155 : 0.125);
      const full = s.border === 'full';
      // White on the color when edge to edge, unless the color is very light
      const color = full && textColor === 'auto' ? (lum(s.fill) > 0.7 ? '#000' : '#fff') : inkOn(s.fill);
      // Right aligned beside the logo; a second line pushes the photo down
      const lines = wrap(c, s.title, size, S*0.76, weight, family).filter(Boolean).slice(0, 2);
      const top = lines.length > 1 ? 0.40 : 0.30;
      if (full) drawBackground(c, 0, S*(top - 0.08), S, S*(1.08 - top));
      else drawBackground(c, S*0.022, S*top, S*0.956, S*(0.978 - top));
      lines.forEach((line, i) => text(c, line, S*0.96, S * (0.142 + i*0.155),
        size, S*0.76, color, weight, 'right', family));
      drawLogo(c, S, color === '#000' || color === paint('black') ? 'black' : 'white');
    },
  });

  const SOFT = ['#e8a0dc','#d8ddff','#f7d7c4','#c9e4dc','#fde54e','#ffa42b','#8fbcf9','#17d1a6'];
  defineLayout('lowerband', {
    brand: 'spotify',
    name: 'Lower Band',
    fields: [
      ['title','text','Title (use | for a new line)','Essential|New Wave'],
      ['font','select','Font','sans', FONT_NAMES],
      ['fill','color','Color','#e8a0dc', SOFT],
      ['border','select','Photo','frame',{frame:'With border',full:'Edge to edge'}],
    ],
    render(c, S, s) {
      panel(c, 0, 0, S, S, s.fill);
      const [family, weight] = FONTS[s.font];
      const size = S * (s.font === 'narrow' ? 0.12 : 0.098);
      const lines = wrap(c, s.title, size, S*0.9, weight, family).filter(Boolean).slice(0, 2);
      const edge = s.border === 'full' ? 0 : S*0.022;
      drawBackground(c, edge, edge, S - 2*edge, S*0.7 - edge);
      lines.forEach((line, i) => text(c, line, S*0.045, S*0.925 - (lines.length - 1 - i) * size*1.08,
        size, S*0.9, inkOn(s.fill), weight, 'left', family));
      drawLogo(c, S);
    },
  });

  defineLayout('mix', {
    brand: 'spotify',
    name: 'Mix',
    fields: [
      ['title','text','Title (use | for a new line)','2000s Mix'],
      ['font','select','Font','sans', FONT_NAMES],
      ['fill','color','Color','#f3dcc0', ['#f3dcc0','#dfae72','#57a0f5','#ecd5ff','#9b8cff','#1ed760','#fde54e','#ff7164']],
    ],
    render(c, S, s) {
      drawBackground(c, 0, 0, S, S);
      const [family, weight] = FONTS[s.font];
      const size = S * (s.font === 'narrow' ? 0.105 : 0.082);
      const lines = wrap(c, s.title, size, S*0.84, weight, family).filter(Boolean).slice(0, 2);
      // The bar grows upwards with a second line
      const height = S*0.118 + (lines.length - 1) * size*1.05, top = S*0.935 - height;
      panel(c, 0, top, S*0.042, height, s.fill);
      panel(c, S*0.08, top, S*0.92, height, s.fill);
      lines.forEach((line, i) => text(c, line, S*0.11, top + S*0.059 + size*0.34 + i*size*1.05,
        size, S*0.86, inkOn(s.fill), weight, 'left', family));
      drawLogo(c, S, s.fill);
    },
  });
}
