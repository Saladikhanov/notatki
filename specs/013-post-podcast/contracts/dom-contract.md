# Contract: podcast page DOM and the `<podcast-player>` element

Extends `specs/007-about-ipod/contracts/dom-contract.md`. Only the differences are listed.

## Page shape (podcast page and episode page)

```html
<div class="about podcast">                      <!-- same layout as About: iPod + article -->
  <podcast-player class="ipod"
      data-article=".podcast__article"
      data-audio-section="episodes"
      data-episode="2"                           <!-- episode page only: start on Now Playing -->
      data-speed-label="Speed {s}×" ...>         <!-- the same iPod markup as IpodPlayer.astro -->
  </podcast-player>
  <div class="podcast__article about__article" id="plain">
    <section data-section id="episodes">
      <h2>Episodes</h2>
      <article data-item data-audio="https://…/slug.m4a" data-duration="845" data-slug="slug">
        <h3><a href="/podcast/slug/">Post title</a></h3>
        <p class="about__meta">Author · 15 min</p>   <!-- uk: "· англійською" -->
      </article>
      …
    </section>
    <section data-section id="about-podcast">
      <h2>About this podcast</h2>
      <article data-item><p>…what the episodes are…</p></article>
    </section>
  </div>
  <!-- episode page only -->
  <p><a href="/posts/slug/">Read the post</a></p>
</div>
```

Rules:
- The article holds every text the iPod shows. Without JavaScript, it is the page.
- Each episode heading is a link to its episode page (FR-010b).
- On the Ukrainian page each episode row and Now Playing say "англійською".

## Element behaviour (differences from `<ipod-player>`)

| Input | Screen | Result |
|-------|--------|--------|
| Wheel step, arrow key | `playing` | Seek: +30 s per clockwise step, −15 s per counterclockwise step. Announce the new time. |
| Select, Enter | `playing` | Next speed. Announce "Speed 1.5×". Show it in the header right slot. |
| Audio `ended` | any | Stop at the end. Delete the saved position. No next episode. |
| Page load with `data-episode` | — | Start on `playing`, paused, at the saved position or 0:00. |
| Page load | — | Read the saved speed. No audio request. |

Unchanged: Menu and Escape go back; Previous, Next and Play/Pause follow `player.ts`; the wheel moves the selection in lists; the header right slot shows `n/total` in lists.

## Registration

`src/scripts/ipod/podcast-index.ts` defines `podcast-player` and is imported only by `PodcastIpod.astro`. The About and 404 pages do not load it.
