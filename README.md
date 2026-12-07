# 🛡 Qorqla Manager — Telegram Group & Channel Management Bot + Mini App

Qorqla Manager is a complete, production-ready Telegram Bot and animated Telegram Mini App (Web App) designed for community administrators to automate **Giveaways & Contests**, enforce robust **Anti-Spam protection**, and execute **Chat Moderation** with real-time database synchronization.

---

## 🌟 Key Features

### 1. 🤖 Telegram Bot (Backend)
- **Giveaways & Contests:**
  - Launch giveaways with custom prize, winner count, duration, and optional required subscription channels (`@channel1, @channel2`).
  - Interactive inline button `🎁 Qatnashish / Participate (N)` with live counter.
  - Automatic channel membership check (`getChatMember`) before entering participants.
  - Background deadline scheduler picks random winners automatically without replacement and announces them with mentions.
  - Admin commands to cancel or re-roll winners anytime.
- **Anti-Spam Engine:**
  - Sliding-window message flood detection (configurable thresholds).
  - Repeated text and spam phrase detection (crypto, scam, casino keywords).
  - External links & telegram invite link blocking for non-admin members.
  - Channel forward message blocking.
  - Configurable sensitivity (`low`, `medium`, `high`) and auto-delete.
  - Automated warning counters triggering configured penalties (`mute`, `kick`, `ban`).
- **Moderation Commands:**
  - `/kick` — removes member from the group.
  - `/mute [duration]` (e.g. `/mute 15m`, `/mute 2h`, `/mute 1d`) — restricts member's ability to send messages.
  - `/unmute` — restores full messaging permissions.
  - `/ban` — bans member permanently.
  - `/unban` — unbans member.
  - `/warn [reason]` — increments warning counter; enforces penalty when limit is reached.
  - Works via **reply-to-message** or by specifying `@username` / `userId`.
- **Multilingual Support:**
  - Full Uzbek (`uz`) 🇺🇿 and English (`en`) 🇬🇧 language support.

---

### 2. 📱 Telegram Mini App (Frontend)
- **Mobile-Optimized Experience:**
  - Built with React, Tailwind CSS, and Framer Motion.
  - Adapts to Telegram theme parameters (light/dark mode).
  - Support for safe-area insets (`env(safe-area-inset-top)` / `bottom`), notch support, touch feedback.
  - Integrates Telegram Native `MainButton`, `BackButton`, and `HapticFeedback`.
