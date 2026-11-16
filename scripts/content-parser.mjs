import { parse as parseYaml } from 'yaml';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { parseFragment } from 'parse5';

export function parseContent(source) {
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) throw new Error('Falta el frontmatter YAML');
  const metadata = parseYaml(frontmatter[1]);
  const tree = unified().use(remarkParse).use(remarkGfm).parse(source.slice(frontmatter[0].length));
  const definitions = new Map();
  const references = [];
  const normalize = value => value.trim().replace(/\s+/g, ' ').toUpperCase();
  function visit(node, callback) {
    callback(node);
    for (const child of node.children || node.childNodes || []) visit(child, callback);
  }
  visit(tree, node => {
    if (node.type === 'definition') definitions.set(normalize(node.identifier), node.url);
  });
  visit(tree, node => {
    if (node.type === 'image') references.push(node.url);
    if (node.type === 'imageReference') {
      const url = definitions.get(normalize(node.identifier));
      if (!url) throw new Error(`Referencia de imagen sin definición: ${node.identifier}`);
      references.push(url);
    }
    if (node.type === 'html') visit(parseFragment(node.value), element => {
      if (element.tagName !== 'img') return;
      const attributes = Object.fromEntries(element.attrs.map(attribute => [attribute.name, attribute.value]));
      if (attributes.src) references.push(attributes.src);
      if (attributes.srcset) references.push(...attributes.srcset.split(',').map(candidate => candidate.trim().split(/\s+/)[0]));
    });
  });
  for (const field of ['cover', 'icon']) if (metadata?.[field]) references.push(metadata[field]);
  return { metadata, references };
}
