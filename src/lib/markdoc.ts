/**
 * Renders a Keystatic Markdoc field to HTML. The page title is the only H1, so `#`
 * becomes an H2. Markdoc never passes raw HTML through, so CMS text can't inject markup.
 */
import Markdoc, { type Node, type Schema } from '@markdoc/markdoc';

type MarkdocField = { node: Node } | (() => Promise<{ node: Node }>);

const heading: Schema = {
  children: ['inline'],
  attributes: { level: { type: Number, required: true } },
  transform(node, config) {
    const level = Math.min(Math.max(node.attributes.level, 2), 6);
    return new Markdoc.Tag(`h${level}`, {}, node.transformChildren(config));
  },
};

export async function markdocNode(field: MarkdocField): Promise<Node> {
  return typeof field === 'function' ? (await field()).node : field.node;
}

export async function renderMarkdoc(field: MarkdocField): Promise<string> {
  const tree = Markdoc.transform(await markdocNode(field), { nodes: { heading } });
  return Markdoc.renderers.html(Markdoc.Tag.isTag(tree) ? tree.children : tree);
}

/** Plain markdown, for llms-full.txt. */
export async function markdocText(field: MarkdocField): Promise<string> {
  return Markdoc.format(await markdocNode(field)).trim();
}
