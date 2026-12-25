import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regression guard for the 2026-12-25 blank-screen report: index.html
// must paint a branded splash inside #root before any JS/CSS/API
// arrives, so first load is never blank white.
describe('index.html loading splash', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

  it('renders the splash inside #root with inline styles', () => {
    expect(html).toContain('class="tw-splash"');
    expect(html).toContain('Wird geladen...');
    expect(html).toContain('.tw-splash-spin');
    const rootIndex = html.indexOf('id="root"');
    const splashIndex = html.indexOf('class="tw-splash"');
    expect(rootIndex).toBeGreaterThan(-1);
    expect(splashIndex).toBeGreaterThan(rootIndex);
  });

  it('uses the small WebP logo and favicon, not the 185KB SVG', () => {
    expect(html).toContain('href="/favicon.webp"');
    expect(html).not.toContain('favicon.svg');
    expect(html).not.toContain('logo.svg');
  });
});
