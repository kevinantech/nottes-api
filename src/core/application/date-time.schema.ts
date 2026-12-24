import { z } from 'zod';

/** Valida una fecha ISO con zona horaria y la convierte en un objeto Date.
 * @see https://zod.dev/api#iso-datetimes
 */
export const DateTimeSchema = z.iso
  .datetime({ offset: true })
  .transform((iso) => new Date(iso));
