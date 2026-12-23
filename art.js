// Product pictures: free photos from Unsplash with the background removed. Products added later get a drawn box.
let n = 0;
const wrap = (defs, body) => {
  const id = `a${n++}`;
  const fix = (s) => s.replaceAll('@', id);
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 400 400');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', 'art');
  s.innerHTML = `<defs>${fix(defs)}</defs>${fix(body)}`;
  return s;
};
const grad = (id, stops, a = 'x1="0" y1="0" x2="1" y2="1"') =>
  `<linearGradient id="@${id}" ${a}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const shade = (cx, cy, rx, ry) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0b0920" opacity=".22" filter="url(#@blur)"/>`;
const blur =
  '<filter id="@blur" x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation="9"/></filter>';

const photo = (name) => () => {
  const img = new Image();
  img.src = new URL(`photos/${name}.webp`, import.meta.url).href;
  img.alt = '';
  img.className = 'art';
  img.draggable = false;
  return img;
};
const box = () =>
  wrap(
    blur +
      grad('x', [
        [0, '#d9b48a'],
        [1, '#a87b4b'],
      ]),
    `${shade(200, 340, 130, 12)}<path d="M80 140l120-50 120 50v140l-120 56-120-56z" fill="url(#@x)"/><path d="M200 196v140l120-56V140z" fill="#8f6538"/><path d="M80 140l120 56 120-56-120-50z" fill="#e8c9a1"/><path d="M140 115l120 56v44l-22 10v-44L118 125z" fill="#f4e3c6"/>`,
  );

// picture, color behind it, color of the words on it
const looks = {
  1: [photo('phone'), '#bcd0ff', '#0e1b3d'],
  2: [photo('shoe'), '#1a56f0', '#ffffff'],
  3: [photo('mixer'), '#ffb0cd', '#0e1b3d'],
  4: [photo('book'), '#ffd447', '#0e1b3d'],
  5: [photo('ship'), '#9ed9ff', '#0e1b3d'],
};
export const look = (id) => {
  const [draw, tint, ink] = looks[id] ?? [box, '#c8f0d0', '#0e1b3d'];
  return { draw, tint, ink };
};
