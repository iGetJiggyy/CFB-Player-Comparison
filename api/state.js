const { Redis } = require('@upstash/redis');

// Vercel's Upstash integration auto-injects KV_REST_API_URL / KV_REST_API_TOKEN.
// If you set up Upstash manually instead, it'll give you UPSTASH_REDIS_REST_URL / _TOKEN.
const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

const STATE_KEY = 'cut27-compare-state';

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const state = await redis.get(STATE_KEY);
      res.status(200).json(state || null);
      return;
    }

    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (e) { body = null; }
      }
      if (!body) {
        res.status(400).json({ error: 'Invalid body' });
        return;
      }
      await redis.set(STATE_KEY, body);
      res.status(200).json({ ok: true });
      return;
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    res.status(500).json({ error: 'Storage not configured yet', detail: String(err && err.message || err) });
  }
};
