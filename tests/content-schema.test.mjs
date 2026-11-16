import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateMachine, isPublished } from '../src/lib/content-schema.mjs';

const valid = { title: 'Prueba', slug: 'prueba', platform: 'Laboratorio', os: 'Linux', difficulty: 'Fácil', tags: ['Web'], summary: 'Resumen.' };

test('publication is explicit and independent from solved/demo flags', () => {
  const draft = validateMachine({ ...valid, status: 'resuelta', demo: false }, 'prueba');
  assert.equal(isPublished(draft), false);
  assert.equal(isPublished(validateMachine({ ...valid, draft: false }, 'prueba')), true);
});

test('metadata rejects misleading flags, malformed URLs, tags and dates', () => {
  for (const input of [
    { demo: 'false' }, { draft: 'false' }, { status: 'terminada' }, { tags: [' '] },
    { machineUrl: 'https://' }, { machineUrl: 'javascript:alert(1)' }, { machineUrl: 'https://user:password@example.org' },
    { publishedAt: '2026-02-30' }, { publishedAt: '2026-11-15', updatedAt: '2026-11-14' },
  ]) assert.throws(() => validateMachine({ ...valid, ...input }, 'prueba'), JSON.stringify(input));
  assert.throws(() => validateMachine(valid, 'otra'));
  assert.equal(validateMachine({ ...valid, machineUrl: 'https://example.org/machine', publishedAt: '2024-02-29' }, 'prueba').publishedAt, '2024-02-29');
});
