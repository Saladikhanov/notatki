import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aboutPage, blogPosting, person, podcastEpisode, podcastSeries, serializeJsonLd, website } from '../src/lib/seo/jsonld.ts';

test('website has name, url and language', () => {
  const data = website({ name: 'Notatki', url: 'https://notatki.dev/', inLanguage: 'en' });
  assert.deepEqual(data, {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Notatki',
    url: 'https://notatki.dev/',
    inLanguage: 'en',
  });
});

test('person has the profile links and no email or phone', () => {
  const data = person({
    name: 'A Person',
    jobTitle: 'Software engineer',
    city: 'Lisbon',
    url: 'https://notatki.dev/about/',
    sameAs: ['https://github.com/x', 'https://www.linkedin.com/in/x'],
  });
  assert.equal(data['@type'], 'Person');
  assert.equal(data.jobTitle, 'Software engineer');
  assert.deepEqual(data.address, { '@type': 'PostalAddress', addressLocality: 'Lisbon' });
  assert.deepEqual(data.sameAs, ['https://github.com/x', 'https://www.linkedin.com/in/x']);
  const text = JSON.stringify(data);
  assert.doesNotMatch(text, /@[a-z0-9-]+\.[a-z]|mailto:|telephone|localhost/i);
});

test('blogPosting carries the post fields and the image only when given', () => {
  const base = {
    headline: 'A title',
    description: 'A summary.',
    published: new Date('2026-12-09T00:00:00Z'),
    modified: new Date('2026-12-10T00:00:00Z'),
    inLanguage: 'uk',
    url: 'https://notatki.dev/uk/posts/a/',
    author: { name: 'A Person', url: 'https://notatki.dev/uk/about/' },
  };
  const withImage = blogPosting({ ...base, image: 'https://notatki.dev/uk/og/a.png' });
  assert.equal(withImage['@type'], 'BlogPosting');
  assert.equal(withImage.datePublished, '2026-12-09T00:00:00.000Z');
  assert.equal(withImage.dateModified, '2026-12-10T00:00:00.000Z');
  assert.equal(withImage.mainEntityOfPage, 'https://notatki.dev/uk/posts/a/');
  assert.equal(withImage.image, 'https://notatki.dev/uk/og/a.png');
  assert.deepEqual(withImage.author, { '@type': 'Person', name: 'A Person', url: 'https://notatki.dev/uk/about/' });
  assert.equal('image' in blogPosting(base), false);
});

test('blogPosting names the topics as articleSection: a string for one, a list for more, absent for none', () => {
  const base = {
    headline: 'A title',
    description: 'A summary.',
    published: new Date('2026-12-09T00:00:00Z'),
    modified: new Date('2026-12-09T00:00:00Z'),
    inLanguage: 'en',
    url: 'https://notatki.dev/posts/a/',
    author: { name: 'A Person', url: 'https://notatki.dev/authors/a/' },
  };
  assert.equal(blogPosting({ ...base, sections: ['Frontend'] }).articleSection, 'Frontend');
  assert.deepEqual(blogPosting({ ...base, sections: ['AI', 'QA'] }).articleSection, ['AI', 'QA']);
  assert.deepEqual(blogPosting({ ...base, sections: ['Фронтенд', 'Архітектура', 'Дизайн'] }).articleSection, ['Фронтенд', 'Архітектура', 'Дизайн']);
  assert.equal('articleSection' in blogPosting({ ...base, sections: [] }), false);
  assert.equal('articleSection' in blogPosting(base), false);
});

test('serializeJsonLd escapes "<" so a title cannot close the script block', () => {
  const text = serializeJsonLd({ headline: 'x </script><script>alert(1)</script>' });
  assert.doesNotMatch(text, /</);
  assert.deepEqual(JSON.parse(text), { headline: 'x </script><script>alert(1)</script>' });
});

test('website adds a publisher with name and url only', () => {
  const data = website({ name: 'Notatki', url: 'https://notatki.dev/', inLanguage: 'en', publisher: { name: 'Notatki', url: 'https://notatki.dev/' } });
  assert.deepEqual(data.publisher, { '@type': 'Organization', name: 'Notatki', url: 'https://notatki.dev/' });
});

test('person sets @id and image when given and leaves the address out without a city', () => {
  const data = person({ name: 'A', jobTitle: 'Designer', url: 'https://notatki.dev/authors/a/', sameAs: [], id: 'https://notatki.dev/authors/a/', image: 'https://notatki.dev/a.jpg' });
  assert.equal(data['@id'], 'https://notatki.dev/authors/a/');
  assert.equal(data.image, 'https://notatki.dev/a.jpg');
  assert.equal('address' in data, false);
  assert.doesNotMatch(JSON.stringify(data), /mailto:|telephone/i);
});

