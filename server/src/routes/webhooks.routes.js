import { Router } from 'express';
import { env } from '../config/env.js';
import { applyProviderStatus } from '../services/notify/index.js';
import { twilioProvider } from '../services/notify/whatsapp/twilio.js';
import { metaProvider } from '../services/notify/whatsapp/meta.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Delivery receipts. These are the only code paths that may set "delivered".
const router = Router();

router.post(
  '/twilio/status',
  asyncHandler(async (req, res) => {
    if (!twilioProvider.verifySignature(req)) return res.status(403).end();
    await applyProviderStatus('twilio', twilioProvider.parseStatus(req.body));
    res.status(204).end();
  }),
);

// Meta subscription handshake
router.get('/meta', (req, res) => {
  const ok =
    req.query['hub.mode'] === 'subscribe' &&
    env.META_WA_VERIFY_TOKEN &&
    req.query['hub.verify_token'] === env.META_WA_VERIFY_TOKEN;
  if (!ok) return res.status(403).end();
  res.type('text/plain').send(String(req.query['hub.challenge'] ?? ''));
});

router.post(
  '/meta',
  asyncHandler(async (req, res) => {
    if (!metaProvider.verifySignature(req)) return res.status(403).end();
    for (const s of metaProvider.parseStatuses(req.body)) {
      await applyProviderStatus('meta', s);
    }
    res.status(200).end(); // Meta retries on non-2xx
  }),
);

export default router;
