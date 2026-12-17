import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { JSDOM } from 'jsdom';

const post = {
  title: 'A test & an example',
  date: '2026-01-01',
  content: '## Test heading\n\nA **bold** statement. [Blog](/posts)\n\n![A diagram](/diagram.png)\n\n<iframe src="/not-an-embed"></iframe>',
  internalField: 'unpublished-fixture-data',
};
const paths = [];
const upstream = createServer((request, response) => {
  paths.push(request.url);
  response.setHeader('Content-Type', 'application/json');
  const fixtures = {
    '/posts/example.md': [200, post],
    '/posts/malformed.md': [200, { title: post.title, content: {} }],
    '/posts/unavailable.md': [503, { detail: post.internalField }],
  };
  const [status, body] = fixtures[request.url] ?? [404, { detail: post.internalField }];
  response.writeHead(status).end(JSON.stringify(body));
});
upstream.listen(0, '127.0.0.1');
await once(upstream, 'listening');

Object.assign(process.env, {
  ASTRO_NODE_AUTOSTART: 'disabled',
  ASTRO_NODE_LOGGING: 'disabled',
  HOST: '127.0.0.1',
  PORT: '0',
  POSTS_API_ORIGIN: `http://127.0.0.1:${upstream.address().port}`,
});

let app;
try {
  const { startServer } = await import('../dist/server/entry.mjs');
  ({ server: app } = startServer());
  if (!app.server.listening) await once(app.server, 'listening');
  async function get(path, status = 200) {
    const response = await fetch(`http://127.0.0.1:${app.server.address().port}${path}`);
    assert.equal(response.status, status, path);
    const html = await response.text();
    assert.ok(!html.includes(post.internalField));
    assert.ok(!html.includes(process.env.POSTS_API_ORIGIN));
    // JSDOM parses the response without executing scripts.
    return new JSDOM(html).window.document;
  }

  const article = await get('/post/example');
  assert.equal(article.title, `${post.title} · Daniel Beltejar`);
  assert.equal(article.querySelector('meta[property="og:title"]').content, article.title);
  assert.equal(article.querySelector('article h1').textContent, post.title);
  assert.equal(article.querySelector('article h2').textContent, 'Test heading');
  assert.equal(article.querySelector('article p strong').textContent, 'bold');
  assert.equal(article.querySelector('article .post a').getAttribute('href'), '/posts');
  assert.equal(article.querySelector('article img').getAttribute('src'), '/diagram.png');
  assert.equal(article.querySelector('article img').getAttribute('loading'), 'lazy');
  assert.ok(!article.querySelector('.post astro-island'));
  assert.ok(!article.querySelector('.post iframe'));
  assert.deepEqual(paths, ['/posts/example.md']);

  for (const [path, status, title] of [
    ['/post/example%2Fnot-a-slug', 404, 'Post not found'],
    ['/post/missing', 404, 'Post not found'],
    ['/post/unavailable', 502, 'Post temporarily unavailable'],
    ['/post/malformed', 502, 'Post temporarily unavailable'],
  ]) {
    const error = await get(path, status);
    assert.equal(error.querySelector('main h1').textContent, title);
    assert.equal(error.querySelector('main a').getAttribute('href'), '/posts');
  }
  assert.deepEqual(paths, ['/posts/example.md', '/posts/missing.md', '/posts/unavailable.md', '/posts/malformed.md']);

  const home = await get('/');
  const listing = await get('/posts');
  assert.ok(home.body.textContent.includes('Certifications'));
  assert.ok(listing.body.textContent.includes('Welcome to my blog!'));
  for (const page of [article, home, listing]) {
    assert.ok(page.querySelector('astro-island[data-astro-transition-persist="homepage-shell"]'));
    assert.ok(page.querySelector('footer a'));
  }
  console.log('Built SSR routes: post HTML without JS, error handling, shared shell, home and listing OK.');
} finally {
  await app?.stop();
  upstream.close();
}
