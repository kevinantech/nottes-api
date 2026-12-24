import { z } from 'zod';

export const MAX_NAME_LENGTH = 50;

export const NameSchema = z.string().trim().min(1).max(MAX_NAME_LENGTH);
