import { z } from 'zod';
import { EmailSchema } from '../email.schema';
import { NameSchema } from '../name.schema';
import { PasswordSchema } from '../password.schema';

export const RegisterUserSchema = z
  .object({
    name: NameSchema,
    email: EmailSchema,
    password: PasswordSchema,
    confirmPassword: z.string().min(1),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        message: '',
        path: ['password'],
      });
      ctx.addIssue({
        code: 'custom',
        message: '',
        path: ['confirmPassword'],
      });
    }
  });

export type RegisterUserInput = z.infer<typeof RegisterUserSchema>;
