# rk-slack-bot 🤖

A Slack bot built for the Hack Club Stardance Challenge "Make a Slack Bot" mission, using [Bolt for JavaScript](https://slack.dev/bolt-js) in HTTP mode so it can run 24/7 on Render's free tier.

## Commands

| Command | What it does |
|---|---|
| `/rk-hello` | Replies with an ephemeral greeting (only you see it) |
| `/rk-echo <text>` | Posts your text back to the channel for everyone; shows usage help if you give no text |
| `/rk-feedback` | Opens a modal form; on submit, the bot DMs you a thank-you with your feedback |

All commands are prefixed with `rk-` to avoid colliding with other participants' commands.

---

## Step-by-step setup

### 1. Create the Slack app

1. Go to <https://api.slack.com/apps> and click **Create New App**.
2. Choose **From scratch**.
3. Name it something like `rk-bot`, pick your workspace (the Hack Club Slack, or a test workspace first), and click **Create App**.

### 2. Add bot scopes

1. In the left sidebar, open **OAuth & Permissions**.
2. Scroll to **Scopes → Bot Token Scopes** and add:
   - `commands` — needed for slash commands
   - `chat:write` — needed to post messages
   - `im:write` — needed to DM the feedback confirmation
3. Scroll back up and click **Install to Workspace**, then **Allow**.
4. Copy the **Bot User OAuth Token** (starts with `xoxb-`) — this is your `SLACK_BOT_TOKEN`.

### 3. Get the signing secret

1. In the left sidebar, open **Basic Information**.
2. Under **App Credentials**, copy the **Signing Secret** — this is your `SLACK_SIGNING_SECRET`.

### 4. Deploy to Render (free tier)

> The Slack app config needs a public HTTPS URL, so deploy first, then register the commands.

1. Push this project to a GitHub repository.
2. Go to <https://render.com>, sign up/in, and click **New → Web Service**.
3. Connect your GitHub repo.
4. Configure the service:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. Under **Environment Variables**, add:
   - `SLACK_BOT_TOKEN` = your `xoxb-...` token
   - `SLACK_SIGNING_SECRET` = your signing secret

   (Render sets `PORT` automatically — the app reads it from `process.env.PORT`.)
6. Click **Create Web Service** and wait for the deploy to finish.
7. Note your service URL, e.g. `https://rk-slack-bot.onrender.com`.

### 5. Register the three slash commands

Back at <https://api.slack.com/apps> → your app → **Slash Commands** (left sidebar) → **Create New Command**. Create these three, all with the same Request URL:

**Request URL for all three:** `https://<your-render-url>/slack/events`

| Command | Short description | Usage hint |
|---|---|---|
| `/rk-hello` | Get a friendly greeting | |
| `/rk-echo` | Echo text back to the channel | `<text>` |
| `/rk-feedback` | Send feedback via a form | |

Click **Save** for each one.

### 6. Enable Interactivity (required for the feedback modal)

1. In the left sidebar, open **Interactivity & Shortcuts**.
2. Toggle **Interactivity** to **On**.
3. Set the **Request URL** to the same URL: `https://<your-render-url>/slack/events`
4. Click **Save Changes**.

### 7. Reinstall if prompted

If Slack shows a banner saying the app needs to be reinstalled (it does this after you change scopes), go to **OAuth & Permissions → Reinstall to Workspace**.

### 8. Test it 🎉

In any channel where the bot can post (invite it with `/invite @rk-bot` if needed):

- `/rk-hello` → you should see a private greeting.
- `/rk-echo hello world` → the bot posts "hello world" to the channel.
- `/rk-echo` (no text) → you get a private usage hint.
- `/rk-feedback` → a modal opens; submit it and check your DMs for the thank-you.

---

## Keeping it awake 24/7

Render's free tier spins services down after ~15 minutes without traffic (the first request after that takes ~30–60s, which can make Slack commands time out). To keep the bot warm:

1. The app exposes a health check at `https://<your-render-url>/health`.
2. Sign up for a free monitor at <https://uptimerobot.com> (or <https://cron-job.org>).
3. Add an HTTP monitor that pings the `/health` URL every 5–10 minutes.

That's enough traffic to keep the free instance running around the clock, even with your laptop closed.

---

## Running locally (optional, for development)

Slack needs a public URL even in development, so use a tunnel:

```bash
cp .env.example .env    # fill in your token + signing secret
npm install
npm start               # listens on port 3000
```

In another terminal:

```bash
ngrok http 3000
```

Then temporarily set the slash command + interactivity Request URLs to `https://<your-ngrok-id>.ngrok.io/slack/events`. Switch them back to the Render URL when you're done.

## Project structure

```
app.js          # the bot: three commands + modal handler
package.json    # dependencies (@slack/bolt, dotenv) and start script
.env.example    # which env vars you need
```
