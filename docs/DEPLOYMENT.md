# Deployment Configuration

## GitHub Pages Deployment

This project uses GitHub Actions to deploy to GitHub Pages. The deploy workflow pushes to the `gh-pages` branch with the built-in `GITHUB_TOKEN`, which GitHub issues for each run, so no personal token or repository secret is needed. The workflow grants it `contents: write`.

### Deployment Workflow

The deployment process:

1. **Pull requests**: `.github/workflows/check.yml` runs `astro check`, the production build and a build with drafts
2. **Trigger**: every push to `master` (or a manual run) starts `.github/workflows/deploy.yml`
3. **Build**: `npm run build` writes the static site to `dist/`; drafts are left out
4. **Deploy**: `peaceiris/actions-gh-pages` pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves

### Manual Deployment

You can also trigger deployment manually:

1. Go to your repository on GitHub
2. Click Actions tab
3. Select the "Deploy" workflow
4. Click "Run workflow" → "Run workflow"

### Troubleshooting

**If deployment fails:**

1. Check the Actions tab for the failing step and its log
2. If the push to `gh-pages` is refused, check that `.github/workflows/deploy.yml` still has `permissions: contents: write`
3. The repository needs GitHub Pages enabled in Settings → Pages, serving the `gh-pages` branch

## Custom domain (CNAME)

If you use a custom domain (e.g., `pedrospinosa.dev`), you must ensure a `CNAME` file is published with your Pages site on every deploy. Without it, GitHub Pages resets the domain to `*.github.io`.

### This repo's setup

- The deploy workflow uses `peaceiris/actions-gh-pages` with the `cname` input set to `pedrospinosa.dev`. This automatically writes a `CNAME` file into the published site on every deploy.
- To use a different domain, change the value under `with.cname` in `.github/workflows/deploy.yml`.

### DNS configuration (summary)

- Subdomain (`www.example.com`): Add a CNAME record pointing to `<username>.github.io`.
- Apex/root (`example.com`): Use ALIAS/ANAME (preferred) pointing to `<username>.github.io`, or A records to GitHub Pages IPs per GitHub docs.
- Then, in the repository Settings → Pages → Custom domain, set your domain and enable HTTPS.

Refer to GitHub Pages docs for current IPs and detailed steps: `https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site`
