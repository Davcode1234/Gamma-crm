import mongoose from 'mongoose';
import {
  ISSUERS,
  MARKETING_ORDER_STATUSES,
  MARKETING_ORDER_TYPES,
} from '../../../shared/marketing';

const { ObjectId } = mongoose.Schema.Types;

// One marketing order: the unit of work that moves between departments,
// e.g. "Długopisy z logo" made by one contractor.
export const MarketingOrderModel = mongoose.model(
  'MarketingOrder',
  new mongoose.Schema(
    {
      // "MK-2611-0001", given by the server.
      searchID: {
        type: String,
        required: true,
        unique: true,
      },
      title: {
        type: String,
        required: true,
        trim: true,
      },
      // Empty for a standalone order.
      campaign: {
        type: ObjectId,
        ref: 'MarketingCampaign',
      },
      company: {
        type: ObjectId,
        ref: 'Company',
        required: true,
      },
      clientPerson: {
        type: String,
        trim: true,
      },
      members: [{ type: ObjectId, ref: 'User' }],
      // "Rodzaj": the same values as contractor categories.
      types: {
        type: [String],
        enum: MARKETING_ORDER_TYPES,
        default: [],
      },
      contractors: [{ type: ObjectId, ref: 'Contractor' }],
      issuer: {
        type: String,
        enum: ISSUERS,
        default: 'gamma',
      },
      status: {
        type: String,
        enum: MARKETING_ORDER_STATUSES,
        default: 'nowe',
      },
      // Final deadline of the whole order (delivery to the client).
      deadline: {
        type: Date,
      },
      // Planned dates of the stages the order goes through, e.g.
      // studio by 3.12, contractor by 10.12, sent by 15.12.
      // doneAt is filled in when the order leaves that status.
      schedule: [
        {
          _id: false,
          status: {
            type: String,
            enum: MARKETING_ORDER_STATUSES,
            required: true,
          },
          dueDate: {
            type: Date,
            required: true,
          },
          doneAt: {
            type: Date,
          },
        },
      ],
      // Every status change: when and by whom.
      statusHistory: [
        {
          _id: false,
          status: { type: String, enum: MARKETING_ORDER_STATUSES },
          changedAt: { type: Date },
          changedBy: { type: ObjectId, ref: 'User' },
        },
      ],
      quantity: {
        type: Number,
        min: 0,
      },
      drivePath: {
        type: String,
        trim: true,
      },
      description: {
        type: String,
      },
      author: {
        type: ObjectId,
        ref: 'User',
      },
      // Set when moved to the archive, empty for active ones.
      archivedAt: {
        type: Date,
      },
    },
    { timestamps: true },
  ),
);
