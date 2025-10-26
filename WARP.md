# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Commands

- Install dependencies (backend service):
  - cd backend && npm install
- Run in development (TypeScript, watch mode):
  - cd backend && npm run dev
- Build (typecheck + emit to dist/):
  - cd backend && npm run build
- Run built server:
  - cd backend && npm start
- Lint: not configured
- Tests: not configured

Environment
- PORT defaults to 3000; override with PORT=xxxx when running.

## High-level Architecture

This repo implements the “Gateway” backend for a Magento 2 → POS realtime workflow.
- Magento 2 emits order events to the Gateway via webhook; Gateway validates, updates internal state, and broadcasts to POS via WebSocket.
- POS (headless cashier UI) subscribes to Gateway WebSocket for actionable popups and sends decisions/status updates back over HTTP.
- Gateway mirrors status changes back to Magento 2 (notifications, order comments/status).
- Current implementation uses in-memory WebSocket connections; docs outline Redis Pub/Sub for horizontal scale.

Key flows (see docs/architecture.md and README.md)
1) Order placed: Magento → POST /webhooks/magento/order → Gateway broadcasts {type: order_event, status: placed} to POS.
2) Accept/Reject: POS → POST /pos/orders/:orderId/decision → Gateway broadcasts accepted|rejected and updates Magento.
3) Status transitions: POS → POST /orders/:orderId/status with preparing | out_for_delivery | delivered → Gateway broadcasts and updates Magento.

Security/scale notes from docs
- Add POS auth (API keys/JWT) and webhook signature verification.
- Consider Redis for pub/sub fan-out; ensure webhook idempotency; map Magento ↔ internal status.

## Code Structure (big picture)

- backend/src/server.ts (Fastify + @fastify/websocket)
  - Registers WebSocket at GET /ws and tracks connections in-memory.
  - broadcast(evt) JSON-encodes order events and sends to all sockets.
  - HTTP endpoints:
    - POST /webhooks/magento/order — placeholder webhook handler; emits status: placed.
    - POST /pos/orders/:orderId/decision — accepts cashier decision; broadcasts accepted|rejected.
    - POST /orders/:orderId/status — updates status; broadcasts transitions.
  - Listens on 0.0.0.0:PORT (default 3000).
- backend/package.json scripts
  - dev: node --watch --loader ts-node/esm src/server.ts
  - build: tsc -p tsconfig.json
  - start: node dist/server.js (requires prior build)
- backend/tsconfig.json
  - ES2022 modules, bundler resolution, outDir dist, strict TS settings.

## Development Tips (repo-specific)

- Start with npm run dev in backend and connect a WebSocket client to ws://localhost:3000/ws to observe broadcasts.
- Trigger a demo event by POSTing to http://localhost:3000/webhooks/magento/order (handler currently emits a hardcoded demo order).