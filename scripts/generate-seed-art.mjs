// Generates original placeholder artwork (SVG) for the seeded catalog + brand.
// Replace with real photography from /admin at any time.
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('public/seed');
const BRAND = path.resolve('public/brand');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(BRAND, { recursive: true });

const RED = '#DB2429', CREAM = '#FFF9F1', INK = '#2B1D1C';
const font = `font-family="'Bricolage Grotesque','Plus Jakarta Sans',Poppins,Arial,sans-serif"`;

const star = (x, y, r, fill) =>
  `<path transform="translate(${x} ${y})" d="M0 ${-r} C ${r * 0.18} ${-r * 0.18} ${r * 0.18} ${-r * 0.18} ${r} 0 C ${r * 0.18} ${r * 0.18} ${r * 0.18} ${r * 0.18} 0 ${r} C ${-r * 0.18} ${r * 0.18} ${-r * 0.18} ${r * 0.18} ${-r} 0 C ${-r * 0.18} ${-r * 0.18} ${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="${fill}"/>`;
const heart = (x, y, s, fill) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8 C -14 -6 -6 -20 0 -10 C 6 -20 14 -6 0 8Z" fill="${fill}"/>`;
const flower = (x, y, r, fill, center = CREAM) => {
  let p = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    p += `<circle cx="${x + Math.cos(a) * r * 0.62}" cy="${y + Math.sin(a) * r * 0.62}" r="${r * 0.48}" fill="${fill}"/>`;
  }
  return p + `<circle cx="${x}" cy="${y}" r="${r * 0.38}" fill="${center}"/>`;
};
const blob = (cx, cy, r, fill, seed = 1) => {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = r * (0.86 + 0.16 * Math.sin(i * 2.3 + seed));
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[(i + 1) % pts.length], p0 = pts[i];
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
    d += ` Q${p0[0]},${p0[1]} ${mx},${my}`;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
};

