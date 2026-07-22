import { z } from 'zod';
import { isPaletteColor, normalizePaletteColor } from '../config/category-palette';

export const categoryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(50, 'El nombre no puede superar 50 caracteres'),
  color: z
    .string()
    .trim()
    .refine((value) => isPaletteColor(value), {
      message: 'El color debe elegirse de la paleta',
    })
    .transform((value) => normalizePaletteColor(value)),
});

export type ParsedCategoryInput = z.infer<typeof categoryInputSchema>;
