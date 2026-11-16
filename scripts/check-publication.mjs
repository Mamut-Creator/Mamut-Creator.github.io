import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile, rm, access } from 'node:fs/promises';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkBuild } from './check-build.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const contentRoot = resolve(root, 'src/content/writeups');
const slug = `qa-draft-${randomUUID()}`;
const fixture = resolve(contentRoot, slug);
const output = resolve(root, 'outputs/publication-check');
const base = '/portfolio-check';
const packagePath = fileURLToPath(import.meta.resolve('astro/package.json'));
const pkg = JSON.parse(await readFile(packagePath, 'utf8'));
const cli = resolve(dirname(packagePath), typeof pkg.bin === 'string' ? pkg.bin : pkg.bin.astro);

try {
  await mkdir(fixture);
  await mkdir(resolve(fixture, 'images'));
  // Leave draft unspecified: omission must be as safe as explicit draft: true.
  await writeFile(resolve(fixture, 'index.md'), `---\ntitle: Borrador de comprobación\nslug: ${slug}\nplatform: Laboratorio\nos: Linux\ndifficulty: Fácil\ntags: []\nsummary: Comprobación temporal\nstatus: resuelta\ndemo: false\n---\n## Notas\nBorrador temporal.\n`);
  const result = spawnSync(process.execPath, [cli, 'build', '--outDir', output], {
    cwd: root,
    env: { ...process.env, BASE_PATH: base, SITE_URL: 'https://mamut-creator.github.io' },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  await assert.rejects(access(resolve(output, 'writeups', slug, 'index.html')));
  for (const file of ['index.html', 'sitemap.xml']) assert.ok(!(await readFile(resolve(output, file), 'utf8')).includes(slug), `El borrador aparece en ${file}`);
  const sitemap = await readFile(resolve(output, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('/portfolio-check/writeups/nexus/'));
  const html = await readFile(resolve(output, 'writeups/nexus/index.html'), 'utf8');
  assert.match(html, /rel="canonical" href="https:\/\/mamut-creator.github.io\/portfolio-check\/writeups\/nexus\/"/);
  console.log(`Borrador excluido de rutas, archivo, carrusel y sitemap; ${await checkBuild(output, base)} referencias válidas bajo ${base}.`);
} finally {
  const local = relative(contentRoot, fixture);
  assert.equal(local, slug);
  assert.ok(!isAbsolute(local) && !local.includes('..'));
  await rm(fixture, { recursive: true, force: true });
}
