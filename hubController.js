const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

/**
 * GET /api/v1/hubs
 * Public endpoint with 60s node-cache caching and X-Cache MISS/HIT headers.
 */
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ success: true, hubs: cachedHubs });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to toggle hub operational status and invalidate cache.
 */
const toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found.' });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({ success: true, hub });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getHubs, toggleHub };
