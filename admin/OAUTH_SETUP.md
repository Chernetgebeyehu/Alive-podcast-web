# GitHub OAuth Setup for Decap CMS (GitHub Pages)

The CMS at `/admin/` is fully configured **except for authentication**.
This is not something that can be finished in code: GitHub Pages is a
static host, and GitHub's OAuth flow requires a **server-side component**
that holds the OAuth *Client Secret*. A static site cannot keep a secret,
so Decap CMS on GitHub Pages always needs a small external OAuth provider.

Nothing here is faked or bypassed — until you complete these steps, the
login button at `/admin/` will not work. **The public website is completely
unaffected either way.**

---

## What you must do (overview)

1. Create a **GitHub OAuth App** (gives you a Client ID + Client Secret).
2. Deploy a tiny **OAuth provider** (a free Cloudflare Worker — recommended)
   that holds those credentials and completes the login handshake.
3. Put the provider's URL into `admin/config.yml` → `backend.base_url`.

Total time: ~10 minutes. No paid services required.

---

## Step 1 — Create the GitHub OAuth App

1. Go to <https://github.com/settings/developers>
   → **OAuth Apps** → **New OAuth App**
   (use the GitHub account that owns `Chernetgebeyehu/Alive-podcast-web`,
   or the org's settings if it's an organization).
2. Fill in:

   | Field | Value |
   |---|---|
   | **Application name** | `Alive Podcast CMS` (any name) |
   | **Homepage URL** | `https://chernetgebeyehu.github.io/Alive-podcast-web` |
   | **Authorization callback URL** | `https://<YOUR-PROVIDER-URL>/callback` — see Step 2. If you use the Cloudflare Worker below, this is `https://<worker-name>.<your-subdomain>.workers.dev/callback` |

3. Click **Register application**.
4. Copy the **Client ID** (visible on the app page).
5. Click **Generate a new client secret** and copy the **Client Secret**
   immediately (it is shown only once).

> ⚠️ The Client ID and especially the Client Secret must **never** be
> committed to this repository. They go only into the OAuth provider's
> environment variables (Step 2).

### Required scopes / permissions

You do not select scopes in the OAuth App settings — Decap CMS requests
the `repo` scope during login (it needs it to commit content changes).
Each editor who logs in must have **write (push) access** to
`Chernetgebeyehu/Alive-podcast-web`, i.e. be the owner or an invited
collaborator (Settings → Collaborators → Add people, role **Write**).

---

## Step 2 — Deploy the OAuth provider (Cloudflare Workers, free)

The simplest maintained option is **sveltia-cms-auth** (works with Decap
CMS as well as Sveltia):

1. Open <https://github.com/sveltia/sveltia-cms-auth> and click the
   **Deploy to Cloudflare Workers** button in its README
   (a free Cloudflare account is enough).
2. After deployment, in the Cloudflare dashboard open the Worker →
   **Settings → Variables** and add:
   - `GITHUB_CLIENT_ID` = the Client ID from Step 1
   - `GITHUB_CLIENT_SECRET` = the Client Secret from Step 1 (encrypt it)
   - `ALLOWED_DOMAINS` = `chernetgebeyehu.github.io` (restricts which
     sites may use this provider)
3. Note your Worker URL, e.g. `https://sveltia-cms-auth.<subdomain>.workers.dev`
4. Go back to the GitHub OAuth App (Step 1) and make sure the
   **Authorization callback URL** is exactly:
   `https://sveltia-cms-auth.<subdomain>.workers.dev/callback`

*Alternatives (equally valid, same idea):* self-host
[`vencax/netlify-cms-github-oauth-provider`](https://github.com/vencax/netlify-cms-github-oauth-provider)
on any Node host, or a Vercel/Deno equivalent. Whatever you pick, it must
expose the standard `/auth` + `/callback` endpoints.

---

## Step 3 — Point the CMS at your provider

Edit `admin/config.yml` and replace the placeholder:

```yaml
backend:
  name: github
  repo: Chernetgebeyehu/Alive-podcast-web
  branch: main
  base_url: https://sveltia-cms-auth.<subdomain>.workers.dev   # ← your Worker URL
```

Commit and push. GitHub Pages redeploys automatically.

> Note: only the provider **URL** goes in the config. The Client ID and
> Secret live exclusively in the Worker's environment variables.

---

## Where each value lives — summary

| Value | Where it goes | Committed to repo? |
|---|---|---|
| OAuth **Client ID** | Cloudflare Worker env var `GITHUB_CLIENT_ID` | ❌ No |
| OAuth **Client Secret** | Cloudflare Worker env var `GITHUB_CLIENT_SECRET` | ❌ No |
| **Callback URL** | GitHub OAuth App settings | ❌ No |
| **Provider URL** (`base_url`) | `admin/config.yml` | ✅ Yes |
| Repo + branch | `admin/config.yml` (already set) | ✅ Yes |

---

## Login flow (once configured)

1. Open `https://chernetgebeyehu.github.io/Alive-podcast-web/admin/`
2. Click **Login with GitHub**.
3. A popup opens on your OAuth provider → redirects to GitHub →
   GitHub asks you to authorize the OAuth App (first time only).
4. You land in the Decap CMS dashboard. Edits are committed directly
   to `main`, and GitHub Pages republishes the site (usually < 1 min).

## Known limitations on GitHub Pages

- **No serverless functions** → the external OAuth provider above is
  mandatory; there is no static-only workaround.
- **Publishing delay**: every save is a git commit; the live site updates
  after the Pages build finishes (~30–60 s).
- **Editorial workflow** (drafts / review queue) works with the GitHub
  backend but creates branches + PRs in the repo; `publish_mode: simple`
  is configured instead, so saves publish immediately.
- **Media**: uploaded images are committed to `public/uploads/` in the
  repo — fine for photos, but keep files reasonably sized (GitHub blocks
  files > 100 MB and large repos slow down).
- Editors must be GitHub users with write access to the repository.
