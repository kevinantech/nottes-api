import { z } from 'zod';
import { EmailSchema } from '../shared/email.schema';
import { NameSchema } from '../shared/name.schema';
import { PasswordSchema } from '../shared/password.schema';

export const SignUpSchema = z.object({
  name: NameSchema,
  email: EmailSchema,
  password: PasswordSchema,
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
