import { z } from 'zod';
import { EmailSchema } from '../email.schema';

export const LoginUserSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1),
});

export type LoginUserInput = z.infer<typeof LoginUserSchema>;
