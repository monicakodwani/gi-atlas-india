// Puts each entry's picture on its card as the search page draws them.
(async () => {
  const here = document.currentScript?.src ?? document.querySelector('script[src$="look/explore.js"]').src;
  const things = await (await fetch(new URL('things.json', here))).json();
  const sheet = new URL('things.svg', here).pathname, SVG = 'http://www.w3.org/2000/svg';
  const dress = () => {
    for (const card of document.querySelectorAll('main article')) {
      const slug = card.querySelector('a[href*="/gi/"]')?.getAttribute('href').split('/').at(-2);
      if (!things[slug] || card.dataset.pic === slug) continue;
      card.querySelector(':scope > .pw')?.remove();
      card.dataset.pic = slug; card.classList.add('has-pic');
      const box = document.createElement('div'), svg = document.createElementNS(SVG, 'svg'), use = document.createElementNS(SVG, 'use');
      box.className = `pw c-${things[slug][1]}`; svg.setAttribute('class', 'pic'); svg.setAttribute('aria-hidden', 'true');
      use.setAttribute('href', `${sheet}#${things[slug][0]}`); svg.append(use); box.append(svg); card.prepend(box);
    }
  };
  dress();
  new MutationObserver(dress).observe(document.querySelector('main'), { childList: true, subtree: true });
})();
