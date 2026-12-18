import compression from 'compression';

process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { startServer: startAstro } = await import('./dist/server/entry.mjs');
const compress = compression({
  filter: (req, res) => !req.headers.range && compression.filter(req, res),
});

export function startServer() {
  const app = startAstro();
  // Wrap the response before Astro serves either rendered HTML or static files.
  app.server.server.prependListener('request', (req, res) => compress(req, res, () => {}));
  return app;
}

if (import.meta.main) await startServer().done;
