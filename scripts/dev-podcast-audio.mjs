import { createReadStream, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Vite plugin, dev server only: serves podcast-audio/<name>.m4a at /__podcast-audio/<name>.m4a with Range support,
// so the owner can listen to a local episode before uploading it. Never part of a build.
export function devPodcastAudio() {
  return {
    name: 'dev-podcast-audio',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__podcast-audio/', (req, res, next) => {
        const name = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\//, '');
        const file = join(process.cwd(), 'podcast-audio', name);
        if (!/^[a-z0-9-]+\.m4a$/.test(name) || !existsSync(file)) return next();
        const size = statSync(file).size;
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
        res.setHeader('Content-Type', 'audio/mp4');
        res.setHeader('Accept-Ranges', 'bytes');
        if (range && (range[1] || range[2])) {
          const start = range[1] ? Number(range[1]) : size - Number(range[2]);
          const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
          res.statusCode = 206;
          res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
          res.setHeader('Content-Length', end - start + 1);
          createReadStream(file, { start, end }).pipe(res);
        } else {
          res.setHeader('Content-Length', size);
          createReadStream(file).pipe(res);
        }
      });
    },
  };
}
