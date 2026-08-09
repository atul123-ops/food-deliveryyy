# 🚀 Level 4 Upgrade Implementation Guide
## Step-by-Step Instructions

---

## Phase 1: CI/CD + Monitoring + Testing (Week 1)

### 1.1 GitHub Actions Setup

**Files Created:**
- `.github/workflows/frontend.yml`
- `.github/workflows/backend.yml`
- `.github/workflows/pr-checks.yml`

**Required GitHub Secrets:**

Navigate to: `Settings → Secrets and variables → Actions → New repository secret`

#### Frontend Secrets:
```
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=shiv-shankar-food.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=shiv-shankar-food
VITE_FIREBASE_STORAGE_BUCKET=shiv-shankar-food.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=597796297926
VITE_FIREBASE_APP_ID=1:597796297926:web:...
VITE_PAYPAL_CLIENT_ID=EFKL7Xnw...
VITE_API_URL=https://your-backend.railway.app

VERCEL_TOKEN=<get from vercel.com/account/tokens>
VERCEL_ORG_ID=<from .vercel/project.json>
VERCEL_PROJECT_ID=<from .vercel/project.json>
```

#### Backend Secrets:
```
RAILWAY_TOKEN=<get from railway.app/account/tokens>
RAILWAY_SERVICE_NAME=shiv-shankar-backend
```

**Test CI/CD:**
```bash
git add .github/
git commit -m "feat: add CI/CD pipelines"
git push origin main
```

Check: `Actions` tab in GitHub — all workflows should pass ✅

---

### 1.2 Monitoring & Observability

#### Step 1: Install Dependencies

**Backend:**
```bash
cd server
npm install winston @sentry/node @sentry/profiling-node
```

**Frontend:**
```bash
cd ..
npm install @sentry/react
```

#### Step 2: Get Sentry DSN

1. Go to [sentry.io](https://sentry.io) → Create account (free tier)
2. Create project → Select **Node.js** (backend) and **React** (frontend)
3. Copy DSN from project settings

#### Step 3: Add Environment Variables

**Backend `.env`:**
```env
SENTRY_DSN=https://...@sentry.io/...
LOG_LEVEL=info
```

**Frontend `.env`:**
```env
VITE_SENTRY_DSN=https://...@sentry.io/...
```

**Vercel Dashboard:**
- Add `VITE_SENTRY_DSN` to environment variables

**Railway Dashboard:**
- Add `SENTRY_DSN` and `LOG_LEVEL` to environment variables

#### Step 4: Update server.js

Add at the **very top** of `server/server.js` (before any other imports):

```javascript
// ─── Sentry (must be first) ───────────────────────────────────────────────────
const { initSentry, Sentry } = require('./config/sentry');
const app = express();
initSentry(app);

// Sentry request handler (must be first middleware)
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.tracingHandler());
```

Add **before** the error handler (near the end):

```javascript
// ─── Sentry Error Handler (must be before errorHandler) ──────────────────────
app.use(Sentry.Handlers.errorHandler());
```

Add trace ID and request logger:

```javascript
const traceIdMiddleware = require('./middleware/traceId');
const requestLogger = require('./middleware/requestLogger');
const logger = require('./config/logger');

// After body parsing, before routes:
app.use(traceIdMiddleware);
app.use(requestLogger);
```

Replace all `console.log` with `logger.info`, `console.error` with `logger.error`.

#### Step 5: Update Frontend main.jsx

Add at the **very top** of `src/main.jsx`:

```javascript
import { initSentry } from './utils/sentry';

// Initialize Sentry before React
initSentry();
```

#### Step 6: Test Monitoring

**Backend:**
```bash
cd server
npm run dev
# Visit http://localhost:5000/api/health
# Should see comprehensive health check with MongoDB status
```

**Trigger test error:**
```bash
curl http://localhost:5000/api/test-error
```

Check Sentry dashboard — error should appear within 30 seconds.

**Frontend:**
```bash
npm run dev
# Open browser console — should see "[Sentry] Initialized"
```

Trigger test error in browser console:
```javascript
throw new Error('Test Sentry error');
```

Check Sentry dashboard — error should appear with session replay.

---

### 1.3 Automated Testing

#### Step 1: Install Test Dependencies

**Backend:**
```bash
cd server
npm install --save-dev jest supertest @types/jest
```

**Frontend:**
```bash
cd ..
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

**E2E:**
```bash
npm install --save-dev @playwright/test
npx playwright install
```

#### Step 2: Create Test Configs

**Backend `server/jest.config.js`:**
```javascript
module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'controllers/**/*.js',
    'models/**/*.js',
    'middleware/**/*.js',
    'services/**/*.js',
  ],
  testMatch: ['**/__tests__/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/__tests__/setup.js'],
};
```

**Frontend `vitest.config.js`:**
```javascript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/__tests__/setup.js',
  },
});
```

**E2E `playwright.config.js`:**
```javascript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
```

#### Step 3: Add Test Scripts

**Backend `server/package.json`:**
```json
{
  "scripts": {
    "test": "jest --coverage",
    "test:watch": "jest --watch"
  }
}
```

**Frontend `package.json`:**
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

#### Step 4: Create Sample Tests

I'll create these in the next message to keep this guide focused.

---

## Phase 2: Security + Redis + Docker (Week 2)

### 2.1 Security Hardening

#### Install Dependencies:
```bash
cd server
npm install express-mongo-sanitize xss-clean hpp rate-limit-redis ioredis
```

#### Update server.js:

```javascript
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

