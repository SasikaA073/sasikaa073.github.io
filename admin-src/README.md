# Blog editor (`/admin`)

A Ghost-style editor for the blog, built into `../admin/editor.js` + `../admin/editor.css`.

- Sign-in: "Sign in with GitHub" through the Cloudflare Worker `sveltia-cms-auth`
  (repo SasikaA073/sveltia-cms-auth) and the GitHub App "Sasika Blog Editor".
- It can only write `_posts/*.md` and `assets/img/blog/**` (enforced in `src/github.js`).
- Drafts autosave as `[skip ci]` commits (no site rebuild); Publish / Update / Unpublish /
  Delete of a live post are normal commits, which redeploy the site.
- Posts the visual editor can't reproduce exactly (maths, Liquid, HTML) open in Markdown mode.

```sh
cd admin-src
npm ci
npm run build          # writes ../admin/editor.js and ../admin/editor.css
```

Local test without GitHub: serve the repo root (`python3 -m http.server`) and open
`http://localhost:8000/admin/?mock` (in-memory posts via `window.__MOCK_SEED`).
