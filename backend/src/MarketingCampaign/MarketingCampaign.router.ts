import { Router } from 'express';
import mongoose from 'mongoose';
import passport from 'passport';
import { StatusCodes } from 'http-status-codes';
import '../Auth/Passport';
import { permit } from '../Auth/permit';
import { MarketingCampaignController } from './MarketingCampaign.controller';
import { sendError, sendNotFound } from '../lib/http';

export const MarketingCampaignRouter = Router();

// Reading is open to all staff, changes to marketing and admin.
MarketingCampaignRouter.use(passport.authenticate('jwt', { session: false }));
const canEdit = permit('admin', 'marketing');

const isBadId = (req, res) => {
  if (mongoose.isValidObjectId(req.params.id)) return false;
  sendNotFound(res, 'Campaign');
  return true;
};

MarketingCampaignRouter.get('/', async (req, res) => {
  try {
    res
      .status(StatusCodes.OK)
      .json(
        await MarketingCampaignController.getCampaigns(
          req.query.archived === 'true',
        ),
      );
  } catch (error) {
    sendError(res, error);
  }
});

MarketingCampaignRouter.get('/:id', async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const campaign = await MarketingCampaignController.getCampaign(
      req.params.id,
    );
    if (!campaign) return sendNotFound(res, 'Campaign');
    res.status(StatusCodes.OK).json(campaign);
  } catch (error) {
    sendError(res, error);
  }
});

MarketingCampaignRouter.post('/', canEdit, async (req, res) => {
  try {
    const campaign = await MarketingCampaignController.addCampaign(
      req.body,
      (req.user as any)._id,
    );
    res.status(StatusCodes.CREATED).json(campaign);
  } catch (error) {
    sendError(res, error);
  }
});

// Answers { campaign, orders } with the copies.
MarketingCampaignRouter.post('/:id/duplicate', canEdit, async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const copy = await MarketingCampaignController.duplicateCampaign(
      req.params.id,
      (req.user as any)._id,
    );
    if (!copy) return sendNotFound(res, 'Campaign');
    res.status(StatusCodes.CREATED).json(copy);
  } catch (error) {
    sendError(res, error);
  }
});

// Archiving a campaign archives its orders too; unarchive brings them back.
['archive', 'unarchive'].forEach((action) => {
  MarketingCampaignRouter.post(`/:id/${action}`, canEdit, async (req, res) => {
    try {
      if (isBadId(req, res)) return;
      const campaign = await MarketingCampaignController.setCampaignArchived(
        req.params.id,
        action === 'archive',
      );
      if (!campaign) return sendNotFound(res, 'Campaign');
      res.status(StatusCodes.OK).json(campaign);
    } catch (error) {
      sendError(res, error);
    }
  });
});

MarketingCampaignRouter.patch('/:id', canEdit, async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const campaign = await MarketingCampaignController.updateCampaign(
      req.params.id,
      req.body,
    );
    if (!campaign) return sendNotFound(res, 'Campaign');
    res.status(StatusCodes.OK).json(campaign);
  } catch (error) {
    sendError(res, error);
  }
});

MarketingCampaignRouter.delete('/:id', canEdit, async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const campaign = await MarketingCampaignController.deleteCampaign(
      req.params.id,
    );
    if (!campaign) return sendNotFound(res, 'Campaign');
    res.status(StatusCodes.OK).json(campaign);
  } catch (error) {
    sendError(res, error);
  }
});
