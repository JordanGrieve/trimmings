# Hosting options for Cart v1 (Shopify React Router app + Postgres)

All pages below were read on **2026-11-25** unless noted otherwise. Prices are USD per month. Figures marked "est." are my arithmetic from the published rates plus the workload assumptions below. They are not quotes.

## 0. TL;DR

- **The static IP claim is half right.** Since **20 Nov 2026**, Shopify requires public apps to have an **IP allowlist** on the Admin API. Apps without one are delisted and blocked from new installs. However, **ASN-based allowlisting (provider network plus up to 10 countries) is officially accepted**, so a static egress IP is **not strictly mandatory**. Shopify still says "Allowlist only IP addresses when you can", and a shared-cloud ASN lets any other tenant of that cloud use a leaked token. **Treat a static egress IP as a strong requirement, not a hard one.**
- **Recommendation: Railway Pro (EU West, Amsterdam), using Railway static outbound IPs, plus Neon Launch Postgres (Frankfurt or London).** Expected cost is about **$20–30/mo up to ~100 merchants** and about **$70–90/mo at 1,000 merchants**.
- **Migration trigger:** move to **Cloud Run (London) + Cloud NAT + Cloud SQL** only if an enterprise merchant or a DPA requires UK-only residency, an SLA or a dedicated (non-shared) egress IP, or past ~2–3k merchants / >1.5M webhooks/mo if Railway reliability becomes a problem. Otherwise, never.

## 1. Shopify requirement check (IP allowlist)

| Date | What happens | Source |
|---|---|---|
| 27 Oct 2026 | Dev Dashboard IP allowlist launched (recommended) | https://shopify.dev/changelog/posts/restrict-admin-api-access-to-your-app-with-an-ip-allowlist |
| 5 Nov 2026 | Made **required for public apps**. ASN support added for serverless/dynamic IPs | https://shopify.dev/changelog/posts/ip-allowlists-are-now-required-for-public-apps , https://shopify.dev/changelog/posts/app-ip-allowlists-now-support-apps-with-serverless-hosting |
| 12 Nov 2026 | Bulk operations blocked for public apps with no allowlist | https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist |
| **20 Nov 2026** | Public apps with no allowlist are **delisted + blocked from new installs** and flagged in merchant Settings > Apps. Existing installs keep working | same |
| 15 Jan 2027 | Merchants see an admin warning for apps with no allowlist | same |

Key details from the docs page (https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist):
- Limits: up to 250 IPs/CIDRs (IPv4 /16 or narrower), up to 10 ASNs, and up to 10 countries. Countries only narrow ASNs.
- Requests from outside the allowlist get a **403**. Requests whose source IP can't be confirmed are also rejected, which includes Flow "Send HTTP request" calls.
- Requests that are **never rejected**: direct API access from embedded app pages, admin UI extensions and POS UI extensions, and dev preview on dev stores.
- You can test the allowlist against the last 30 days of traffic before you enforce it.
- Guidance: "Allowlist only IP addresses when you can". Static IPs are the "narrowest" option. An ASN is shared with the provider's other customers.
- One third-party summary claims Admin API calls will 403 from 1 Apr 2027. **This is not on shopify.dev**, so treat it as unverified.

