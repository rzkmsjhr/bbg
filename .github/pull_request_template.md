## What and why

<!-- One or two sentences. Link the task. -->

## How to check it

<!-- Steps for the reviewer: pages to open, flows to try. Screenshots for UI changes, desktop and mobile. -->

## Checklist

- [ ] Into the right branch: `staging` for changes and fixes, `master` for releases and hotfixes (`docs/AGENCY_STANDARDS.md`).
- [ ] `npm run check` and `npm run build` pass.
- [ ] Code follows `AGENTS.md` and `DESIGN.md`: atomic levels, tokens only, new sections made with `npm run make:section`.
- [ ] New settings are in `.env.example` (and `astro.config.mjs` `env.schema` when the app reads them), and listed below.
- [ ] Input is validated on the server: new API routes use `defineJsonEndpoint()`.
- [ ] New public page: title, description and in the sitemap. Hidden page: "Hide from search engines" set.
- [ ] No secrets, client data or `.env` files in the diff. The pre-commit secret scan ran (no `--no-verify`).
- [ ] New packages: each name checked letter by letter on the registry, well known and maintained, and listed below.
- [ ] Written with an AI agent: I have read and understood every changed line.

## New settings or packages

<!-- "None", or the variable names (never values) and new packages. -->
