# Deploying Inkwell

## 1. Supabase (required)
1. Create a project at supabase.com.
2. SQL Editor → run, in order:
   - `supabase/migrations/0001_init.sql`
   - `supabase/migrations/0002_email_queue.sql`
3. Auth → Users → **Add user** (your email + password). This is your login.
4. Settings → API → copy **Project URL** and **anon/publishable key**.

## 2. Environment variables
Copy `.env.example` → `.env` (local) and set the same in Vercel (Project → Settings → Environment Variables):

| Var | Required | Source |
|-----|----------|--------|
| `VITE_SUPABASE_URL` / `SUPABASE_URL` | ✅ | Supabase Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_PUBLISHABLE_KEY` | ✅ | Supabase anon key |
| `LOVABLE_API_KEY` | ✅ (AI) | Lovable account |
| `APIFY_TOKEN` | optional | Apify → Settings → Integrations (real scraping) |
| `RESEND_API_KEY` | optional | Resend (auto email) |
| `RESEND_FROM` | optional | e.g. `Octapus <hello@yourdomain.ae>` (domain must be verified in Resend) |
| `EMAIL_CRON_SECRET` | optional | any random string (protects the cron endpoint) |

## 3. Deploy to Vercel
```bash
npm i -g vercel
cd lead-crm
vercel            # first run links the project
vercel --prod     # production deploy
```
Add all env vars in the Vercel dashboard, then redeploy.

## 4. Automated email cron
`vercel.json` already schedules `GET /api/process-emails` every 6 hours.
Set `EMAIL_CRON_SECRET` AND a Vercel env var `CRON_SECRET` to the same value — Vercel Cron sends it as `Authorization: Bearer`.
(Not on Vercel? Point cron-job.org at the URL with header `x-cron-secret: <secret>`.)

## 5. Verify
- Visit the deployment → you should see the **Inkwell login**.
- Sign in with the Supabase user from step 1.3.
- Dashboard loads; Find Leads / Leads / Follow-ups work.

## Local dev
```bash
cd lead-crm
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests
npm run build    # production build
```
