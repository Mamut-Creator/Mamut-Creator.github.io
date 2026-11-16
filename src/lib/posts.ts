import type { MarkdownInstance } from 'astro';
import type { z } from 'zod';
import { machineSchema, validateMachine, isPublished } from './content-schema.mjs';

export type Machine = z.infer<typeof machineSchema>;

const modules = import.meta.glob<MarkdownInstance<Machine>>(
  '../content/writeups/*/index.md',
  { eager: true },
);
const images = import.meta.glob<string>(
  '../content/writeups/*/images/*.{png,jpg,jpeg,webp,avif,svg,gif}',
  { eager: true, query: '?url', import: 'default' },
);

function resolveImage(folder: string, path: string | undefined) {
  if (!path) return undefined;
  const normalized = path.replace(/^\.\//, '');
  if (!/^images\/[a-z0-9]+(?:-[a-z0-9]+)*\.(png|jpe?g|webp|avif|svg|gif)$/.test(normalized)) {
    throw new Error(`Imagen fuera de images/ o nombre no válido: ${folder}/${path}`);
  }
  const image = images[`${folder}/${normalized}`];
  if (!image) throw new Error(`Imagen no encontrada: ${folder}/${path}`);
  return image;
}

export const posts = Object.entries(modules).map(([path, post]) => {
  const folder = path.slice(0, path.lastIndexOf('/'));
  const machine = validateMachine(post.frontmatter, folder.split('/').at(-1)!);
  return {
    ...post,
    frontmatter: machine,
    cover: resolveImage(folder, machine.cover),
    icon: resolveImage(folder, machine.icon),
  };
}).filter(post => import.meta.env.DEV || isPublished(post.frontmatter))
  .sort((a, b) => a.frontmatter.title.localeCompare(b.frontmatter.title, 'es'));

export type Post = (typeof posts)[number];
