import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, extname, relative, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'parse5';

/** Validate relative/absolute links, srcset candidates and HTML fragments. */
export async function checkBuild(root, base = '/') {
  root = resolve(root);
  base = `${base.replace(/\/$/, '')}/`;
  const origin = 'https://build.invalid';
  const documents = new Map();
  const references = [];
  let checked = 0;

  async function walk(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = resolve(directory, entry.name);
      if (entry.isDirectory()) { await walk(file); continue; }
      if (!['.html', '.css'].includes(extname(file))) continue;
      const source = await readFile(file, 'utf8');
      const url = new URL(base + relative(root, file).replaceAll('\\', '/'), origin);
      if (url.pathname.endsWith('/index.html')) url.pathname = url.pathname.slice(0, -10);
      if (extname(file) === '.css') {
        for (const match of source.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g)) references.push({ file, url, value: match[1] });
        continue;
      }
      const ids = new Set();
      documents.set(file, ids);
      function visit(node) {
        if (node.attrs) {
          const attrs = Object.fromEntries(node.attrs.map(attribute => [attribute.name, attribute.value]));
          if (attrs.id) ids.add(attrs.id);
          if (node.tagName === 'a' && attrs.name) ids.add(attrs.name);
          for (const attribute of ['href', 'src', 'poster']) {
            if (attrs[attribute]) references.push({ file, url, value: attrs[attribute] });
          }
          if (attrs.srcset && !attrs.srcset.includes('data:')) {
            for (const candidate of attrs.srcset.split(',')) references.push({ file, url, value: candidate.trim().split(/\s+/)[0] });
          }
        }
        for (const child of node.childNodes || []) visit(child);
      }
      visit(parse(source));
    }
  }

  await walk(root);
  for (const { file, url, value } of references) {
    const targetUrl = new URL(value, url);
    // External destinations are deliberately not fetched by the build check.
    if (targetUrl.origin !== origin) continue;
    if (!targetUrl.pathname.startsWith(base)) throw new Error(`Ruta sin base ${base}: ${value} en ${relative(root, file)}`);
    const target = resolve(root, decodeURIComponent(targetUrl.pathname.slice(base.length)));
    const local = relative(root, target);
    if (local === '..' || local.startsWith('../') || local.startsWith('..\\') || isAbsolute(local)) throw new Error(`Ruta fuera de dist: ${value}`);
    const info = await stat(target).catch(() => null);
    if (!info) throw new Error(`Referencia local rota: ${value} en ${relative(root, file)}`);
    const destination = info.isDirectory() ? resolve(target, 'index.html') : target;
    if (!(await stat(destination).catch(() => null))?.isFile()) throw new Error(`Falta index.html: ${value}`);
    if (targetUrl.hash && documents.has(destination)) {
      const id = decodeURIComponent(targetUrl.hash.slice(1));
      if (!documents.get(destination).has(id)) throw new Error(`Fragmento inexistente: ${value} en ${relative(root, file)}`);
    }
    checked++;
  }
  return checked;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = process.argv[2] || fileURLToPath(new URL('../dist/', import.meta.url));
  const base = process.env.BASE_PATH || '/';
  console.log(`${await checkBuild(root, base)} enlaces y recursos locales comprobados con base ${base}`);
}
