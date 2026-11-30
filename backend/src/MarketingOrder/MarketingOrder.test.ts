import { MarketingOrderRouter } from './MarketingOrder.router';
import { MarketingCampaignRouter } from '../MarketingCampaign/MarketingCampaign.router';
import { ContractorRouter } from '../Contractor/Contractor.router';
import { MarketingOrderModel } from './MarketingOrder.model';
import { CompanyModel } from '../Company/Company.model';
import { ContractorModel } from '../Contractor/Contractor.model';
import { UserModel } from '../User/User.model';
import { connectTestDb, clearTestDb, closeTestDb } from '../test/testDb';
import { startTestApp, loginAs } from '../test/testApp';

type App = Awaited<ReturnType<typeof startTestApp>>;
let orders: App;
let campaigns: App;
let contractors: App;

beforeAll(async () => {
  await connectTestDb();
  orders = await startTestApp('/api/marketing-orders', MarketingOrderRouter);
  campaigns = await startTestApp(
    '/api/marketing-campaigns',
    MarketingCampaignRouter,
  );
  contractors = await startTestApp('/api/contractors', ContractorRouter);
}, 60000);
afterEach(clearTestDb);
afterAll(async () => {
  await Promise.all([orders.close(), campaigns.close(), contractors.close()]);
  await closeTestDb();
});

const call = async (
  app: App,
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
  const isJson = res.headers.get('content-type')?.includes('json');
  return { status: res.status, body: isJson ? await res.json() : null };
};

const month = () => {
  const parts = new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'Europe/Warsaw',
    year: '2-digit',
    month: '2-digit',
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type).value;
  return `${get('year')}${get('month')}`;
};

describe('/api/marketing-orders', () => {
  let marketing: Record<string, string>;
  let company;

  beforeEach(async () => {
    marketing = await loginAs(['marketing']);
    company = await CompanyModel.create({ name: 'Premio' });
  });

  it('creates an order with a server number and default status', async () => {
    const res = await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy z logo',
      company: company._id,
      searchID: 'MK-9999-9999',
      status: 'nowe',
    });

    expect(res.status).toBe(201);
    expect(res.body.searchID).toBe(`MK-${month()}-0001`);
    expect(res.body.status).toBe('nowe');
    expect(res.body.company.name).toBe('Premio');
  });

  it('does not use up a number when the form is wrong', async () => {
    const bad = await call(orders, 'POST', '/', marketing, {
      company: company._id,
    });
    const good = await call(orders, 'POST', '/', marketing, {
      title: 'Notesy',
      company: company._id,
    });

    expect(bad.status).toBe(400);
    expect(good.body.searchID).toBe(`MK-${month()}-0001`);
  });

  it('returns 400 for an unknown status or a malformed company id', async () => {
    const badStatus = await call(orders, 'POST', '/', marketing, {
      title: 'Notesy',
      company: company._id,
      status: 'zgubione',
    });
    const badCompany = await call(orders, 'POST', '/', marketing, {
      title: 'Notesy',
      company: 'abc',
    });

    expect(badStatus.status).toBe(400);
    expect(badCompany.status).toBe(400);
  });

  it('never sends user emails or passwords with members', async () => {
    const member = await UserModel.findOne().lean();

    const res = await call(orders, 'POST', '/', marketing, {
      title: 'Notesy',
      company: company._id,
      members: [member._id],
    });

    expect(res.body.members[0].name).toBe('Test');
    expect(res.body.members[0].password).toBeUndefined();
    expect(res.body.members[0].email).toBeUndefined();
    expect(res.body.author.password).toBeUndefined();
  });

  it('does not let a graphic designer change orders', async () => {
    const grafik = await loginAs(['grafik']);

    const create = await call(orders, 'POST', '/', grafik, {
      title: 'Notesy',
      company: company._id,
    });
    const list = await call(orders, 'GET', '/', grafik);

    expect(create.status).toBe(403);
    expect(list.status).toBe(200);
  });

  it('changes the status', async () => {
    const created = await call(orders, 'POST', '/', marketing, {
      title: 'Notesy',
      company: company._id,
    });

    const res = await call(orders, 'PATCH', `/${created.body._id}`, marketing, {
      status: 'szwalnia',
    });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('szwalnia');
    expect(res.body.searchID).toBe(created.body.searchID);
  });

  it('finds orders by part of the title or the number', async () => {
    await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      company: company._id,
    });
    await call(orders, 'POST', '/', marketing, {
      title: 'Smycze',
      company: company._id,
    });

    const byTitle = await call(orders, 'GET', '/?q=smycz', marketing);
    const byNumber = await call(orders, 'GET', '/?q=0001', marketing);

    expect(byTitle.body.map((o) => o.title)).toEqual(['Smycze']);
    expect(byNumber.body.map((o) => o.title)).toEqual(['Długopisy']);
  });

  it('duplicates an order with a new number, status "nowe" and no deadline', async () => {
    const created = await call(orders, 'POST', '/', marketing, {
      title: 'Smycze',
      company: company._id,
      status: 'wyslane',
      deadline: '2026-12-01',
      types: ['gadzety'],
    });

    const copy = await call(
      orders,
      'POST',
      `/${created.body._id}/duplicate`,
      marketing,
    );

    expect(copy.status).toBe(201);
    expect(copy.body.title).toBe('Smycze (kopia)');
    expect(copy.body.searchID).toBe(`MK-${month()}-0002`);
    expect(copy.body.status).toBe('nowe');
    expect(copy.body.deadline).toBeUndefined();
    expect(copy.body.types).toEqual(['gadzety']);
  });

  it('blocks deleting a contractor that is used in an order', async () => {
    const admin = await loginAs(['admin']);
    const contractor = await ContractorModel.create({ name: 'Drukarnia Y' });
    await call(orders, 'POST', '/', marketing, {
      title: 'Ulotki',
      company: company._id,
      contractors: [contractor._id],
    });

    const res = await call(contractors, 'DELETE', `/${contractor._id}`, admin);

    expect(res.status).toBe(409);
    expect(await ContractorModel.countDocuments()).toBe(1);
  });
});

