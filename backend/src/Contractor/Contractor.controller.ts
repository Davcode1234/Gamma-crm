import { ContractorModel } from './Contractor.model';

const EDITABLE_FIELDS = [
  'name',
  'nip',
  'address',
  'website',
  'categories',
  'contactPersons',
  'notes',
] as const;

const pickEditableFields = (body: Record<string, unknown> = {}) =>
  EDITABLE_FIELDS.filter((field) => field in body).reduce(
    (picked, field) => ({ ...picked, [field]: body[field] }),
    {} as Record<string, unknown>,
  );

const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

type ContractorFilters = {
  q?: string;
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
    return ContractorModel.create(pickEditableFields(body));
  },

  async updateContractor(id: string, body: Record<string, unknown>) {
    return ContractorModel.findByIdAndUpdate(
      id,
      { $set: pickEditableFields(body) },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();
  },

  async deleteContractor(id: string) {
    return ContractorModel.findByIdAndDelete(id).lean().exec();
  },
};
