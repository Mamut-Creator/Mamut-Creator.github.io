import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseContent } from './content-parser.mjs';
import { validateMachine } from '../src/lib/content-schema.mjs';

const root = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../src/content/writeups/', import.meta.url));
const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.svg', '.gif']);
const imageName = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpe?g|webp|avif|svg|gif)$/;
let machines = 0;
let images = 0;

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files;
}

for (const entry of await readdir(root, { withFileTypes: true })) {
  if (entry.name.startsWith('.')) continue;
  if (!entry.isDirectory() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name)) {
    throw new Error(`Cada máquina debe tener su propia carpeta con nombre en minúsculas: ${entry.name}`);
  }
  const folder = resolve(root, entry.name);
  const source = await readFile(resolve(folder, 'index.md'), 'utf8');
  const imageFolder = resolve(folder, 'images');
  if (!(await stat(imageFolder)).isDirectory()) throw new Error(`Falta images/ en ${entry.name}`);
  const files = await walk(folder);
  const referenced = new Set();
  const { metadata, references } = parseContent(source);
  validateMachine(metadata, entry.name);

  for (const reference of references) {
    const path = reference.replace(/^\.\//, '');
    if (!path.startsWith('images/') || !imageName.test(path.slice(7))) {
      throw new Error(`Imagen fuera de la carpeta de ${entry.name} o nombre no válido: ${reference}`);
    }
    const target = resolve(folder, path);
    if (!(await stat(target).catch(() => null))?.isFile()) {
      throw new Error(`Imagen inexistente en ${entry.name}: ${reference}`);
    }
    referenced.add(target);
  }

  for (const file of files) {
    if (!imageExtensions.has(extname(file).toLowerCase())) continue;
    const path = relative(imageFolder, file);
    if (!imageName.test(path)) {
      throw new Error(`Guarda la imagen directamente en ${entry.name}/images/ con nombre en minúsculas y guiones: ${relative(folder, file)}`);
    }
    if (!referenced.has(file)) console.warn(`Imagen sin referencia: ${entry.name}/images/${path}`);
    images++;
  }
  machines++;
}

console.log(`Contenido comprobado: ${machines} máquina(s), ${images} imagen(es); imágenes agrupadas por máquina en images/.`);
