'use strict';
defineLayout('decade', {
  name: 'Decades',
  fields: [
    ['title','text','Title','Hits'],
    ['number','text','Big number','90'],
    ['main','color','Color','#e5ae00',['#e5ae00','#ee2277','#2f6bf0','#17a673','#ff6a2b','#8e5cf0','#e8261c','#98bed1']],
  ],
  // Two solid blocks: it does not use the background
  render(c, S, s) {
    // The other color is a deep shade of the chosen one, or a pale one if that is already dark
    const other = lum(s.main) < 0.25 ? blend(s.main, '#ffffff', 0.8) : blend(s.main, '#000000', 0.72);
    c.fillStyle = s.main; c.fillRect(0, 0, S, S);
    c.fillStyle = other; c.fillRect(0, S/2, S, S/2);
    text(c, s.title, S*0.045, S*0.45, S*0.12, S*0.91, other);
    text(c, s.number, S*0.04, S*0.745, S*0.27, S*0.91, s.main);
    drawLogo(c, S, lum(s.main) < 0.75 ? 'white' : 'black');
  },
});
