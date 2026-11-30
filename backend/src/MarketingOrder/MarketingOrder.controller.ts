import { MarketingOrderModel } from './MarketingOrder.model';
import { MarketingCampaignModel } from '../MarketingCampaign/MarketingCampaign.model';
import { generateSearchId } from '../lib/generateSearchId';
import { escapeRegex, HttpError, pickFields } from '../lib/http';

// Only these user fields leave the server (never email or password).
export const USER_FIELDS = 'name lastname color';

// What the list and the forms need from the linked documents.
export const ORDER_POPULATE = [
  { path: 'company', select: 'name clientPerson' },
  { path: 'contractors', select: 'name categories' },
  { path: 'members', select: USER_FIELDS },
  { path: 'campaign', select: 'searchID name' },
  { path: 'author', select: USER_FIELDS },
  { path: 'statusHistory.changedBy', select: USER_FIELDS },
];

// Fields a request may set. searchID, author and dates are set here.
const EDITABLE_FIELDS = [
  'title',
  'campaign',
  'company',
  'clientPerson',
  'members',
  'types',
  'contractors',
  'issuer',
  'status',
  'deadline',
  'schedule',
  'quantity',
  'drivePath',
  'description',
] as const;

// An order in a campaign always has the campaign's values of these fields.
export const INHERITED_FIELDS = [
  'company',
  'members',
  'issuer',
  'drivePath',
] as const;

// Copies the inherited fields from the order's campaign into the order.
// The contact person is copied only when the order has none of its own.
const applyCampaign = async (order) => {
  if (!order.campaign) return;

  const campaign = await MarketingCampaignModel.findById(order.campaign)
    .lean()
    .exec();
  if (!campaign) throw new HttpError(400, 'Campaign not found');

  INHERITED_FIELDS.forEach((field) => order.set(field, campaign[field]));
  if (!order.clientPerson) order.set('clientPerson', campaign.clientPerson);
};

// One stage per status, sorted by date, so the list reads like a plan.
const normalizeSchedule = (order) => {
  const schedule = order.schedule ?? [];
  const statuses = schedule.map((stage) => stage.status);
  if (new Set(statuses).size !== statuses.length) {
    throw new HttpError(400, 'Each status can appear in the schedule once');
  }
  order.set(
    'schedule',
    [...schedule]
      .map((stage) => (stage.toObject ? stage.toObject() : stage))
      .sort(
        (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
      ),
  );
};

const pushStatusHistory = (order, userId: string, at: Date) => {
  order.statusHistory.push({
    status: order.status,
    changedAt: at,
    changedBy: userId,
  });
};

// When the order leaves a status, that stage of the schedule is done.
const recordStatusChange = (order, previousStatus: string, userId: string) => {
  const now = new Date();
  pushStatusHistory(order, userId, now);
  const stage = order.schedule.find(
    (s) => s.status === previousStatus && !s.doneAt,
  );
  if (stage) stage.doneAt = now;
};

type OrderFilters = {
  // Part of the title or the order number.
  q?: string;
  status?: string;
  campaign?: string;
  // true: only archived orders; otherwise only active ones.
  archived?: boolean;
};

// `archivedAt: null` also matches documents that never had the field.
export const archiveFilter = (archived?: boolean) => ({
  archivedAt: archived ? { $ne: null } : null,
});

export const MarketingOrderController = {
  async getOrders({ q, status, campaign, archived }: OrderFilters = {}) {
    const filter: Record<string, unknown> = archiveFilter(archived);
    if (q) {
      const regex = { $regex: escapeRegex(q), $options: 'i' };
      filter.$or = [{ title: regex }, { searchID: regex }];
    }
    if (status) filter.status = status;
    if (campaign) filter.campaign = campaign;

    return MarketingOrderModel.find(filter)
      .sort({ createdAt: -1 })
      .populate(ORDER_POPULATE)
      .lean()
      .exec();
  },

  async getOrder(id: string) {
    return MarketingOrderModel.findById(id)
      .populate(ORDER_POPULATE)
      .lean()
      .exec();
  },

  async addOrder(body: Record<string, unknown>, authorId: string) {
    const order = new MarketingOrderModel(pickFields(body, EDITABLE_FIELDS));
    await applyCampaign(order);
    normalizeSchedule(order);
    pushStatusHistory(order, authorId, new Date());
    // Validate before taking a number, so a bad form does not use one up.
    await order.validate(undefined, { pathsToSkip: ['searchID'] });
    order.set('searchID', await generateSearchId('MK'));
    order.set('author', authorId);
    await order.save();
    return this.getOrder(String(order._id));
  },

  async updateOrder(id: string, body: Record<string, unknown>, userId: string) {
    const order = await MarketingOrderModel.findById(id).exec();
    if (!order) return null;

    const previousStatus = order.status;
    order.set(pickFields(body, EDITABLE_FIELDS));
    await applyCampaign(order);
    normalizeSchedule(order);
    if (order.status !== previousStatus) {
      recordStatusChange(order, previousStatus, userId);
    }
    await order.save();
    return this.getOrder(id);
  },

  // Moves the order to the archive (archived = true) or back.
  async setOrderArchived(id: string, archived: boolean) {
    const order = await MarketingOrderModel.findByIdAndUpdate(id, {
      $set: { archivedAt: archived ? new Date() : null },
    }).exec();
    if (!order) return null;
    return this.getOrder(id);
  },

  async deleteOrder(id: string) {
    return MarketingOrderModel.findByIdAndDelete(id).lean().exec();
  },

  // A new order with the same content: new number, status "nowe",
  // no deadline and no schedule (the new job will have its own dates).
  async duplicateOrder(id: string, authorId: string) {
    const source = await MarketingOrderModel.findById(id).lean().exec();
    if (!source) return null;

    return this.addOrder(
      {
        ...pickFields(source, EDITABLE_FIELDS),
        title: `${source.title} (kopia)`,
        status: 'nowe',
        deadline: undefined,
        schedule: [],
      },
      authorId,
    );
  },
};
