'use strict';
defineLayout('year', {
  name: 'Big Year',
  fields: [
    ['head','text','Header','Top 100'],
    ['sub','text','Light line (optional)','Global'],
    ['title','text','Name','Radio Hits'],
    ['year','text','Year','2026'],
  ],
  render(c, S, s) {
    drawBackground(c, 0, 0, S, S);
    const x = S*0.047;
    const head = ink(c, 0.05, 0.05, 0.4, 0.08), main = ink(c, 0.05, 0.45, 0.8, 0.45);
    text(c, s.head, x, S*0.118, S*0.09, S*0.62, paint(head));
    text(c, s.sub, x, S*0.5, S*0.078, S*0.9, paint(main, 0.68));
    text(c, s.title, x, S*0.61, S*0.078, S*0.9, paint(main));
    text(c, s.year, x, S*0.93, S*0.37, S*0.9, paint(main));
    drawLogo(c, S);
  },
});
