import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertDiagrams, diagramLabels, splitNames, type DiagramLabels, type DiagramRegistry } from '../src/lib/diagrams.ts';

function labels(over: Partial<DiagramLabels> = {}): DiagramLabels {
  return {
    title: 'Title',
    caption: 'A caption.',
    description: ['One.', 'Two.', 'Three.'],
    labels: { browser: 'browser' },
    ...over,
  };
}

function registry(en = labels(), uk = labels()): DiagramRegistry {
  return { demo: { en, uk } };
}

test('a good registry passes and returns the labels of a language', () => {
  const r = registry();
  assert.doesNotThrow(() => assertDiagrams(r));
  assert.equal(diagramLabels(r, 'demo', 'en').title, 'Title');
});

test('an unknown name fails and names the diagram', () => {
  assert.throws(() => diagramLabels(registry(), 'nope', 'en'), /Diagrams: unknown diagram "nope"/);
});

test('a missing title, caption or description fails in each language', () => {
  assert.throws(() => assertDiagrams(registry(labels({ title: ' ' }))), /"demo" has no title in en/);
  assert.throws(() => assertDiagrams(registry(labels(), labels({ caption: '' }))), /"demo" has no caption in uk/);
  assert.throws(() => assertDiagrams(registry(labels({ description: [] }))), /"demo" has no description in en/);
});

test('a missing language fails', () => {
  const r = { demo: { en: labels() } } as unknown as DiagramRegistry;
  assert.throws(() => assertDiagrams(r), /"demo" has no title in uk/);
});

test('a description under 3 sentences fails', () => {
  assert.throws(
    () => assertDiagrams(registry(labels(), labels({ description: ['One.', 'Two.'] }))),
    /"demo" description in uk needs at least 3 sentences/,
  );
});

test('a title over 80 characters fails', () => {
  assert.throws(() => assertDiagrams(registry(labels({ title: 'x'.repeat(81) }))), /title in en is longer than 80/);
});

test('different label keys in the two languages fail', () => {
  assert.throws(
    () => assertDiagrams(registry(labels(), labels({ labels: { bff: 'BFF' } }))),
    /"demo" has different label keys in en and uk/,
  );
});

test('an empty label fails', () => {
  assert.throws(() => assertDiagrams(registry(labels({ labels: { browser: ' ' } }))), /empty label "browser" in en/);
});

test('splitNames marks the names that stay the same in both languages', () => {
  assert.deepEqual(splitNames('контейнер BFF'), [
    { text: 'контейнер ', keep: false },
    { text: 'BFF', keep: true },
  ]);
  assert.deepEqual(splitNames('sessionActive = true'), [
    { text: 'sessionActive', keep: true },
    { text: ' = true', keep: false },
  ]);
  assert.deepEqual(splitNames('401, а не 4010'), [
    { text: '401', keep: true },
    { text: ', а не 4010', keep: false },
  ]);
});

test('splitNames does not cut a longer word', () => {
  assert.deepEqual(splitNames('подорож, podcast'), [{ text: 'подорож, podcast', keep: false }]);
  assert.deepEqual(splitNames('plain text'), [{ text: 'plain text', keep: false }]);
});

test('the registered diagrams pass the rules', async () => {
  const { diagrams } = await import('../src/components/diagrams/labels.ts');
  assert.deepEqual(Object.keys(diagrams).sort(), [
    'ai-productivity',
    'atomic-levels',
    'before-after',
    'bff-with',
    'bff-without',
    'controlled-workflow',
    'five-dimensions',
    'ironlane-edit-task',
    'ironlane-long-scene',
    'ironlane-price-score',
    'ironlane-qa-summary',
    'ironlane-scene-duration',
    'ironlane-short-tasks',
    'layer-stack',
    'one-name',
    'pod-calls',
    'profile-refresh',
    'query-key-flow',
    'review-bottleneck',
    'shared-assumption',
    'shell-split',
    'state-split',
    'token-cookies',
  ]);
  assert.doesNotThrow(() => assertDiagrams(diagrams as unknown as DiagramRegistry));
});
