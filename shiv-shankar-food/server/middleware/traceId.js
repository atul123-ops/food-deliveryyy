const crypto = require('crypto');

/**
 * Middleware to add a unique trace ID to each request.
 * Trace ID is used for correlating logs across services.
 */
const traceIdMiddleware = (req, res, next) => {
  // Use existing trace ID from header (for distributed tracing)
  // or generate a new one
  const traceId = req.headers['x-trace-id'] || crypto.randomBytes(8).toString('hex');
  
  // Attach to request object
  req.traceId = traceId;
  
  // Add to response headers for client-side debugging
  res.setHeader('X-Trace-ID', traceId);
  
  // Add to logger context (if using Winston)
  if (req.log) {
    req.log = req.log.child({ traceId });
  }
  
  next();
};

module.exports = traceIdMiddleware;
