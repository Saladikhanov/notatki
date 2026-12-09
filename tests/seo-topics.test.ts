import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseTag } from '../src/lib/posts.ts';
import { topicFor, topics, topicIds } from '../src/lib/seo/topics.ts';
import { glyphs } from '../src/lib/seo/glyphs.ts';

test('the first tag that belongs to a topic decides', () => {
  assert.equal(topicFor(['performance', 'accessibility']), 'performance');
  assert.equal(topicFor(['misc', 'accessibility', 'performance']), 'accessibility');
});

test('no matching tag, and no tags, give the neutral glyph', () => {
  assert.equal(topicFor(['life', 'travel']), 'neutral');
  assert.equal(topicFor([]), 'neutral');
});

test('hiring and leadership share one topic; postmortem and postmortems too', () => {
  assert.equal(topicFor(['hiring']), 'leadership');
  assert.equal(topicFor(['leadership']), 'leadership');
  assert.equal(topicFor(['postmortem']), 'postmortems');
  assert.equal(topicFor(['postmortems']), 'postmortems');
});

test('a tag belongs to one topic only, every topic has tags, and tags are already normalised', () => {
  const seen = new Map<string, string>();
  for (const topic of topics) {
    assert.ok(topic.tags.length > 0, `${topic.id} has no tags`);
    for (const tag of topic.tags) {
      assert.equal(normaliseTag(tag), tag, `tag "${tag}" is not normalised`);
      assert.equal(seen.get(tag), undefined, `tag "${tag}" is in ${seen.get(tag)} and ${topic.id}`);
      seen.set(tag, topic.id);
    }
  }
  assert.deepEqual(topics.map((t) => t.id), [...topicIds]);
});

test('every topic has a label in both languages', () => {
  for (const topic of topics) {
    assert.ok(topic.label.en && topic.label.uk, topic.id);
  }
});

test('every topic and the neutral card have a glyph', () => {
  for (const id of [...topicIds, 'neutral'] as const) {
    assert.ok(glyphs[id] && glyphs[id].length > 0, `no glyph for ${id}`);
  }
});
