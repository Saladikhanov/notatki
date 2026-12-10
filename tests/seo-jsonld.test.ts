import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blogPosting, person, serializeJsonLd, website } from '../src/lib/seo/jsonld.ts';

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
