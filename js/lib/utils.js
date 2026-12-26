'use strict';
const FONT = 'Inter, -apple-system, "Segoe UI", sans-serif';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => hex(mix(rgb(a), rgb(b), t));
const lum = h => { const [r,g,b] = rgb(h); return (0.299*r + 0.587*g + 0.114*b) / 255; };

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function setFont(c, size, weight, family = FONT) {
  c.font = `${weight} ${size}px ${family}`;
  c.letterSpacing = `${-size * 0.02}px`;
}

// Safari (also on iPhone) ignores ctx.filter, so test it by blurring one pixel
const HAS_FILTER = (() => {
  const c = canvas(9, 9).getContext('2d');
  c.filter = 'blur(2px)';
  c.fillRect(4, 4, 1, 1);
  return c.getImageData(2, 4, 1, 1).data[3] > 0;
})();

// Blur without ctx.filter: three box passes are close to a Gaussian of that radius
function boxBlur(target, radius) {
  const r = Math.round(radius);
  if (r < 1) return target;
  const x = target.getContext('2d'), { width: w, height: h } = target;
  const image = x.getImageData(0, 0, w, h), d = image.data;
  let src = new Float32Array(d.length), out = new Float32Array(d.length);
  for (let i = 0; i < d.length; i += 4) { // premultiply so transparent pixels add no color
    const a = d[i + 3] / 255;
    src[i] = d[i] * a; src[i + 1] = d[i + 1] * a; src[i + 2] = d[i + 2] * a; src[i + 3] = d[i + 3];
  }
  // Average each line over 2r+1 pixels, repeating the edge pixel outside
  const pass = (lines, length, lineStep, step) => {
    for (let l = 0; l < lines; l++) for (let k = 0; k < 4; k++) {
      const at = i => l * lineStep + Math.min(length - 1, Math.max(0, i)) * step + k;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += src[at(i)];
      for (let i = 0; i < length; i++) {
        out[at(i)] = sum / (2 * r + 1);
        sum += src[at(i + r + 1)] - src[at(i - r)];
      }
    }
    [src, out] = [out, src];
  };
  for (let n = 0; n < 3; n++) { pass(h, w, w * 4, 4); pass(w, h, 4, w * 4); }
  for (let i = 0; i < d.length; i += 4) {
    const a = src[i + 3], k = a ? 255 / a : 0;
    d[i] = src[i] * k; d[i + 1] = src[i + 1] * k; d[i + 2] = src[i + 2] * k; d[i + 3] = a;
  }
  x.putImageData(image, 0, 0);
  return target;
}

let textShadow = false;

// One line of text, shrunk if wider than maxW
function text(c, str, x, y, size, maxW, color, weight = 600, align = 'left', family = FONT) {
  if (!str) return;
  setFont(c, size, weight, family);
  const w = c.measureText(str).width;
  if (w > maxW) setFont(c, size * maxW / w, weight, family);
  c.fillStyle = color;
  c.textAlign = align;
  c.save();
  if (textShadow) { c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = size * 0.18; c.shadowOffsetY = size * 0.04; }
  c.fillText(str, x, y);
  c.restore();
}

// Greedy wrap; "|" forces a new line
function wrap(c, str, size, maxW, weight = 600, family = FONT) {
  setFont(c, size, weight, family);
  return str.split('|').flatMap(part => {
    const lines = [''];
    for (const word of part.trim().split(/\s+/)) {
      const next = (lines.at(-1) + ' ' + word).trim();
      if (lines.at(-1) && c.measureText(next).width > maxW) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    return lines;
  });
}

// Automatic text color: look at the pixels behind the text (box in fractions of the canvas)
let textColor = 'auto';
function ink(c, x, y, w, h, limit = 0.65) {
  if (textColor !== 'auto') return textColor;
  const S = c.canvas.width;
  const d = c.getImageData(x*S, y*S, w*S, h*S).data;
  let sum = 0, n = 0;
  for (let i = 0; i < d.length; i += 4 * 17, n++) sum += 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2];
  return sum / n / 255 > limit ? 'black' : 'white';
}
const paint = (color, alpha = 1) => css(color === 'black' ? [0,0,0] : [255,255,255], alpha);
