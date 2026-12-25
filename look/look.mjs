// The GI Atlas of India as tied cloth: India drawn in dots, one for every
// registered entry, placed somewhere inside the state it belongs to.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { inside } from './inside.mjs';

const KINDS = [['handicraft', 'Handicraft'], ['agricultural', 'Agricultural'], ['food-stuff', 'Food Stuff'], ['manufactured', 'Manufactured'], ['natural', 'Natural']];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, '-');
let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647); // the same cloth on every build
const f1 = (n) => +n.toFixed(1);

// One tied dot: a small uneven ring of undyed cloth with the dye showing in the middle.
function dot(x, y, r = 4.8) {
  const p = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * Math.PI + .2, q = r * (.86 + rnd() * .26); return [f1(x + q * Math.cos(a)), f1(y + q * Math.sin(a))]; });
  const mid = (a, b) => `${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}`;
  const h = f1(r * .3);
  return `M${mid(p[7], p[0])}${p.map((c, i) => `Q${c[0]} ${c[1]} ${mid(c, p[(i + 1) % 8])}`).join('')}ZM${f1(x - h)} ${f1(y)}a${h} ${h} 0 1 0 ${2 * h} 0a${h} ${h} 0 1 0 ${-2 * h} 0Z`;
}

const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > y) !== (e > y) && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(s / 2); };

function weave(to) {
  const entries = JSON.parse(readFileSync(join(to, 'search-index.json'), 'utf8'));
  const geo = JSON.parse(readFileSync(join(to, 'maps/india-states.geojson'), 'utf8'));
  const NAME = { 'Andaman & Nicobar Island': 'Andaman and Nicobar Islands', 'Arunanchal Pradesh': 'Arunachal Pradesh', 'NCT of Delhi': 'Delhi', 'Jammu & Kashmir': 'Jammu and Kashmir', 'Dadara & Nagar Havelli': 'Dadra and Nagar Haveli and Daman and Diu' };
  const S = 33, X = (lon) => (lon - 67.6) * S * .92, Y = (lat) => (37.6 - lat) * S;
  const shapes = new Map();
  for (const f of geo.features) {
    const n = NAME[f.properties.ST_NM] ?? f.properties.ST_NM;
    const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((p) => p[0].map(([a, b]) => [X(a), Y(b)]));
    shapes.set(n, [...(shapes.get(n) ?? []), ...polys]);
  }
  // The boundary data draws Jammu and Kashmir and Ladakh as one shape, as the atlas's own map does.
  const homeOf = (s) => (s === 'Ladakh' ? 'Jammu and Kashmir' : s);
  const byState = new Map();
  for (const e of entries) for (const s of e.states) { if (!byState.has(s)) byState.set(s, []); byState.get(s).push(e); }

  const pts = [];
  const byShape = new Map();
  for (const [s, list] of byState) { const h = homeOf(s); if (!shapes.has(h)) throw new Error('gi look: no shape for ' + s); byShape.set(h, [...(byShape.get(h) ?? []), ...list.map((e) => ({ e, s }))]); }
  for (const [h, list] of byShape) {
    const rings = shapes.get(h).filter((r) => area(r) > 4 || shapes.get(h).length < 3);
    const xs = rings.flatMap((r) => r.map((p) => p[0])), ys = rings.flatMap((r) => r.map((p) => p[1]));
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const step = Math.max(.35, Math.sqrt(rings.reduce((a, r) => a + area(r), 0) / 2600));
    const inside = []; for (let x = x0; x <= x1; x += step) for (let y = y0; y <= y1; y += step) if (rings.some((r) => inRing(x, y, r))) inside.push([x, y]);
    // Spread the dots evenly: each moves to the middle of the ground nearest to it.
    let c = list.map(() => inside[Math.floor(rnd() * inside.length)].slice());
    for (let k = 0; k < 40; k++) {
      const sum = c.map(() => [0, 0, 0]);
      for (const [x, y] of inside) { let b = 0, bd = Infinity; for (let i = 0; i < c.length; i++) { const d = (c[i][0] - x) ** 2 + (c[i][1] - y) ** 2; if (d < bd) { bd = d; b = i; } } sum[b][0] += x; sum[b][1] += y; sum[b][2]++; }
      c = c.map((p, i) => (sum[i][2] ? [sum[i][0] / sum[i][2], sum[i][1] / sum[i][2]] : p));
    }
    c.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const order = [...list].sort((a, b) => (a.e.filed ?? '').localeCompare(b.e.filed ?? ''));
    c.forEach(([x, y], i) => pts.push({ x: x - (h === 'Goa' ? 16 : 0), y, ...order[i] }));
  }
  // Where a state is too small for its dots, let them push each other apart.
  for (let k = 0; k < 160; k++) for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const dx = pts[j].x - pts[i].x, dy = pts[j].y - pts[i].y, d = Math.hypot(dx, dy) || .01;
    if (d < 12.2) { const m = (12.2 - d) / d / 3; pts[i].x -= dx * m; pts[i].y -= dy * m; pts[j].x += dx * m; pts[j].y += dy * m; }
  }
  // State lines as rows of tiny ties, without doubling a shared border.
  const seen = new Map(), line = []; const cell = (x, y) => `${Math.round(x / 5)},${Math.round(y / 5)}`;
  const free = (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of seen.get(`${Math.round(x / 5) + a},${Math.round(y / 5) + b}`) ?? []) if (Math.hypot(q[0] - x, q[1] - y) < 4.7) return false; return true; };
  for (const rings of shapes.values()) for (const r of rings) {
    if (area(r) < 1.2) continue;
    for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, d] = r[i], len = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(len / 1.2));
      for (let t = 0; t < n; t++) { const x = a + ((c - a) * t) / n, y = b + ((d - b) * t) / n; if (free(x, y)) { const k = cell(x, y); seen.set(k, [...(seen.get(k) ?? []), [x, y]]); line.push(`M${f1(x)} ${f1(y)}h.1`); } } }
  }
  return { entries, shapes, byState, pts, line: line.join('') };
}

