import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const script = fileURLToPath(new URL('../scripts/check-content.mjs', import.meta.url));

test('content audit protects machine image folders and references', async t => {
  const scenarios = [
    { name: 'accepts article images and metadata', reference: './images/cover.webp', file: 'images/cover.webp', ok: true },
    { name: 'rejects a missing screenshot', reference: './images/missing.webp', file: 'images/cover.webp', ok: false, error: /Imagen inexistente/ },
    { name: 'rejects references to another machine', reference: '../other/images/cover.webp', file: 'images/cover.webp', ok: false, error: /Imagen fuera de la carpeta/ },
    { name: 'rejects an image outside images', reference: './images/cover.webp', file: 'loose.webp', ok: false, error: /Guarda la imagen directamente/ },
    { name: 'rejects inconsistent filenames', reference: './images/Captura_1.webp', file: 'images/Captura_1.webp', ok: false, error: /nombre no válido/ },
  ];
  for (const scenario of scenarios) {
    await t.test(scenario.name, async () => {
      const root = await mkdtemp(join(tmpdir(), 'portfolio-content-'));
      try {
        const folder = join(root, 'test-machine');
        await mkdir(join(folder, 'images'), { recursive: true });
        await writeFile(join(folder, 'images/cover.webp'), 'cover fixture');
        await writeFile(join(folder, scenario.file), 'image fixture');
        await writeFile(join(folder, 'index.md'), `---\ntitle: Prueba\nslug: test-machine\nplatform: Laboratorio\nos: Linux\ndifficulty: Fácil\ntags: [Web]\nsummary: Resumen\ncover: images/cover.webp\n---\n![Captura](${scenario.reference})\n`);
        const result = spawnSync(process.execPath, [script, root], { encoding: 'utf8' });
        assert.equal(result.status === 0, scenario.ok, result.stderr);
        if (scenario.ok) assert.match(result.stdout, /1 máquina\(s\), 1 imagen\(es\)/);
        else assert.match(result.stderr, scenario.error);
      } finally {
        const temporaryPath = relative(tmpdir(), root);
        assert.ok(temporaryPath.startsWith('portfolio-content-') && !temporaryPath.includes('..') && !isAbsolute(temporaryPath));
        await rm(root, { recursive: true, force: true });
      }
    });
  }
});
