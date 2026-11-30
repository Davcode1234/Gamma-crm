import mongoose from 'mongoose';
import { StatusCodes } from 'http-status-codes';

// Helpers shared by the marketing routers (contractors, orders, campaigns).

// Keeps only the listed fields of a request body. Anything else
// (_id, searchID, createdAt, made-up keys) is dropped.
export const pickFields = (
  body: Record<string, unknown> = {},
  fields: readonly string[],
) =>
  fields
    .filter((field) => field in body)
    .reduce(
      (picked, field) => ({ ...picked, [field]: body[field] }),
      {} as Record<string, unknown>,
    );

// "a.b" would otherwise mean "a, any character, b" in a regex.
export const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const queryString = (value: unknown) =>
  typeof value === 'string' && value ? value : undefined;

export const sendNotFound = (res, what: string) =>
  res.status(StatusCodes.NOT_FOUND).json({ message: `${what} not found` });

// Wrong input (missing field, unknown value, malformed id) is the user's
// mistake: 400. A thrown HttpError carries its own status.
// Anything else is ours: 500, with details only in the server log.
export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const sendError = (res, error) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }
  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: error.message });
  }
  console.error(error);
  return res
    .status(StatusCodes.INTERNAL_SERVER_ERROR)
    .json({ message: 'Something went wrong' });
};
