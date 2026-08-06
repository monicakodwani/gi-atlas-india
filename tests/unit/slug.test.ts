import { describe, expect, it } from 'vitest';
import { slugify } from '../../src/lib/slug';

// These fixtures mirror tests/python/test_pipeline.py — the TS slugify must
// stay byte-identical with the Python pipeline's slugify.
describe('slugify (parity with Python pipeline)', () => {
  it('basic names', () => {
    expect(slugify('Chanderi Sarees')).toBe('chanderi-sarees');
  });

  it('punctuation and case', () => {
    expect(slugify('Applique (Khatwa) Work of Bihar')).toBe(
      'applique-khatwa-work-of-bihar',
    );
  });

  it('unicode dashes and curly quotes', () => {
    expect(slugify('Nguat–Kuk’–‘Khawtha’ Coconut of Andaman & Nicobar')).toBe(
      'nguat-kuk-khawtha-coconut-of-andaman-nicobar',
    );
  });

  it('state names', () => {
    expect(slugify('Jammu and Kashmir')).toBe('jammu-and-kashmir');
    expect(slugify('Dadra and Nagar Haveli and Daman and Diu')).toBe(
      'dadra-and-nagar-haveli-and-daman-and-diu',
    );
  });
});
