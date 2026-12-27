import { gardenMoney } from './garden_money.js';
import { crownIcon,crowIcon } from './garden_pixels.js?v=112';

async function loadImage(path) {
  const image = new Image();
  image.src = path;
  await image.decode();
  return image;
}

// Render only the garden's top scores. No player names, history or save keys.
export async function makeGardenRecord({ best = 0, biggestLoss = 0 }) {
  const lost = biggestLoss > best;
  const [portraits, stamp] = await Promise.all([
    loadImage(new URL('../../resources/profiles/garden_faces.png', import.meta.url).href),
    loadImage(lost ? crowIcon : crownIcon)
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const pen = canvas.getContext('2d');
  pen.scale(3, 3);
  const rect = (color, ...args) => { pen.fillStyle = color; pen.fillRect(...args); };
  const type = (text, size, y, color, x = 180) => {
    pen.font = 'bold ' + size + 'px "Courier New", monospace';
    pen.textAlign = 'center';
    pen.fillStyle = color;
    pen.fillText(text, x, y, 306);
  };
  const green = '#78ff77';
  rect('#007c7c', 0, 0, 360, 450);
  rect('#004746', 20, 20, 328, 418);
  rect('#111', 14, 14, 328, 418);
  rect('#fff', 14, 14, 326, 416);
  rect('#cccac1', 16, 16, 322, 412);
  rect('#000580', 19, 19, 316, 26);
  type('Enter the Market', 16, 37, '#fff', 106);
  rect('#cccac1', 311, 23, 19, 18);
  type('×', 18, 38, '#111', 320);
  rect('#000b04', 20, 50, 314, 338);
  const w = portraits.naturalWidth / 4, h = portraits.naturalHeight / 3;
  pen.drawImage(portraits, 3*w, lost ? 0 : 2*h, w, h, 66, 63, 228, 228);
  pen.imageSmoothingEnabled = false;
  pen.drawImage(stamp, 232, 215, 80, 80);
  type(lost ? 'STOLEN BY A CROW' : 'RECORD PAYOUT', 17, 316, green);
  type((lost ? '−' : '+') + gardenMoney(Math.max(best, biggestLoss) / 1000), 40, 364, lost ? '#ff897c' : green);
  type('Sell or wait?', 18, 413, '#131322');
  return canvas.toDataURL('image/png');
}
