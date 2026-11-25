# Runbook: Cloud Resume Challenge

> 📘 Each procedure lists its steps in order. A ✅ callout shows the expected result. A ⚠️ callout marks a step that can go wrong.

### Two rules before any procedure

1. **Every call adds a visit.** The function URL increments the count on each request. Keep manual checks to a few calls.
2. **A green workflow can hide a broken counter.** `infra.yml` passes once Terraform applies. Only a call to the function URL proves the counter works.

---

## 1. Confirm the Counter Is Healthy

### Step 1. Call the function URL twice

```bash
COUNTER_URL=$(terraform -chdir=infra output -raw counter_url)
curl -s "$COUNTER_URL"
curl -s "$COUNTER_URL"
```

> ✅ Both calls return JSON. The second count is one higher than the first.

```json
{"visits": 42}
```

| Response | Meaning | Action |
| --- | --- | --- |
| `200` with `visits` | The counter works. | No action is needed. |
| `429` | Five calls are already running. | Wait a few seconds and call again. |
| `500` with `counter unavailable` | The update to DynamoDB failed. | Go to section 3. |

### Step 2. Check the CORS header

```bash
curl -s -D - -o /dev/null -H "Origin: https://junhanshin.com" "$COUNTER_URL" | grep -i access-control
```

> ✅ The header shows `access-control-allow-origin: https://junhanshin.com`.

### Step 3. Read the recent logs

```bash
aws logs tail /aws/lambda/crc-counter --since 15m --region us-east-1
```

---

## 2. Deploy or Redeploy

> ℹ️ First-time setup lives in the README under Getting Started.

### Step 1. Push the backend

A push to `main` that changes `infra/` or `backend/functions/` runs `infra.yml`.

> ✅ The job summary shows the plan. The Outputs step prints `counter_url`.

### Step 2. Deploy both sites

A push to `main` that changes `apps/` runs `pages.yml`. The workflow also runs by hand from the Actions tab.

> ✅ Both matrix jobs finish green. junhanshin.com and devops.junhanshin.com show the new build.

> ⚠️ A site built before `COUNTER_URL` was set shows no count. Run `pages.yml` again after setting the variable.

---

## 3. Troubleshooting

| Symptom | Likely cause | Action |
| --- | --- | --- |
| The apply stops on `AccessDenied` | The deploy policy lacks an action for a new resource. | Add the action in `infra/bootstrap/deploy_policy.tf` and apply the bootstrap by hand. |
| The plan stops on `Error acquiring the state lock` | An earlier run left a `.tflock` object. | Confirm no run is active, then run `terraform force-unlock <LOCK_ID>`. |
| The counter returns `500` | The function cannot update the table. | Read the logs from section 1, step 3. |
| A Pages preview shows no count | The CORS list allows only the production origins. | No action is needed. Preview builds stay without a count. |
| The site shows no count after a deploy | `COUNTER_URL` was empty at build time. | Set the variable and run `pages.yml` again. |

---

## 4. When the Budget Alert Fires

### Step 1. Find the service that bills

Open the AWS Billing console and read the month-to-date charges by service.

> ⚠️ The Cost Explorer API bills $0.01 per request. Use the console for these checks.

### Step 2. Confirm autoscaling is off on the table

```bash
aws application-autoscaling describe-scalable-targets --service-namespace dynamodb --region us-east-1
```

> ✅ The `ScalableTargets` list is empty.

### Step 3. Look for a burst of calls

Read the logs from section 1, step 3. A steady stream of requests from one source points to a leaked URL. Reserved concurrency still caps the rate at five calls at a time.

---

## 5. Known Traps

- **The name prefix lives in two places.** The bootstrap builds the deploy role's ARNs from `name_prefix`. Renaming it in only one configuration makes the next apply fail on `AccessDenied`.
- **The table refuses to be destroyed.** `prevent_destroy` guards the counter table on purpose. A destroy stops until that block is removed.
- **The OIDC thumbprint stays empty.** AWS validates the GitHub issuer against its own trusted CA store. A pinned thumbprint would expire and break CI.

---

## 6. Tear Down

### Step 1. Destroy the counter backend

Remove the `prevent_destroy` block from `infra/dynamodb.tf` first.

```bash
terraform -chdir=infra destroy
```

### Step 2. Destroy the bootstrap

Empty every object version in the state bucket first. The bucket keeps old versions for 30 days.

```bash
terraform -chdir=infra/bootstrap destroy -var 'state_bucket_name=<the-same-name>'
```

> ✅ The deploy role, the OIDC provider, and the state bucket are gone. The Cloudflare Pages projects stay in place.
