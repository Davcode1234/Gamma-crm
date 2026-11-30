import { MarketingCampaignModel } from './MarketingCampaign.model';
import { MarketingOrderModel } from '../MarketingOrder/MarketingOrder.model';
import {
  archiveFilter,
  INHERITED_FIELDS,
  MarketingOrderController,
  USER_FIELDS,
} from '../MarketingOrder/MarketingOrder.controller';
import { generateSearchId } from '../lib/generateSearchId';
import { pickFields } from '../lib/http';

const CAMPAIGN_POPULATE = [
  { path: 'company', select: 'name clientPerson' },
  { path: 'members', select: USER_FIELDS },
  { path: 'author', select: USER_FIELDS },
];

const EDITABLE_FIELDS = [
  'name',
  'company',
  'clientPerson',
  'members',
  'issuer',
  'drivePath',
  'deadline',
  'description',
] as const;

export const MarketingCampaignController = {
  async getCampaigns(archived?: boolean) {
    return MarketingCampaignModel.find(archiveFilter(archived))
      .sort({ createdAt: -1 })
      .populate(CAMPAIGN_POPULATE)
      .lean()
      .exec();
  },

  async getCampaign(id: string) {
    return MarketingCampaignModel.findById(id)
      .populate(CAMPAIGN_POPULATE)
      .lean()
      .exec();
  },

  async addCampaign(body: Record<string, unknown>, authorId: string) {
    const campaign = new MarketingCampaignModel(
      pickFields(body, EDITABLE_FIELDS),
    );
    await campaign.validate(undefined, { pathsToSkip: ['searchID'] });
    campaign.set('searchID', await generateSearchId('KM'));
    campaign.set('author', authorId);
    await campaign.save();
    return this.getCampaign(String(campaign._id));
  },

  // Changes in the inherited fields are copied to every order of the campaign.
  async updateCampaign(id: string, body: Record<string, unknown>) {
    const campaign = await MarketingCampaignModel.findById(id).exec();
    if (!campaign) return null;

    campaign.set(pickFields(body, EDITABLE_FIELDS));
    await campaign.save();

    await MarketingOrderModel.updateMany(
      { campaign: id },
      { $set: pickFields(campaign.toObject(), INHERITED_FIELDS) },
    );
    return this.getCampaign(id);
  },

  // A campaign goes to the archive together with all its orders,
  // and comes back with them.
  async setCampaignArchived(id: string, archived: boolean) {
    const archivedAt = archived ? new Date() : null;
    const campaign = await MarketingCampaignModel.findByIdAndUpdate(id, {
      $set: { archivedAt },
    }).exec();
    if (!campaign) return null;

    await MarketingOrderModel.updateMany(
      { campaign: id },
      { $set: { archivedAt } },
    );
    return this.getCampaign(id);
  },

  // The orders stay; they just become standalone orders.
  async deleteCampaign(id: string) {
    const campaign = await MarketingCampaignModel.findByIdAndDelete(id)
      .lean()
      .exec();
    if (!campaign) return null;

    await MarketingOrderModel.updateMany(
      { campaign: id },
      { $unset: { campaign: 1 } },
    );
    return campaign;
  },

  // A copy of the campaign and of all its orders, for a repeated job.
  // New numbers, no deadlines, every order back to "nowe".
  async duplicateCampaign(id: string, authorId: string) {
    const source = await MarketingCampaignModel.findById(id).lean().exec();
    if (!source) return null;

    const campaign = await this.addCampaign(
      {
        ...pickFields(source, EDITABLE_FIELDS),
        name: `${source.name} (kopia)`,
        deadline: undefined,
      },
      authorId,
    );

    const sourceOrders = await MarketingOrderModel.find({ campaign: id })
      .sort({ createdAt: 1 })
      .lean()
      .exec();
    const orders = [];
    // One by one, so the new orders get numbers in the original order.
    // eslint-disable-next-line no-restricted-syntax
    for (const order of sourceOrders) {
      // eslint-disable-next-line no-await-in-loop
      const copy = await MarketingOrderController.addOrder(
        {
          ...order,
          campaign: campaign._id,
          status: 'nowe',
          deadline: undefined,
          schedule: [],
        },
        authorId,
      );
      orders.push(copy);
    }

    return { campaign, orders };
  },
};
