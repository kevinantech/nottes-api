import { z } from 'zod';
import { EmailSchema } from '../shared/email.schema';

export const LoginSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof LoginSchema>;
