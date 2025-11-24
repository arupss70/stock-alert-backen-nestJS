import type { Response } from 'express'; // Make sure this is from 'express'
import { Types } from 'mongoose';

export const setTokenCookie = (
  res: Response,
  name: string,
  value: string,
  maxAgeDays = 15,
) => {
  res.cookie(name, value, {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    maxAge: maxAgeDays * 24 * 60 * 60 * 1000,
    path: '/',
  });
};
export const clearTokenCookie = (
  res: Response,
  name: string,
  maxAgeDays = 15,
) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie(name, {
    httpOnly: true,
    secure: isProd, // only secure in prod
    sameSite: isProd ? 'none' : 'lax',
    maxAge: maxAgeDays * 24 * 60 * 60 * 1000,
    path: '/',
  });
};

export function convertToObjectId(idString: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(idString)) {
    throw new Error(`Invalid ObjectId string: ${idString}`);
  }
  return new Types.ObjectId(idString);
}