export function prepare({ to, base }) {
  // The atlas's own map keeps its working; only its shades change.
  for (const f of readdirSync(join(to, '_astro'))) if (/^MapApp.*\.js$/.test(f)) {
    let js = readFileSync(join(to, '_astro', f), 'utf8');
    for (const [a, b] of [['#8a3f1d', '#7c0b1d'], ['#b06b43', '#b8243f'], ['#cfa383', '#e07a86'], ['#e3cdb0', '#f6c6c4'], ['#c4b89e', '#ffffff'], ['#f8f4eb', '#ffffff'], ['#9c4221', '#a5132a']]) js = js.replaceAll(a, b);
    writeFileSync(join(to, '_astro', f), js);
  }
  const w = weave(to), title = (e) => `${e.name}, ${e.states.join(' and ')}`;
  const cloth = `<svg class="cloth-map" viewBox="0 0 910 1030" role="group" aria-label="Map of India made of dots, one for each registered entry in its state">
<path class="line" d="${w.line}"/>
${[...w.shapes].filter(([n]) => w.byState.has(n)).map(([n, rings]) => { const c = w.byState.get(n).length + (n === 'Jammu and Kashmir' ? w.byState.get('Ladakh')?.length ?? 0 : 0); return `<a class="st" tabindex="-1" aria-hidden="true" href="${base}states/${slug(n)}/" data-n="${esc(n === 'Jammu and Kashmir' ? 'Jammu and Kashmir, with Ladakh' : n)}" data-c="${c}"><path d="${rings.filter((r) => area(r) > .3).map((r) => 'M' + r.filter((_, i) => i % 2 === 0 || r.length < 30).map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L') + 'Z').join('')}"/></a>`; }).join('\n')}
${KINDS.map(([k]) => `<g class="k-${k}">${w.pts.filter((p) => p.e.category === k).map((p) => `<a tabindex="-1" aria-hidden="true" href="${base}gi/${p.e.slug}/" data-n="${esc(title(p.e))}"><path d="${dot(p.x, p.y, 5.5)}"/></a>`).join('')}</g>`).join('\n')}
</svg>`;
  const count = (k) => w.entries.filter((e) => e.category === k).length;
  const strip = (list) => `<svg viewBox="0 0 ${list.length * 11} 11" style="width:${list.length * 11}px" aria-hidden="true">${KINDS.map(([k]) => `<path class="k-${k}" d="${list.map((e, i) => (e.category === k ? dot(5.5 + i * 11, 5.5) : '')).join('')}"/>`).join('')}</svg>`;
  const states = [...w.byState].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const shared = w.entries.filter((e) => e.states.length > 1).length;
  const home = `<section class="cloth"><div class="words">
<h1>GI Atlas of India</h1>
<p>An independent atlas of India’s registered Geographical Indications: every entry in the official registered applications list, browsable by state, category, and year.</p>
<form action="${base}explore/" method="get" role="search"><label for="home-search" class="sr-only">Search Geographical Indications</label><input id="home-search" type="search" name="q" placeholder="Name, state or application number"><button type="submit">Search</button></form>
<ul class="key">${KINDS.map(([k, l]) => `<li><a href="${base}categories/${k}/" data-k="${k}"><svg viewBox="0 0 11 11" aria-hidden="true"><path class="k-${k}" d="${dot(5.5, 5.5)}"/></svg><span>${l}</span> <b>${count(k)}</b></a></li>`).join('')}</ul>
<p class="how">Each dot is one entry, somewhere in its state. It does not mark where the product is made. The ${shared} entries shared by several states have a dot in each. <a href="${base}map/">The plain map</a> and <a href="${base}explore/">all ${w.entries.length} entries</a> are here too.</p>
<p class="how">Registry data current through December 31, 2025.</p>
</div><div class="map"><p class="now" aria-hidden="true"></p>${cloth}<p class="credit">State boundaries: <a href="https://github.com/datameet/maps">DataMeet India community maps</a>, CC BY 4.0, simplified.</p></div></section>
<section class="rows"><h2>By state</h2><ul>${states.map(([s, l]) => `<li><a href="${base}states/${slug(s)}/"><span class="n">${esc(s)}</span><span class="d">${strip([...l].sort((a, b) => (a.filed ?? '').localeCompare(b.filed ?? '')))}</span><b>${l.length}</b></a></li>`).join('')}</ul><p class="how">In order of filing, earliest first.</p></section>`;
  return { home, within: inside({ entries: w.entries, base, to }) };
}

