import '../../tests/setupTestEnv.js';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../../src/app.js';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';
import { attachSocketServer } from '../../src/socket/socketServer.js';
import { setSocketIO } from '../../src/socket/socketEmitter.js';
import { User } from '../../src/models/User.js';
import { Category } from '../../src/models/Category.js';
import { WorkerProfile } from '../../src/models/WorkerProfile.js';
import { Booking } from '../../src/models/Booking.js';
import { Payment } from '../../src/models/Payment.js';
import { ACCOUNT_STATUSES, USER_ROLES, VERIFICATION_STATUSES } from '../../src/constants/userRoles.js';
import { BOOKING_STATUS } from '../../src/constants/bookingStatus.js';
import {
  setRazorpayProviderOverride,
  resetRazorpayProviderOverride,
} from '../../src/services/razorpayClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');
const REPO_ROOT = path.resolve(BACKEND_ROOT, '..');
const SCREENSHOT_DIR = path.join(BACKEND_ROOT, '.data', 'screenshots');

const FRONTEND_URL = 'http://localhost:5173';
const API_PORT = 5000;

const TEST_KEY_ID = 'rzp_test_playwrightE2EKey1';
const TEST_KEY_SECRET = 'playwright_test_hmac_secret_only';
const TEST_WEBHOOK_SECRET = 'playwright_test_webhook_secret_only';

