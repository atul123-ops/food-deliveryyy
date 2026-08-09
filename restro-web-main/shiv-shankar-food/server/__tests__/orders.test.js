const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Order = require('../models/Order');

describe('Orders API', () => {
  beforeEach(async () => {
    // Clear orders collection before each test
    await Order.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/orders', () => {
    const validOrder = {
      orderId: `SSF-TEST-${Date.now()}`,
      userId: 'test-user-123',
      customerName: 'Test User',
      customerEmail: 'test@example.com',
      customerPhone: '1234567890',
      items: [
        { id: '1', name: 'Test Item', price: 100, quantity: 2, isVeg: true },
      ],
      subtotal: 200,
      gst: 10,
      deliveryFee: 40,
      discount: 0,
      grandTotal: 250,
      orderType: 'delivery',
      deliveryAddress: {
        line1: '123 Test St',
        city: 'Pune',
        pincode: '411057',
      },
      paymentMethod: 'paypal',
    };

    it('should create a new order with valid data', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send(validOrder)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('order');
      expect(res.body.order).toHaveProperty('orderId', validOrder.orderId);
      expect(res.body.order).toHaveProperty('status', 'placed');
    });

    it('should reject duplicate orders', async () => {
      // Create first order
      await request(app).post('/api/orders').send(validOrder).expect(201);

      // Try to create duplicate
      const res = await request(app)
        .post('/api/orders')
        .send(validOrder)
        .expect(409);

      expect(res.body).toHaveProperty('success', false);
      expect(res.body.message).toContain('already exists');
    });

    it('should reject order with missing required fields', async () => {
      const invalidOrder = { ...validOrder };
      delete invalidOrder.customerEmail;

      const res = await request(app)
        .post('/api/orders')
        .send(invalidOrder)
        .expect(500); // Mongoose validation error

      expect(res.body).toHaveProperty('success', false);
    });

    it('should reject order with empty items array', async () => {
      const invalidOrder = { ...validOrder, items: [] };

      const res = await request(app)
        .post('/api/orders')
        .send(invalidOrder)
        .expect(500);

      expect(res.body).toHaveProperty('success', false);
    });

    it('should reject order with invalid email', async () => {
      const invalidOrder = { ...validOrder, customerEmail: 'not-an-email' };

      const res = await request(app)
        .post('/api/orders')
        .send(invalidOrder)
        .expect(500);

      expect(res.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/orders/:userId', () => {
    beforeEach(async () => {
      // Create test orders
      await Order.create([
        {
          orderId: 'SSF-TEST-1',
          userId: 'user-123',
          customerName: 'User 1',
          customerEmail: 'user1@example.com',
          items: [{ id: '1', name: 'Item 1', price: 100, quantity: 1 }],
          subtotal: 100,
          gst: 5,
          deliveryFee: 0,
          grandTotal: 105,
        },
        {
          orderId: 'SSF-TEST-2',
          userId: 'user-123',
          customerName: 'User 1',
          customerEmail: 'user1@example.com',
          items: [{ id: '2', name: 'Item 2', price: 200, quantity: 1 }],
          subtotal: 200,
          gst: 10,
          deliveryFee: 40,
          grandTotal: 250,
        },
      ]);
    });

    it('should return all orders for a user', async () => {
      const res = await request(app)
        .get('/api/orders/user-123')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('count', 2);
      expect(res.body.orders).toHaveLength(2);
    });

    it('should return empty array for user with no orders', async () => {
      const res = await request(app)
        .get('/api/orders/user-999')
        .expect(200);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('count', 0);
      expect(res.body.orders).toHaveLength(0);
    });

    it('should return orders sorted by creation date (newest first)', async () => {
      const res = await request(app).get('/api/orders/user-123');

      expect(res.body.orders[0].orderId).toBe('SSF-TEST-2');
      expect(res.body.orders[1].orderId).toBe('SSF-TEST-1');
    });
  });

  describe('PATCH /api/orders/:orderId/status', () => {
    beforeEach(async () => {
      await Order.create({
        orderId: 'SSF-TEST-STATUS',
        userId: 'user-123',
        customerName: 'Test User',
        customerEmail: 'test@example.com',
        items: [{ id: '1', name: 'Item', price: 100, quantity: 1 }],
        subtotal: 100,
        gst: 5,
        deliveryFee: 0,
        grandTotal: 105,
        status: 'placed',
      });
    });

    it('should update order status', async () => {
      const res = await request(app)
        .patch('/api/orders/SSF-TEST-STATUS/status')
        .send({ status: 'preparing' })
        .expect(200);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body.order).toHaveProperty('status', 'preparing');
    });

    it('should reject invalid status', async () => {
      const res = await request(app)
        .patch('/api/orders/SSF-TEST-STATUS/status')
        .send({ status: 'invalid-status' })
        .expect(400);

      expect(res.body).toHaveProperty('success', false);
      expect(res.body.message).toContain('Invalid status');
    });

    it('should return 404 for non-existent order', async () => {
      const res = await request(app)
        .patch('/api/orders/SSF-NONEXISTENT/status')
        .send({ status: 'preparing' })
        .expect(404);

      expect(res.body).toHaveProperty('success', false);
      expect(res.body.message).toContain('not found');
    });
  });
});