export function look(html, { page, base, home, within }) {
  html = html.replace('</head>', () => `<link rel="stylesheet" href="${base}look/look.css">\n</head>`);
  // Stories sits beside Collections in the menu.
  html = html.replace(/<a href="[^"]*collections\/"( [^>]*)>Collections<\/a>/, (m) => {
    const on = 'font-semibold text-clay', off = 'text-ink-soft hover:text-ink', plain = m.replace(' aria-current="page"', '').replace(on, off), own = plain.replace('collections/', 'stories/').replace('>Collections<', '>Stories<');
    return page === 'stories/index.html' ? own.replace('<a ', '<a aria-current="page" ').replace(off, on) + plain : own + m;
  });
  if (page === 'explore/index.html') html = html.replace('</body>', () => `<script src="${base}look/explore.js" defer></script></body>`);
  if (page !== 'index.html') return within(html, page);
  const a = html.indexOf('<!-- ── Hero ── -->'), b = html.indexOf('<!-- ── Featured collection ── -->');
  const wrap = '<div class="mx-auto max-w-6xl px-4 sm:px-6">', w = html.lastIndexOf(wrap, a);
  if (a < 0 || b < 0 || w < 0) throw new Error('gi look: the front page has changed shape');
  return html.slice(0, w) + home + wrap + html.slice(b).replace('</body>', () => `<script src="${base}look/cloth.js" defer></script></body>`);
}
