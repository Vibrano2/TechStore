import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchProducts } from './catalogueApi';

// Regression guard for the 2026-12-25 empty-catalogue report: the
// host served /api/v1/products/ with a 30-day public cache, and a
// transient failure was cached for the whole session.
describe('catalogueApi fetching', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('requests page_size=100 with no-store and retries transient failures', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          count: 1,
          next: null,
          results: [{ id: 'p1', slug: 'a', name: 'A', price: 10 }],
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const products = await searchProducts({ q: 'a' });

    expect(products).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [url, init] = fetchMock.mock.calls[1];
    expect(String(url)).toContain('page_size=100');
    expect(init.cache).toBe('no-store');
  });

  it('returns null only after retries are exhausted', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    vi.stubGlobal('fetch', fetchMock);

    await expect(searchProducts({})).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