test('website names the owner as creator and as founder of the publisher, by @id', () => {
  const owner = { id: 'https://notatki.dev/authors/o/', name: 'O', url: 'https://notatki.dev/about/' };
  const data = website({
    name: 'Notatki',
    url: 'https://notatki.dev/',
    inLanguage: 'en',
    publisher: { name: 'Notatki', url: 'https://notatki.dev/', id: 'https://notatki.dev/#organization', founder: owner },
    creator: owner,
  });
  const ref = { '@type': 'Person', '@id': owner.id, name: 'O', url: owner.url };
  assert.deepEqual(data.creator, ref);
  assert.deepEqual(data.publisher, {
    '@type': 'Organization',
    '@id': 'https://notatki.dev/#organization',
    name: 'Notatki',
    url: 'https://notatki.dev/',
    founder: ref,
  });
});

test('blogPosting adds the author @id and the publisher only when given', () => {
  const data = blogPosting({
    headline: 'T',
    description: 'D',
    published: new Date('2026-12-09T00:00:00Z'),
    modified: new Date('2026-12-09T00:00:00Z'),
    inLanguage: 'en',
    url: 'https://notatki.dev/posts/a/',
    author: { name: 'G', url: 'https://notatki.dev/authors/g/', id: 'https://notatki.dev/authors/g/' },
    publisher: { name: 'Notatki', url: 'https://notatki.dev/', id: 'https://notatki.dev/#organization' },
  });
  assert.deepEqual(data.author, { '@type': 'Person', '@id': 'https://notatki.dev/authors/g/', name: 'G', url: 'https://notatki.dev/authors/g/' });
  assert.deepEqual(data.publisher, { '@type': 'Organization', '@id': 'https://notatki.dev/#organization', name: 'Notatki', url: 'https://notatki.dev/' });
});

test('aboutPage has the person as main entity, without a second @context', () => {
  const owner = person({ id: 'https://notatki.dev/authors/o/', name: 'O', jobTitle: 'Engineer', url: 'https://notatki.dev/about/', sameAs: [], description: 'Founder.' });
  const data = aboutPage({ name: 'About', url: 'https://notatki.dev/about/', inLanguage: 'en', mainEntity: owner });
  assert.equal(data['@type'], 'AboutPage');
  const entity = data.mainEntity as Record<string, unknown>;
  assert.equal(entity['@type'], 'Person');
  assert.equal(entity['@id'], 'https://notatki.dev/authors/o/');
  assert.equal(entity.description, 'Founder.');
  assert.equal('@context' in entity, false);
});

test('podcastSeries names the show, its address, its language and its image', () => {
  const data = podcastSeries({
    name: 'Notatki podcast',
    url: 'https://notatki.dev/podcast/',
    description: 'Audio overviews of posts, in English.',
    image: 'https://notatki.dev/_astro/podcast-cover.png',
  });
  assert.deepEqual(data, {
    '@context': 'https://schema.org',
    '@type': 'PodcastSeries',
    name: 'Notatki podcast',
    url: 'https://notatki.dev/podcast/',
    description: 'Audio overviews of posts, in English.',
    inLanguage: 'en',
    image: 'https://notatki.dev/_astro/podcast-cover.png',
  });
  assert.equal('image' in podcastSeries({ name: 'n', url: 'u', description: 'd' }), false);
});

test('podcastEpisode carries the episode, the audio file and the post it is based on', () => {
  const data = podcastEpisode({
    name: 'A title',
    description: 'A summary.',
    published: new Date('2026-12-09T00:00:00Z'),
    url: 'https://notatki.dev/podcast/a/',
    author: { name: 'A Person', url: 'https://notatki.dev/authors/a-person/' },
    series: { name: 'Notatki podcast', url: 'https://notatki.dev/podcast/' },
    audio: { url: 'https://media.notatki.dev/a.m4a', seconds: 3735, bytes: 10997716 },
    basedOn: 'https://notatki.dev/posts/a/',
    image: 'https://notatki.dev/og/a.png',
  });
  assert.equal(data['@type'], 'PodcastEpisode');
  assert.equal(data.name, 'A title');
  assert.equal(data.url, 'https://notatki.dev/podcast/a/');
  assert.equal(data.datePublished, '2026-12-09T00:00:00.000Z');
  assert.equal(data.inLanguage, 'en');
  assert.deepEqual(data.author, { '@type': 'Person', name: 'A Person', url: 'https://notatki.dev/authors/a-person/' });
  assert.deepEqual(data.partOfSeries, { '@type': 'PodcastSeries', name: 'Notatki podcast', url: 'https://notatki.dev/podcast/' });
  assert.deepEqual(data.associatedMedia, {
    '@type': 'AudioObject',
    contentUrl: 'https://media.notatki.dev/a.m4a',
    encodingFormat: 'audio/mp4',
    duration: 'PT1H2M15S',
    contentSize: '10997716',
  });
  assert.equal(data.isBasedOn, 'https://notatki.dev/posts/a/');
  assert.equal(data.image, 'https://notatki.dev/og/a.png');
});
