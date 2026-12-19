# Add a podcast episode to a post

Feature 013. Only the owner does this. For a guest post, ask the author first.

An episode is an English audio overview of one post. The audio file lives on Cloudflare R2 at `https://media.notatki.dev`. It is never in the repository.

**Warning.** Never put the audio file in the repository. Git ignores `podcast-audio/` and any `.m4a`, `.mp3` or `.wav` under `src/content/posts/`, but do not rely on that.

## Steps

1. Make the audio overview in NotebookLM. Export it.
2. Put the original in the local folder `podcast-audio/`. Git ignores this folder.
3. Convert it to mono AAC at 64 kbps. The name is the post slug:
   `afconvert -f m4af -d aac -c 1 -b 64000 podcast-audio/original.wav podcast-audio/<slug>.m4a`
4. Embed the album art. The art is `src/assets/podcast-cover.png`, the same for every episode. It needs an owner tool, for example AtomicParsley (`brew install atomicparsley`). It is not a project dependency.
   `AtomicParsley podcast-audio/<slug>.m4a --artwork src/assets/podcast-cover.png --overWrite`
5. Read the length and the size:
   - Length in seconds, rounded: `afinfo podcast-audio/<slug>.m4a | grep "estimated duration"`
   - Size in bytes: `stat -f%z podcast-audio/<slug>.m4a`
6. Upload the file to the R2 bucket `notatki-media` as `<slug>.m4a`. The dashboard uploader cannot set the cache header, so use Wrangler (Cloudflare's command-line tool, an owner tool, not a project dependency):
   ```sh
   npx wrangler login
   npx wrangler r2 object put notatki-media/<slug>.m4a \
     --file podcast-audio/<slug>.m4a \
     --content-type audio/mp4 \
     --cache-control "public, max-age=31536000, immutable" \
     --remote
   npx wrangler logout
   ```
   The login gives Wrangler wide rights on your Cloudflare account, so log out when the upload is done. A replaced file gets a new name, because the old one is cached for a year.
7. Check the host. Use GET requests: a HEAD request (`curl -I`) always shows `DYNAMIC` and never fills the cache.
   ```sh
   curl -s -o /dev/null -D - https://media.notatki.dev/<slug>.m4a   # first: MISS
   curl -s -o /dev/null -D - https://media.notatki.dev/<slug>.m4a   # second: HIT
   ```
   The answer must show `content-type: audio/mp4`, `accept-ranges: bytes` and the cache header, and must have no `Set-Cookie` line.
8. Add the same block to both post files (`index.en.mdx` and `index.uk.mdx`):
   ```yaml
   podcast:
     audio: https://media.notatki.dev/<slug>.m4a
     duration: 1324
     bytes: 10997716
   ```
   `duration` and `bytes` are whole numbers. Both files must have identical values.

   **One episode for several posts** (a series): put the same block in every post of the series, with the same `audio`. The iPod lists the episode once, under the earliest post (ties by title). Each post keeps its own episode page. Add `title:` to name the episode (for example the series) instead of the title of one post. `title` is optional. Set it in both files of every post; the text may differ per language.
9. Run `npm run verify`. The build fails when the block is incomplete, the two files differ, or the address is not an `.m4a` file on the audio host.

## One-time Cloudflare setup (done 2026-12-19)

Bucket `notatki-media` (Western Europe, Standard), custom domain `media.notatki.dev`, the public development URL off, and a Cache Rule "Eligible for cache" for the hostname `media.notatki.dev`. No CORS rule is needed.

## Check on your computer

While the file is in `podcast-audio/`, `npm run dev` plays it from there. A production build always uses the audio host.

## What the site does with the episode

- A page at `/podcast/<slug>/` and `/uk/podcast/<slug>/`, and the list at `/podcast/`.
- A "Listen · N min" link on the post.
- The Podcast tab in the main navigation. It appears with the first episode.

## Limits

- No transcript (owner decision 2026-12-18, constitution 1.7.0). Each episode page links to its post.
- Cloudflare R2 free tier (check the Cloudflare pricing page): 10 GB storage, 1 million writes and 10 million reads a month, no charge for downloads. One episode is about 11 MB.
