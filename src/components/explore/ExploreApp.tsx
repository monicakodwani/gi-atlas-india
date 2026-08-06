/**
 * Explore — client-side search, filtering and sorting over the search
 * index. Progressive enhancement: the page shell links to the static
 * state/category indexes for no-JS visitors.
 *
 * Filter state is mirrored into URL query parameters so filtered views
 * can be shared and the header search form (GET ?q=) works.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Fuse from 'fuse.js';

interface SearchDoc {
  slug: string;
  name: string;
  states: string[];
  category: string;
  categoryLabel: string;
  apps: string[];
  appRaw: string;
  filed: string | null;
  years: number[];
  serial: number;
  multi: boolean;
  logo: boolean;
  profile: boolean;
}

interface Props {
  base: string; // deploy base path, no trailing slash
  states: string[];
  categories: { slug: string; label: string }[];
  minYear: number;
  maxYear: number;
  snapshotLabel: string;
}

type SortKey = 'name' | 'date' | 'state';
type View = 'cards' | 'table';
type ScopeFilter = 'all' | 'single' | 'multi';

interface Filters {
  q: string;
  state: string;
  category: string;
  from: string;
  to: string;
  scope: ScopeFilter;
  logo: boolean;
  profile: boolean;
  sort: SortKey;
  view: View;
}

const DEFAULTS: Filters = {
  q: '',
  state: '',
  category: '',
  from: '',
  to: '',
  scope: 'all',
  logo: false,
  profile: false,
  sort: 'name',
  view: 'cards',
};

function readFiltersFromUrl(): Filters {
  const p = new URLSearchParams(window.location.search);
  return {
    q: p.get('q') ?? '',
    state: p.get('state') ?? '',
    category: p.get('category') ?? '',
    from: p.get('from') ?? '',
    to: p.get('to') ?? '',
    scope: (p.get('scope') as ScopeFilter) || 'all',
    logo: p.get('logo') === '1',
    profile: p.get('profile') === '1',
    sort: (p.get('sort') as SortKey) || 'name',
    view: (p.get('view') as View) || 'cards',
  };
}

function writeFiltersToUrl(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.state) p.set('state', f.state);
  if (f.category) p.set('category', f.category);
  if (f.from) p.set('from', f.from);
  if (f.to) p.set('to', f.to);
  if (f.scope !== 'all') p.set('scope', f.scope);
  if (f.logo) p.set('logo', '1');
  if (f.profile) p.set('profile', '1');
  if (f.sort !== 'name') p.set('sort', f.sort);
  if (f.view !== 'cards') p.set('view', f.view);
  const qs = p.toString();
  window.history.replaceState(
    null,
    '',
    qs ? `?${qs}` : window.location.pathname,
  );
}

const CATEGORY_COLORS: Record<string, string> = {
  agricultural: 'var(--color-leaf)',
  handicraft: 'var(--color-clay)',
  'food-stuff': 'var(--color-turmeric)',
  manufactured: 'var(--color-iron)',
  natural: 'var(--color-pond)',
  other: 'var(--color-ink-faint)',
};

function formatIso(iso: string | null): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

export default function ExploreApp({
  base,
  states,
  categories,
  minYear,
  maxYear,
  snapshotLabel,
}: Props) {
  const [docs, setDocs] = useState<SearchDoc[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULTS);
  const firstRender = useRef(true);

  useEffect(() => {
    setFilters(readFiltersFromUrl());
    fetch(`${base}/search-index.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setDocs)
      .catch((e) => setError(String(e)));
  }, [base]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    writeFiltersToUrl(filters);
  }, [filters]);

  const fuse = useMemo(
    () =>
      docs
        ? new Fuse(docs, {
            keys: [
              { name: 'name', weight: 3 },
              { name: 'states', weight: 1.5 },
              { name: 'categoryLabel', weight: 1 },
              { name: 'apps', weight: 2 },
            ],
            threshold: 0.28,
            ignoreLocation: true,
            minMatchCharLength: 2,
          })
        : null,
    [docs],
  );

  const results = useMemo(() => {
    if (!docs) return [];
    let list: SearchDoc[] =
      filters.q.trim() && fuse
        ? fuse.search(filters.q.trim()).map((r) => r.item)
        : [...docs];

    if (filters.state)
      list = list.filter((d) => d.states.includes(filters.state));
    if (filters.category)
      list = list.filter((d) => d.category === filters.category);
    if (filters.scope === 'multi') list = list.filter((d) => d.multi);
    if (filters.scope === 'single') list = list.filter((d) => !d.multi);
    if (filters.logo) list = list.filter((d) => d.logo);
    if (filters.profile) list = list.filter((d) => d.profile);
    const from = Number.parseInt(filters.from, 10);
    const to = Number.parseInt(filters.to, 10);
    if (!Number.isNaN(from))
      list = list.filter((d) => d.years.some((y) => y >= from));
    if (!Number.isNaN(to))
      list = list.filter((d) => d.years.some((y) => y <= to));

    if (!filters.q.trim() || filters.sort !== 'name') {
      list.sort((a, b) => {
        switch (filters.sort) {
          case 'date':
            return (a.filed ?? '9999').localeCompare(b.filed ?? '9999');
          case 'state':
            return (
              (a.states[0] ?? 'zz').localeCompare(b.states[0] ?? 'zz') ||
              a.name.localeCompare(b.name)
            );
          default:
            return a.name.localeCompare(b.name);
        }
      });
    }
    return list;
  }, [docs, fuse, filters]);

  const activeFilterCount = [
    filters.q,
    filters.state,
    filters.category,
    filters.from,
    filters.to,
    filters.scope !== 'all' ? 'x' : '',
    filters.logo ? 'x' : '',
    filters.profile ? 'x' : '',
  ].filter(Boolean).length;

  const set = (patch: Partial<Filters>) =>
    setFilters((f) => ({ ...f, ...patch }));

  if (error) {
    return (
      <p className="border border-line bg-panel p-4 text-sm">
        The search index could not be loaded ({error}). Browse via the{' '}
        <a href={`${base}/states/`} className="text-clay underline">
          state index
        </a>{' '}
        instead.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row">
        {/* ── Filters ── */}
        <details
          className="border border-line bg-panel p-4 lg:w-64 lg:shrink-0 lg:self-start lg:[&>summary]:hidden"
          open
        >
          <summary className="cursor-pointer text-sm font-semibold lg:pointer-events-none">
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </summary>
          <form
            className="mt-3 space-y-4 lg:mt-0"
            onSubmit={(e) => e.preventDefault()}
          >
            <div>
              <label htmlFor="ex-q" className="text-xs font-semibold">
                Search
              </label>
              <input
                id="ex-q"
                type="search"
                value={filters.q}
                onChange={(e) => set({ q: e.target.value })}
                placeholder="Name, state, application no…"
                className="mt-1 w-full border border-line bg-paper px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ex-state" className="text-xs font-semibold">
                State or union territory
              </label>
              <select
                id="ex-state"
                value={filters.state}
                onChange={(e) => set({ state: e.target.value })}
                className="mt-1 w-full border border-line bg-paper px-2 py-1.5 text-sm"
              >
                <option value="">All states</option>
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ex-category" className="text-xs font-semibold">
                Category
              </label>
              <select
                id="ex-category"
                value={filters.category}
                onChange={(e) => set({ category: e.target.value })}
                className="mt-1 w-full border border-line bg-paper px-2 py-1.5 text-sm"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <fieldset>
              <legend className="text-xs font-semibold">
                Filing year (from – to)
              </legend>
              <div className="mt-1 flex items-center gap-2">
                <label className="sr-only" htmlFor="ex-from">
                  Earliest filing year
                </label>
                <input
                  id="ex-from"
                  type="number"
                  inputMode="numeric"
                  min={minYear}
                  max={maxYear}
                  placeholder={String(minYear)}
                  value={filters.from}
                  onChange={(e) => set({ from: e.target.value })}
                  className="w-full border border-line bg-paper px-2 py-1.5 text-sm"
                />
                <span aria-hidden="true">–</span>
                <label className="sr-only" htmlFor="ex-to">
                  Latest filing year
                </label>
                <input
                  id="ex-to"
                  type="number"
                  inputMode="numeric"
                  min={minYear}
                  max={maxYear}
                  placeholder={String(maxYear)}
                  value={filters.to}
                  onChange={(e) => set({ to: e.target.value })}
                  className="w-full border border-line bg-paper px-2 py-1.5 text-sm"
                />
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-xs font-semibold">Scope</legend>
              <div className="mt-1 space-y-1 text-sm">
                {(
                  [
                    ['all', 'All entries'],
                    ['single', 'Single state only'],
                    ['multi', 'Multi-state only'],
                  ] as const
                ).map(([value, label]) => (
                  <label key={value} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="scope"
                      value={value}
                      checked={filters.scope === value}
                      onChange={() => set({ scope: value })}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-xs font-semibold">More</legend>
              <div className="mt-1 space-y-1 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.logo}
                    onChange={(e) => set({ logo: e.target.checked })}
                  />
                  Logo registrations only
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.profile}
                    onChange={(e) => set({ profile: e.target.checked })}
                  />
                  Has editorial profile
                </label>
              </div>
            </fieldset>
            <button
              type="button"
              onClick={() => setFilters({ ...DEFAULTS, view: filters.view })}
              className="w-full border border-line-strong px-3 py-1.5 text-sm hover:bg-parchment"
            >
              Clear all filters
            </button>
          </form>
        </details>

        {/* ── Results ── */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-3">
            <p className="text-sm" role="status" aria-live="polite">
              {docs === null ? (
                'Loading the index…'
              ) : (
                <>
                  <strong className="tnum">{results.length}</strong> of{' '}
                  <strong className="tnum">{docs.length}</strong> entries
                  <span className="text-ink-faint">
                    {' '}
                    · registry data through {snapshotLabel}
                  </span>
                </>
              )}
            </p>
            <div className="ml-auto flex items-center gap-3 text-sm">
              <label htmlFor="ex-sort" className="text-xs font-semibold">
                Sort
              </label>
              <select
                id="ex-sort"
                value={filters.sort}
                onChange={(e) => set({ sort: e.target.value as SortKey })}
                className="border border-line bg-paper px-2 py-1 text-sm"
              >
                <option value="name">Name</option>
                <option value="date">Filing date</option>
                <option value="state">State</option>
              </select>
              <div role="group" aria-label="View" className="flex">
                <button
                  type="button"
                  aria-pressed={filters.view === 'cards'}
                  onClick={() => set({ view: 'cards' })}
                  className={`border border-line px-2 py-1 text-xs ${filters.view === 'cards' ? 'bg-ink text-paper' : 'hover:bg-parchment'}`}
                >
                  Cards
                </button>
                <button
                  type="button"
                  aria-pressed={filters.view === 'table'}
                  onClick={() => set({ view: 'table' })}
                  className={`-ml-px border border-line px-2 py-1 text-xs ${filters.view === 'table' ? 'bg-ink text-paper' : 'hover:bg-parchment'}`}
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          {docs !== null && results.length === 0 && (
            <p className="mt-6 text-sm text-ink-soft">
              No entries match the current filters. Try clearing a filter or
              searching a different spelling.
            </p>
          )}

          {filters.view === 'cards' ? (
            <ul className="mt-4 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((d) => (
                <li key={d.slug}>
                  <article className="h-full border border-line bg-panel p-4">
                    <h3 className="font-serif text-base leading-snug">
                      <a
                        href={`${base}/gi/${d.slug}/`}
                        className="text-ink no-underline hover:text-clay hover:underline"
                      >
                        {d.name}
                      </a>
                    </h3>
                    <p className="mt-1 text-xs text-ink-soft">
                      {d.states.join(', ')}
                    </p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{
                            backgroundColor: CATEGORY_COLORS[d.category],
                          }}
                          aria-hidden="true"
                        />
                        {d.categoryLabel}
                      </span>
                      <span className="tnum">Filed {formatIso(d.filed)}</span>
                      <span className="tnum">App. {d.appRaw}</span>
                    </p>
                    {(d.multi || d.logo || d.profile) && (
                      <p className="mt-2 flex flex-wrap gap-1.5 text-[0.65rem]">
                        {d.multi && (
                          <span className="border border-line px-1 py-0.5 text-indigo">
                            Multi-state
                          </span>
                        )}
                        {d.logo && (
                          <span className="border border-line px-1 py-0.5">
                            Logo registration
                          </span>
                        )}
                        {d.profile && (
                          <span className="border border-turmeric/60 px-1 py-0.5 text-turmeric">
                            Editorial profile
                          </span>
                        )}
                      </p>
                    )}
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <div
              className="mt-4 overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label="Results table (scrolls horizontally)"
            >
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line-strong text-left">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Name
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      State(s)
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Category
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Filed
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      App. No.
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((d) => (
                    <tr key={d.slug} className="border-b border-line align-top">
                      <td className="py-2 pr-4">
                        <a
                          href={`${base}/gi/${d.slug}/`}
                          className="text-clay underline underline-offset-4"
                        >
                          {d.name}
                        </a>
                        {d.logo ? ' ◦' : ''}
                      </td>
                      <td className="py-2 pr-4">{d.states.join(', ')}</td>
                      <td className="py-2 pr-4">{d.categoryLabel}</td>
                      <td className="tnum py-2 pr-4">{formatIso(d.filed)}</td>
                      <td className="tnum py-2">{d.appRaw}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
