# Architecture

## Components
- Magento 2: Emits order events (placed, status changes) via webhook/observer to Gateway.
- Gateway (Backend): Validates events, manages order state, broadcasts to POS via WebSocket, and syncs status back to Magento 2.
- POS Client (Headless Cashier UI): Connects to Gateway via `/ws`, shows actionable popups, posts decisions and status transitions.
- Notification Bridge: Uses Magento 2 REST (or custom module) to notify customers (order comments, emails, push).

## Realtime Flows
1) Order placed
   - Magento → POST /webhooks/magento/order
   - Gateway validates and broadcasts `{type: order_event, status: placed}` → POS popup appears
2) Accept/Reject
   - POS → POST /pos/orders/:orderId/decision {accept|reject}
   - Gateway broadcasts `{status: accepted|rejected}` and updates Magento (customer notified)
3) Preparation
   - POS → POST /orders/:orderId/status {preparing}
   - Gateway broadcasts and updates Magento
4) Out for delivery
   - POS → POST /orders/:orderId/status {out_for_delivery}
   - Gateway broadcasts and updates Magento
5) Delivered
   - POS → POST /orders/:orderId/status {delivered}
   - Gateway broadcasts and updates Magento

## Notes
- Add auth (POS API keys/JWT) and webhook signature verification.
- Consider Redis for pub/sub and horizontal scale of WebSocket nodes.
- Idempotency keys for webhook handling.
- Map Magento statuses to internal lifecycle.
