import { z } from 'zod';
import { NameSchema } from '../shared/name.schema';

/**
 * Actualmente solo se permite actualizar el nombre del perfil.
 * Al incorporar más campos, hacer las propiedades opcionales
 * y validar que al menos un campo sea enviado.
 */
export const UpdateProfileSchema = z.object({
  name: NameSchema,
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
