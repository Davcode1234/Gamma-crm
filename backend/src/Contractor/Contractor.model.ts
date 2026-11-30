import mongoose from 'mongoose';
import { CONTRACTOR_CATEGORIES } from '../../../shared/marketing';

// An external company that makes things for our marketing orders
// (a print shop, a gadget supplier...). Entered by hand by marketing.
export const ContractorModel = mongoose.model(
  'Contractor',
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      nip: {
        type: String,
        trim: true,
      },
      address: {
        type: String,
        trim: true,
      },
      website: {
        type: String,
        trim: true,
      },
      categories: {
        type: [String],
        enum: CONTRACTOR_CATEGORIES,
        default: [],
      },
      contactPersons: [
        {
          name: { type: String, trim: true },
          email: { type: String, trim: true },
          phone: { type: String, trim: true },
        },
      ],
      notes: {
        type: String,
      },
    },
    // Adds createdAt and updatedAt, set by MongoDB on every save.
    { timestamps: true },
  ),
);
