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
  ASTRO_NODE_LOGGING: 'disabled',
  HOST: '127.0.0.1',
  PORT: '0',
  POSTS_API_ORIGIN: `http://127.0.0.1:${upstream.address().port}`,
});

let app;
try {
  const { startServer } = await import('../server.mjs');
  ({ server: app } = startServer());
  if (!app.server.listening) await once(app.server, 'listening');
  const origin = `http://127.0.0.1:${app.server.address().port}`;
  async function get(path, status = 200) {
    const response = await fetch(`${origin}${path}`);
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

  const clientScript = home.querySelector('astro-island').getAttribute('renderer-url');
  for (const path of ['/', clientScript]) {
    const identity = await fetch(`${origin}${path}`, { headers: { 'Accept-Encoding': 'identity' } });
    assert.equal(identity.status, 200, path);
    assert.equal(identity.headers.get('content-encoding'), null, path);
    const body = await identity.text();
    for (const encoding of ['br', 'gzip']) {
      const compressed = await fetch(`${origin}${path}`, { headers: { 'Accept-Encoding': encoding } });
      assert.equal(compressed.status, 200, path);
      assert.equal(compressed.headers.get('content-encoding'), encoding, path);
      assert.match(compressed.headers.get('vary'), /\bAccept-Encoding\b/i, path);
      assert.equal(compressed.headers.get('cache-control'), identity.headers.get('cache-control'), path);
      assert.equal(await compressed.text(), body, path);
    }
  }
  const partialScript = await fetch(`${origin}${clientScript}`, { headers: { Range: 'bytes=0-31', 'Accept-Encoding': 'br' } });
  assert.equal(partialScript.status, 206);
  assert.equal(partialScript.headers.get('content-encoding'), null);
  assert.equal((await partialScript.arrayBuffer()).byteLength, 32);

  const video = home.querySelector('video[poster="/assets/images/chatbot.jpg"]');
  assert.ok(video.hasAttribute('muted'));
  assert.equal(video.getAttribute('preload'), 'none');
  for (const format of ['webm', 'mp4']) {
    const path = `/assets/videos/previews/chatbot.${format}`;
    assert.ok(video.querySelector(`source[src="${path}"]`));
    const response = await fetch(`${origin}${path}`, { headers: { Range: 'bytes=0-31', 'Accept-Encoding': 'br, gzip' } });
    assert.equal(response.status, 206, path);
    assert.equal(response.headers.get('content-encoding'), null, path);
    assert.match(response.headers.get('content-range'), /^bytes 0-31\/\d+$/, path);
    assert.equal((await response.arrayBuffer()).byteLength, 32, path);
  }
  console.log('Built SSR routes, HTTP compression, and ranged video previews OK.');
} finally {
  await app?.stop();
  upstream.close();
}
