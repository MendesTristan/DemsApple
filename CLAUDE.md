# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DemsApple is a mobile app for video/audio calls with Stripe subscription monetization. It has two sub-projects: `backend/` (Node.js API + signaling server) and `mobile/` (React Native with Expo).

## Commands

### Backend
```bash
cd backend
npm install
cp .env.example .env          # fill in DB, JWT, Stripe vars
npx prisma migrate dev --name <name>
npx prisma generate
npm run dev                   # nodemon on port 4000
npm run db:seed               # seed test users (alice/bob, password: password123)
npm run db:studio             # Prisma Studio GUI
```

### Mobile
```bash
cd mobile
npm install
npx expo start                # starts Metro bundler
npx expo start --android
npx expo start --ios
```

### Stripe webhooks (local dev)
```bash
stripe listen --forward-to localhost:4000/webhook/stripe
```

## Architecture

### Backend (`backend/src/`)

- **`index.js`** — creates HTTP server, calls `initSocket()`, listens on `PORT`
- **`app.js`** — Express app; the Stripe webhook route (`/webhook/stripe`) is mounted **before** `express.json()` because it requires raw body
- **`socket/index.js`** — Socket.io server handling all WebRTC signaling; maintains an in-memory `Map<userId, socketId>` for routing; authenticates via JWT in `socket.handshake.auth.token`
- **`middleware/subscription.js`** — `requirePlan(minPlan)` checks plan rank (FREE=0, AUDIO=1, VIDEO=2, PRO=3) and subscription expiry
- **`services/stripeService.js`** — wraps Stripe SDK; `createCheckoutSession` creates or reuses a Stripe customer, returns a hosted Checkout URL

**Call flow (backend):** `POST /api/calls/initiate` (requires AUDIO plan min) → creates Call record → client uses Socket.io to exchange WebRTC offer/answer/ICE → `PATCH /api/calls/:id/status` updates status and computes duration.

**Subscription flow:** Stripe Checkout → `checkout.session.completed` webhook → sets `user.plan` + `subscriptionId`; `invoice.paid` → updates `subscriptionEnds`; `customer.subscription.deleted` → resets to FREE.

### Mobile (`mobile/src/`)

- **`services/webrtc.js`** — wraps `react-native-webrtc`; module-level `peerConnection` and `localStream` singletons; call `endCall()` to release both
- **`services/socket.js`** — singleton Socket.io client; `connectSocket()` reads JWT from `expo-secure-store`
- **`hooks/useCall.js`** — orchestrates everything: registers Socket.io listeners, calls `createPeerConnection`, drives offer/answer exchange, navigates to/from `Call` screen
- **`store/authStore.js`** — Zustand; `init()` must be called once on app start (done in `App.js`) to rehydrate from SecureStore
- **`navigation/index.js`** — unauthenticated stack (Login/Register) vs authenticated stack (MainTabs + fullscreen Call/IncomingCall modals); switching is driven by `useAuthStore().user`

### Key config
- **`mobile/src/constants/config.js`** — `API_URL` must be updated to the machine's local IP for physical device testing (not `localhost`)
- **`backend/.env`** — `STRIPE_PRICE_AUDIO/VIDEO/PRO` must be real Stripe Price IDs; `STRIPE_WEBHOOK_SECRET` comes from `stripe listen` output

## Data Model

```
User  → plan: FREE | AUDIO | VIDEO | PRO
      → stripeCustomerId, subscriptionId, subscriptionEnds
Call  → caller/receiver (User), type: AUDIO|VIDEO, status: PENDING|ACTIVE|ENDED|MISSED, duration (seconds)
```

## Socket.io Event Reference

| Event | Direction | Payload |
|-------|-----------|---------|
| `call:initiate` | client→server | `{ targetUserId, callType, callId }` |
| `call:incoming` | server→client | `{ callId, callType, callerId }` |
| `call:accept/reject` | client→server | `{ callId, callerId }` |
| `call:end` | client→server | `{ targetUserId, callId }` |
| `webrtc:offer/answer` | client→server | `{ targetUserId, offer/answer, callId }` |
| `webrtc:ice-candidate` | client→server | `{ targetUserId, candidate, callId }` |
