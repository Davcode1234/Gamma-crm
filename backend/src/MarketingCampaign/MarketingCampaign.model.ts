import mongoose from 'mongoose';
import { ISSUERS } from '../../../shared/marketing';

const { ObjectId } = mongoose.Schema.Types;

// A bigger job for one client that groups several marketing orders,
// e.g. "Kampania Premio": pens, notebooks and lanyards from three contractors.
// Orders in a campaign take company, members, issuer and drive path from it.
export const MarketingCampaignModel = mongoose.model(
  'MarketingCampaign',
  new mongoose.Schema(
    {
      // "KM-2611-0001", given by the server.
      searchID: {
        type: String,
        required: true,
        unique: true,
      },
      name: {
        type: String,
        required: true,
        trim: true,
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
      issuer: {
        type: String,
        enum: ISSUERS,
        default: 'gamma',
      },
      drivePath: {
        type: String,
        trim: true,
      },
      deadline: {
        type: Date,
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