function label(x, y, w, name, sub, color, bg) {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${w * 0.95}" rx="${w * 0.12}" fill="${bg}"/>
    <text x="${x + w / 2}" y="${y + w * 0.2}" text-anchor="middle" ${font} font-size="${w * 0.075}" font-weight="600" letter-spacing="2" fill="${color}">LOVELY GIRL</text>
    ${heart(x + w / 2, y + w * 0.36, w * 0.007, color)}
    <text x="${x + w / 2}" y="${y + w * 0.56}" text-anchor="middle" ${font} font-size="${w * 0.16}" font-weight="800" fill="${color}">${name[0]}</text>
    <text x="${x + w / 2}" y="${y + w * 0.72}" text-anchor="middle" ${font} font-size="${w * 0.16}" font-weight="800" fill="${color}">${name[1] || ''}</text>
    <text x="${x + w / 2}" y="${y + w * 0.86}" text-anchor="middle" ${font} font-size="${w * 0.065}" font-weight="500" fill="${color}" opacity=".8">${sub}</text>
  </g>`;
}

// ---- product shapes (drawn around origin, ~ 260 wide) ----
function bottle(c) {
  return `<g>
    <rect x="-46" y="-330" width="92" height="90" rx="18" fill="${c.cap}"/>
    <rect x="-34" y="-250" width="68" height="40" fill="${c.cap}" opacity=".85"/>
    <path d="M-120 -150 Q-120 -215 -40 -215 L40 -215 Q120 -215 120 -150 L120 200 Q120 240 80 240 L-80 240 Q-120 240 -120 200Z" fill="${c.body}"/>
    <path d="M-92 -140 Q-92 -180 -60 -186 L-60 200 L-92 200Z" fill="#fff" opacity=".28"/>
    ${label(-88, -90, 176, c.short, c.size, c.ink, c.label)}
  </g>`;
}
function tube(c) {
  return `<g>
    <path d="M-120 -300 L120 -300 L104 180 Q100 200 80 200 L-80 200 Q-100 200 -104 180Z" fill="${c.body}"/>
    <rect x="-125" y="-318" width="250" height="26" rx="6" fill="${c.body}" opacity=".85"/>
    <path d="M-92 -280 L-70 -280 L-78 180 L-92 180Z" fill="#fff" opacity=".25"/>
    <rect x="-78" y="196" width="156" height="70" rx="20" fill="${c.cap}"/>
    ${label(-84, -210, 168, c.short, c.size, c.ink, c.label)}
  </g>`;
}
function jar(c) {
  return `<g>
    <rect x="-150" y="-150" width="300" height="80" rx="26" fill="${c.cap}"/>
    <rect x="-150" y="-110" width="300" height="20" fill="${c.cap}" opacity=".7"/>
    <path d="M-160 -70 L160 -70 Q172 -70 172 -50 L172 150 Q172 190 132 190 L-132 190 Q-172 190 -172 150 L-172 -50 Q-172 -70 -160 -70Z" fill="${c.body}"/>
    <path d="M-150 -50 L-120 -50 L-120 170 L-150 160Z" fill="#fff" opacity=".25"/>
    ${label(-92, -52, 184, c.short, c.size, c.ink, c.label)}
  </g>`;
}
const SHAPE = { bottle, tube, jar };

const products = [
  { slug: 'glow-juice-toner', shape: 'bottle', short: ['Glow', 'Juice'], size: 'toner · 200 ml', body: '#FFB4A8', cap: RED, label: CREAM, ink: RED, bg: '#FFE7DF', blob: '#FFCFC4' },
  { slug: 'calm-down-toner', shape: 'bottle', short: ['Calm', 'Down'], size: 'toner · 200 ml', body: '#CFE3C8', cap: '#6E9B6A', label: CREAM, ink: '#3F6B3D', bg: '#F1F6EC', blob: '#DDEBD7' },
  { slug: 'fresh-start-toner', shape: 'bottle', short: ['Fresh', 'Start'], size: 'toner · 150 ml', body: '#FFE0A8', cap: '#E8A93A', label: CREAM, ink: '#A5661A', bg: '#FFF4DE', blob: '#FFE8BC' },
  { slug: 'bubble-crush-cleanser', shape: 'tube', short: ['Bubble', 'Crush'], size: 'gel cleanser · 150 ml', body: RED, cap: '#A8141A', label: CREAM, ink: RED, bg: '#FFE1DC', blob: '#FFC9C1' },
  { slug: 'milky-hug-cleanser', shape: 'tube', short: ['Milky', 'Hug'], size: 'cream cleanser · 150 ml', body: '#FFF1E2', cap: RED, label: RED, ink: CREAM, bg: '#F8E6D6', blob: '#F2D7C0' },
  { slug: 'pore-pop-cleanser', shape: 'tube', short: ['Pore', 'Pop'], size: 'foam cleanser · 120 ml', body: '#E7CDB8', cap: '#8A5A44', label: CREAM, ink: '#8A5A44', bg: '#F6EBE1', blob: '#EBD9CA' },
  { slug: 'cloud-kiss-gel-cream', shape: 'jar', short: ['Cloud', 'Kiss'], size: 'gel cream · 50 ml', body: '#E6D8F3', cap: '#8E6BB8', label: CREAM, ink: '#6E4C99', bg: '#F5EEFB', blob: '#E9DDF6' },
  { slug: 'barrier-bestie-cream', shape: 'jar', short: ['Barrier', 'Bestie'], size: 'cream · 50 ml', body: RED, cap: '#A8141A', label: CREAM, ink: RED, bg: '#FFE6E0', blob: '#FFCFC6' },
  { slug: 'dewy-date-moisturizer', shape: 'jar', short: ['Dewy', 'Date'], size: 'SPF 30 · 50 ml', body: '#FFD3CE', cap: '#F07A6E', label: CREAM, ink: '#C9473B', bg: '#FFF0EC', blob: '#FFDCD6' },
];

const svg = (w, h, body, bg = CREAM) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>\n`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.12}" fill="${INK}" opacity=".08"/>`;
const write = (dir, name, content) => fs.writeFileSync(path.join(dir, name), content);

for (const p of products) {
  const draw = SHAPE[p.shape];
  // shot 1 — hero product on blob
  write(OUT, `${p.slug}-1.svg`, svg(800, 1000, `
    ${blob(400, 520, 330, p.blob, p.slug.length)}
    ${star(150, 180, 34, RED)}${star(660, 820, 22, p.cap)}${heart(650, 200, 2.4, RED)}
    ${flower(140, 820, 40, '#fff', p.cap)}
    ${shadow(400, 800, 200)}
    <g transform="translate(400 ${p.shape === 'jar' ? 600 : 545})">${draw(p)}</g>`, p.bg));
  // shot 2 — tilted with texture swatch
  write(OUT, `${p.slug}-2.svg`, svg(800, 1000, `
    <circle cx="560" cy="300" r="190" fill="${p.blob}"/>
    <path d="M430 300 C 470 220 640 210 690 290 C 740 370 620 420 560 400 C 480 380 400 380 430 300Z" fill="#fff" opacity=".85"/>
    <path d="M470 300 C 520 260 610 260 650 300" stroke="${p.body}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/>
    ${star(680, 140, 26, RED)}${heart(140, 160, 2, p.cap)}
    <circle cx="200" cy="780" r="16" fill="${p.cap}" opacity=".5"/><circle cx="240" cy="820" r="9" fill="${p.cap}" opacity=".4"/>
    ${shadow(360, 860, 170)}
    <g transform="translate(330 ${p.shape === 'jar' ? 660 : 610}) rotate(-12) scale(.9)">${draw(p)}</g>`, CREAM));
}

