# ♟️ Chess Quest RPG — Deploy Guide

A gamified AI chess coach app with email login, XP system, quizzes, and Claude-powered coaching.

---

## Project Structure

```
chess-quest/
├── public/
│   └── index.html          ← Full frontend app
├── netlify/
│   └── functions/
│       ├── chat.js          ← Secure Claude API proxy
│       └── auth.js          ← Magic link email auth
├── netlify.toml             ← Netlify config
└── README.md
```

---

## Deploy in 5 Steps

### Step 1 — Push to GitHub

```bash
cd chess-quest
git init
git add .
git commit -m "Initial Chess Quest deploy"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/chess-quest.git
git push -u origin main
```

### Step 2 — Connect to Netlify

1. Go to https://app.netlify.com
2. Click **Add new site → Import an existing project**
3. Choose GitHub and select your `chess-quest` repo
4. Build settings are auto-detected from `netlify.toml`
5. Click **Deploy site**

### Step 3 — Set Environment Variables

In Netlify dashboard → **Site Settings → Environment Variables**, add:

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` (your Anthropic key) |
| `MAILGUN_API_KEY` | Your Mailgun API key (optional — see below) |
| `MAILGUN_DOMAIN` | Your Mailgun sending domain (optional) |

### Step 4 — Email Setup (Mailgun)

For real magic link emails:
1. Sign up at https://mailgun.com (free tier sends 1,000 emails/month)
2. Add and verify your sending domain
3. Copy your API key and domain into Netlify env vars above

**Without Mailgun:** The app runs in "dev mode" — the magic link token is returned in the API response and auto-verified after 1.2 seconds. Users get in instantly without email. Good for testing.

### Step 5 — Trigger Redeploy

After adding env vars, go to **Deploys → Trigger deploy → Deploy site**.

Your app is live at `https://YOUR-SITE-NAME.netlify.app` 🎉

---

## Custom Domain (Optional)

In Netlify → **Domain Management → Add custom domain** → follow DNS instructions.

---

## Monetization Options

### Option A — Free with email gate (current setup)
Collect emails, build an audience, upsell later.

### Option B — Add Stripe paywall
1. Create a Stripe product at https://stripe.com
2. Add a payment link or embed Stripe Checkout before `enterGame()` is called
3. Set a `cq_paid` flag in sessionStorage after successful payment

### Option C — Sell as a template
Export the repo as a ZIP and sell on Gumroad/Lemon Squeezy for $27–$47.

---

## API Cost Estimate

- Each message = ~800 tokens in + ~300 tokens out = ~1,100 tokens
- Claude Sonnet: ~$0.003 per exchange
- 100 active users × 20 exchanges/day = ~$6/day
- At $9.99/month per user: 100 users = ~$999 MRR vs ~$180 API cost

---

## Tech Stack

- **Frontend**: Vanilla HTML/CSS/JS (no framework, no build step)
- **Backend**: Netlify Functions (Node.js serverless)
- **AI**: Anthropic Claude Sonnet via `/api/chat` proxy
- **Auth**: Magic link via `/api/auth` + Mailgun
- **Persistence**: localStorage (per-user game saves)
- **Hosting**: Netlify (free tier supports this fully)
