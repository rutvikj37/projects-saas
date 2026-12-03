# Techxsolutions — Final Year Projects SaaS (React.js + Node.js)

Production **React.js (Vite)** landing page + **Node.js** Razorpay API backend for **Techxsolutions** (`projects.techxsolutions.io`).

## Stack

- **Frontend:** React 18 + Vite (`src/App.jsx`, `src/config.js`, `src/data/catalogData.js`, `src/styles.css`)
- **Backend API:** Node.js 20 (`server/index.js`) — Razorpay ₹11 order creation (`POST /api/create-order`) & HMAC-SHA256 verification (`POST /api/verify-payment`)
- **Assets:** `public/assets/` (`logo.jpg`, `college-project-ad.mp4`, `video-poster.jpg`)

## Local Development

```bash
npm install
cp .env.example .env   # Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
npm run server         # Starts Node API on http://127.0.0.1:4030
npm run dev            # Starts Vite React dev server with /api proxy
```

## Production Build & Deploy (`projects.techxsolutions.io`)

```bash
npm install
npm run build
pm2 start server/index.js --name projects-saas-api
pm2 save
```
