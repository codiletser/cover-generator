'use strict';
// Layouts place the text. Backgrounds paint behind it. Any layout works with any background.
const LAYOUTS = {};
const BACKGROUNDS = {};
const defineLayout = (id, layout) => { LAYOUTS[id] = { brand: 'apple', ...layout }; };
// colors: [[palette index, label]] shown as pickers. paint(ctx, size, palette, seed)
const defineBackground = (id, background) => { BACKGROUNDS[id] = background; };
