import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, isAbsolute } from 'node:path';
import { checkBuild } from '../scripts/check-build.mjs';

test('checks relative links, srcset, fragments and deployment bases', async t => {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-links-'));
  try {
    await mkdir(join(root, 'article'));
    await writeFile(join(root, 'image.webp'), 'fixture');
    await writeFile(join(root, 'index.html'), '<h1 id="archivo">Archivo</h1>');
    const page = join(root, 'article/index.html');
    await t.test('accepts relative links, encoded IDs and valid image candidates', async () => {
      await writeFile(page, '<h2 id="sección">Sección</h2><a href="../#archivo">Volver</a><a href="#secci%C3%B3n">Sección</a><img src="../image.webp" srcset="../image.webp 1x, /portfolio/image.webp 2x"><a href="https://example.org/externo">Externo</a>');
      assert.equal(await checkBuild(root, '/portfolio'), 5);
    });
    for (const [name, html, error] of [
      ['missing relative asset', '<img src="../missing.webp">', /Referencia local rota/],
      ['missing srcset asset', '<img srcset="../missing.webp 2x">', /Referencia local rota/],
      ['missing fragment', '<a href="../#ausente">Volver</a>', /Fragmento inexistente/],
      ['incorrect deployment base', '<a href="/">Inicio</a>', /Ruta sin base/],
    ]) await t.test(name, async () => {
      await writeFile(page, html);
      await assert.rejects(checkBuild(root, '/portfolio'), error);
    });
  } finally {
    const local = relative(tmpdir(), root);
    assert.ok(local.startsWith('portfolio-links-') && !local.includes('..') && !isAbsolute(local));
    await rm(root, { recursive: true, force: true });
  }
});
