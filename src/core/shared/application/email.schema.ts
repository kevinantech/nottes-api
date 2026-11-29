import { z } from 'zod';

const msg = 'El correo electrónico no es válido';

export const EmailSchema = z
  .string({ error: msg })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: msg }));
