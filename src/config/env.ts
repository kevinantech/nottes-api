import { z } from 'zod';

const EnvSchema = z.object({
  JWT_SECRET: z.string(),
  MONGODB_URI: z.string(),
  APP_PORT: z.string(),
});

export const env = EnvSchema.parse(process.env);
