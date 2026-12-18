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

Build and serve the SSR output with the same HTTP compression as production:

```bash
npm run build
HOST=127.0.0.1 PORT=3000 npm start
```

After building, `npm run test:ssr` verifies the initial HTML and error responses
against a local posts API fixture, along with compression and video range requests.

`npm run build` also creates responsive WebP variants under the ignored
`public/assets/optimized/` directory. Interactive controls use the existing
Tailwind palette and component styles directly.

The chatbot card uses audio-free previews. To regenerate them after updating the
originals, copy the video stream without re-encoding so the frames stay identical:

```bash
cd public/assets/videos
ffmpeg -i chatbot.webm -map 0:v:0 -c:v copy -an previews/chatbot.webm
ffmpeg -i chatbot.mp4 -map 0:v:0 -c:v copy -an -movflags +faststart previews/chatbot.mp4
```

## Runtime checks

The container listens on port `8080` and exposes `/healthz`. The Clarity
runtime configuration remains supplied by the existing Kubernetes ConfigMap at
`/runtime-config.js`.
