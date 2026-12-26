'use strict';
// Turns the rows of js/data/suggested.js into gallery items
const PHOTOS = SUGGESTED.map(([name, file, id, author]) => {
  const src = size => `https://images.unsplash.com/${file}?w=${size}&h=${size}&fit=crop&q=80`;
  return {
    name, thumb: src(300), url: src(3000),
    credit: { name: author, link: 'https://unsplash.com/photos/' + id, via: 'Unsplash', viaLink: 'https://unsplash.com/' },
  };
});

// crossOrigin keeps the canvas exportable
function loadRemote(url, done, fail) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => done(img);
  img.onerror = () => fail?.();
  img.src = url;
}