describe('/api/marketing-campaigns', () => {
  let marketing: Record<string, string>;
  let premio;
  let other;

  beforeEach(async () => {
    marketing = await loginAs(['marketing']);
    premio = await CompanyModel.create({ name: 'Premio' });
    other = await CompanyModel.create({ name: 'Inna firma' });
  });

  const createCampaign = () =>
    call(campaigns, 'POST', '/', marketing, {
      name: 'Kampania Premio',
      company: premio._id,
      issuer: 'cote',
      drivePath: 'G:/Premio/2026',
      clientPerson: 'Anna',
    });

  it('creates a campaign with a KM number', async () => {
    const res = await createCampaign();

    expect(res.status).toBe(201);
    expect(res.body.searchID).toBe(`KM-${month()}-0001`);
    expect(res.body.company.name).toBe('Premio');
  });

  it('gives its orders the campaign company, issuer and drive path', async () => {
    const campaign = await createCampaign();

    const order = await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      campaign: campaign.body._id,
      company: other._id,
      issuer: 'gamma',
    });

    expect(order.status).toBe(201);
    expect(order.body.company.name).toBe('Premio');
    expect(order.body.issuer).toBe('cote');
    expect(order.body.drivePath).toBe('G:/Premio/2026');
    expect(order.body.clientPerson).toBe('Anna');
    expect(order.body.campaign.name).toBe('Kampania Premio');
  });

  it('copies changed campaign fields to its orders', async () => {
    const campaign = await createCampaign();
    await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      campaign: campaign.body._id,
    });

    await call(campaigns, 'PATCH', `/${campaign.body._id}`, marketing, {
      issuer: 'gamma',
      drivePath: 'G:/Premio/nowe',
    });

    const order = await MarketingOrderModel.findOne().lean();
    expect(order.issuer).toBe('gamma');
    expect(order.drivePath).toBe('G:/Premio/nowe');
  });

  it('keeps the orders as standalone orders when the campaign is deleted', async () => {
    const campaign = await createCampaign();
    await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      campaign: campaign.body._id,
    });

    const res = await call(
      campaigns,
      'DELETE',
      `/${campaign.body._id}`,
      marketing,
    );

    const order = await MarketingOrderModel.findOne().lean();
    expect(res.status).toBe(200);
    expect(order.title).toBe('Długopisy');
    expect(order.campaign).toBeUndefined();
  });

  it('duplicates a campaign together with its orders', async () => {
    const campaign = await createCampaign();
    await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      campaign: campaign.body._id,
      status: 'wyslane',
    });
    await call(orders, 'POST', '/', marketing, {
      title: 'Notesy',
      campaign: campaign.body._id,
    });

    const res = await call(
      campaigns,
      'POST',
      `/${campaign.body._id}/duplicate`,
      marketing,
    );

    expect(res.status).toBe(201);
    expect(res.body.campaign.name).toBe('Kampania Premio (kopia)');
    expect(res.body.campaign.searchID).toBe(`KM-${month()}-0002`);
    // Only the campaign is marked as a copy; its orders keep their titles.
    expect(res.body.orders.map((o) => o.title)).toEqual([
      'Długopisy',
      'Notesy',
    ]);
    expect(res.body.orders.every((o) => o.status === 'nowe')).toBe(true);
    expect(
      res.body.orders.every((o) => o.campaign._id === res.body.campaign._id),
    ).toBe(true);
    expect(await MarketingOrderModel.countDocuments()).toBe(4);
  });
});

