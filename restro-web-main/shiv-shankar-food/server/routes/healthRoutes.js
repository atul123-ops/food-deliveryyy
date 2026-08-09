const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const logger = require('../config/logger');

/**
 * GET /api/health
 * Comprehensive health check with dependency status.
 */
router.get('/', async (req, res) => {
  const checks = {
    service: 'Shiv Shankar Chinese Food API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
    status: 'ok',
    checks: {},
  };

  // MongoDB health check
  try {
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';
    checks.checks.mongodb = {
      status: dbState === 1 ? 'healthy' : 'unhealthy',
      state: dbStatus,
      responseTime: null,
    };

    // Ping MongoDB to check latency
    if (dbState === 1) {
      const start = Date.now();
      await mongoose.connection.db.admin().ping();
      checks.checks.mongodb.responseTime = `${Date.now() - start}ms`;
    }
  } catch (err) {
    checks.checks.mongodb = { status: 'unhealthy', error: err.message };
    checks.status = 'degraded';
    logger.error('MongoDB health check failed', { error: err.message, traceId: req.traceId });
  }

  // Redis health check (if configured)
  if (global.redisClient) {
    try {
      const start = Date.now();
      await global.redisClient.ping();
      checks.checks.redis = {
        status: 'healthy',
        responseTime: `${Date.now() - start}ms`,
      };
    } catch (err) {
      checks.checks.redis = { status: 'unhealthy', error: err.message };
      checks.status = 'degraded';
      logger.error('Redis health check failed', { error: err.message, traceId: req.traceId });
    }
  }

  // Memory usage
  const memUsage = process.memoryUsage();
  checks.checks.memory = {
    status: memUsage.heapUsed / memUsage.heapTotal < 0.9 ? 'healthy' : 'warning',
    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
    rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
  };

  // Overall status
  const unhealthyChecks = Object.values(checks.checks).filter(c => c.status === 'unhealthy');
  if (unhealthyChecks.length > 0) {
    checks.status = 'unhealthy';
  }

  const statusCode = checks.status === 'ok' ? 200 : checks.status === 'degraded' ? 200 : 503;
  res.status(statusCode).json(checks);
});

module.exports = router;
