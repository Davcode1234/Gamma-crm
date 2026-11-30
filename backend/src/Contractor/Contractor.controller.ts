import { ContractorModel } from './Contractor.model';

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

const pickEditableFields = (body: Record<string, unknown> = {}) =>
  EDITABLE_FIELDS.filter((field) => field in body).reduce(
    (picked, field) => ({ ...picked, [field]: body[field] }),
    {} as Record<string, unknown>,
  );

// "a.b" would otherwise mean "a, any character, b" in a regex.
const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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
    return ContractorModel.create(pickEditableFields(body));
  },

  // runValidators: updates are checked the same way as new contractors
  // (required name, known categories). Mongoose skips this by default.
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
