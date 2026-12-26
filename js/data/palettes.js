'use strict';
// Order: base, accent, second accent, light
const PALETTE_GROUPS = {
  'Editorial': {
    'Station':       ['#f0163a', '#ff5c95', '#ff6a1f', '#ffb27a'],
    'Discovery':     ['#451a92', '#2c4ab5', '#1b9e7a', '#3fa890'],
    'New music':     ['#ef9096', '#e8261c', '#e92b7d', '#f4b6bc'],
    'Emerald':       ['#019d3c', '#00e0a0', '#03cb86', '#7acda0'],
    'Violet':        ['#5b2bb5', '#9973ea', '#8f73df', '#d1c9dd'],
    'Electric blue': ['#0008b0', '#0090ff', '#0335ee', '#9fb8ff'],
    'Midnight pink': ['#03030a', '#1c1c8c', '#f0006a', '#aab4d8'],
    'Classical':     ['#5a1a8a', '#a04cc8', '#d9a441', '#f0d9a0'],
    'Winter':        ['#7a0f12', '#c4252a', '#e8707a', '#f6c4c0'],
    'Gold':          ['#4a3c00', '#d4b000', '#9a8000', '#ffe860'],
    'Orange':        ['#5a1a00', '#ff6400', '#b23c00', '#ffb070'],
    'Steel blue':    ['#1c2a4a', '#4b7ac0', '#2f4f86', '#c4d8f0'],
  },
  'Saturated': {
    'Hot pink':   ['#f037a5', '#ffa42b', '#ff4632', '#f89ad0'],
    'Lime pop':   ['#96c80f', '#17d1a6', '#fde54e', '#e8ffd0'],
    'Violet pop': ['#8400e7', '#d8a6fb', '#2d46b9', '#afaffd'],
    'Tomato':     ['#ff4632', '#e8115b', '#ffc864', '#ffd1dc'],
  },
  'Black & white': {
    'Black':    ['#000000', '#3a3a3a', '#8a8a8a', '#ffffff'],
    'White':    ['#ffffff', '#111111', '#9a9a9a', '#e6e6e6'],
    'Graphite': ['#17171a', '#45454d', '#73737c', '#d2d2d8'],
    'Ivory':    ['#f4efe6', '#1b1b1b', '#c9bca6', '#fffaf0'],
  },
  'Modern': {
    'Lime':       ['#0d0d0d', '#c6ff00', '#5b5bff', '#f5ffd1'],
    'Lagoon':     ['#003b3b', '#00a6a6', '#ff7a3d', '#9ff2e4'],
    'Aurora':     ['#0b1026', '#3ee6c4', '#7b5cff', '#d7fff5'],
    'Peach':      ['#ffb59a', '#ff6f61', '#ffd6a5', '#fff1e6'],
    'Cobalt':     ['#1f3bd6', '#f3ead8', '#ff6b35', '#ffffff'],
    'Cherry':     ['#2b0a0f', '#d7263d', '#7a1f2b', '#ffd9d0'],
    'Sage':       ['#9caf88', '#e8e4d8', '#556b4f', '#f6f4ee'],
    'Lavender':   ['#b9a7ff', '#ffd1f0', '#7c6cf0', '#f4efff'],
    'Terracotta': ['#b5533c', '#e9a178', '#5c2e23', '#f3dccb'],
  },
};
const PALETTES = Object.assign({}, ...Object.values(PALETTE_GROUPS));
