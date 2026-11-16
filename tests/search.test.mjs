import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSearch } from '../src/lib/search.mjs';

test('search finds Spanish tags with or without accents', () => {
  assert.ok(normalizeSearch('Nexus Web Enumeración Linux').includes(normalizeSearch(' ENUMERACION ')));
  assert.equal(normalizeSearch('FÁCIL'), normalizeSearch('Fa\u0301cil'));
  assert.equal(normalizeSearch('   '), '');
});
