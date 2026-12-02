# GitHub Actions → Cloudflare Pages

The source tree is served at `/` locally, while production lives under `/rune/`. Keep source-relative references in `index.html` (`<base href="./">`); the CI build stages a production copy under `dist/rune/`, rewrites path-bearing text files using `PUBLIC_BASE_PATH`, and writes the prefixed Cloudflare Pages `_redirects` file. Source files are not modified by the build.

## Configure GitHub

In `corewisetw/rune` → **Settings → Secrets and variables → Actions** add:

- Repository variable `CF_PAGES_PROJECT`: the name of the Cloudflare Pages project (create it as a Direct Upload project first).
- Repository secret `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- Repository secret `CLOUDFLARE_API_TOKEN`: API token with Cloudflare Pages edit permission.

A push to `main` runs tests, builds the `/rune/` artifact, then deploys it with Wrangler. If the Cloudflare variable/secrets are not configured yet, the build still runs and the deploy step is skipped.

## Important: `/rune/` routing

The Pages deployment contains the app at `<project>.pages.dev/rune/`. A Pages project cannot attach itself to a path on the existing GitHub Pages domain. To serve the same artifact at `https://corewise.me/rune/`, the existing `corewise.me` host must route `/rune/*` to the Pages origin (for example, with a Cloudflare Worker route). Alternatively, place `dist/rune/` into the existing root site's published output. The workflow only builds and publishes the Pages artifact; it does not change the existing site's DNS or root hosting.
