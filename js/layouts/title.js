'use strict';
defineLayout('title', {
  name: 'Title',
  fields: [
    ['title','text','Title (use | for a new line)','Today’s|Hits'],
    ['sub','text','Lighter second line (optional)',''],
    ['pos','select','Position','bottom',{corner:'Small, top left (with logo)',top:'Top left',center:'Centered',bottom:'Bottom left',smallLeft:'Small, bottom left',smallRight:'Small, bottom right'}],
    ['shade','select','Darken behind text','auto',{auto:'On photos (bottom)',on:'Always (bottom)',off:'Never'}],
  ],
  render(c, S, s) {
    drawBackground(c, 0, 0, S, S);
    const low = s.pos === 'smallLeft' || s.pos === 'smallRight';
    const shade = (s.pos === 'bottom' || low) && (s.shade === 'on' || (s.shade === 'auto' && bg.type === 'photo'));
    if (shade) {
      const g = c.createLinearGradient(0, S*0.5, 0, S);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)');
      c.fillStyle = g; c.fillRect(0, S*0.5, S, S*0.5);
    }
    if (s.pos === 'corner') {
      // Two small lines beside the logo; the first one is the lighter of the two
      const small = S * 0.065;
      const parts = [...s.title.split('|'), s.sub].filter(Boolean);
      const color = ink(c, 0.04, 0.03, 0.4, 0.14);
      parts.forEach((line, i) => text(c, line, S*0.045, S*0.083 + i*small*1.18, small, S*0.6,
        paint(color, i === 0 && parts.length > 1 ? 0.7 : 1)));
      drawLogo(c, S);
      return;
    }
    if (low) {
      // Same small pair of lines as the top corner, resting on the bottom
      const small = S * 0.065, right = s.pos === 'smallRight';
      const parts = [...s.title.split('|'), s.sub].filter(Boolean);
      const color = ink(c, right ? 0.5 : 0.04, 0.8, 0.46, 0.16);
      parts.forEach((line, i) => text(c, line, S*(right ? 0.955 : 0.045), S*0.945 - (parts.length - 1 - i)*small*1.18,
        small, S*0.6, paint(color, i === 0 && parts.length > 1 ? 0.7 : 1), 600, right ? 'right' : 'left'));
      drawLogo(c, S);
      return;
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
