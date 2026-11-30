import { ContractorModel } from './Contractor.model';
import { ContractorRouter } from './Contractor.router';
import { connectTestDb, clearTestDb, closeTestDb } from '../test/testDb';
import { startTestApp, loginAs } from '../test/testApp';

let app: Awaited<ReturnType<typeof startTestApp>>;

beforeAll(async () => {
  await connectTestDb();
  app = await startTestApp('/api/contractors', ContractorRouter);
}, 60000);
afterEach(clearTestDb);
afterAll(async () => {
  await app.close();
  await closeTestDb();
});

// Small fetch helper: method, path after /api/contractors, user headers, body.
const call = async (
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: object,
) => {
  const res = await fetch(`${app.url}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  // Passport answers 401 with plain text, everything else is JSON.
  const isJson = res.headers.get('content-type')?.includes('json');
  return { status: res.status, body: isJson ? await res.json() : null };
};

describe('Contractor model', () => {
  it('trims the name and accepts known categories', () => {
    const contractor = new ContractorModel({
      name: '  Drukarnia Y ',
      categories: ['druk'],
    });

    expect(contractor.validateSync()).toBeUndefined();
    expect(contractor.name).toBe('Drukarnia Y');
  });

  it('rejects a missing name and an unknown category', () => {
    const error = new ContractorModel({ categories: ['drukk'] }).validateSync();

    expect(Object.keys(error.errors).sort()).toEqual(['categories.0', 'name']);
  });
});

describe('/api/contractors', () => {
  it('needs a logged-in user', async () => {
    const res = await call('GET', '/');

    expect(res.status).toBe(401);
  });

  describe('POST /', () => {
    it('lets marketing add a contractor and ignores unknown fields', async () => {
      const marketing = await loginAs(['marketing']);

      const res = await call('POST', '/', marketing, {
        name: 'Drukarnia Y',
        categories: ['druk'],
        createdAt: '2000-01-01',
        madeUp: 'x',
      });

      expect(res.status).toBe(201);
      expect(res.body.name).toBe('Drukarnia Y');
      expect(res.body.madeUp).toBeUndefined();
      expect(res.body.createdAt).not.toContain('2000');
    });

    it('does not let a graphic designer add a contractor', async () => {
      const grafik = await loginAs(['grafik']);

      const res = await call('POST', '/', grafik, { name: 'Drukarnia Y' });

      expect(res.status).toBe(403);
    });

    it('returns 400 without a name', async () => {
      const marketing = await loginAs(['marketing']);

      const res = await call('POST', '/', marketing, { categories: ['druk'] });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /', () => {
    beforeEach(async () => {
      await ContractorModel.create([
        { name: 'Szwalnia Z', categories: ['szwalnia'] },
        { name: 'Drukarnia Y', categories: ['druk'] },
        { name: 'Gadżety A.B', categories: ['gadzety', 'druk'] },
      ]);
    });

    it('lists all contractors sorted by name', async () => {
      const grafik = await loginAs(['grafik']);

      const res = await call('GET', '/', grafik);

      expect(res.body.map((c) => c.name)).toEqual([
        'Drukarnia Y',
        'Gadżety A.B',
        'Szwalnia Z',
      ]);
    });

    it('filters by category', async () => {
      const marketing = await loginAs(['marketing']);

      const res = await call('GET', '/?category=druk', marketing);

      expect(res.body.map((c) => c.name)).toEqual([
        'Drukarnia Y',
        'Gadżety A.B',
      ]);
    });

    it('searches by part of the name, any letter case', async () => {
      const marketing = await loginAs(['marketing']);

      const res = await call('GET', '/?q=DRUK', marketing);

      expect(res.body.map((c) => c.name)).toEqual(['Drukarnia Y']);
    });

    it('treats regex characters in the search as plain text', async () => {
      const marketing = await loginAs(['marketing']);

      const res = await call(
        'GET',
        `/?q=${encodeURIComponent('A.B')}`,
        marketing,
      );
      const noMatch = await call(
        'GET',
        `/?q=${encodeURIComponent('A*')}`,
        marketing,
      );

      expect(res.body.map((c) => c.name)).toEqual(['Gadżety A.B']);
      expect(noMatch.body).toEqual([]);
    });
  });

  describe('GET /:id', () => {
    it('returns one contractor', async () => {
      const marketing = await loginAs(['marketing']);
      const saved = await ContractorModel.create({ name: 'Drukarnia Y' });

      const res = await call('GET', `/${saved._id}`, marketing);

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Drukarnia Y');
    });

    it('returns 404 for an unknown or malformed id', async () => {
      const marketing = await loginAs(['marketing']);

      const unknown = await call('GET', '/65a000000000000000000000', marketing);
      const malformed = await call('GET', '/not-an-id', marketing);

      expect(unknown.status).toBe(404);
      expect(malformed.status).toBe(404);
    });
  });

  describe('PATCH /:id', () => {
    it('changes the given fields only', async () => {
      const marketing = await loginAs(['marketing']);
      const saved = await ContractorModel.create({
        name: 'Drukarnia Y',
        nip: '123',
      });

      const res = await call('PATCH', `/${saved._id}`, marketing, {
        categories: ['druk'],
      });

      expect(res.status).toBe(200);
      expect(res.body.categories).toEqual(['druk']);
      expect(res.body.nip).toBe('123');
    });

    it('rejects an unknown category on update', async () => {
      const marketing = await loginAs(['marketing']);
      const saved = await ContractorModel.create({ name: 'Drukarnia Y' });

      const res = await call('PATCH', `/${saved._id}`, marketing, {
        categories: ['drukk'],
      });

      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /:id', () => {
    it('is allowed for admin only', async () => {
      const marketing = await loginAs(['marketing']);
      const admin = await loginAs(['admin']);
      const saved = await ContractorModel.create({ name: 'Drukarnia Y' });

      const byMarketing = await call('DELETE', `/${saved._id}`, marketing);
      const byAdmin = await call('DELETE', `/${saved._id}`, admin);

      expect(byMarketing.status).toBe(403);
      expect(byAdmin.status).toBe(200);
      expect(await ContractorModel.countDocuments()).toBe(0);
    });
  });
});
