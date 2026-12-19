# Contract: files, frontmatter and addresses

## Frontmatter (both language files of a post, identical values)

```yaml
podcast:
  audio: https://<audioHost>/bff-hide-the-token.m4a
  duration: 845   # seconds
  bytes: 6912345
```

## Audio file

- Name: `<slug>.m4a` on the audio host. A replaced file gets a new name (`<slug>-2.m4a`), so caches never serve an old file.
- AAC-LC, mono, 64 kbps.
- The response MUST support range requests and MUST NOT set cookies.

## Addresses

| Page | English | Ukrainian | Exists when |
|------|---------|-----------|-------------|
| Podcast | `/podcast/` | `/uk/podcast/` | at least 1 published episode |
| Episode | `/podcast/<slug>/` | `/uk/podcast/<slug>/` | the post is published and has `podcast` |

- `<slug>` is the post slug. Hreflang links pair `/podcast/<slug>/` with `/uk/podcast/<slug>/`. x-default is English.
- Every address above is in `sitemap.xml`.
- No episode, no address: the pages are not built and the nav tab is hidden.

## Config

`src/config/site.ts`:

```ts
podcast: {
  audioHost: 'https://media.notatki.dev', // owner decision 2026-12-18
}
```

## UI copy keys (`src/i18n/ui.ts`, both languages)

| Key | en | uk |
|-----|----|----|
| `nav.podcast` | Podcast | Подкаст |
| `podcast.title` | Podcast | Подкаст |
| `podcast.lead` | Audio overviews of posts, in English. | Аудіоогляди дописів англійською. |
| `podcast.inEnglish` | (empty) | англійською |
| `podcast.episodes` | Episodes | Епізоди |
| `podcast.about` | About this podcast | Про подкаст |
| `podcast.readPost` | Read the post | Читати допис |
| `podcast.listen` | Listen · {n} min | Слухати · {n} хв, англійською |
| `podcast.speed` | Speed {s}× | Швидкість {s}× |
| `podcast.unavailable` | This episode is not available now. | Цей епізод зараз недоступний. |

The owner reviews the Ukrainian copy before merge (constitution II).