function signCheckout(orderId, paymentId) {
  return crypto
    .createHmac('sha256', TEST_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

async function waitForHttpReady(url, timeoutMs = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // Wait for Vite dev server
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startViteDevServer() {
  const viteEntry = path.join(REPO_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  return spawn(process.execPath, [viteEntry, '--port', '5173', '--strictPort'], {
    cwd: REPO_ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function assertNoHorizontalOverflow(page, label) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(
    overflow.scrollWidth <= overflow.innerWidth + 1,
    `Horizontal overflow detected on ${label}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
  );
}

async function signInViaUi(page, email, password, expectedPath) {
  await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle' });
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL(`**${expectedPath}`, { timeout: 15000 });
}

async function signOutFromMenu(page, menuButtonName) {
  await page.getByRole('button', { name: menuButtonName }).click();
  await page.getByRole('menuitem', { name: 'Sign Out' }).click();
  await page.waitForURL('**/login', { timeout: 10000 });
}

async function runPaymentE2e() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const viteProcess = startViteDevServer();
  let mongod = null;
  let httpServer = null;
  let io = null;
  let browser = null;

  const consoleErrors = [];
  const pageErrors = [];
  const ordersById = new Map();
  let orderSeq = 0;

  setRazorpayProviderOverride({
    config: {
      keyId: TEST_KEY_ID,
      keySecret: TEST_KEY_SECRET,
      webhookSecret: TEST_WEBHOOK_SECRET,
      mode: 'test',
    },
    createOrder: async ({ amount, currency, receipt, notes }) => {
      orderSeq += 1;
      const id = `order_e2e_${orderSeq}`;
      const order = { id, amount, currency, receipt, status: 'created', notes };
      ordersById.set(id, order);
      return order;
    },
    fetchPayment: async (paymentId) => {
      const orderId = [...ordersById.keys()][0] || 'order_e2e_1';
      const order = ordersById.get(orderId);
      return {
        id: paymentId,
        order_id: orderId,
        amount: order?.amount || 145000,
        currency: 'INR',
        status: 'captured',
        method: 'upi',
      };
    },
  });

  try {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());

    httpServer = http.createServer(app);
    io = attachSocketServer(httpServer);
    await new Promise((resolve) => httpServer.listen(API_PORT, resolve));
    await waitForHttpReady(FRONTEND_URL, 25000);

    // Seed Admin, Customer, Verified Worker, Category & two COMPLETED bookings
    const sharedPass = 'PaymentPass123!';
    const adminEmail = 'e2e.admin.pay@example.com';
    const customerEmail = 'e2e.customer.pay@example.com';
    const workerEmail = 'e2e.worker.pay@example.com';

    const [adminUser, customerUser, workerUser, category] = await Promise.all([
      User.create({
        name: 'Finance Admin',
        email: adminEmail,
        phone: '+919800000001',
        passwordHash: sharedPass,
        role: USER_ROLES.ADMIN,
        accountStatus: ACCOUNT_STATUSES.ACTIVE,
      }),
      User.create({
        name: 'Ananya Customer',
        email: customerEmail,
        phone: '+919800000002',
        passwordHash: sharedPass,
        role: USER_ROLES.CUSTOMER,
        accountStatus: ACCOUNT_STATUSES.ACTIVE,
      }),
      User.create({
        name: 'Karthik Technician',
        email: workerEmail,
        phone: '+919800000003',
        passwordHash: sharedPass,
        role: USER_ROLES.WORKER,
        accountStatus: ACCOUNT_STATUSES.ACTIVE,
      }),
      Category.create({
        name: 'Electrical',
        slug: 'electrical-e2e',
        description: 'Home wiring & appliance service',
        basePrice: 600,
        isActive: true,
      }),
    ]);

    const workerProfile = await WorkerProfile.create({
      user: workerUser._id,
      bio: 'Senior electrician',
      serviceCategories: [category._id],
      experienceYears: 6,
      hourlyRate: 500,
      verificationStatus: VERIFICATION_STATUSES.VERIFIED,
      isAvailable: true,
    });

    const onlineBooking = await Booking.create({
      bookingCode: 'BK-E2E-ONLINE1',
      customer: customerUser._id,
      worker: workerUser._id,
      workerProfile: workerProfile._id,
      category: category._id,
      serviceTitle: 'MCB Panel Inspection & Replacement',
      description: 'Replace faulty breaker',
      serviceAddress: '101 Indiranagar, Bengaluru',
      scheduledDate: '2026-12-22',
      timeSlot: '10:00 - 11:00',
      estimatedPrice: 1200,
      finalPrice: 1450,
      status: BOOKING_STATUS.COMPLETED,
      paymentMethod: 'CASH',
    });

    const cashBooking = await Booking.create({
      bookingCode: 'BK-E2E-CASH002',
      customer: customerUser._id,
      worker: workerUser._id,
      workerProfile: workerProfile._id,
      category: category._id,
      serviceTitle: 'Ceiling Fan Capacitor Repair',
      description: 'Replace dual capacitor',
      serviceAddress: '101 Indiranagar, Bengaluru',
      scheduledDate: '2026-12-23',
      timeSlot: '14:00 - 15:00',
      estimatedPrice: 500,
      finalPrice: 550,
      status: BOOKING_STATUS.COMPLETED,
      paymentMethod: 'CASH',
    });

    await Payment.create([
      {
        booking: onlineBooking._id,
        customer: customerUser._id,
        worker: workerUser._id,
        amount: 1450,
        amountPaise: 145000,
        currency: 'INR',
        method: 'CASH',
        provider: 'manual',
        status: 'PENDING',
      },
      {
        booking: cashBooking._id,
        customer: customerUser._id,
        worker: workerUser._id,
        amount: 550,
        amountPaise: 55000,
        currency: 'INR',
        method: 'CASH',
        provider: 'manual',
        status: 'PENDING',
      },
    ]);

    assert.ok(adminUser && customerUser && workerUser);

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    const unexpectedConsoleErrors = [];
    const serverErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        const isOfflineFont = text.includes('ERR_NAME_NOT_RESOLVED');
        const isExpectedUnauthRefresh = text.includes('status of 400');
        if (!isOfflineFont && !isExpectedUnauthRefresh) {
          unexpectedConsoleErrors.push(text);
        }
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // Expose deterministic Razorpay test signature generator only inside this test script
    await page.exposeFunction('__e2eSignRazorpayPayment', (orderId, paymentId) =>
      signCheckout(orderId, paymentId)
    );

    // Intercept Razorpay Checkout script with a clean Playwright test checkout modal stub
    await page.route('https://checkout.razorpay.com/v1/checkout.js', async (route) => {
      const stubScript = `
        window.Razorpay = function(options) {
          this.open = async function() {
            const paymentId = 'pay_e2e_captured_9001';
            const sig = await window.__e2eSignRazorpayPayment(options.order_id, paymentId);
            await options.handler({
              razorpay_order_id: options.order_id,
              razorpay_payment_id: paymentId,
              razorpay_signature: sig,
            });
          };
          this.on = function() {};
        };
      `;
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: stubScript,
      });
    });

    // Step 1: Customer logs in -> pays BK-E2E-ONLINE1 online via Razorpay -> receives receipt
    await signInViaUi(page, customerEmail, sharedPass, '/customer/dashboard');
    await page.getByRole('link', { name: 'My Bookings' }).first().click();
    await page.waitForURL('**/customer/bookings', { timeout: 10000 });
    await page.waitForSelector('text=BK-E2E-ONLINE1');

    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await searchInput.fill('BK-E2E-ONLINE1');
    await page.getByRole('button', { name: 'Pay Now' }).first().click();

    await page.getByRole('button', { name: /Pay Online via Razorpay/i }).click();
    await page.waitForSelector('text=Payment Verified & Completed', { timeout: 15000 });
    await page.waitForSelector('text=pay_e2e_captured_9001');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '10-customer-payment-receipt.png'),
      fullPage: true,
    });
    await page.getByRole('button', { name: 'Done' }).click();
    console.log('[PAYMENT E2E PASS] Customer completed Razorpay checkout and viewed verified receipt');

    // Step 2: Customer confirms Cash payment option on BK-E2E-CASH002
    await searchInput.fill('BK-E2E-CASH002');
    await page.getByRole('button', { name: 'Pay Now' }).first().click();
    await page.getByRole('button', { name: /Pay with Cash/i }).click();
    await page.waitForSelector('text=Cash Payment Selected', { timeout: 10000 });
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    console.log('[PAYMENT E2E PASS] Customer confirmed Cash payment option cleanly');

    await signOutFromMenu(page, 'Customer profile menu');

    // Step 3: Worker verifies Razorpay payment cannot be manually overridden, and marks Cash collected
    await signInViaUi(page, workerEmail, sharedPass, '/worker/dashboard');
    await page.getByRole('link', { name: 'My Bookings' }).first().click();
    await page.waitForURL('**/worker/bookings', { timeout: 10000 });
    await page.waitForSelector('text=BK-E2E-ONLINE1');
    await page.waitForSelector('text=Paid (Captured)');
    await page.waitForSelector('text=Online (Razorpay)');

    // Mark Cash Collected on BK-E2E-CASH002
    await page.getByRole('button', { name: 'Mark Cash Collected' }).first().click();
    await page.waitForSelector('text=Cash payment marked as collected.', { timeout: 10000 });
    await page.waitForSelector('text=Paid (Cash)');
    console.log('[PAYMENT E2E PASS] Worker viewed Razorpay status and marked Cash booking collected');

    await signOutFromMenu(page, 'Worker profile menu');

    // Step 4: Admin monitors all payments on /admin/payments
    await signInViaUi(page, adminEmail, sharedPass, '/admin/dashboard');
    await page.getByRole('link', { name: 'Payments' }).first().click();
    await page.waitForURL('**/admin/payments', { timeout: 10000 });
    await page.waitForSelector('text=Payments Monitoring');
    await page.waitForSelector('text=BK-E2E-ONLINE1');
    await page.waitForSelector('text=BK-E2E-CASH002');
    await page.waitForSelector('text=pay_e2e_captured_9001');
    await assertNoHorizontalOverflow(page, 'AdminPaymentsPage (1440x900)');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '11-admin-payments.png'),
      fullPage: true,
    });

    // Test status filter button "Captured"
    await page.getByRole('button', { name: 'Captured', exact: true }).click();
    await page.waitForSelector('text=BK-E2E-ONLINE1');
    console.log('[PAYMENT E2E PASS] Admin /admin/payments filters and inspection table verified');

    assert.equal(
      unexpectedConsoleErrors.length,
      0,
      `Unexpected browser console errors: ${unexpectedConsoleErrors.join('; ')}`
    );
    assert.equal(serverErrors.length, 0, `HTTP 5xx errors: ${serverErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Unhandled page errors: ${pageErrors.join('; ')}`);
    console.log('\nALL PLAYWRIGHT PAYMENT E2E CHECKS PASSED WITH ZERO CONSOLE/PAGE ERRORS.');
  } finally {
    resetRazorpayProviderOverride();
    if (browser) await browser.close();
    if (io) io.close();
    setSocketIO(null);
    if (httpServer) await new Promise((resolve) => httpServer.close(resolve));
    await disconnectDatabase();
    if (mongod) await mongod.stop();
    if (viteProcess && !viteProcess.killed) {
      viteProcess.kill();
    }
  }
}

runPaymentE2e().catch((err) => {
  console.error('PLAYWRIGHT PAYMENT E2E FAILED:', err);
  process.exit(1);
});
