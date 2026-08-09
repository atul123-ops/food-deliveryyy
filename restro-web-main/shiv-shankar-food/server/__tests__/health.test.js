const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('Health Check API', () => {
  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('GET /api/health', () => {
    it('should return 200 and health status', async () => {
      const res = await request(app)
        .get('/api/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(res.body).toHaveProperty('status');
      expect(res.body).toHaveProperty('service', 'Shiv Shankar Chinese Food API');
      expect(res.body).toHaveProperty('version', '1.0.0');
      expect(res.body).toHaveProperty('checks');
      expect(res.body.checks).toHaveProperty('mongodb');
    });

    it('should include MongoDB health check', async () => {
      const res = await request(app).get('/api/health');
      
      expect(res.body.checks.mongodb).toHaveProperty('status');
      expect(['healthy', 'unhealthy']).toContain(res.body.checks.mongodb.status);
    });

    it('should include memory usage', async () => {
      const res = await request(app).get('/api/health');
      
      expect(res.body.checks.memory).toHaveProperty('status');
      expect(res.body.checks.memory).toHaveProperty('heapUsed');
      expect(res.body.checks.memory).toHaveProperty('heapTotal');
    });

    it('should include uptime', async () => {
      const res = await request(app).get('/api/health');
      
      expect(res.body).toHaveProperty('uptime');
      expect(typeof res.body.uptime).toBe('number');
      expect(res.body.uptime).toBeGreaterThan(0);
    });
  });
});
