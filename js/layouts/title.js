'use strict';
defineLayout('title', {
  name: 'Title',
  fields: [
    ['title','text','Title (use | for a new line)','Today’s|Hits'],
    ['sub','text','Lighter second line (optional)',''],
    ['pos','select','Position','bottom',{top:'Top left',center:'Centered',bottom:'Bottom left'}],
    ['shade','select','Darken behind text','auto',{auto:'On photos (bottom)',on:'Always (bottom)',off:'Never'}],
  ],
  render(c, S, s) {
    drawBackground(c, 0, 0, S, S);
    const shade = s.pos === 'bottom' && (s.shade === 'on' || (s.shade === 'auto' && bg.type === 'photo'));
    if (shade) {
      const g = c.createLinearGradient(0, S*0.5, 0, S);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)');
      c.fillStyle = g; c.fillRect(0, S*0.5, S, S*0.5);
    }
    const size = S * 0.115, lh = size * 1.06, center = s.pos === 'center';
    const lines = wrap(c, s.title, size, S * 0.87).filter(Boolean).map(t => [t, 1]);
    if (s.sub) lines.push([s.sub, 0.7]);
    const block = (lines.length - 1) * lh;
    const first = { top: S*0.18, center: S/2 - block/2 + size*0.35, bottom: S*0.925 - block }[s.pos];
    const color = ink(c, 0.08, Math.max(0, first/S - 0.09), 0.6, Math.min(0.4, block/S + 0.1));
    lines.forEach(([line, alpha], i) =>
      text(c, line, center ? S/2 : S*0.07, first + i*lh, size, S*0.87, paint(color, alpha), 600, center ? 'center' : 'left'));
    // Top-left titles match personal playlists, which carry no logo
    if (s.pos !== 'top') drawLogo(c, S);
  },
});
