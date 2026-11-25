# devops-portfolio

Source code for my two portfolio sites:

| Site | Folder | What it shows |
|---|---|---|
| [junhanshin.com](https://junhanshin.com) | `apps/root` | Landing page: background, certifications, and a terminal-style résumé |
| [devops.junhanshin.com](https://devops.junhanshin.com) | `apps/devops` | Project case studies: architecture, code, decisions, and results |

## Tech stack

- **React 18** and **Vite 5**, with **Framer Motion** for animation
- `apps/devops` also uses **react-markdown** (with remark-gfm and rehype-slug) for write-ups, and **Prism.js** for code highlighting
- **GitHub Actions** builds both sites, and **Cloudflare Pages** hosts them

## Repository layout

```
.
├── apps/
│   ├── root/       # junhanshin.com
│   └── devops/     # devops.junhanshin.com
└── .github/
    └── workflows/
        └── pages.yml   # build and deploy both apps
```

Each app is a separate Vite project with its own `package.json` and lock file.

## Run locally

Requires Node.js 22.

```bash
cd apps/root        # or apps/devops
npm ci
npm run dev         # development server
npm run build       # production build into dist/
npm run preview     # serve the production build
```

## Deployment

Every push to `main` that changes `apps/**` runs [`pages.yml`](.github/workflows/pages.yml):

1. A matrix job builds each app separately (`npm ci`, then `npm run build`), so one failing build does not block the other.
2. `cloudflare/wrangler-action` deploys each `dist/` folder to its own Cloudflare Pages project.

Required repository settings:

| Name | Type | Purpose |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | Token with Cloudflare Pages edit permission |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Cloudflare account that owns the Pages projects |
| `COUNTER_URL` | Variable (optional) | Visitor counter endpoint for `apps/root` |

### Why Cloudflare Pages

Both sites are static, so they need no server. The domain's DNS is already on Cloudflare. Pages provides a CDN, TLS certificates, and preview deploys at no cost, which leaves less to run and pay for than S3 and CloudFront for a site of this size.

## Planned

- **Visitor counter:** an AWS Lambda function with infrastructure written in Terraform, added after my Terraform Associate exam.

## Contact

- LinkedIn: [linkedin.com/in/junhan-shin](https://www.linkedin.com/in/junhan-shin)
- Credentials: AWS Certified Solutions Architect – Associate
