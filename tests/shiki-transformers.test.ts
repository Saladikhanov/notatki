import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTitle, blockLabel, codeBlock } from '../src/config/shiki/transformers.ts';

test('parseTitle reads title from the fence meta', () => {
  assert.equal(parseTitle('title="app.ts"'), 'app.ts');
  assert.equal(parseTitle("{1,3} title='src/a b.ts' showLineNumbers"), 'src/a b.ts');
  assert.equal(parseTitle('{1,3}'), undefined);
  assert.equal(parseTitle(undefined), undefined);
  assert.equal(parseTitle('title=""'), undefined);
  assert.equal(parseTitle('subtitle="x"'), undefined);
});

test('blockLabel prefers the file name, then the language, then "code"', () => {
  assert.equal(blockLabel('app.ts', 'ts'), 'app.ts');
  assert.equal(blockLabel(undefined, 'css'), 'css');
  assert.equal(blockLabel(undefined, 'text'), 'code');
  assert.equal(blockLabel(undefined, undefined), 'code');
});

// Hand-made hast nodes; loose types keep the test short.
type Node = any;
const run = (raw: string | undefined, lang: string | undefined) => {
  const t = codeBlock();
  const ctx = { options: { meta: raw === undefined ? {} : { __raw: raw }, lang }, meta: {} as Record<string, unknown> };
  const pre: Node = { type: 'element', tagName: 'pre', properties: { class: 'shiki' }, children: [] };
  t.pre.call(ctx, pre);
  const root: Node = { type: 'root', children: [pre] };
  t.root.call(ctx, root);
  return { pre, root };
};

test('pre gets tabindex, role and name; the figure wraps the block with a caption', () => {
  const { pre, root } = run('title="app.ts"', 'ts');
  assert.deepEqual(pre.properties, { class: 'shiki', tabindex: '0', role: 'region', 'aria-label': 'app.ts' });
  assert.equal(root.children.length, 1);
  const figure = root.children[0]!;
  assert.equal(figure.tagName, 'figure');
  assert.deepEqual(figure.properties, { className: ['code'] });
  assert.equal(figure.children![0]!.tagName, 'figcaption');
  assert.equal(figure.children![0]!.children![0]!.value, 'app.ts');
  assert.equal(figure.children![1], pre);
});

test('without a title there is no caption and the name is the language', () => {
  const { pre, root } = run(undefined, 'js');
  assert.equal(pre.properties['aria-label'], 'js');
  assert.deepEqual(root.children[0]!.children, [pre]);
});

test('the transformer has no postprocess hook', () => {
  assert.equal('postprocess' in codeBlock(), false);
});
