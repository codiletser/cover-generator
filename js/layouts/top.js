'use strict';
defineLayout('top', {
  name: 'Light Top',
  fields: [
    ['head','text','Header','Top 100'],
    ['title','text','Name','Global'],
  ],
  render(c, S, s) {
    const color = paint(textColor === 'white' ? 'white' : 'black');
    c.fillStyle = textColor === 'white' ? '#141416' : '#f5f5f5'; c.fillRect(0, 0, S, S);
    text(c, s.head, S*0.04, S*0.11, S*0.105, S*0.62, color);
    text(c, s.title, S*0.04, S*0.295, S*0.122, S*0.92, color, 700);
    drawBackground(c, S*0.04, S*0.345, S*0.92, S*0.615);
    drawLogo(c, S, textColor === 'white' ? 'white' : 'black');
  },
});
