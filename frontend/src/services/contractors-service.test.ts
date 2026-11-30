import { vi } from 'vitest';
import {
  addContractor,
  getContractors,
  updateContractor,
} from './contractors-service';

// fetch is replaced with a fake, so these tests check what the service
// sends and how it reads the answer, without a running server.
const fakeFetch = vi.fn();

beforeEach(() => {
  fakeFetch.mockReset();
  vi.stubGlobal('fetch', fakeFetch);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const answer = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('contractors-service', () => {
  it('puts search and category into the query string', async () => {
    fakeFetch.mockResolvedValue(answer(200, []));

    await getContractors({ q: 'druk & co', category: 'druk' });

    const [url, options] = fakeFetch.mock.calls[0];
    expect(url).toMatch(/\/api\/contractors\?q=druk\+%26\+co&category=druk$/);
    expect(options.credentials).toBe('include');
  });

  it('calls the plain list without filters', async () => {
    fakeFetch.mockResolvedValue(answer(200, []));

    await getContractors();

    expect(fakeFetch.mock.calls[0][0]).toMatch(/\/api\/contractors$/);
  });

  it('sends a new contractor as JSON with POST', async () => {
    fakeFetch.mockResolvedValue(answer(201, { _id: '1', name: 'Drukarnia Y' }));

    const saved = await addContractor({ name: 'Drukarnia Y' });

    const [, options] = fakeFetch.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ name: 'Drukarnia Y' });
    expect(saved.name).toBe('Drukarnia Y');
  });

  it('throws the server message when the request fails', async () => {
    fakeFetch.mockResolvedValue(
      answer(400, { message: 'Contractor validation failed: name' })
    );

    await expect(updateContractor('1', { name: '' })).rejects.toThrow(
      'Contractor validation failed: name'
    );
  });
});