Related deadlines (not hosting-specific, but on the same launch path): new apps must use expiring offline tokens from 1 Dec 2026, and network access declarations are required for apps that run on the online store from 1 Dec 2026 (https://shopify.dev/docs/apps/build/security/following-security-best-practices, changelog 19 Nov 2026). Our theme app extension / cart code probably falls under the network-access declaration rule, so check this separately.

**Implication for us:** every stack below *can* comply (ASN mode). Only some can do **cheap dedicated or static IPs**. Static IPs also make the allowlist much stronger, because a leaked token is useless outside our own egress. That is a good story for App Store review and merchant security questionnaires.

## 2. Shopify's own hosting guidance

- https://shopify.dev/docs/apps/launch/deployment lists four "common providers for hosting traditional Shopify apps with backend servers": **Vercel, Google Cloud Run, Fly.io and Render**. There is also a manual deployment path. The page says nothing about serverless caveats or IP allowlists.
- https://shopify.dev/docs/apps/launch/deployment/deploy-web-app: the template defaults to **SQLite via Prisma**, which needs a persistent filesystem. It warns that hosts like Fly.io may sleep idle containers and wipe a SQLite disk. It suggests Postgres/MySQL at scale and recommends encrypting stored sessions (access tokens). We are using Postgres anyway, so swap the Prisma datasource and session storage to Postgres.
- Railway is not listed by Shopify, but it runs the template's Dockerfile unchanged.

## 3. Workload assumptions used for pricing

| Tier | Webhooks/mo | Notes |
|---|---|---|
| Dev/pre-launch | ~0 (test stores) | 1 prod-like env, may sleep |
| 10 merchants | ~3–6k | always-on, allowlist enforced |
| 100 merchants | 30–60k (~1/min) | always-on |
| 1,000 merchants | 300–600k (~10/min avg, bursty at BFCM) | 2 replicas for zero-downtime/HA, staging env |

- Handlers should verify the HMAC, enqueue or insert, and return 200 in well under 1s. CPU averages ~0.05–0.3 vCPU even at 1,000 merchants.
- Outbound bandwidth is tiny (Admin API requests plus admin UI assets), estimated at <1 GB/mo at 100 merchants and ~5 GB/mo at 1,000. Inbound webhook payloads (~10–30 KB each, ~6–18 GB/mo at 1,000) are free on every provider below.
- DB size: <1 GB at 100 merchants, ~5–20 GB at 1,000 (order attribution rows).

## 4. Provider facts (as read 2026-11-25)

### Google Cloud Run (+ Cloud NAT, Cloud SQL)
Source: https://cloud.google.com/run/pricing, https://cloud.google.com/nat/pricing, https://cloud.google.com/sql/pricing, https://cloud.google.com/vpc/network-pricing
- **Request-based billing (Tier 1, e.g. europe-west1 Belgium):** CPU $0.000024/vCPU-s active, **$0.0000025/vCPU-s idle (min instances)**. Memory $0.0000025/GiB-s (active and idle). Requests $0.40/M. **Free tier:** 180k vCPU-s, 360k GiB-s and 2M requests/mo.
- **Instance-based billing:** $0.000018/vCPU-s and $0.000002/GiB-s. Free tier is 240k vCPU-s and 450k GiB-s.
- **London (europe-west2) and Frankfurt are Tier 2** (more expensive than Tier 1; the exact multiplier was not on the page I read). Belgium (europe-west1) and Netherlands are Tier 1.
- **min-instances = 1** (1 vCPU / 512 MiB, idle rate) ≈ 2.63M s × ($0.0000025 + 0.5 × $0.0000025) ≈ **$9.90/mo** (est., Tier 1). Our active time fits inside the free tier even at 1,000 merchants.
- **min-instances = 0:** cold start for a Node + Prisma React Router container is typically 1–5s, and webhook delivery adds latency. That is a **real risk against Shopify's 5s timeout**, and Shopify retries. Startup CPU boost helps but does not eliminate it. **Use min=1 in production.**
- **Static egress = Direct VPC egress + Cloud NAT + reserved IP.** Gateway is $0.0014/hr per instance (≤32 instances), static IP is $0.005/hr (~$3.65), and processing is $0.045/GiB. With 1–2 instances this is **~$5–7/mo** (est.). The IP is dedicated to you, which is the strongest allowlist of any option.
- Internet egress: Premium tier Europe ~$0.12/GiB (negligible here).
- **Cloud SQL (shared core, us-central1 list):** db-f1-micro **$0.0105/hr ≈ $7.70/mo**, db-g1-small $0.035/hr ≈ $25.50/mo. HA doubles these. SSD is ~$0.17/GB-mo and backups $0.08/GB-mo. Shared-core instances are **not covered by the SLA**. EU regions cost slightly more. PITR is supported (it costs log storage).
- Cron: use **Cloud Scheduler** to hit endpoints. Do not use in-process cron, because idle CPU is throttled under request billing.
- Ops burden: IAM, VPC/subnet, NAT, Artifact Registry, Secret Manager, Scheduler. This is the most moving parts of any option.

### Railway
Source: https://railway.com/pricing, https://docs.railway.com/reference/static-outbound-ips, https://docs.railway.com/reference/backups, https://docs.railway.com/reference/deployment-regions
- Plans: Free $0 ($1 credit, sleeps); **Hobby $5** (includes $5 usage, 7-day logs); **Pro $20/workspace** (includes $20 usage, 30-day logs, up to 42 replicas).
- Usage: **~$20/vCPU-mo, ~$10/GB-RAM-mo**, volumes $0.15/GB-mo, **egress $0.05/GB**, billed per second.
- **Static outbound IPs: Pro only.** Per service and region. **3 IPv4s, load-balanced**. No add-on fee is listed (docs plus Railway support answers say it is included in Pro). Caveat: the IPs **"may be shared with other customers"**, so they are narrower than an ASN but not dedicated.
- Regions: US West, US East, **EU West (Amsterdam)**, Singapore. **No London.**
- Railway Postgres: a template container on a volume. Volume backups are daily (kept 6 days), weekly (27 days) and monthly (89 days), billed at the volume rate. **No managed PITR and no HA**. The default user is `postgres` (superuser), which **bypasses RLS**, so create a non-owner app role.
- Always-on on Hobby and Pro. Health-checked zero-downtime deploys. PR/preview environments. Cron services built in.

### Fly.io
Source: https://docs.fly.io/about/pricing, https://docs.fly.io/networking/egress-ips, https://docs.fly.io/mpg/, https://docs.fly.io/reference/regions/
- Machines (iad base price): shared-cpu-1x 256MB $2.19, **512MB $3.69**, **1GB $6.70** (fra $7.73), shared-2x 2GB $13.39. EU regions cost ~15% more. **London `lhr` available.**
- **Static egress IP: $0.005/hr ≈ $3.60/mo per IPv4, per app per region.** Supports 64 machines per IP. New machines can take a while to pick up the IP during blue-green deploys. The IP appears to be dedicated to the app.
- Bandwidth: **$0.02/GB** NA/EU. Dedicated inbound IPv4 is $2/mo (optional; shared v4 is free).
- **Managed Postgres (MPG):** Developer **$4** (shared, 256MB, ≤5GB incl., HA + backups), **Basic $38** (1GB), Starter $72 (2GB). Storage is $0.28/GB-mo on non-Developer plans. Backups are on all plans. PITR wording is not explicit. MPG is available in **lhr**, ams and fra.
- Free allowance: the page says $5/mo usage once a card is added (verify for new orgs). Paid support starts at $29/mo.
- Gotcha (also in Shopify's docs): `auto_stop_machines` will sleep the app. Set `min_machines_running = 1`.

### Render
Source: https://render.com/pricing.md, https://render.com/docs/dedicated-ips.md, https://render.com/docs/outbound-ip-addresses, https://render.com/docs/regions, https://render.com/docs/compute-plans
- Workspace: Hobby $0 (7-day logs, single-service previews), **Pro $25/mo** (14-day logs, full-stack previews), Scale $499.
- Web services: Free (spins down), **Starter $7 (0.5 CPU/512MB)**, **Standard $25 (1 CPU/2GB)**.
- **Static outbound: dedicated IP set = $100/mo per set (3 IPv4s, one region), Pro or higher only.** The default outbound ranges are **shared across the region**. A cheaper workaround is QuotaGuard Static from $19/mo (shared proxy).
- Render Postgres: Free; **0.1c-256mb $6**, **0.5c-1g $19**, 1c-2g $40, 1c-4g $55. Storage $0.30/GB. **PITR 3 days (Hobby) / 7 days (Pro)**.
- Bandwidth: 5 GB (Hobby) / 25 GB (Pro) included, then $0.15/GB.
- Regions: **Frankfurt** is the only EU region. No London.

### Vercel
Source: https://vercel.com/pricing
- Pro **$20/seat** (includes $20 credit). Active CPU $0.128/hr, provisioned memory $0.0106/GB-hr, invocations $0.60/M.
- **Static IPs: not on Hobby. $100/project/mo on Pro, from a *shared pool*** (+$0.15/GB). Secure Compute (dedicated) is Enterprise only.
- Runtime logs are kept 1 day on Pro (30 days with Observability Plus).
- Shopify lists Vercel as a host, and React Router v7 deploys via Vercel's preset. You still need external Postgres (Neon) and the Vercel Cron.
- Without the $100 add-on you can only use the AWS ASN, which is very broad.
- Cold starts are mostly sub-second with Fluid compute, so they are low risk for the 5s deadline.
- Hobby is intended for personal/non-commercial use under Vercel's terms (not restated on the pricing page; verify).

### Cloudflare Workers
Source: https://developers.cloudflare.com/workers/platform/pricing/, https://developers.cloudflare.com/smart-shield/configuration/dedicated-egress-ips/
- Paid plan $5/mo: 10M requests and 30M CPU-ms included. Hyperdrive (Postgres pooling) is included on paid plans.
- **Static egress: "Dedicated CDN Egress IPs" (formerly Aegis) is Enterprise only**. Otherwise you allowlist ASN **AS13335 + countries**, which covers every Workers customer and is the weakest option.
- The Shopify template is **not officially supported on Workers**. You would need Workers-compatible session storage and Prisma/driver changes, and Shopify's deploy docs don't cover it.
- No cold-start issue.
- Lock-in risk is high (runtime APIs).

### Managed Postgres comparison
| | Free tier | Smallest paid | RLS | Backups / PITR | EU/UK region |
|---|---|---|---|---|---|
| **Neon** (https://neon.com/pricing, https://neon.com/docs/introduction/regions) | 100 CU-hr/project, 1 GB/project (20 GB total), always scales to zero, 6h history | **Launch: no minimum**, $0.106/CU-hr, $0.35/GB-mo, restore history $0.20/GB-mo, up to 7 days PITR. Scale-to-zero can be disabled | Yes (std PG). Pooled = PgBouncer transaction mode, so use `SET LOCAL`/`set_config(...,true)` inside transactions | Instant restore / branching (great for preview envs) | **London aws-eu-west-2**, Frankfurt |
| **Supabase** (https://supabase.com/pricing) | 500 MB, **pauses after 1 week inactive**, no backups | **Pro $25** (includes $10 compute = Micro 1GB), disk 8GB then $0.125/GB | Yes (first-class) | Daily, 7 days. **PITR add-on $100/mo per 7 days** | London and Frankfurt (region list not re-read today). Direct connection is IPv6. IPv4 is a paid add-on; the pooler has IPv4 |
| **Railway PG** | (via plan credit) | ~$3–10/mo of usage | Yes, but the default user is superuser | Volume snapshots daily/weekly/monthly, **no PITR, no HA** | Amsterdam only |
| **Render PG** | Free (time-limited) | **$6** (0.1c/256MB) | Yes | PITR 3d (Hobby) / 7d (Pro) | Frankfurt |
| **Fly MPG** | – | **$4 Developer** (256MB, ≤5GB, HA) | Yes | Backups on all plans | lhr, ams, fra |
| **Cloud SQL** | (90-day trial only) | db-f1-micro ~$7.70 + storage (no SLA) | Yes | Automated backups + PITR | London, Belgium, Frankfurt… |

RLS caveat applies everywhere: table owners and superusers bypass RLS. Run the app as a dedicated non-owner role, or use `ALTER TABLE … FORCE ROW LEVEL SECURITY`, and set tenant context per transaction. This matters with every transaction-mode pooler (Neon, Supabase, Hyperdrive).

## 5. Monthly price by tier (USD, est.)

Line items: **C** = compute, **DB** = database, **IP** = static egress, **BW** = bandwidth, **BK** = backups/PITR, **P** = platform/seat fee.

### A. Railway Pro + Neon Launch (recommended)
| Tier | Line items | Total |
|---|---|---|
| Dev | Railway Hobby P $5 (C ~$6 of usage: 0.5GB + ~0.05 vCPU, ~$1 over credit). DB Neon Free $0. IP none (dev stores are exempt; use ASN on the staging app). BW ~$0 | **~$6** |
| 10 | P $20 (usage credit $20 covers C ~$7 + staging ~$4). IP incl. BW ~$0.05. DB Neon Launch ~$8–12 (scales to zero between webhooks). BK Neon history ~$0.2 | **~$30** |
| 100 | P $20 + C overage ~$0–5 (1GB app ~$13 + staging $4). DB Neon ~0.25 CU always-on ≈ $19.40 + storage $0.35. BK ~$0.2. BW ~$0.05 | **~$40–45** |
| 1,000 | P $20 + C 2×1GB replicas + ~0.3 vCPU ≈ $26 + staging $5 → overage ~$11. DB Neon 0.5 CU avg ≈ $38.70 + 10GB $3.50. BK (restore window) ~$2. BW 5GB $0.25 | **~$75–80** |

(All-Railway variant using Railway Postgres instead of Neon: ~$9 / ~$20 / ~$27–32 / ~$60–65, but with no PITR or HA and a superuser default. Fine for pre-launch and 10 merchants only.)

### B. Fly.io (lhr) + Fly MPG
| Tier | Line items | Total |
|---|---|---|
| Dev | C 1× 512MB auto-stop ~$1–2. DB MPG Developer $4. IP none | **~$5–6** |
| 10 | C 2× 512MB always-on ~$8.50. IP $3.60. DB MPG Developer $4 (BK incl.). BW ~$0.02 | **~$16** |
| 100 | C 2× 1GB ~$15.50. IP $3.60. DB Developer $4 (≤5GB) or Basic $38. BW ~$0.02 | **~$23 (Dev DB) / ~$57 (Basic)** |
| 1,000 | C 2× 1GB ~$15.50. IP $3.60. DB Basic $38 + 15GB $4.20. BW 5GB $0.10. (+ optional support $29) | **~$61 (~$90 with support)** |

### C. Google Cloud Run (europe-west1, Tier 1; London Tier 2 costs more) + Cloud NAT + Cloud SQL
| Tier | Line items | Total |
|---|---|---|
| Dev | C min=0, inside free tier $0. Artifact Registry ~$0.50. DB Neon Free $0. IP none | **~$1** |
| 10 | C min=1 idle ≈ $9.90. IP Cloud NAT (IP $3.65 + gateway ~$1 + processing ~$0.05) ≈ $4.70. DB Cloud SQL f1-micro $7.70 + 10GB SSD $1.70. BK ~$0.30. BW ~$0.10 | **~$25** |
| 100 | C ≈ $10. NAT ≈ $5. DB g1-small $25.50 + SSD $1.70. BK + PITR logs ~$1. BW ~$0.10 | **~$43** |
| 1,000 | C min=2 ≈ $20 (active time ≈ free tier). NAT (2 inst) ≈ $6.50. DB dedicated 1 vCPU / 3.75GB ~$50 (est.; non-HA) + 20GB $3.40. BK ~$2. BW 5GB $0.60 | **~$83 (HA DB ~+$50)** |

Swapping Cloud SQL for Neon gives ~$15 / ~$35 / ~$75 at the three paid tiers, but then NAT carries the DB traffic too.

### D. Render (Frankfurt) Pro + Render PG + dedicated IP set
| Tier | Line items | Total |
|---|---|---|
| Dev | Hobby $0, Free web (spins down), Free PG | **$0** (or ~$13 with Starter + $6 PG) |
| 10 | P $25 + IP $100 + C Starter $7 + DB $6 + storage ~$0.30. BK PITR 7d incl. BW within 25GB | **~$138** (or ~$57 with QuotaGuard $19 instead of the IP set) |
| 100 | P $25 + IP $100 + C Starter $7 + DB 0.5c-1g $19 + 5GB $1.50 | **~$153** |
| 1,000 | P $25 + IP $100 + C 2× Standard $50 + DB 1c-2g $40 + 20GB $6 | **~$221** |

### E. Vercel Pro + Neon
| Tier | Line items | Total |
|---|---|---|
| Dev | Hobby $0 + Neon Free (non-commercial terms) | **$0** |
| 10 | Seat $20 (usage within credit) + Static IPs $100 + Neon ~$10 | **~$130** (ASN-only: ~$30) |
| 100 | $20 + $100 + Neon ~$20 | **~$140** (ASN-only: ~$40) |
| 1,000 | $20 + $100 + functions ~$5 (in credit) + Neon ~$45 + IP BW ~$1 | **~$166** (ASN-only: ~$65) |

### F. Cloudflare Workers + Hyperdrive + Neon (ASN-only allowlist)
| Tier | Total |
|---|---|
| Dev | $0 (Free) + Neon Free |
| 10 / 100 / 1,000 | $5 + Neon (~$10 / ~$20 / ~$45) = **~$15 / ~$25 / ~$50**. A static IP needs Enterprise (custom pricing, effectively not an option) |

### Summary table
| Stack | Dev | 10 | 100 | 1,000 | Static IP? |
|---|---|---|---|---|---|
| **Railway Pro + Neon** | ~$6 | ~$30 | ~$45 | ~$80 | Yes, included in Pro (3 IPs, may be shared) |
| Fly.io + MPG | ~$6 | ~$16 | ~$23–57 | ~$61 | Yes, $3.60/IP, per-app |
| Cloud Run + NAT + Cloud SQL | ~$1 | ~$25 | ~$43 | ~$83 | Yes, dedicated (most ops work) |
| Render Pro + PG | $0 | ~$138 | ~$153 | ~$221 | $100/set (Pro+) |
| Vercel Pro + Neon | $0 | ~$130 | ~$140 | ~$166 | $100/project, shared pool |
| CF Workers + Neon | $0 | ~$15 | ~$25 | ~$50 | Enterprise only; ASN only |

## 6. Qualitative comparison

| | Railway | Fly.io | Cloud Run | Render | Vercel | CF Workers |
|---|---|---|---|---|---|---|
| Cold-start risk vs 5s webhook | None (always-on) | None if min_machines ≥1 | **High at min=0**, none at min=1 | None on paid; Free sleeps | Low (Fluid) | None |
| Always-on | Yes (Hobby+) | Config | min-instances | Paid | n/a | n/a |
| Zero-downtime deploys | Yes (healthchecks) | Rolling/bluegreen (egress IP pickup lag) | Yes (revisions, traffic split) | Yes | Yes (atomic) | Yes |
| Preview envs | PR environments (each needs its own static IP; use ASN on staging app) | DIY (fly apps per PR) | DIY (tagged revisions) | Pro: full-stack previews | Best-in-class | Versions/previews |
| Logs/metrics | 30d logs, metrics built in | Short; ship logs out | Cloud Logging/Monitoring (best) | 14d (Pro) | 1d (Pro) | Workers Logs |
| Solo-dev ease | **Very high** | High (CLI-centric, some sharp edges) | Medium-low (IAM/VPC/NAT) | Very high | Very high | Medium (template porting) |
| UK/EU residency | EU (AMS) | **UK (lhr)** | **UK (London)** | EU (FRA) | EU functions region + Neon | Global edge; Hyperdrive to EU DB |
| Lock-in | Low (Docker) | Low (Docker) | Low-med (Docker; NAT/IAM are GCP-specific) | Low | Medium | High |
| Listed by Shopify | No | Yes | Yes | Yes | Yes | No |

UK/EU residency note: none of this is a legal blocker. The UK has adequacy for the EEA, and Shopify itself processes data globally. EU hosting (AMS/FRA) is fine for UK GDPR. UK-only hosting matters only if a specific merchant contract demands it, and then Fly lhr or Cloud Run London plus Neon London cover it.

## 7. Recommendation

**Launch on Railway Pro (EU West) for the app, crons and a staging environment, with Neon Launch (Frankfurt, or London if UK residency is preferred) for Postgres.**

Why:
1. **Static egress IP is included in the $20 plan.** It is also the simplest setup: one toggle plus a redeploy. Then paste the 3 IPs into the Dev Dashboard allowlist, run "Test against recent traffic" and enforce. Render and Vercel charge $100+/mo for the same thing, and Cloudflare cannot do it below Enterprise.
2. **Always-on means no cold starts against the 5s webhook deadline.** It runs the Shopify template's Dockerfile unchanged. Cron is first-class.
3. **The fastest solo-dev loop:** PR environments, 30-day logs, metrics and zero-downtime deploys. Neon branching pairs naturally with Railway PR environments (a branch DB per preview).
4. **Neon over Railway Postgres:** PITR, managed backups, no superuser-by-default RLS footgun, and portability. It is plain Postgres, so we can leave Railway without moving the DB.
5. **Cost is noise against revenue.** ~$30/mo at 10 merchants and ~$80/mo at 1,000.

Runner-up: **Fly.io (lhr) + MPG**. It is cheapest at every tier (~$16–61), has a UK region and per-app static IP, and Shopify lists it. Choose it if UK-only residency or the last $20/mo matters. Expect more CLI/ops friction, a newer managed DB, and egress-IP pickup lag during blue-green deploys.

Operational must-dos regardless of host:
- Ack webhooks fast. Verify HMAC, persist to an inbox table, and process asynchronously.
- Allowlist the prod IPs. Use a **separate Shopify app** for staging/previews, allowlisted by Railway ASN + GB/NL countries, so preview environments don't need their own static IPs.
- Alert on Admin API 403s. These mean an egress IP changed. Note that moving a Railway service to another region changes its IPs.
- Use a dedicated non-owner DB role with FORCE RLS, and transaction-scoped `set_config`.

**When to migrate (probably never):** move to **Cloud Run (London, min ≥2) + Cloud NAT (dedicated IP) + Cloud SQL HA or Neon Scale** if any of these happen:
- (a) A merchant DPA or security review requires UK-only residency, a contractual SLA, or a dedicated (non-shared) egress IP.
- (b) Sustained >1.5M webhooks/mo (~2–3k merchants) or BFCM bursts need autoscaling beyond a few replicas.
- (c) Railway has repeated incidents that cost webhook deliveries.

The migration is low-effort because everything is Docker + standard Postgres. Re-allowlist the new NAT IP alongside the old ones for the cutover. Both can sit in the 250-entry list.

## Sources (all read 2026-11-25)
- Shopify IP allowlist docs: https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist
- Shopify changelog (allowlist required, ASN support, custom apps, 13 Nov update): https://shopify.dev/changelog/posts/ip-allowlists-are-now-required-for-public-apps , https://shopify.dev/changelog/posts/app-ip-allowlists-now-support-apps-with-serverless-hosting , https://shopify.dev/changelog/posts/ip-allowlists-are-now-required-for-custom-apps-installed-outside-your-organization , https://shopify.dev/changelog/posts/app-security-updates-thank-you-plus-what-s-required-next , https://shopify.dev/changelog
- Shopify deployment: https://shopify.dev/docs/apps/launch/deployment , https://shopify.dev/docs/apps/launch/deployment/deploy-web-app
- Google Cloud: https://cloud.google.com/run/pricing , https://cloud.google.com/nat/pricing , https://cloud.google.com/sql/pricing , https://cloud.google.com/vpc/network-pricing
- Railway: https://railway.com/pricing , https://docs.railway.com/reference/static-outbound-ips , https://docs.railway.com/reference/backups , https://docs.railway.com/reference/deployment-regions
- Fly.io: https://docs.fly.io/about/pricing , https://docs.fly.io/networking/egress-ips , https://docs.fly.io/mpg/ , https://docs.fly.io/reference/regions/
- Render: https://render.com/pricing.md , https://render.com/docs/dedicated-ips.md , https://render.com/docs/outbound-ip-addresses , https://render.com/docs/regions , https://render.com/docs/compute-plans
- Vercel: https://vercel.com/pricing
- Cloudflare: https://developers.cloudflare.com/workers/platform/pricing/ , https://developers.cloudflare.com/smart-shield/configuration/dedicated-egress-ips/
- Neon: https://neon.com/pricing , https://neon.com/docs/introduction/regions
- Supabase: https://supabase.com/pricing , https://supabase.com/docs/guides/platform/ipv4-address

Not verified today: the Cloud Run Tier 2 multiplier for London, the Supabase IPv4 add-on price and region list, Vercel Hobby commercial-use terms, Fly's free allowance for new orgs, and the "403 from 1 Apr 2027" claim (third-party only).
