# Public frontend

The public site is an Astro SSR application with React islands. Astro owns the
HTML document, routes (`/`, `/posts`, `/post/[filename]`) and the Node runtime;
React owns the interactive homepage carousel, filters and shared shell in
`HomePageIsland`. Individual posts are fetched and rendered as HTML by Astro;
their title, text, links and images work without JavaScript.

The existing `/api` gateway contract is unchanged. The frontend only reads the
public posts API and does not alter backend services. Set the server-only
`POSTS_API_ORIGIN` to the posts service origin (without `/api` or another path).
The frontend requests `/posts/<filename>.md` directly. Kubernetes must allow
frontend-to-posts traffic. In local dev the default is `http://localhost:8001`;
Compose configures `http://posts:8000`.

## Local development

```bash
npm install
npm run dev
```

Build and serve the standalone SSR output with:

```bash
npm run build
npm run preview
```

After building, `npm run test:ssr` verifies the initial HTML and error responses
against a local posts API fixture.

`npm run build` also creates responsive WebP variants under the ignored
`public/assets/optimized/` directory. Interactive controls use the existing
Tailwind palette and component styles directly.

## Runtime checks

The container listens on port `8080` and exposes `/healthz`. The Clarity
runtime configuration remains supplied by the existing Kubernetes ConfigMap at
`/runtime-config.js`.
