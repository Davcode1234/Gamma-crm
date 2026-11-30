import { Router } from 'express';
import mongoose from 'mongoose';
import passport from 'passport';
import { StatusCodes } from 'http-status-codes';
import '../Auth/Passport';
import { permit } from '../Auth/permit';
import { MarketingOrderController } from './MarketingOrder.controller';
import { queryString, sendError, sendNotFound } from '../lib/http';

export const MarketingOrderRouter = Router();

// Reading is open to all staff, changes to marketing and admin.
MarketingOrderRouter.use(passport.authenticate('jwt', { session: false }));
const canEdit = permit('admin', 'marketing');

const isBadId = (req, res) => {
  if (mongoose.isValidObjectId(req.params.id)) return false;
  sendNotFound(res, 'Marketing order');
  return true;
};

// GET /api/marketing-orders?q=długopisy&status=nowe&campaign=<id>&archived=true
MarketingOrderRouter.get('/', async (req, res) => {
  try {
    const orders = await MarketingOrderController.getOrders({
      q: queryString(req.query.q),
      status: queryString(req.query.status),
      campaign: queryString(req.query.campaign),
      archived: req.query.archived === 'true',
    });
    res.status(StatusCodes.OK).json(orders);
  } catch (error) {
    sendError(res, error);
  }
});

MarketingOrderRouter.get('/:id', async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const order = await MarketingOrderController.getOrder(req.params.id);
    if (!order) return sendNotFound(res, 'Marketing order');
    res.status(StatusCodes.OK).json(order);
  } catch (error) {
    sendError(res, error);
  }
});

MarketingOrderRouter.post('/', canEdit, async (req, res) => {
  try {
    const order = await MarketingOrderController.addOrder(
      req.body,
      (req.user as any)._id,
    );
    res.status(StatusCodes.CREATED).json(order);
  } catch (error) {
    sendError(res, error);
  }
});

MarketingOrderRouter.post('/:id/duplicate', canEdit, async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const order = await MarketingOrderController.duplicateOrder(
      req.params.id,
      (req.user as any)._id,
    );
    if (!order) return sendNotFound(res, 'Marketing order');
    res.status(StatusCodes.CREATED).json(order);
  } catch (error) {
    sendError(res, error);
  }
});

// POST /:id/archive and /:id/unarchive move an order to the archive and back.
['archive', 'unarchive'].forEach((action) => {
  MarketingOrderRouter.post(`/:id/${action}`, canEdit, async (req, res) => {
    try {
      if (isBadId(req, res)) return;
      const order = await MarketingOrderController.setOrderArchived(
        req.params.id,
        action === 'archive',
      );
      if (!order) return sendNotFound(res, 'Marketing order');
      res.status(StatusCodes.OK).json(order);
    } catch (error) {
      sendError(res, error);
    }
  });
});

MarketingOrderRouter.patch('/:id', canEdit, async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const order = await MarketingOrderController.updateOrder(
      req.params.id,
      req.body,
      (req.user as any)._id,
    );
    if (!order) return sendNotFound(res, 'Marketing order');
    res.status(StatusCodes.OK).json(order);
  } catch (error) {
    sendError(res, error);
  }
});

MarketingOrderRouter.delete('/:id', canEdit, async (req, res) => {
  try {
    if (isBadId(req, res)) return;
    const order = await MarketingOrderController.deleteOrder(req.params.id);
    if (!order) return sendNotFound(res, 'Marketing order');
    res.status(StatusCodes.OK).json(order);
  } catch (error) {
    sendError(res, error);
  }
});
