import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseContent } from '../scripts/content-parser.mjs';

test('reads YAML, inline/reference images and HTML without matching code or comments', () => {
  const parsed = parseContent(`---
cover: "images/cover.webp" # Portada
---
![Inline](./images/inline.webp "Título")
![Referencia][captura]
![Corta][]

[captura]: ./images/reference.webp
[Corta]: ./images/short.webp
<img src="./images/html.webp" srcset="./images/small.webp 1x, ./images/large.webp 2x">
<!-- ![Oculta](./images/comment.webp) -->
\`\`\`markdown
![Ejemplo](./images/example.webp)
\`\`\`
`);
  assert.deepEqual(parsed.references, ['./images/inline.webp', './images/reference.webp', './images/short.webp', './images/html.webp', './images/small.webp', './images/large.webp', 'images/cover.webp']);
});

test('rejects duplicated YAML fields', () => {
  assert.throws(() => parseContent('---\ndraft: true\ndraft: false\n---\n'));
});
