/**
 * State-level choropleth of GI counts, rendered with Leaflet over a plain
 * paper background (no raster tiles). Loaded only on the map page via
 * client:only, so Leaflet never ships to other pages.
 *
 * Boundary data: DataMeet India community maps, CC BY 4.0 — see
 * public/maps/README.md and docs/map-data.md for provenance, the name-join
 * table, and documented limitations (no separate Ladakh polygon; pre-merge
 * Dadra & Nagar Haveli / Daman & Diu polygons).
 */
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Props {
  base: string;
  /** canonical atlas state name → entry count */
  counts: Record<string, number>;
  /** state name → slug for links */
  slugs: Record<string, string>;
  snapshotLabel: string;
}

/** GeoJSON ST_NM value → canonical atlas state name (null = no GI entries). */
const ST_NM_TO_ATLAS: Record<string, string | null> = {
  'Andaman & Nicobar Island': 'Andaman and Nicobar Islands',
  'Andhra Pradesh': 'Andhra Pradesh',
  'Arunanchal Pradesh': 'Arunachal Pradesh',
  Assam: 'Assam',
  Bihar: 'Bihar',
  Chandigarh: null,
  Chhattisgarh: 'Chhattisgarh',
  'Dadara & Nagar Havelli': 'Dadra and Nagar Haveli and Daman and Diu',
  'Daman & Diu': 'Dadra and Nagar Haveli and Daman and Diu',
  Goa: 'Goa',
  Gujarat: 'Gujarat',
  Haryana: 'Haryana',
  'Himachal Pradesh': 'Himachal Pradesh',
  'Jammu & Kashmir': 'Jammu and Kashmir', // combined with Ladakh, see below
  Jharkhand: 'Jharkhand',
  Karnataka: 'Karnataka',
  Kerala: 'Kerala',
  Lakshadweep: null,
  'Madhya Pradesh': 'Madhya Pradesh',
  Maharashtra: 'Maharashtra',
  Manipur: 'Manipur',
  Meghalaya: 'Meghalaya',
  Mizoram: 'Mizoram',
  'NCT of Delhi': 'Delhi',
  Nagaland: 'Nagaland',
  Odisha: 'Odisha',
  Puducherry: 'Puducherry',
  Punjab: 'Punjab',
  Rajasthan: 'Rajasthan',
  Sikkim: 'Sikkim',
  'Tamil Nadu': 'Tamil Nadu',
  Telangana: 'Telangana',
  Tripura: 'Tripura',
  'Uttar Pradesh': 'Uttar Pradesh',
  Uttarakhand: 'Uttarakhand',
  'West Bengal': 'West Bengal',
};

export const BINS = [
  { min: 50, color: '#8a3f1d', label: '50 or more' },
  { min: 25, color: '#b06b43', label: '25–49' },
  { min: 10, color: '#cfa383', label: '10–24' },
  { min: 1, color: '#e3cdb0', label: '1–9' },
  { min: 0, color: '#f8f4eb', label: 'None recorded' },
];

function colorFor(count: number): string {
  for (const bin of BINS) if (count >= bin.min && bin.min > 0) return bin.color;
  return BINS[BINS.length - 1].color;
}

