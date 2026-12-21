import { z } from 'zod';
import { EmailSchema } from '../email.schema';
import { NameSchema } from '../name.schema';
import { PasswordSchema } from '../password.schema';

export const SignUpSchema = z.object({
  name: NameSchema,
  email: EmailSchema,
  password: PasswordSchema,
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