- **4 Comprehensive Screens:**
  1. **Dashboard:** Overview of chats, member count, active giveaways, quick action shortcuts, and live moderation event logs.
  2. **Giveaways:** Filter active/completed giveaways, launch new giveaway modal with presets, view live participants list, draw winners early, or re-roll a winner.
  3. **Moderation:** Anti-spam sensitivity selector (`low`, `medium`, `high`), auto-delete toggles, warning limit sliders, and manual user punishment modal.
  4. **Settings:** Language switch (O'zbek / English), notification preferences, and live Bot Permission verification checker.
- **Security:**
  - Every API call sends `window.Telegram.WebApp.initData` and is cryptographically verified on the backend using HMAC-SHA256 with the bot token.

---

## 🏗 Architecture & Tech Stack

```
qorqla bot/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma      # SQLite / PostgreSQL database schema
│   ├── src/
│   │   ├── api/               # Express REST API
│   │   │   ├── middleware/    # Telegram initData HMAC validation
│   │   │   ├── routes/        # Chats, Giveaways, Moderation, Settings
│   │   │   └── server.js      # Express server & static Mini App hosting
│   │   ├── bot/               # grammY Telegram bot implementation
│   │   │   ├── commands/      # Moderation, Giveaways, General commands
│   │   │   ├── middlewares/   # Anti-spam filter, Auth, i18n
│   │   │   └── bot.js         # grammY bot instance
│   │   ├── db/                # Prisma client singleton
│   │   ├── services/          # Giveaway scheduler & Anti-spam logic
│   │   ├── config.js          # Environment configuration
│   │   └── index.js           # Unified process entrypoint
│   └── package.json
├── frontend/                  # React + Vite + Tailwind + Framer Motion
│   ├── src/
│   │   ├── components/        # Dashboard, Giveaways, Moderation, Modals, TabBar
│   │   ├── hooks/             # useTelegram, useI18n
│   │   ├── api/client.js      # API client with initData header
│   │   └── App.jsx
│   └── package.json
└── README.md
```

---

## 🚀 Quickstart Guide

### 1. Prerequisites
- **Node.js** v18+ (tested on Node.js v24)
- **Telegram Account** and a bot token from [@BotFather](https://t.me/BotFather)

### 2. Setup Environment Variables
1. Navigate to `backend`:
   ```bash
   cd backend
   cp .env.example .env
   ```
2. Edit `backend/.env` with your credentials:
   ```env
   BOT_TOKEN=1234567890:ABCdefGhIJKlmNoPQRsTUVwxyZ
   PORT=3000
   MINI_APP_URL=https://your-mini-app.vercel.app
   BACKEND_API_URL=https://your-backend.up.railway.app
   DATABASE_URL="file:./dev.db"
   NODE_ENV=production
   ```

### 3. Install & Build
In the root directory:
```bash
# Install backend dependencies
cd backend
npm install
npx prisma db push

# Install frontend dependencies and build
cd ../frontend
npm install
npm run build
```

### 4. Run the Application
Start the backend server (which serves the Bot, API, and the compiled Mini App on port 3000):
```bash
cd backend
npm start
```

---

## 🌐 Configuring the Mini App in @BotFather

Telegram requires a **permanent HTTPS URL** (`MINI_APP_URL`) for Mini Apps. Never use temporary tunnel domains (`*.trycloudflare.com`, `ngrok`, `loca.lt`).

1. Open [@BotFather](https://t.me/BotFather) on Telegram.
2. Send `/mybots` and select your bot.
3. Click **Bot Settings** -> **Menu Button** -> **Configure menu button**.
4. Send your permanent Mini App HTTPS URL (same value as `MINI_APP_URL`, e.g. `https://your-mini-app.vercel.app`).
5. Send the button title: `🚀 Open App`.
6. For direct Mini App links (`t.me/<bot>/open` / attachment menu):
   - Run `/newapp` in `@BotFather`.
   - Choose your bot, enter title `TOP 712` and description.
   - Enter the exact same permanent `MINI_APP_URL`.
   - Choose short name `open` (matches inline deep links inside groups).

---

## 🛡 Bot Commands Cheat Sheet

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `/start` | None | Welcomes the admin with direct Mini App button |
| `/app` | None | Sends the interactive Mini App launcher button |
| `/help` | None | Lists all available moderation and giveaway commands |
| `/settings`| None | Shows current chat security settings & rules |
| `/kick` | reply or `@user`/`id` | Kicks member from the chat |
| `/mute` | `[duration]` (e.g. `15m`, `2h`, `1d`) | Mutes member for the given period (default: 1h) |
| `/unmute` | reply or `@user`/`id` | Unmutes the member |
| `/ban` | reply or `@user`/`id` | Bans member permanently |
| `/unban` | reply or `@user`/`id` | Unbans member |
| `/warn` | `[reason]` | Issues a warning (triggers mute/kick/ban at limit) |
| `/giveaway` | `Prize \| Count \| Duration \| @channels` | Launches a new giveaway contest |
| `/cancel_giveaway` | None | Cancels active giveaway in the chat |

---

## 🔒 Security & Telegram initData Validation

The backend enforces HMAC-SHA256 signature verification on all requests to `/api/*`:
```js
const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
if (calculatedHash === hash) {
  // 100% authentic Telegram request
}
```
In development mode (`NODE_ENV=development`), requests made without `initData` fallback to a local mock admin session so you can preview and test the UI in standard desktop browsers.

---

## 🚀 Permanent Production Deployment (Vercel + Railway / Render / VPS)

### Step 1: Deploy Backend + Bot (Railway / Render / VPS)
1. Deploy the `backend/` directory as a persistent Node service (or use `backend/Dockerfile` / `backend/railway.toml`).
2. Attach a persistent volume for SQLite (`DATABASE_URL="file:/data/prod.db"`) or provision PostgreSQL and update `prisma/schema.prisma` datasource.
3. Set Environment Variables on the backend host:
   - `BOT_TOKEN`: Your Telegram Bot Token
   - `MINI_APP_URL`: Your permanent Vercel Mini App HTTPS URL (e.g. `https://your-mini-app.vercel.app`)
   - `BACKEND_API_URL`: Your permanent backend HTTPS URL (e.g. `https://your-backend.up.railway.app`) — enables Telegram `setWebhook` at `${BACKEND_API_URL}/telegram/webhook` automatically on boot
   - `NODE_ENV`: `production`

### Step 2: Deploy Frontend Mini App (Vercel)
1. Deploy the `frontend/` directory to **Vercel** (`frontend/vercel.json` is already configured).
2. Set the Vercel Environment Variable:
   - `VITE_BACKEND_API_URL`: Your permanent `BACKEND_API_URL` (e.g. `https://your-backend.up.railway.app`)
3. Redeploy so Vite bakes `VITE_BACKEND_API_URL` into the static bundle.
4. Set `MINI_APP_URL` on the backend to the permanent Vercel URL and restart the backend so `setChatMenuButton` updates automatically.

### Step 3: Verify Deployment Before Announcing Live
Before sharing the bot or announcing it is live, confirm both endpoints are reachable and free of temporary tunnel warnings:
```bash
# 1. Verify Mini App frontend returns HTTP 200 OK
curl -fsS -I https://your-mini-app.vercel.app

# 2. Verify backend health & ensure temporaryUrlWarning is false
curl -fsS https://your-backend.up.railway.app/health
# Expected JSON:
# {"status":"ok","mode":"webhook","miniAppUrl":"https://your-mini-app.vercel.app","webhookConfigured":true,"temporaryUrlWarning":false}

# 3. Verify Telegram webhook status
curl -fsS "https://api.telegram.org/bot<BOT_TOKEN>/getWebhookInfo"
```
Check backend startup logs as well: startup prints `Config MINI_APP_URL`, `Config BACKEND_API_URL`, and `SAFEGUARD WARNING` if any temporary/local tunnel URL is accidentally configured.

### Alternative: Ubuntu / Debian VPS with systemd
1. Clone the repository into `/var/www/qorqla-bot`.
2. Build frontend (`cd frontend && VITE_BACKEND_API_URL=https://api.your-domain.com npm ci && npm run build`) and backend (`cd ../backend && npm ci && npx prisma db push`).
3. Run via PM2 or systemd (`pm2 start backend/src/index.js --name "qorqla-bot"`).
4. Setup Nginx + Let's Encrypt SSL proxying `https://api.your-domain.com` to `http://localhost:3000`.
