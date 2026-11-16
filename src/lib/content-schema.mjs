import { z } from 'zod';

const image = z.string().regex(/^(?:\.\/)?images\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpe?g|webp|avif|svg|gif)$/);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}, 'La fecha debe existir y usar YYYY-MM-DD');

export const machineSchema = z.object({
  title: z.string().trim().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  platform: z.string().trim().min(1),
  os: z.string().trim().min(1),
  difficulty: z.enum(['Fácil', 'Media', 'Difícil']),
  tags: z.array(z.string().trim().min(1)),
  summary: z.string().trim().min(1),
  cover: image.optional(),
  icon: image.optional(),
  machineUrl: z.url().refine(value => {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
    } catch {
      return false;
    }
  }, 'Usa una URL HTTP(S) sin credenciales').optional(),
  demo: z.boolean().default(false),
  draft: z.boolean().default(true),
  status: z.enum(['en-progreso', 'resuelta']).default('en-progreso'),
  publishedAt: date.optional(),
  updatedAt: date.optional(),
}).refine(machine => !machine.publishedAt || !machine.updatedAt || machine.updatedAt >= machine.publishedAt, {
  message: 'updatedAt no puede ser anterior a publishedAt',
  path: ['updatedAt'],
});

export function validateMachine(value, folder) {
  const result = machineSchema.safeParse(value);
  if (!result.success) throw new Error(`Metadatos no válidos en ${folder}: ${result.error.message}`);
  const machine = result.data;
  if (machine.slug !== folder) throw new Error(`El slug debe coincidir con la carpeta: ${folder}`);
  return machine;
}

/** One publication rule for routes, archive, carousel and sitemap. */
export function isPublished(machine) {
  return machine.draft === false;
}
