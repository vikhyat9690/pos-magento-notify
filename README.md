# Magento 2 POS Realtime

A system that notifies a headless POS cashier when a Magento 2 customer places an order, allowing the cashier to accept/reject and push real-time status updates to the customer: accepted → preparing (flame burning) → out for delivery → delivered.

## Goals
- Real-time cashier popups for new orders.
- Accept/Reject workflow with customer notification on decision.
- Live status tracking across the full order lifecycle.
- Magento 2 integration via webhooks/REST and secure callbacks.

## High-level Architecture
- Backend (Gateway): Receives Magento 2 order events (webhook/observer), manages order state, and pushes to POS clients via WebSocket.
- POS Client (Headless): Subscribes to WebSocket events, presents actionable popups, and sends decisions back to backend.
- Notification Bridge: Relays status changes back to Magento 2 (customer notifications, order comments/status).
- Optional: Redis Pub/Sub for scaling WebSocket fan-out.

## Order Lifecycle
1. placed → 2. accepted/rejected → 3. preparing → 4. out_for_delivery → 5. delivered

## Next Steps
- Scaffold backend service (HTTP + WebSocket, TypeScript).
- Define secure webhook endpoint for Magento 2.
- Implement status transitions and POS command channel.
- Add POS client (web app) to consume events.
