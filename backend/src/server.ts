import Fastify from 'fastify';
import websocket from '@fastify/websocket';

type OrderStatus = 'placed' | 'accepted' | 'rejected' | 'preparing' | 'out_for_delivery' | 'delivered';

interface OrderEvent {
  orderId: string;
  status: OrderStatus;
  payload?: Record<string, unknown>;
}

const fastify = Fastify({ logger: true });
await fastify.register(websocket);

// In-memory subscribers (replace with Redis for scale)
const sockets = new Set<{ send: (data: string) => void }>();

fastify.get('/ws', { websocket: true }, (connection /*, req*/) => {
  sockets.add(connection.socket);
  connection.socket.on('close', () => sockets.delete(connection.socket));
});

function broadcast(evt: OrderEvent) {
  const data = JSON.stringify({ type: 'order_event', ...evt });
  for (const s of sockets) {
    try { s.send(data); } catch {}
  }
}

// Magento → Gateway webhook placeholder
fastify.post('/webhooks/magento/order', async (req, reply) => {
  // TODO: verify signature/auth, parse payload to determine orderId and initial status
  const evt: OrderEvent = { orderId: 'demo-123', status: 'placed' };
  broadcast(evt);
  return reply.code(202).send({ ok: true });
});

// POS → Gateway actions (accept/reject, transitions)
fastify.post('/pos/orders/:orderId/decision', async (req, reply) => {
  const { orderId } = req.params as { orderId: string };
  // TODO: validate body: { decision: 'accept' | 'reject' }
  broadcast({ orderId, status: 'accepted' });
  // TODO: notify Magento 2 of accepted/rejected
  return reply.send({ ok: true });
});

fastify.post('/orders/:orderId/status', async (req, reply) => {
  const { orderId } = req.params as { orderId: string };
  // TODO: validate body: { status: OrderStatus }
  broadcast({ orderId, status: 'preparing' });
  // TODO: sync status back to Magento 2
  return reply.send({ ok: true });
});

const port = Number(process.env.PORT || 3000);
fastify.listen({ port, host: '0.0.0.0' }).catch((err) => {
  fastify.log.error(err);
  process.exit(1);
});
