import { describe, expect, it } from 'vitest';
import { joinBase, ensureTrailingSlash } from '../../src/lib/url';

// Link generation under the GitHub Pages base path is the highest-risk
// deployment detail, so it is tested with the production base explicitly.
const BASE = '/gi-atlas-india/';

describe('joinBase', () => {
  it('prefixes the GitHub Pages base path', () => {
    expect(joinBase(BASE, '/states/kerala/')).toBe(
      '/gi-atlas-india/states/kerala/',
    );
  });

  it('never produces double slashes', () => {
    expect(joinBase('/gi-atlas-india/', '/explore/')).toBe(
      '/gi-atlas-india/explore/',
    );
    expect(joinBase('/gi-atlas-india', 'explore/')).toBe(
      '/gi-atlas-india/explore/',
    );
  });

  it('works for asset and data paths', () => {
    expect(joinBase(BASE, '/maps/india-states.geojson')).toBe(
      '/gi-atlas-india/maps/india-states.geojson',
    );
    expect(joinBase(BASE, '/search-index.json')).toBe(
      '/gi-atlas-india/search-index.json',
    );
  });

  it('supports root-hosted deploys too', () => {
    expect(joinBase('/', '/explore/')).toBe('/explore/');
  });
});

describe('ensureTrailingSlash', () => {
  it('adds a trailing slash to page URLs', () => {
    expect(ensureTrailingSlash('/gi-atlas-india/states/kerala')).toBe(
      '/gi-atlas-india/states/kerala/',
    );
  });

  it('keeps existing trailing slashes', () => {
    expect(ensureTrailingSlash('/gi-atlas-india/')).toBe('/gi-atlas-india/');
  });

  it('leaves file URLs alone', () => {
    expect(ensureTrailingSlash('/gi-atlas-india/data/gi-items.csv')).toBe(
      '/gi-atlas-india/data/gi-items.csv',
    );
  });
});
