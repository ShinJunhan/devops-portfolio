# Cloud Resume Challenge: A Cost-Safe Serverless Résumé on Cloudflare and AWS

### 🗨️ Project Introduction

> The Cloud Resume Challenge is a 16-step project that puts a résumé online with real cloud services. A visitor counter runs on a serverless API and a database. CI/CD and Infrastructure as Code deploy every part of it.
>
> This build follows one rule. Nothing in it should risk an unexpected AWS bill. Each default service that could bill past a free tier is replaced with a free service that does the same job.

### 💠 Project Type

- The project follows the official AWS version of the Cloud Resume Challenge.
- It is an individual build inside the same repository as this portfolio.
- Both junhanshin.com and devops.junhanshin.com serve as the résumé.

### 💠 Scope & Ownership

The table below maps each area of the build to its directory.

| Area | What it covers | Directory |
|---|---|---|
| Static sites | Cloudflare Pages hosts junhanshin.com and devops.junhanshin.com. Cloudflare also handles DNS and HTTPS for both sites. | `apps/` |
| Counter backend | A Python Lambda function counts visitors in one DynamoDB item. A function URL exposes it to both sites. | `backend/functions/counter/` |
| Infrastructure and IaC | Terraform defines the counter backend and its IAM roles. A separate bootstrap creates the state bucket and the deploy role. | `infra/` |
| CI/CD | Two GitHub Actions workflows deploy the project. One applies the backend, and the other deploys both sites. | `.github/workflows/` |

---

## Design Principles

**Nothing risks an unexpected bill.** Every AWS service in the build stays inside a free allowance. A $1 budget alert catches anything the design missed.

**No stored keys.** GitHub Actions assumes an AWS role through OIDC. The role trusts only pushes to `main` and pull requests.

**Least privilege at every layer.** The function can update one table and write its own logs. The deploy role can pass only one role to Lambda.

## What Changed From the Standard Challenge

| Step | Standard challenge | This build | Reason |
|---|---|---|---|
| Certification | AWS Cloud Practitioner | AWS Solutions Architect – Associate | The challenge rules allow a more advanced exam. I passed it in November 2026. |
| Static website | S3 | Cloudflare Pages | Cloudflare Pages hosts static sites for free. |
| HTTPS | CloudFront | Cloudflare SSL and CDN | Cloudflare issues the certificate at no cost. |
| DNS | Route 53 | Cloudflare DNS | A Route 53 hosted zone bills $0.50 every month. |
| API | API Gateway | Lambda function URL | The API Gateway free tier ends after 12 months. |
| Infrastructure as code | AWS SAM | Terraform | Terraform is the tool I trained on in the KT Cloud program. |
| Front-end CI/CD | GitHub Actions to S3 | GitHub Actions to Cloudflare Pages | The pipeline follows the hosting change. |

The other nine steps follow the challenge as written. Skipping CloudFront also skips the CDN setup that the challenge usually teaches.

## Architecture at a Glance

```
Browser (junhanshin.com, devops.junhanshin.com)
  │
  ├──► Cloudflare DNS + SSL/CDN ──► Cloudflare Pages
  │
  └──► Visitor counter script (once per browser per day)
          │
          ▼
       Lambda function URL (Python 3.13, CORS allow-list)
          │
          ▼
       DynamoDB crc-counter (5 read / 5 write units)

Terraform       → Lambda, function URL, DynamoDB, IAM, log group
GitHub Actions  → applies the backend and deploys both sites
```

## 🚀 Getting Started

### Prerequisites

- The AWS CLI is installed and configured with `aws configure`.
- Terraform 1.11 or later is installed.
- Node.js 22 is installed for local builds of both sites.
- A Cloudflare account serves the domain and both Pages projects, `junhanshin-root` and `junhanshin-devops`.

### One‑time bootstrap

The bootstrap creates the state bucket and the deploy role. It also creates the GitHub OIDC provider. It keeps its own state on the local machine and runs once by hand.

```bash
cd infra/bootstrap
terraform init
terraform apply -var 'state_bucket_name=<globally-unique-name>'
```

Copy `infra/backend.hcl.example` to `infra/backend.hcl` and set the bucket to the `state_bucket` output. `backend.hcl` is gitignored.

### Configure GitHub

| Name | Kind | Value |
| --- | --- | --- |
| `AWS_DEPLOY_ROLE_ARN` | Secret | The `deploy_role_arn` output from the bootstrap |
| `TF_STATE_BUCKET` | Secret | The `state_bucket` output from the bootstrap |
| `CLOUDFLARE_API_TOKEN` | Secret | A token with edit permission on Cloudflare Pages |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | The account that owns both Pages projects |
| `COUNTER_URL` | Variable | The `counter_url` output after the first apply |

### First deploy

1. A push to `main` that changes `infra/` runs `infra.yml`. The workflow prints `counter_url` at the end.
2. Set the `COUNTER_URL` variable to that value.
3. Run `pages.yml` from the Actions tab. Both sites then show the count.

> ℹ️ RUNBOOK.md covers health checks and redeploys. It also covers teardown.

---

## Visitor Counter

The counter script runs when a visitor opens either site. It sends one request a day for each browser. Both sites add to one shared total.

The function updates one DynamoDB item with an atomic `ADD`. Two requests that arrive together produce two increments. The first request ever made creates the item and returns 1.

## Security Controls

The function URL is public because browser JavaScript cannot sign a request. CORS blocks other sites from reading the response. It does not stop a direct call with `curl`. Reserved concurrency of 5 is the limit that holds. A burst past five calls returns 429 to the visitor.

The execution role allows `dynamodb:UpdateItem` on one table. It also lets the function write its own logs. The function cannot read or delete anything in the table.

The deploy policy lists each statement by hand. Its `iam:PassRole` entry names a single role. CI cannot hand any other identity to a Lambda function.

## Delivery

`pages.yml` builds both sites on every push to `main` that changes `apps/`. Wrangler deploys each site to its own Cloudflare Pages project.

`infra.yml` checks and plans the Terraform on every pull request that changes the backend. It applies the plan only on a push to `main`. The Python tests will run first once they are written. A failing test will stop the workflow before the plan.

Neither workflow stores a credential. Cloudflare uses an API token limited to Pages. AWS uses a role that GitHub Actions assumes through OIDC.

## Cost

The monthly target is $0.00. Each AWS service stays inside its free allowance.

| Service | Free allowance | This build |
|---|---|---|
| DynamoDB | 25 read and 25 write units | 5 read and 5 write units |
| Lambda | One million requests a month | Well under the limit |
| CloudWatch Logs | 5 GB a month | Logs expire after 14 days. |
| Cloudflare Pages | Free plan | Two projects |
| S3 | Not always free | One small state file costs under $0.01 a month. |

A $1 AWS Budgets alert sends an email if the account starts to cost money. The domain registration is paid separately and is left out.

---

## Roadmap

The infrastructure code and both workflows are written. The first deploy to AWS is the next step. The items below follow it.

- **A page-load counter.** The counter currently answers a terminal command on junhanshin.com. A script on both sites will count each browser once per day.
- **A second allowed origin.** The CORS list allows junhanshin.com today. Adding devops.junhanshin.com lets the workspace share the count.
- **Tests in the pipeline.** Python tests with a mocked DynamoDB will run in `infra.yml` before every plan.
- **A budget alert.** A $1 AWS Budgets alert will email me before any charge grows.
- **A blog post.** A post on dev.to or this portfolio will close the challenge.
