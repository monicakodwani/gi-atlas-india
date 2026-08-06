# Deployment (GitHub Pages)

The site is fully static and deploys to GitHub Pages via
`.github/workflows/deploy.yml` using GitHub's official Pages actions
(configure-pages → build → upload-pages-artifact → deploy-pages).

## One-time setup

1. **Set your GitHub username** in `src/config.ts`:

   ```ts
   export const GITHUB_USERNAME = 'your-username';
   ```

   `astro.config.mjs` derives `site` (`https://<username>.github.io`) and
   `base` (`/gi-atlas-india`) from this file. In GitHub Actions the values
   are derived automatically from the repository, so forks build correctly
   even without this edit — the constant matters for local builds and for
   the canonical URLs baked into the HTML.

2. **Create the repository** (empty — no README/license, they exist
   locally):

   ```bash
   git branch -M main
   git remote add origin https://github.com/USERNAME/gi-atlas-india.git
   git push -u origin main
   ```

   Or with the GitHub CLI:

   ```bash
   gh repo create gi-atlas-india --public --source=. --push
   ```

3. **Enable Pages**: repository **Settings → Pages → Build and
   deployment → Source: "GitHub Actions"**.

4. **Run the workflow**: it triggers on every push to `main`, or manually
   via **Actions → "Deploy to GitHub Pages" → Run workflow**.

5. **Find the URL**: shown on the workflow's `deploy` job and under
   Settings → Pages — `https://<username>.github.io/gi-atlas-india/`.

## What the workflow does

- `npm ci` (Node 22, npm cache)
- `npm run data:validate` — the build fails on structural data errors
  (stdlib Python only; no pip installs needed in CI)
- `npm run build`
- uploads `dist/` as the Pages artifact and deploys it

Permissions are the minimum Pages set (`contents: read`, `pages: write`,
`id-token: write`), with a `pages` concurrency group so deploys queue
rather than cancel mid-flight.

## Renaming the repository

The base path is derived from the repo name. If you rename the repo,
update `REPO_NAME` in `src/config.ts` for local builds — CI picks up the
new name automatically.

## Custom domain (later, optional)

1. Add a `CNAME` DNS record (or A/AAAA for an apex) pointing at
   `<username>.github.io` per GitHub's docs.
2. Enter the domain under Settings → Pages → Custom domain (this commits a
   `CNAME` file via GitHub).
3. Once the site is served from the domain root, set `base` handling in
   `astro.config.mjs` to `'/'` (and `site` to the domain) — the
   `withBase`/`pageUrl` helpers make this a one-line change.
4. Keep "Enforce HTTPS" enabled.

No custom domain is configured now; nothing above needs to be done until
you want one.
