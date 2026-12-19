import { z } from 'zod';

export const MIN_NAME_LENGTH = 3;

export const MAX_NAME_LENGTH = 50;

export const NameSchema = z
  .string()
  .trim()
  .min(MIN_NAME_LENGTH)
  .max(MAX_NAME_LENGTH);
