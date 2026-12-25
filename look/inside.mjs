// The pages inside the GI atlas: a tied picture for every entry, quilts of them
// where there were lists of cards, and stories for some.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { things, thingOf, counts, sheet } from './things.mjs';
import { stories } from '../stories/stories.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugOf = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, '-');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const and = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const SMALL = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const num = (n) => SMALL[n] ?? String(n);
const day = (d) => new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const by = (list, f) => { const m = new Map(); for (const e of list) for (const k of [f(e)].flat()) m.set(k, [...(m.get(k) ?? []), e]); return m; };
const filed = (a, b) => (a.filed ?? '9').localeCompare(b.filed ?? '9') || a.serial - b.serial;

export function inside({ entries, base, to }) {
  const all = [...entries].sort(filed), bySlug = new Map(all.map((e) => [e.slug, e]));
  for (const s of Object.keys(stories)) if (!bySlug.has(s)) throw new Error('gi look: a story for no entry, ' + s);
  const key = new Map(all.map((e) => { const k = thingOf(e); if (!k) throw new Error('gi look: no picture for ' + e.name); return [e.slug, k]; }));
  const thing = (e) => things[key.get(e.slug)];
  // Things of one kind take turns through the five dyes, so that forty sarees are not forty of the same.
  const DYES = ['green', 'magenta', 'indigo', 'plum', 'teal'], turn = new Map();
  for (const [k, l] of by(all, (e) => key.get(e.slug))) l.forEach((e, i) => turn.set(e.slug, DYES[(DYES.indexOf(things[k][2]) + i * 2) % 5]));
  const cloth = (e) => turn.get(e.slug);
  const kin = by(all.filter(counts), (e) => key.get(e.slug)), ofState = by(all, (e) => e.states), onDay = by(all.filter((e) => e.filed), (e) => e.filed);
  const pic = (k) => `<svg class="pic" aria-hidden="true"><use href="${base}look/things.svg#${k}"/></svg>`;
  const at = (e) => `${base}gi/${e.slug}/`;

  // One square of the quilt. Entries with a story get a bigger one.
  const square = (e, i, { big = true, where = true } = {}) => {
    const s = big && stories[e.slug];
    return `<li class="sq c-${cloth(e)}${i % 3 === 1 ? ' b' : ''}${s ? ' big' : ''}"><a href="${at(e)}">${pic(key.get(e.slug))}<span class="nm">${esc(e.name)}</span>${s ? `<span class="hd">${esc(s.head)}</span>` : ''}${where ? `<span class="wh">${esc(e.states.length > 2 ? `${e.states.length} states` : and(e.states))}</span>` : ''}</a></li>`;
  };
  const quilt = (list, o) => `<ul class="quilt">${list.map((e, i) => square(e, i, o)).join('')}</ul>`;
  const grouped = (list, o) => {
    const g = [...by(list, (e) => (counts(e) ? key.get(e.slug) : '-'))].sort((a, b) => b[1].length - a[1].length);
    const many = g.filter(([k, l]) => k !== '-' && l.length > 2), few = g.filter(([k, l]) => k === '-' || l.length < 3).flatMap(([, l]) => l);
    return many.map(([k, l]) => `<section class="grp" id="${k}"><h2>${cap(num(l.length))} ${things[k][1]}</h2>${quilt(l, o)}</section>`).join('') + (few.length ? `<section class="grp"><h2>${many.length ? 'And everything else' : 'All of them'}</h2>${quilt(few, o)}</section>` : '');
  };
  const strip = (list, n) => { const ks = [...by(list, (e) => key.get(e.slug))].sort((a, b) => b[1].length - a[1].length).slice(0, n).map(([k]) => k); return `<span class="strip">${ks.map((k) => `<i class="c-${things[k][2]}">${pic(k)}</i>`).join('')}</span>`; };

  // What the register itself has to say about an entry.
  const says = (e) => {
    const out = [], k = thing(e), l = kin.get(key.get(e.slug)) ?? [], st = e.states[0], sl = ofState.get(st), i = l.indexOf(e);
    const base0 = e.logo && all.find((o) => o !== e && !o.logo && e.name.toLowerCase().startsWith(o.name.toLowerCase()));
    if (base0) out.push(`This is the registration of its logo. <a href="${at(base0)}">The thing itself</a> was filed ${base0.filed?.slice(0, 4) === e.filed?.slice(0, 4) ? 'the same year' : `in ${base0.filed.slice(0, 4)}`}.`);
    else if (i >= 0 && l.length === 1) out.push(`There is no other ${k[0]} in the register.`);
    else if (i === 0) out.push(`The first of the register’s ${num(l.length)} ${k[1]} to be filed.`);
    else if (i > 0) { const n = by(l, (o) => o.states).size; out.push(`One of ${num(l.length)} ${k[1]} in the register, ${n === 1 ? `all from ${esc(st)}` : `from ${num(n)} different states`}.`); }
    if (sl.length === 1) out.push(`It is the only entry ${esc(st)} has.`);
    else if (sl[0] === e) out.push(`It is the earliest entry filed from ${esc(st)}, which now has ${num(sl.length)}.`);
    const same = (onDay.get(e.filed) ?? []).filter((o) => o !== e && o !== base0);
    if (same.length === 1) out.push(`<a href="${at(same[0])}">${esc(same[0].name)}</a> was filed on the same day.`);
    else if (same.length === 2) out.push(`<a href="${at(same[0])}">${esc(same[0].name)}</a> and <a href="${at(same[1])}">${esc(same[1].name)}</a> were filed on the same day.`);
    else if (same.length) { const home = same.every((o) => o.states.includes(st)); out.push(`${cap(num(same.length))} others were filed on the same day, ${home ? `all of them from ${esc(st)}` : `<a href="${at(same[0])}">${esc(same[0].name)}</a> among them`}.`); }
    return out.join(' ');
  };

  const told = Object.keys(stories);
  const entry = (html, e) => {
    const s = stories[e.slug], k = key.get(e.slug), n = s && bySlug.get(told[(told.indexOf(e.slug) + 1) % told.length]);
    const crumbs = html.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)[0], head = html.match(/<header class="mt-6[\s\S]*?<\/header>/)[0];
    const kind = head.match(/<a href="[^"]*categories[\s\S]*?<\/a>/)[0], states = head.match(/<p class="mt-3 text-lg[^>]*>([\s\S]*?)<\/p>/)[1];
    const hero = `<div class="hero c-${cloth(e)}"><div class="in">${pic(k)}<div>${crumbs}<h1${e.name.length > 26 ? ' class="long"' : ''}>${esc(e.name)}</h1><p class="from">${states}</p><p class="says">${says(e)}</p><p class="kind">${kind}</p></div></div></div>`;
    const story = s ? `<section class="story"><h2>${esc(s.head)}</h2>${s.text.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="src">From ${s.sources.map((o) => `<a href="${o.url}">${esc(o.title)}</a>`).join(' and ')}.${s.also ? ` The other side of it: <a href="${at(bySlug.get(s.also))}">${esc(bySlug.get(s.also).name)}</a>.` : ''}</p><p class="nx">Next story: <a href="${at(n)}">${esc(stories[n.slug].head)}</a></p></section>` : '';
    const others = (kin.get(k) ?? []).filter((o) => o !== e), near = [...ofState.get(e.states[0])].filter((o) => o !== e && !others.slice(0, 11).includes(o));
    const mine = ofState.get(e.states[0]).indexOf(e), close = near.sort((a, b) => Math.abs(ofState.get(e.states[0]).indexOf(a) - mine) - Math.abs(ofState.get(e.states[0]).indexOf(b) - mine)).slice(0, 6).sort(filed);
    const walls = (counts(e) && others.length ? `<section class="grp"><h2>The other ${others.length === 1 ? things[k][0] : things[k][1]}</h2>${quilt(others.slice(0, 11), { big: false })}${others.length > 11 ? `<p class="more"><a href="${base}categories/${e.category}/#${k}">All ${others.length + 1}</a></p>` : ''}</section>` : '')
      + (close.length ? `<section class="grp"><h2>Also from ${esc(e.states[0])}</h2>${quilt(close, { big: false, where: false })}<p class="more"><a href="${base}states/${slugOf(e.states[0])}/">All ${ofState.get(e.states[0]).length}</a></p></section>` : '');
    return html.replace(crumbs, '').replace(head, '')
      .replace(/<main[^>]*>/, (m) => `${m}${hero}${story}`)
      .replace(/<section aria-labelledby="related"[\s\S]*?<\/section>/, '')
      .replace(/<section aria-labelledby="editorial"[\s\S]*?<\/section>/, (m) => (/not yet added/.test(m) ? `<p class="mt-4 text-sm text-ink-soft">Know this one well? ${m.match(/<a [\s\S]*?<\/a>/)[0]}.</p>` : m))
      .replace('</main>', () => `<div class="walls">${walls}</div></main>`)
      .replace('<div class="mx-auto max-w-6xl px-4 py-10', '<div class="record mx-auto max-w-6xl px-4 py-10');
  };

  const listed = (html) => [...html.matchAll(/<article [\s\S]*?href="[^"]*\/gi\/([^/"]+)\/"[\s\S]*?<\/article>/g)].map((m) => bySlug.get(m[1]));
  const inCollection = new Map(readdirSync(join(to, 'collections'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => [d.name, listed(readFileSync(join(to, 'collections', d.name, 'index.html'), 'utf8'))]));
  const banner = (html, { list, words, extra = '' }) => {
    const crumbs = html.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '', head = html.match(/<main[^>]*><div[^>]*>[\s\S]*?(<header[\s\S]*?<\/header>)/)[1], h1 = head.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];
    const notes = [...head.matchAll(/<p class="(?:mt-2 text-sm|mt-3 border)[\s\S]*?<\/p>/g)].map((m) => m[0]).join('');
    return { html: html.replace(crumbs, '').replace(head, '').replace(/<main[^>]*>/, (m) => `${m}<div class="hero wide">${strip(list, 7)}<div class="in"><div>${crumbs}<h1>${h1}</h1><p class="says">${words}</p>${extra}</div></div></div>`), notes };
  };

  const state = (html, name) => {
    const l = ofState.get(name), g = [...by(l.filter(counts), (e) => key.get(e.slug))].sort((a, b) => b[1].length - a[1].length), first = l[0], busy = [...by(l, (e) => e.filed ?? '')].sort((a, b) => b[1].length - a[1].length)[0];
    const top = g.filter(([, v]) => v.length > 1).slice(0, 3);
    let words = l.length === 1 ? `One entry so far, filed on ${day(first.filed)}.` : `It began with <a href="${at(first)}">${esc(first.name)}</a>, filed on ${day(first.filed)}. There are ${num(l.length)} now`;
    if (l.length > 1) words += top.length ? `, ${and(top.map(([k, v]) => `${num(v.length)} ${things[k][1]}`))} among them.` : ', no two alike.';
    if (busy[0] && busy[1].length > 4) words += ` ${cap(num(busy[1].length))} of them went in on one day, ${day(busy[0])}.`;
    const b = banner(html, { list: l, words }), only = l.filter((e) => stories[e.slug]);
    const kinds = b.html.match(/<section aria-labelledby="cat-breakdown"[\s\S]*?(<ul[\s\S]*?<\/ul>)/)[1], find = b.html.match(/<a href="[^"]*explore\/\?state=[\s\S]*?<\/a>/)?.[0] ?? '';
    return b.html.replace(/<dl class="mt-8 grid[\s\S]*?<\/dl>/, '').replace(/<section aria-labelledby="cat-breakdown"[\s\S]*?<\/section>/, '')
      .replace(/<section aria-labelledby="entries"[\s\S]*?<\/section>/, () => `<section class="grp first" aria-label="All entries">${quilt([...only, ...l.filter((e) => !only.includes(e))].sort(filed), { where: false })}<div class="under">${kinds}<p>${find}</p><p>In order of filing, earliest first. Registry data current through December 31, 2025.</p></div></section>`);
  };

  const category = (html) => {
    const l = listed(html).sort(filed), dist = html.match(/<section aria-labelledby="dist"[\s\S]*?<\/section>/)[0];
    const g = [...by(l.filter(counts), (e) => key.get(e.slug))].sort((a, b) => b[1].length - a[1].length).slice(0, 3);
    const b = banner(html, { list: l, words: `${l.length} entries from ${by(l, (e) => e.states).size} states and union territories. ${cap(and(g.map(([k, v]) => `${num(v.length)} ${things[k][1]}`)))}, to start with.` });
    return b.html.replace(dist, '').replace(/<section aria-labelledby="entries"[\s\S]*?<\/section>/, () => `${grouped(l)}${dist}${b.notes}`);
  };

  const collection = (html) => {
    const l = listed(html), words = html.match(/<header[\s\S]*?<p class="mt-3 text-ink-soft">([\s\S]*?)<\/p>/)[1];
    const b = banner(html, { list: l, words });
    return b.html.replace(/<div class="mt-8 grid gap-4 [^"]*">(?:<article[\s\S]*?<\/article>)+<\/div>/, () => `${l.length > 30 ? grouped(l) : `<section class="grp">${quilt([...l].sort(filed))}</section>`}${b.notes}`);
  };

  // States, categories and collections, each as a banner of its own things.
  const index = (html, what) => {
    const lists = (href) => { const s = href.split('/').at(-2); return what === 'states' ? all.filter((e) => e.states.some((n) => slugOf(n) === s)) : what === 'categories' ? all.filter((e) => e.category === s) : inCollection.get(s); };
    const seen = html.match(/<header[\s\S]*?<p class="mt-3[^>]*>([\s\S]*?)<\/p>/)[1];
    const b = banner(html, { list: all, words: seen });
    return b.html.replace(/<ul class="mt-8 grid list-none[\s\S]*?<\/ul>/, (ul) => `<ul class="flags">${[...ul.matchAll(/<li><a href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/li>/g)].map(([, href, body]) => { const t = body.match(/font-serif[^>]*>([\s\S]*?)<\/span>/)[1], l = lists(href), txt = what === 'states' ? '' : body.match(/<span class="mt-2 block[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? ''; return `<li><a href="${href}">${strip(l, 7)}<span class="t">${t} <b>${l.length}</b></span>${txt ? `<span class="d">${txt}</span>` : ''}</a></li>`; }).join('')}</ul>${b.notes}`);
  };

  // The stories, all in one quilt, on a page of their own made from the atlas's Collections page.
  const storiesPage = (html) => {
    const desc = 'Some of the stories behind India’s registered Geographical Indications, with where they come from.';
    const l = told.map((s) => bySlug.get(s));
    return html.replace(/<title>[\s\S]*?<\/title>/, '<title>Stories · GI Atlas of India</title>')
      .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g, `$1${desc}`)
      .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*/g, '$1Stories · GI Atlas of India')
      .replace(/(atlas\/)collections\/(">)/g, (m, a, b, i) => (i < html.indexOf('</head>') ? `${a}stories/${b}` : m))
      .replace(/(<main[^>]*>)[\s\S]*?<\/main>/, (m, a) => `${a}<div class="hero wide">${strip(l, 7)}<div class="in"><div><h1>Stories</h1><p class="says">The register gives a name, a number and a date. These are a few of the things it leaves out.</p></div></div></div><div class="walls"><section class="grp first" aria-label="Stories">${quilt(l).replace('quilt', 'quilt tales')}</section><p class="how">Each one is told from the page named under it, which has more. Legends are told as legends.</p></div></main>`);
  };

  const files = new Map(all.map((e) => [`gi/${e.slug}/index.html`, (h) => entry(h, e)]));
  for (const n of ofState.keys()) files.set(`states/${slugOf(n)}/index.html`, (h) => state(h, n));
  for (const w of ['states', 'categories', 'collections']) files.set(`${w}/index.html`, (h) => index(h, w));
  mkdirSync(join(to, 'look'), { recursive: true }); mkdirSync(join(to, 'stories'), { recursive: true });
  writeFileSync(join(to, 'stories/index.html'), storiesPage(readFileSync(join(to, 'collections/index.html'), 'utf8')));
  const map = join(to, 'sitemap-0.xml'), xml = readFileSync(map, 'utf8');
  writeFileSync(map, xml.replace(/<url><loc>([^<]*)collections\/<\/loc>/, (m, a) => `<url><loc>${a}stories/</loc></url>${m}`));
  writeFileSync(join(to, 'look', 'things.svg'), sheet());
  writeFileSync(join(to, 'look', 'things.json'), JSON.stringify(Object.fromEntries(all.map((e) => [e.slug, [key.get(e.slug), cloth(e)]]))));
  return (html, page) => {
    if (files.has(page)) return files.get(page)(html);
    if (/^categories\/./.test(page)) return category(html);
    return /^collections\/./.test(page) ? collection(html) : html;
  };
}