// After body parsing:
app.use(mongoSanitize()); // Prevent NoSQL injection
app.use(xss()); // Sanitize user input
app.use(hpp()); // Prevent HTTP parameter pollution
```

#### Update Helmet CSP:

```javascript
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://www.paypal.com', 'https://www.google.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
      connectSrc: ["'self'", process.env.FRONTEND_URL, 'https://api.sentry.io'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      frameSrc: ["'self'", 'https://www.paypal.com', 'https://www.google.com'],
    },
  },
}));
```

#### Lock CORS:

```javascript
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'https://shiv-shankar-food.vercel.app',
  // Remove localhost in production
  ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:5173', 'http://localhost:3000'] : []),
];
```

---

### 2.2 Redis + BullMQ

#### Get Free Redis Instance:

**Option 1: Upstash (Recommended)**
1. Go to [upstash.com](https://upstash.com) → Create account
2. Create Redis database → Copy connection URL
3. Free tier: 10k commands/day

**Option 2: Redis Cloud**
1. Go to [redis.com/try-free](https://redis.com/try-free)
2. Create database → Copy connection URL
3. Free tier: 30MB storage

#### Install Dependencies:
```bash
cd server
npm install ioredis bullmq
```

#### Create Redis Config:

**`server/config/redis.js`:**
```javascript
const Redis = require('ioredis');
const logger = require('./logger');

const redisUrl = process.env.REDIS_URL;

if (!redisUrl || redisUrl === 'your_redis_url') {
  logger.warn('[Redis] Not configured — caching and queues disabled');
  module.exports = { redisClient: null, isRedisEnabled: false };
} else {
  const redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  redisClient.on('connect', () => logger.info('[Redis] Connected'));
  redisClient.on('error', (err) => logger.error('[Redis] Error:', err.message));

  // Make available globally for health checks
  global.redisClient = redisClient;

  module.exports = { redisClient, isRedisEnabled: true };
}
```

#### Create Email Queue:

**`server/queues/emailQueue.js`:**
```javascript
const { Queue, Worker } = require('bullmq');
const { redisClient, isRedisEnabled } = require('../config/redis');
const { sendOrderConfirmationEmail } = require('../services/emailService');
const logger = require('../config/logger');

