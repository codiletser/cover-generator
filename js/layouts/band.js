'use strict';
defineLayout('band', {
  name: 'Band',
  fields: [
    ['title','preset','Label','Essentials',['Essentials','Next Steps','Deep Cuts','Set List','Influences','Inspired By',
      'Love Songs','Chill','Live','Written by','Produced by']],
    ['band','color','Band color','#a9b0c0',['#a9b0c0','#98bed1','#ff8a6b','#d4ac95','#b6b6b6','#abbfbf',
      '#b8b3b4','#9bb8d0','#8e7bf1','#dba191','#998c82','#f8fc6c']],
    // '' = automatic. Suggestions are tones of the band, so the title matches the background
    ['ink','ink','Title color','', s => [blend(s.band, '#000000', 0.7), blend(s.band, '#ffffff', 0.8), '#ffffff', '#000000']],
  ],
  render(c, S, s) {
    const top = S * 0.313;
    const auto = lum(s.band) < 0.42 ? 'white' : 'black';
    c.fillStyle = s.band; c.fillRect(0, 0, S, S);
    drawBackground(c, 0, top, S, S - top, s.band);
    text(c, s.title, S*0.045, S*0.262, S*0.125, S*0.91, s.ink || paint(textColor === 'auto' ? auto : textColor));
    drawLogo(c, S, auto);
  },
});
