import { ContractorModel } from './Contractor.model';
import { MarketingOrderModel } from '../MarketingOrder/MarketingOrder.model';
import { escapeRegex, HttpError, pickFields } from '../lib/http';

// The only fields a request may set. Anything else in the body
// (_id, createdAt, made-up keys) is dropped.
const EDITABLE_FIELDS = [
  'name',
  'nip',
  'address',
  'website',
  'categories',
  'contactPersons',
  'notes',
] as const;

type ContractorFilters = {
  // Part of the name, any letter case.
  q?: string;
  // Only contractors with this category, e.g. 'druk'.
  category?: string;
};

export const ContractorController = {
  async getContractors({ q, category }: ContractorFilters = {}) {
    const filter: Record<string, unknown> = {};
    if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
    if (category) filter.categories = category;

    return ContractorModel.find(filter).sort({ name: 1 }).lean().exec();
  },

  async getContractor(id: string) {
    return ContractorModel.findById(id).lean().exec();
  },

  async addContractor(body: Record<string, unknown>) {
    return ContractorModel.create(pickFields(body, EDITABLE_FIELDS));
  },

  // runValidators: updates are checked the same way as new contractors
  // (required name, known categories). Mongoose skips this by default.
  async updateContractor(id: string, body: Record<string, unknown>) {
    return ContractorModel.findByIdAndUpdate(
      id,
      { $set: pickFields(body, EDITABLE_FIELDS) },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();
  },

  // A contractor used in orders cannot be deleted, or those orders would
  // point at nothing.
  async deleteContractor(id: string) {
    const ordersCount = await MarketingOrderModel.countDocuments({
      contractors: id,
    });
    if (ordersCount > 0) {
      throw new HttpError(
        409,
        `Contractor is used in ${ordersCount} marketing order(s)`,
      );
    }
    return ContractorModel.findByIdAndDelete(id).lean().exec();
  },
};