export default function MapApp({ base, counts, slugs, snapshotLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const map = L.map(containerRef.current, {
      zoomSnap: 0.25,
      minZoom: 3,
      maxZoom: 9,
      scrollWheelZoom: false,
      attributionControl: true,
      zoomAnimation: !reducedMotion,
      fadeAnimation: !reducedMotion,
    });
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution(
      'Boundaries: <a href="https://github.com/datameet/maps">DataMeet India community</a> (CC BY 4.0), simplified',
    );
    const INDIA_BOUNDS: L.LatLngBoundsExpression = [
      [6.5, 68.0],
      [37.5, 97.5],
    ];
    map.fitBounds(INDIA_BOUNDS);

    let cancelled = false;

    // The container can measure 0×0 at init (hidden tab/panel, styles not
    // yet applied), which breaks Leaflet's initial fit. Re-measure and
    // re-fit whenever the container gains real dimensions, until the user
    // starts interacting with the map.
    let userInteracted = false;
    map.once('dragstart', () => (userInteracted = true));
    containerRef.current.addEventListener(
      'wheel',
      () => (userInteracted = true),
      { passive: true, once: true },
    );
    const observer = new ResizeObserver(() => {
      if (userInteracted) return;
      map.invalidateSize({ animate: false });
      map.fitBounds(INDIA_BOUNDS);
    });
    observer.observe(containerRef.current);

    fetch(`${base}/maps/india-states.geojson`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((geojson) => {
        if (cancelled) return;

        const layer = L.geoJSON(geojson, {
          style: (feature) => {
            const stNm = feature?.properties?.ST_NM as string;
            const atlasName = ST_NM_TO_ATLAS[stNm] ?? null;
            let count = atlasName ? (counts[atlasName] ?? 0) : 0;
            if (atlasName === 'Jammu and Kashmir')
              count += counts['Ladakh'] ?? 0;
            return {
              fillColor: colorFor(count),
              fillOpacity: 1,
              color: '#c4b89e',
              weight: 1,
            };
          },
          onEachFeature: (feature, lyr) => {
            const stNm = feature?.properties?.ST_NM as string;
            const atlasName = ST_NM_TO_ATLAS[stNm] ?? null;

            let label: string;
            let count = 0;
            let links: { name: string; slug: string }[] = [];

            if (atlasName === 'Jammu and Kashmir') {
              count =
                (counts['Jammu and Kashmir'] ?? 0) + (counts['Ladakh'] ?? 0);
              label = 'Jammu & Kashmir with Ladakh (combined)';
              links = [
                { name: 'Jammu and Kashmir', slug: slugs['Jammu and Kashmir'] },
                { name: 'Ladakh', slug: slugs['Ladakh'] },
              ].filter((l) => l.slug);
            } else if (atlasName) {
              count = counts[atlasName] ?? 0;
              label = atlasName;
              if (slugs[atlasName])
                links = [{ name: atlasName, slug: slugs[atlasName] }];
            } else {
              label = stNm;
            }

            const linkHtml = links
              .map(
                (l) =>
                  `<a href="${base}/states/${l.slug}/" style="color:#9c4221">View ${l.name} →</a>`,
              )
              .join('<br>');
            lyr.bindPopup(
              `<strong>${label}</strong><br>${count} ${count === 1 ? 'entry' : 'entries'} in the registry${linkHtml ? `<br>${linkHtml}` : ''}`,
            );
            lyr.bindTooltip(`${label}: ${count}`, { sticky: true });

            lyr.on('add', () => {
              const el = (lyr as L.Path).getElement() as SVGElement | null;
              if (!el) return;
              el.setAttribute('tabindex', '0');
              el.setAttribute('role', 'button');
              el.setAttribute(
                'aria-label',
                `${label}: ${count} ${count === 1 ? 'entry' : 'entries'}. Press Enter for links.`,
              );
              el.addEventListener('keydown', (e) => {
                const ke = e as KeyboardEvent;
                if (ke.key === 'Enter' || ke.key === ' ') {
                  ke.preventDefault();
                  (lyr as L.Path).openPopup();
                }
              });
            });
          },
        });
        layer.addTo(map);
        map.invalidateSize({ animate: false });
        map.fitBounds(INDIA_BOUNDS);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      observer.disconnect();
      map.remove();
    };
  }, [base, counts, slugs]);

  return (
    <div>
      {status === 'error' && (
        <p className="border border-line bg-panel p-4 text-sm">
          The boundary file could not be loaded. The table below lists the same
          information.
        </p>
      )}
      <div
        ref={containerRef}
        className="h-[70vh] min-h-[420px] w-full border border-line bg-paper"
        style={{ background: 'var(--color-paper)' }}
        role="application"
        aria-label={`Map of India: registered Geographical Indications per state, data through ${snapshotLabel}. Use Tab to move between states, Enter to open a state's links. The table below this map lists the same information.`}
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <span className="font-semibold">Entries per state:</span>
        {[...BINS].reverse().map((bin) => (
          <span key={bin.label} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-3 w-3 border border-line-strong"
              style={{ backgroundColor: bin.color }}
              aria-hidden="true"
            />
            {bin.label}
          </span>
        ))}
      </div>
    </div>
  );
}
