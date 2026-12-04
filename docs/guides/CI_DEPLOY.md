# GitHub Actions → Cloudflare Pages (`rune2.corewise.me`)

GitHub remains the source repository and development workflow. A push to `main` runs tests, builds the static site at the domain root, then uploads `dist/` to Cloudflare Pages with Wrangler. The build only changes the staged output; source files remain relative and usable at `http://localhost:8000/`.

## Build configuration

The existing workflow `.github/workflows/deploy-cloudflare-pages.yml` uses:

- Base path: `/` — this is a dedicated subdomain, not `/rune/` on `corewise.me`.
- Public site origin: `https://rune2.corewise.me` — used to rewrite canonical, Open Graph, sitemap and robots URLs.
- Build output: `dist/`.
- Optional public Worker URL: GitHub Actions repository variable `PUBLIC_LLM_WORKER_URL`. This is public configuration, not a secret. If it is unset, the AI UI remains disabled in the built site.

To build the same production artifact locally:

```sh
PUBLIC_BASE_PATH=/ \
PUBLIC_SITE_ORIGIN=https://rune2.corewise.me \
PUBLIC_LLM_WORKER_URL=https://<worker-host> \
npm run build:pages
```

## One-time Cloudflare setup

1. Create a **Direct Upload** Pages project. Set its project name as the GitHub Actions repository variable `CF_PAGES_PROJECT`.
2. In the Pages project, add the custom domain `rune2.corewise.me`. The `corewise.me` DNS zone must be active in the same Cloudflare account for automatic DNS setup; otherwise configure the DNS record Cloudflare Pages provides.
3. In GitHub → **Settings → Secrets and variables → Actions**, add:
   - Repository variable `PUBLIC_LLM_WORKER_URL`: the public Worker origin (e.g. its `workers.dev` URL; not a secret).
   - Repository secret `CLOUDFLARE_ACCOUNT_ID`.
   - Repository secret `CLOUDFLARE_API_TOKEN` with permission to edit/deploy Cloudflare Pages projects.
4. Push/merge to `main`. The workflow runs `npm test`, builds `dist/`, then deploys it. If deployment credentials or the project variable are missing, the workflow reports a notice and skips deployment.

## NVIDIA Worker remains a separate service

Pages hosts only the static frontend. The NVIDIA API key and all paid LLM calls stay in the Cloudflare Worker. Configure that Worker separately using [`../../workers/rune-divination/README.md`](../../workers/rune-divination/README.md): bind KV and `API_RATE_LIMITER`, set `NVIDIA_API_KEY` and `config_token` as Worker secrets, and allow the exact origin `https://rune2.corewise.me`. The Pages build receives only the public Worker URL.

Pages preview deployments use different `pages.dev` origins. Keep the production Worker CORS allowlist restricted to `https://rune2.corewise.me`; previews can run with the Worker URL unset or use a separate staging Worker and allowlist.
