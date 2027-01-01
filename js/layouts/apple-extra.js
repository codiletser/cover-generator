'use strict';
{
  defineLayout('video', {
    name: 'Framed Video',
    fields: [
      ['title','text','Title','Video Essentials'],
      ['band','color','Color','#c9ada0', ['#c9ada0','#b9b1aa','#a9b0c0','#98bed1','#d4ac95','#abbfbf','#8e7bf1','#dba191']],
    ],
    render(c, S, s) {
      c.fillStyle = s.band; c.fillRect(0, 0, S, S);
      const auto = lum(s.band) < 0.42 ? 'white' : 'black';
      text(c, s.title, S*0.06, S*0.3, S*0.105, S*0.88, paint(textColor === 'auto' ? auto : textColor));
      // The photo or background sits in a rounded card
      const x = S*0.06, y = S*0.41, w = S*0.88, h = S*0.5;
      c.save();
      c.beginPath(); c.roundRect(x, y, w, h, S*0.028); c.clip();
      drawBackground(c, x, y, w, h, s.band);
      c.restore();
      drawLogo(c, S, auto);
    },
  });

  defineLayout('home', {
    name: 'At Home',
    fields: [
      ['title','text','Title (use | for a new line)','At home with|Artist|Playlist'],
      ['fill','color','Color','#000000', ['#000000','#17171a','#ffffff','#f4efe6','#451a92','#7a0f12']],
    ],
    render(c, S, s) {
      c.fillStyle = s.fill; c.fillRect(0, 0, S, S);
      const auto = lum(s.fill) < 0.5 ? 'white' : 'black';
      const color = paint(textColor === 'auto' ? auto : textColor);
      const lines = s.title.split('|').slice(0, 3);
      // The first line is the lighter one
      lines.forEach((line, i) => text(c, line, S*0.045, S*(0.105 + i*0.09), S*0.08, i ? S*0.9 : S*0.62,
        color, i || lines.length === 1 ? 600 : 400));
      drawBackground(c, S*0.03, S*0.36, S*0.94, S*0.61);
      drawLogo(c, S, auto);
    },
  });
}