// ---- categories ----
const cats = { toners: [0, 1, 2], cleansers: [3, 4, 5], moisturizers: [6, 7, 8] };
const catBg = { toners: '#FFD3CE', cleansers: '#FFE6D5', moisturizers: '#F9DDE6' };
for (const [slug, idx] of Object.entries(cats)) {
  const [a, b, c] = idx.map((i) => products[i]);
  write(OUT, `cat-${slug}.svg`, svg(800, 800, `
    ${blob(400, 430, 300, '#fff', idx[0])}
    ${star(110, 120, 30, RED)}${heart(690, 140, 2.2, RED)}${flower(680, 680, 36, RED)}
    ${shadow(400, 690, 260)}
    <g transform="translate(240 520) scale(.62) rotate(-8)">${SHAPE[b.shape](b)}</g>
    <g transform="translate(560 530) scale(.62) rotate(8)">${SHAPE[c.shape](c)}</g>
    <g transform="translate(400 500) scale(.74)">${SHAPE[a.shape](a)}</g>`, catBg[slug]));
}

// ---- hero ----
const trio = [products[0], products[3], products[6]];
const heroArt = (w, h, sx, sy) => svg(w, h, `
  <path d="M${w * 0.14} ${h} L${w * 0.14} ${h * 0.42} A ${w * 0.36} ${w * 0.36} 0 0 1 ${w * 0.86} ${h * 0.42} L${w * 0.86} ${h}Z" fill="${RED}"/>
  ${blob(w * 0.5, h * 0.72, w * 0.33, '#FF6B66', 3)}
  ${star(w * 0.1, h * 0.14, 40 * sx, RED)}${star(w * 0.9, h * 0.22, 28 * sx, '#FFB4A8')}
  ${heart(w * 0.82, h * 0.1, 3 * sx, RED)}${flower(w * 0.12, h * 0.66, 46 * sx, '#FFD3CE', RED)}
  ${flower(w * 0.9, h * 0.6, 34 * sx, CREAM, RED)}
  <g transform="translate(${w * 0.3} ${h * 0.8}) scale(${0.62 * sx}) rotate(-9)">${tube(trio[1])}</g>
  <g transform="translate(${w * 0.7} ${h * 0.84}) scale(${0.62 * sx}) rotate(7)">${jar(trio[2])}</g>
  <g transform="translate(${w * 0.5} ${h * 0.72}) scale(${0.78 * sx})">${bottle(trio[0])}</g>
`, '#FFE7DF');
write(OUT, 'hero.svg', heroArt(1000, 1000, 1, 1));
write(OUT, 'hero-mobile.svg', heroArt(800, 900, 0.85, 0.85));

// ---- brand intro ----
write(OUT, 'brand.svg', svg(900, 1100, `
  <rect x="110" y="90" width="680" height="900" rx="340" fill="#FFD3CE"/>
  <rect x="160" y="140" width="580" height="800" rx="290" fill="${CREAM}"/>
  ${blob(450, 560, 220, '#FFE7DF', 5)}
  ${star(130, 140, 36, RED)}${star(780, 920, 30, RED)}${heart(760, 210, 3, RED)}${flower(150, 900, 50, RED)}
  <text x="450" y="300" text-anchor="middle" ${font} font-size="54" font-weight="800" fill="${RED}">hi, lovely</text>
  ${shadow(450, 830, 190)}
  <g transform="translate(360 700) scale(.7) rotate(-6)">${bottle(products[1])}</g>
  <g transform="translate(560 720) scale(.62) rotate(6)">${jar(products[7])}</g>`, CREAM));

// ---- promo ----
write(OUT, 'promo.svg', svg(1200, 800, `
  ${blob(820, 420, 330, '#E81F26', 2)}
  ${star(1100, 120, 40, CREAM)}${star(560, 700, 26, '#FFB4A8')}${heart(620, 120, 3, CREAM)}${flower(1110, 680, 46, '#FFB4A8', CREAM)}
  ${shadow(830, 690, 300)}
  <g transform="translate(660 600) scale(.66) rotate(-10)">${tube(products[4])}</g>
  <g transform="translate(1000 640) scale(.62) rotate(8)">${jar(products[8])}</g>
  <g transform="translate(830 560) scale(.8)">${bottle(products[0])}</g>`, RED));

// ---- instagram tiles ----
const tiles = [
  [products[0], '#FFE7DF', 0], [products[3], '#FFD3CE', -14], [products[6], '#F5EEFB', 10],
  [products[7], '#FFF1E2', -6], [products[4], '#F8E6D6', 12], [products[1], '#F1F6EC', -10],
];
tiles.forEach(([p, bg, rot], i) => {
  write(OUT, `insta-${i + 1}.svg`, svg(600, 600, `
    ${blob(300, 310, 220, '#fff', i)}${star(90, 90, 26, RED)}${heart(520, 520, 2, RED)}
    <g transform="translate(300 ${p.shape === 'jar' ? 340 : 320}) scale(.62) rotate(${rot})">${SHAPE[p.shape](p)}</g>`, bg));
});

// Brand logo/favicons come from the real logo file (public/brand), not generated here.

console.log('Seed art written to public/seed and public/brand');