if (!isRedisEnabled) {
  logger.warn('[EmailQueue] Redis not configured — emails will be sent synchronously');
  module.exports = { addEmailJob: null };
} else {
  const emailQueue = new Queue('emails', { connection: redisClient });

  // Worker to process email jobs
  const emailWorker = new Worker('emails', async (job) => {
    const { type, data } = job.data;
    
    logger.info(`[EmailQueue] Processing ${type} email`, { orderId: data.orderId });
    
    switch (type) {
      case 'order-confirmation':
        await sendOrderConfirmationEmail(data);
        break;
      default:
        logger.warn(`[EmailQueue] Unknown email type: ${type}`);
    }
  }, { connection: redisClient });

  emailWorker.on('completed', (job) => {
    logger.info(`[EmailQueue] Job ${job.id} completed`);
  });

  emailWorker.on('failed', (job, err) => {
    logger.error(`[EmailQueue] Job ${job.id} failed:`, err.message);
  });

  const addEmailJob = async (type, data) => {
    await emailQueue.add(type, { type, data }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  };

  module.exports = { addEmailJob, emailQueue };
}
```

#### Update Order Controller:

Replace synchronous email with queue:

```javascript
const { addEmailJob } = require('../queues/emailQueue');

// In createOrder function:
if (addEmailJob) {
  await addEmailJob('order-confirmation', order);
} else {
  // Fallback to synchronous
  sendOrderConfirmationEmail(order).catch(err => {
    logger.error('[EMAIL] Failed:', err.message);
  });
}
```

---

### 2.3 Dockerization

**`shiv-shankar-food/Dockerfile` (Frontend):**
```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**`shiv-shankar-food/nginx.conf`:**
```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

**`server/Dockerfile` (Backend):**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

**`docker-compose.yml` (Full Stack):**
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    environment:
      MONGO_INITDB_DATABASE: shiv-shankar-food

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data

  backend:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/shiv-shankar-food
      - REDIS_URL=redis://redis:6379
      - NODE_ENV=development
    depends_on:
      - mongodb
      - redis
    volumes:
      - ./server:/app
      - /app/node_modules

  frontend:
    build: .
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongo-data:
  redis-data:
```

**Run locally:**
```bash
docker-compose up --build
```

---

## Environment Variables Reference

### Backend (server/.env)
```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://...

# Redis
REDIS_URL=redis://...

# CORS
FRONTEND_URL=https://shiv-shankar-food.vercel.app

# Email
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=16-char-password

# Grok AI
GROK_API_KEY=xai-...
GROK_API_URL=https://api.x.ai/v1

# Monitoring
SENTRY_DSN=https://...@sentry.io/...
LOG_LEVEL=info
```

### Frontend (.env + Vercel)
```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=shiv-shankar-food.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=shiv-shankar-food
VITE_FIREBASE_STORAGE_BUCKET=shiv-shankar-food.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=597796297926
VITE_FIREBASE_APP_ID=1:597796297926:web:...
VITE_PAYPAL_CLIENT_ID=EFKL7Xnw...
VITE_API_URL=https://your-backend.railway.app
VITE_SENTRY_DSN=https://...@sentry.io/...
```

---

## Deployment Checklist

### Before First Deploy:
- [ ] All environment variables set in Vercel dashboard
- [ ] All environment variables set in Railway dashboard
- [ ] MongoDB Atlas cluster created and connection string added
- [ ] Redis instance created (Upstash/Redis Cloud)
- [ ] Sentry projects created (frontend + backend)
- [ ] GitHub secrets added for CI/CD
- [ ] Firebase security rules deployed
- [ ] PayPal switched to live credentials (if production)

### After Deploy:
- [ ] Visit `/api/health` — all checks should be green
- [ ] Check Sentry dashboard — no errors
- [ ] Test order flow end-to-end
- [ ] Verify emails are being sent
- [ ] Check GitHub Actions — all workflows passing
- [ ] Monitor logs in Railway/Vercel dashboard

---

## Monitoring Dashboard URLs

- **Frontend Errors:** https://sentry.io/organizations/.../projects/shiv-shankar-frontend
- **Backend Errors:** https://sentry.io/organizations/.../projects/shiv-shankar-backend
- **Uptime:** https://uptimerobot.com (add `/api/health` endpoint)
- **CI/CD:** https://github.com/YOUR_USERNAME/shiv-shankar-food/actions
- **Vercel:** https://vercel.com/YOUR_USERNAME/shiv-shankar-food
- **Railway:** https://railway.app/project/YOUR_PROJECT

---

## Next Steps

1. ✅ Complete Phase 1 (CI/CD + Monitoring + Testing)
2. ✅ Complete Phase 2 (Security + Redis + Docker)
3. ⚠️ Optional: Add analytics dashboard
4. ⚠️ Optional: Performance optimization (lazy loading, indexes)
5. ⚠️ Optional: Complete documentation

**Estimated Total Time:** 20-25 hours over 2 weeks

Ready to deploy! 🚀
