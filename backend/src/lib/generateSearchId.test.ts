import { CounterModel } from '../Counter/Counter.model';
import { connectTestDb, clearTestDb, closeTestDb } from '../test/testDb';
import { generateSearchId, generateNumericSearchId } from './generateSearchId';

const november = new Date('2026-11-15T12:00:00Z');

beforeAll(connectTestDb, 60000);
afterEach(clearTestDb);
afterAll(closeTestDb);

describe('generateNumericSearchId', () => {
  it('counts up from 1 in a month', async () => {
    const first = await generateNumericSearchId('ST', november);
    const second = await generateNumericSearchId('ST', november);

    expect(first).toBe(261100001);
    expect(second).toBe(261100002);
  });

  it('gives 200 different numbers to 200 requests at the same moment', async () => {
    const ids = await Promise.all(
      Array.from({ length: 200 }, () =>
        generateNumericSearchId('ST', november),
      ),
    );

    expect(new Set(ids).size).toBe(200);
    expect(Math.min(...ids)).toBe(261100001);
    expect(Math.max(...ids)).toBe(261100200);
  });

  it('uses Polish time, so 23:30 UTC on 30 November is already December', async () => {
    const id = await generateNumericSearchId(
      'ST',
      new Date('2026-11-30T23:30:00Z'),
    );

    expect(id).toBe(261200001);
  });

  it('never gives an 8-digit id like the old random ones', async () => {
    const id = await generateNumericSearchId('ST', november);

    expect(String(id)).toHaveLength(9);
  });

  it('throws when a month runs out of numbers', async () => {
    await CounterModel.create({ _id: 'ST-2611', seq: 99999 });

    await expect(generateNumericSearchId('ST', november)).rejects.toThrow();
  });
});

describe('generateSearchId', () => {
  it('gives marketing orders and campaigns separate counters', async () => {
    expect(await generateSearchId('MK', november)).toBe('MK-2611-0001');
    expect(await generateSearchId('MK', november)).toBe('MK-2611-0002');
    expect(await generateSearchId('KM', november)).toBe('KM-2611-0001');
  });
});
