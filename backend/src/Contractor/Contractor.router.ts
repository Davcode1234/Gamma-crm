import { Router } from 'express';
import mongoose from 'mongoose';
import passport from 'passport';
import { StatusCodes } from 'http-status-codes';
import '../Auth/Passport';
import { permit } from '../Auth/permit';
import { ContractorController } from './Contractor.controller';

export const ContractorRouter = Router();

// Every route needs a logged-in user. Reading is open to all staff,
// adding and editing to marketing, deleting to admin only.
ContractorRouter.use(passport.authenticate('jwt', { session: false }));
const canEdit = permit('admin', 'marketing');
const canDelete = permit('admin');

const sendNotFound = (res) =>
  res.status(StatusCodes.NOT_FOUND).json({ message: 'Contractor not found' });

// Wrong input (missing name, unknown category) is the user's mistake: 400.
// Anything else is ours: 500, with details only in the server log.
const sendError = (res, error) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: error.message });
  }
  console.error(error);
  return res
    .status(StatusCodes.INTERNAL_SERVER_ERROR)
    .json({ message: 'Something went wrong' });
};

// GET /api/contractors?q=druk&category=druk
ContractorRouter.get('/', async (req, res) => {
  try {
    const contractors = await ContractorController.getContractors({
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      category:
        typeof req.query.category === 'string' ? req.query.category : undefined,
    });
    res.status(StatusCodes.OK).json(contractors);
  } catch (error) {
    sendError(res, error);
  }
});

ContractorRouter.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return sendNotFound(res);

    const contractor = await ContractorController.getContractor(req.params.id);
    if (!contractor) return sendNotFound(res);

    res.status(StatusCodes.OK).json(contractor);
  } catch (error) {
    sendError(res, error);
  }
});

ContractorRouter.post('/', canEdit, async (req, res) => {
  try {
    const contractor = await ContractorController.addContractor(req.body);
    res.status(StatusCodes.CREATED).json(contractor);
  } catch (error) {
    sendError(res, error);
  }
});

ContractorRouter.patch('/:id', canEdit, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return sendNotFound(res);

    const contractor = await ContractorController.updateContractor(
      req.params.id,
      req.body,
    );
    if (!contractor) return sendNotFound(res);

    res.status(StatusCodes.OK).json(contractor);
  } catch (error) {
    sendError(res, error);
  }
});

ContractorRouter.delete('/:id', canDelete, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return sendNotFound(res);

    const contractor = await ContractorController.deleteContractor(
      req.params.id,
    );
    if (!contractor) return sendNotFound(res);

    res.status(StatusCodes.OK).json(contractor);
  } catch (error) {
    sendError(res, error);
  }
});
