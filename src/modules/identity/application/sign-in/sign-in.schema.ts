import { z } from 'zod';
import { EmailSchema } from '../email.schema';

export const SignInSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1),
});

export type SignInInput = z.infer<typeof SignInSchema>;
