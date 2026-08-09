# ⚡ Quick Start — Level 4 Upgrade

## 🎯 Goal
Get CI/CD + Monitoring + Testing running in **under 2 hours**.

---

## ✅ Step 1: Install Dependencies (10 minutes)

### Backend
```bash
cd server
npm install winston @sentry/node @sentry/profiling-node
npm install --save-dev jest supertest @types/jest
```

### Frontend
```bash
cd ..
npm install @sentry/react
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
npm install --save-dev @playwright/test
npx playwright install chromium
```

---

## ✅ Step 2: Get Sentry DSN (5 minutes)

1. Go to [sentry.io](https://sentry.io) → Sign up (free)
2. Create project → **Node.js** (backend)
3. Copy DSN → looks like `https://abc123@o123.ingest.sentry.io/456`
4. Create another project → **React** (frontend)
5. Copy DSN

---

## ✅ Step 3: Add Environment Variables (5 minutes)

### Backend `.env`
```env
SENTRY_DSN=https://...@sentry.io/...
LOG_LEVEL=info
```

### Frontend `.env`
```env
VITE_SENTRY_DSN=https://...@sentry.io/...
```

### Vercel Dashboard
Settings → Environment Variables → Add:
```
VITE_SENTRY_DSN=https://...@sentry.io/...
```

### Railway Dashboard
Variables → Add:
```
SENTRY_DSN=https://...@sentry.io/...
LOG_LEVEL=info
```

---

## ✅ Step 4: Update server.js (10 minutes)

**Add at the very top** (before any other imports):

```javascript
// ─── Sentry (must be first) ───────────────────────────────────────────────────
const { initSentry, Sentry } = require('./config/sentry');
```

**After `const app = express();`:**

```javascript
initSentry(app);

// Sentry request handler (must be first middleware)
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.tracingHandler());
```

**After body parsing, before routes:**

```javascript
const traceIdMiddleware = require('./middleware/traceId');
const requestLogger = require('./middleware/requestLogger');
const logger = require('./config/logger');

app.use(traceIdMiddleware);
app.use(requestLogger);
```

**Before the error handler (near the end):**

```javascript
// ─── Sentry Error Handler (must be before errorHandler) ──────────────────────
app.use(Sentry.Handlers.errorHandler());
```

**Replace console.log/error:**

Find and replace:
- `console.log(` → `logger.info(`
- `console.error(` → `logger.error(`
- `console.warn(` → `logger.warn(`

---

## ✅ Step 5: Update Frontend main.jsx (2 minutes)

**Add at the very top** of `src/main.jsx`:

```javascript
import { initSentry } from './utils/sentry';

// Initialize Sentry before React
initSentry();
```

---

## ✅ Step 6: Add Test Scripts (5 minutes)

### Backend `server/package.json`
Add to `"scripts"`:
```json
{
  "test": "jest --coverage",
  "test:watch": "jest --watch"
}
```

### Frontend `package.json`
Add to `"scripts"`:
```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test",
  "test:e2e:ui": "playwright test --ui"
}
```

---

## ✅ Step 7: Create Test Configs (5 minutes)

### Backend `server/jest.config.js`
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

### Frontend `vitest.config.js`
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

### E2E `playwright.config.js`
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

---

## ✅ Step 8: Test Locally (10 minutes)

### Test Backend
```bash
cd server
npm run dev
```

Visit: http://localhost:5000/api/health

Should see:
```json
{
  "status": "ok",
  "checks": {
    "mongodb": { "status": "healthy" },
    "memory": { "status": "healthy" }
  }
}
```

### Test Frontend
```bash
cd ..
npm run dev
```

Open browser console → should see:
```
[Sentry] Initialized for development environment
```

### Run Tests
```bash
# Backend tests
cd server
npm test

# Frontend tests
cd ..
npm test

# E2E tests (requires both servers running)
npm run test:e2e
```

---

## ✅ Step 9: Setup GitHub Actions (15 minutes)

### Get Vercel Tokens
1. Go to [vercel.com/account/tokens](https://vercel.com/account/tokens)
2. Create token → Copy

### Get Vercel IDs
```bash
cat .vercel/project.json
```

Copy `orgId` and `projectId`.

### Get Railway Token
1. Go to [railway.app/account/tokens](https://railway.app/account/tokens)
2. Create token → Copy

### Add GitHub Secrets
Go to: `GitHub Repo → Settings → Secrets and variables → Actions`

Click **New repository secret** for each:

```
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=shiv-shankar-food.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=shiv-shankar-food
VITE_FIREBASE_STORAGE_BUCKET=shiv-shankar-food.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=597796297926
VITE_FIREBASE_APP_ID=1:597796297926:web:...
VITE_PAYPAL_CLIENT_ID=EFKL7Xnw...
VITE_API_URL=https://your-backend.railway.app
VITE_SENTRY_DSN=https://...@sentry.io/...

VERCEL_TOKEN=<from step above>
VERCEL_ORG_ID=<from .vercel/project.json>
VERCEL_PROJECT_ID=<from .vercel/project.json>

RAILWAY_TOKEN=<from step above>
RAILWAY_SERVICE_NAME=shiv-shankar-backend
```

---

## ✅ Step 10: Deploy (5 minutes)

```bash
git add .
git commit -m "feat: add CI/CD, monitoring, and testing"
git push origin main
```

### Check CI/CD
Go to: `GitHub Repo → Actions`

All workflows should pass ✅

### Check Sentry
Go to: [sentry.io](https://sentry.io) → Your projects

Should see:
- Backend project: Connected
- Frontend project: Connected

### Check Deployment
- Frontend: https://shiv-shankar-food.vercel.app
- Backend: https://your-backend.railway.app/api/health

---

## ✅ Step 11: Trigger Test Error (2 minutes)

### Backend
```bash
curl https://your-backend.railway.app/api/nonexistent
```

Check Sentry → Backend project → Should see 404 error

### Frontend
Open browser console:
```javascript
throw new Error('Test Sentry error');
```

Check Sentry → Frontend project → Should see error with session replay

---

## 🎉 Done!

You now have:
- ✅ Automated CI/CD
- ✅ Error tracking with Sentry
- ✅ Structured logging with Winston
- ✅ Request tracing
- ✅ Comprehensive health checks
- ✅ 64 automated tests

**Total time:** ~1.5 hours

---

## 📊 Verify Everything Works

### Checklist
- [ ] Backend health check returns 200
- [ ] Frontend loads without errors
- [ ] Sentry shows connected projects
- [ ] GitHub Actions workflows pass
- [ ] Tests run locally
- [ ] Logs show trace IDs
- [ ] Test error appears in Sentry

---

## 🚀 Next Steps

1. **This Week:** Monitor Sentry for real errors
2. **Next Week:** Implement Phase 2 (Security + Redis + Docker)
3. **Optional:** Add performance optimizations and analytics

See **IMPLEMENTATION_GUIDE.md** for Phase 2 details.

---

## 🆘 Troubleshooting

### Sentry not showing errors
- Check DSN is correct in `.env`
- Restart servers after adding DSN
- Check browser console for Sentry init message

### Tests failing
- Ensure MongoDB is running locally
- Check test database connection string
- Run `npm install` in both frontend and server

### GitHub Actions failing
- Check all secrets are added correctly
- Verify Vercel/Railway tokens are valid
- Check workflow logs for specific errors

### Health check failing
- Ensure MongoDB is connected
- Check `MONGODB_URI` in environment
- Verify server is running on correct port

---

## 📚 Documentation

- **UPGRADE_ANALYSIS.md** — Why and what
- **IMPLEMENTATION_GUIDE.md** — Detailed setup
- **UPGRADE_SUMMARY.md** — Status and next steps
- **QUICK_START.md** — This file

---

Ready to scale! 🚀
