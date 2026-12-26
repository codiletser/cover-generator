'use strict';
// One photo shared by every template
const photo = { img: null, zoom: 1, x: 0.5, y: 0.5 };

function drawPhoto(c, x, y, w, h, filter = 'none', tint) {
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (!photo.img) {
    c.fillStyle = '#c9c9ce'; c.fillRect(x, y, w, h);
    text(c, 'Upload a photo', x + w/2, y + h/2, w * 0.045, w, '#6b6b72', 400, 'center');
  } else {
    const img = photo.img;
    const k = Math.max(w / img.width, h / img.height) * photo.zoom;
    const dw = img.width * k, dh = img.height * k;
    if (filter !== 'none') c.filter = 'grayscale(1)';
    c.drawImage(img, x - (dw - w) * photo.x, y - (dh - h) * photo.y, dw, dh);
    c.filter = 'none';
    if (filter !== 'none' && !HAS_FILTER) { // same black & white through a blend mode
      c.globalCompositeOperation = 'saturation';
      c.fillStyle = '#808080'; c.fillRect(x, y, w, h);
      c.globalCompositeOperation = 'source-over';
    }
    if (filter === 'tint') {
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = tint; c.fillRect(x, y, w, h);
    }
  }
  c.restore();
}