describe('archive', () => {
  let marketing: Record<string, string>;
  let premio;

  beforeEach(async () => {
    marketing = await loginAs(['marketing']);
    premio = await CompanyModel.create({ name: 'Premio' });
  });

  const titles = (res) => res.body.map((o) => o.title);

  it('moves an order to the archive and back', async () => {
    const created = await call(orders, 'POST', '/', marketing, {
      title: 'Ulotki',
      company: premio._id,
    });

    const archived = await call(
      orders,
      'POST',
      `/${created.body._id}/archive`,
      marketing,
    );
    const active = await call(orders, 'GET', '/', marketing);
    const archive = await call(orders, 'GET', '/?archived=true', marketing);

    expect(archived.body.archivedAt).toBeTruthy();
    expect(titles(active)).toEqual([]);
    expect(titles(archive)).toEqual(['Ulotki']);

    await call(orders, 'POST', `/${created.body._id}/unarchive`, marketing);
    const back = await call(orders, 'GET', '/', marketing);
    expect(titles(back)).toEqual(['Ulotki']);
  });

  it('archives a campaign together with its orders', async () => {
    const campaign = await call(campaigns, 'POST', '/', marketing, {
      name: 'Kampania Premio',
      company: premio._id,
    });
    await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      campaign: campaign.body._id,
    });
    await call(orders, 'POST', '/', marketing, {
      title: 'Ulotki',
      company: premio._id,
    });

    await call(campaigns, 'POST', `/${campaign.body._id}/archive`, marketing);

    const activeCampaigns = await call(campaigns, 'GET', '/', marketing);
    const archivedCampaigns = await call(
      campaigns,
      'GET',
      '/?archived=true',
      marketing,
    );
    const activeOrders = await call(orders, 'GET', '/', marketing);
    const archivedOrders = await call(
      orders,
      'GET',
      '/?archived=true',
      marketing,
    );

    expect(activeCampaigns.body).toEqual([]);
    expect(archivedCampaigns.body.map((c) => c.name)).toEqual([
      'Kampania Premio',
    ]);
    expect(titles(activeOrders)).toEqual(['Ulotki']);
    expect(titles(archivedOrders)).toEqual(['Długopisy']);
  });

  it('does not let a graphic designer archive', async () => {
    const grafik = await loginAs(['grafik']);
    const created = await call(orders, 'POST', '/', marketing, {
      title: 'Ulotki',
      company: premio._id,
    });

    const res = await call(
      orders,
      'POST',
      `/${created.body._id}/archive`,
      grafik,
    );

    expect(res.status).toBe(403);
  });
});

describe('schedule', () => {
  let marketing: Record<string, string>;
  let premio;

  beforeEach(async () => {
    marketing = await loginAs(['marketing']);
    premio = await CompanyModel.create({ name: 'Premio' });
  });

  const plan = [
    { status: 'wyslane', dueDate: '2026-12-15' },
    { status: 'studio', dueDate: '2026-12-03' },
    { status: 'u_podwykonawcy', dueDate: '2026-12-10' },
  ];

  it('keeps the stages sorted by date', async () => {
    const res = await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      company: premio._id,
      schedule: plan,
    });

    expect(res.status).toBe(201);
    expect(res.body.schedule.map((s) => s.status)).toEqual([
      'studio',
      'u_podwykonawcy',
      'wyslane',
    ]);
  });

  it('rejects the same status twice', async () => {
    const res = await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      company: premio._id,
      schedule: [...plan, { status: 'studio', dueDate: '2026-12-04' }],
    });

    expect(res.status).toBe(400);
  });

  it('marks a stage done when the order leaves its status', async () => {
    const created = await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      company: premio._id,
      status: 'studio',
      schedule: plan,
    });

    const res = await call(orders, 'PATCH', `/${created.body._id}`, marketing, {
      status: 'u_podwykonawcy',
    });

    const done = res.body.schedule.filter((s) => s.doneAt).map((s) => s.status);
    expect(done).toEqual(['studio']);
    expect(res.body.statusHistory.map((h) => h.status)).toEqual([
      'studio',
      'u_podwykonawcy',
    ]);
    expect(res.body.statusHistory[1].changedBy.name).toBe('Test');
    expect(res.body.statusHistory[1].changedBy.password).toBeUndefined();
  });

  it('lets the schedule be ticked off by hand (stages in parallel)', async () => {
    const created = await call(orders, 'POST', '/', marketing, {
      title: 'Koszulki',
      company: premio._id,
      schedule: plan,
    });

    const res = await call(orders, 'PATCH', `/${created.body._id}`, marketing, {
      schedule: created.body.schedule.map((s) =>
        s.status === 'u_podwykonawcy' ? { ...s, doneAt: '2026-12-09' } : s,
      ),
    });

    expect(
      res.body.schedule.find((s) => s.status === 'u_podwykonawcy').doneAt,
    ).toContain('2026-12-09');
  });

  it('does not copy the schedule when duplicating', async () => {
    const created = await call(orders, 'POST', '/', marketing, {
      title: 'Długopisy',
      company: premio._id,
      schedule: plan,
    });

    const copy = await call(
      orders,
      'POST',
      `/${created.body._id}/duplicate`,
      marketing,
    );

    expect(copy.body.schedule).toEqual([]);
  });
});
