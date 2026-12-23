# Maple docs

The developer docs for [Maple](https://maple.music), at [docs.maple.music](https://docs.maple.music). Built with [VitePress](https://vitepress.dev).

## Editing

Pages are Markdown files in `docs/`, and the menu is in `docs/.vitepress/config.js`.

```sh
npm install
npm run dev
```

Some of what you see comes from other files:

- `starter/` is the project people download. The pages show its code, and `starter.zip` is made from it.
- `reference/types.ts` has the types on the Reference page. Keep it in line with `api/types` in [Maple](https://github.com/Cattn/Maple).
- `llms.txt`, `llms-full.txt` and a Markdown copy of each page are made from all of the above, for AI assistants. The advice at the top of them is in `docs/.vitepress/generate.js`.

With `npm run dev`, these always include your latest changes. `npm run build` writes them to the finished site.

## Deploying

The site is hosted on Cloudflare Workers, and `wrangler.jsonc` says which folder to publish. When you connect the repo, use:

| Setting        | Value                 |
| -------------- | --------------------- |
| Build command  | `npm run build`       |
| Deploy command | `npx wrangler deploy` |

Every push to `main` then goes live. To check the built site first, run `npm run build` and `npm run preview:cloudflare`.
