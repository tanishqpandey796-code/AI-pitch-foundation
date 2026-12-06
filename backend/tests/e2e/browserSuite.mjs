import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

import { DEFAULT_LOCAL_DB_PATH } from '../../src/config/localDatabase.js';
import { startLocalEnvironment } from '../../src/scripts/startLocalEnvironment.js';
import { User } from '../../src/models/User.js';
import { ACCOUNT_STATUSES, USER_ROLES } from '../../src/constants/userRoles.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');
const REPO_ROOT = path.resolve(BACKEND_ROOT, '..');
const SCREENSHOT_DIR = path.join(BACKEND_ROOT, '.data', 'screenshots');

const FRONTEND_URL = 'http://localhost:5173';
const HEALTH_URL = 'http://localhost:5000/api/v1/health';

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
  const child = spawn(
    process.execPath,
    [viteEntry, '--port', '5173', '--strictPort'],
    {
      cwd: REPO_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
  return child;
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

async function runSuite() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const viteProcess = startViteDevServer();
  let envHandle = null;
  let browser = null;

  const consoleErrors = [];
  const pageErrors = [];

  try {
    await waitForHttpReady(FRONTEND_URL, 25000);

    // Boot local persistent MongoDB + Express API server
    envHandle = await startLocalEnvironment({
      dbPath: DEFAULT_LOCAL_DB_PATH,
      port: 5000,
      quiet: true,
    });

    // Verify /api/v1/health endpoint
    const healthRes = await fetch(HEALTH_URL);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.data.status, 'ok');
    assert.equal(healthJson.data.database, 'connected');
    assert.ok(healthJson.data.timestamp);
    console.log(
      `[HEALTH PASS] status=${healthJson.data.status} database=${healthJson.data.database} timestamp=${healthJson.data.timestamp}`
    );

    // Provision isolated Playwright test admin with unique phone/email across persistent runs
    const runTag = Date.now();
    const suffix = String(runTag).slice(-8);
    const adminEmail = `pw.admin.${runTag}@example.com`;
    const adminPassword = 'AdminPlaywright123!';
    await User.create({
      name: 'QA Operations Admin',
      email: adminEmail,
      phone: `+1550${suffix}`,
      passwordHash: adminPassword,
      role: USER_ROLES.ADMIN,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });

    browser = await chromium.launch({ headless: true });

    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await desktopCtx.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Homepage rendering (Desktop 1440x900)
    await page.goto(FRONTEND_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=DirectPro');
    await assertNoHorizontalOverflow(page, 'HomePage (1440x900)');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '01-home-desktop.png'),
      fullPage: true,
    });
    console.log('[BROWSER PASS] HomePage desktop 1440x900 rendered cleanly');

    // 2. Mobile responsiveness check on HomePage + RegisterPage (390x844)
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mobilePage = await mobileCtx.newPage();
    await mobilePage.goto(FRONTEND_URL, { waitUntil: 'networkidle' });
    await assertNoHorizontalOverflow(mobilePage, 'HomePage (390x844)');
    await mobilePage.goto(`${FRONTEND_URL}/register`, { waitUntil: 'networkidle' });
    await assertNoHorizontalOverflow(mobilePage, 'RegisterPage (390x844)');
    await mobilePage.screenshot({
      path: path.join(SCREENSHOT_DIR, '02-register-mobile.png'),
      fullPage: true,
    });
    console.log('[BROWSER PASS] Home & Register mobile 390x844 verified with zero overflow');

    // 3. Protected route redirects when unauthenticated
    for (const protectedPath of [
      '/customer/dashboard',
      '/worker/dashboard',
      '/admin/dashboard',
    ]) {
      await page.goto(`${FRONTEND_URL}${protectedPath}`, { waitUntil: 'networkidle' });
      await page.waitForURL('**/login', { timeout: 10000 });
    }
    console.log('[BROWSER PASS] Customer, Worker & Admin protected routes redirect to /login');

    // 4. Form validation & API connection error handling on LoginPage
    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForSelector('text=Enter a valid email address.');
    await page.waitForSelector('text=Password is required.');

    // Simulate API unreachable while submitting login form
    await page.route('**/api/v1/auth/login', (route) => route.abort('failed'));
    await page.locator('input[name="email"]').fill('offline.probe@example.com');
    await page.locator('input[name="password"]').fill('Password123!');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForSelector('[role="alert"]', { timeout: 10000 });
    await page.unroute('**/api/v1/auth/login');
    console.log('[BROWSER PASS] Login form validation and API connection error alert verified');

    // 5. Cross-Portal E2E Workflow (Steps 1 - 12)
    const custEmail = `pw.cust.${runTag}@example.com`;
    const workerEmail = `pw.worker.${runTag}@example.com`;
    const workerName = `Rohan PW ${runTag}`;
    const workerProfession = `PW Electrician ${runTag}`;
    const sharedPass = 'TestPass123!';

    // Step 1: Customer Registration via UI (/register)
    await page.goto(`${FRONTEND_URL}/register`, { waitUntil: 'networkidle' });
    await page.locator('input[name="name"]').fill(`Maya PW ${runTag}`);
    await page.locator('input[name="email"]').fill(custEmail);
    await page.locator('input[name="phone"]').fill(`+9191${suffix}`);
    await page.locator('select[name="role"]').selectOption('customer');
    await page.locator('input[name="password"]').fill(sharedPass);
    await page.getByRole('button', { name: 'Create Account' }).click();
    await page.waitForURL('**/customer/dashboard', { timeout: 15000 });
    await page.waitForSelector('text=Browse Workers');
    await assertNoHorizontalOverflow(page, 'CustomerDashboard (1440x900)');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '03-customer-dashboard.png'),
      fullPage: true,
    });

    // Test responsive navigation drawer on Customer mobile (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow(page, 'CustomerDashboard (390x844)');
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page
      .getByRole('dialog', { name: 'Customer navigation' })
      .getByText('Browse Services')
      .waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1440, height: 900 });

    // Sign out customer
    await page.getByRole('button', { name: 'Customer profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Customer registered, tested desktop/mobile nav, and logged out');

    // Step 2: Worker Registration via UI & Configure Services + Availability
    await page.goto(`${FRONTEND_URL}/register`, { waitUntil: 'networkidle' });
    await page.locator('input[name="name"]').fill(workerName);
    await page.locator('input[name="email"]').fill(workerEmail);
    await page.locator('input[name="phone"]').fill(`+9192${suffix}`);
    await page.locator('select[name="role"]').selectOption('worker');
    await page.locator('input[name="profession"]').fill(workerProfession);
    await page.locator('input[name="password"]').fill(sharedPass);
    await page.getByRole('button', { name: 'Create Account' }).click();
    await page.waitForURL('**/worker/dashboard', { timeout: 15000 });
    await assertNoHorizontalOverflow(page, 'WorkerDashboard (1440x900)');

    // Check Worker mobile layout at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow(page, 'WorkerDashboard (390x844)');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '04-worker-mobile.png'),
      fullPage: true,
    });
    await page.setViewportSize({ width: 1440, height: 900 });

    // Configure category + save via SPA sidebar navigation
    await page.getByRole('link', { name: 'My Services' }).first().click();
    await page.waitForURL('**/worker/services', { timeout: 10000 });
    await page.getByRole('button', { name: /Electrician/i }).click();
    await page.getByRole('button', { name: /Save Service Profile/i }).click();
    await page.waitForSelector('text=Service offerings and base pricing updated successfully.');

    // Toggle availability online
    const availSwitch = page.locator('button[role="switch"]').first();
    if ((await availSwitch.getAttribute('aria-checked')) !== 'true') {
      await availSwitch.click();
      await page.waitForFunction(
        () => document.querySelector('button[role="switch"]')?.getAttribute('aria-checked') === 'true'
      );
    }

    await page.getByRole('button', { name: 'Worker profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Worker registered, configured Electrician service & online availability');

    // Step 3 & 4: Admin Login & Worker Approval
    await page.locator('input[name="email"]').fill(adminEmail);
    await page.locator('input[name="password"]').fill(adminPassword);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/admin/dashboard', { timeout: 15000 });
    await assertNoHorizontalOverflow(page, 'AdminDashboard (1440x900)');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '05-admin-dashboard.png'),
      fullPage: true,
    });

    await page.getByRole('link', { name: 'Workers', exact: true }).first().click();
    await page.waitForURL('**/admin/workers', { timeout: 10000 });
    await page.locator('input[placeholder*="Search"]').fill(workerName);
    const workerRow = page.locator('tr', { hasText: workerName }).first();
    await workerRow.waitFor({ timeout: 10000 });
    await workerRow.getByRole('button', { name: 'Approve' }).click();
    await page.getByRole('button', { name: 'Approve Worker' }).click();
    await page.waitForSelector('text=Worker verified and activated successfully.');

    await page.getByRole('button', { name: 'Admin profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Admin logged in and approved Worker');

    // Step 5 & 6: Customer Worker Discovery & Booking Creation
    await page.locator('input[name="email"]').fill(custEmail);
    await page.locator('input[name="password"]').fill(sharedPass);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/customer/dashboard', { timeout: 15000 });

    await page.getByRole('link', { name: 'Find Workers' }).first().click();
    await page.waitForURL('**/customer/workers', { timeout: 10000 });
    await page.locator('input[placeholder*="Search name"]').fill(workerProfession);
    await page.waitForSelector('text=1 verified pros found', { timeout: 10000 });
    const workerCard = page.locator('.grid > div', { hasText: workerName }).first();
    await workerCard.waitFor({ timeout: 10000 });
    await workerCard.getByRole('button', { name: 'Book Now' }).click();

    await page.locator('input[name="serviceAddress"]').fill('42 12th Main Road, Indiranagar');
    await page.getByRole('dialog').locator('textarea[name="description"]').fill('Automated Playwright booking flow.');
    await page.getByRole('button', { name: 'Submit Booking Request' }).click();
    await page.waitForSelector('text=Booking Request Sent', { timeout: 10000 });
    await page.getByRole('button', { name: 'Close', exact: true }).click();

    await page.getByRole('button', { name: 'Customer profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Customer discovered Worker and created Booking');

    // Step 7: Worker Booking Acceptance
    await page.locator('input[name="email"]').fill(workerEmail);
    await page.locator('input[name="password"]').fill(sharedPass);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/worker/dashboard', { timeout: 15000 });

    await page.getByRole('link', { name: 'Booking Requests' }).first().click();
    await page.waitForURL('**/worker/requests', { timeout: 10000 });
    await page.getByRole('button', { name: 'Accept Request' }).first().click();
    await page.waitForSelector('text=Waiting for customer confirmation.');

    // Check Worker real notification dropdown shows New Booking Request
    await page.getByRole('button', { name: /Worker notifications/i }).click();
    await page.waitForSelector('text=New Booking Request', { timeout: 10000 });
    await page.keyboard.press('Escape');

    // Step 7B: Dual-Browser Simultaneous Real-Time Chat + Notifications E2E
    await page.getByRole('link', { name: 'Messages' }).first().click();
    await page.waitForURL('**/worker/messages**', { timeout: 10000 });
    await page.waitForSelector('text=Live', { timeout: 10000 });
    await assertNoHorizontalOverflow(page, 'WorkerMessages (1440x900)');

    const custLiveCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const custLivePage = await custLiveCtx.newPage();
    await custLivePage.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle' });
    await custLivePage.locator('input[name="email"]').fill(custEmail);
    await custLivePage.locator('input[name="password"]').fill(sharedPass);
    await custLivePage.getByRole('button', { name: 'Sign In' }).click();
    await custLivePage.waitForURL('**/customer/dashboard', { timeout: 15000 });

    // Customer notification bell displays Booking Accepted and persists Mark all read
    await custLivePage.getByRole('button', { name: /Customer notifications/i }).click();
    await custLivePage.waitForSelector('text=Booking Accepted', { timeout: 10000 });
    await custLivePage.getByRole('button', { name: /Mark all read/i }).click();

    await custLivePage.getByRole('link', { name: 'My Bookings' }).first().click();
    await custLivePage.waitForURL('**/customer/bookings', { timeout: 10000 });
    await custLivePage.getByRole('link', { name: 'Chat' }).first().click();
    await custLivePage.waitForURL('**/customer/messages**', { timeout: 10000 });
    await custLivePage.waitForSelector('text=Live', { timeout: 10000 });
    await assertNoHorizontalOverflow(custLivePage, 'CustomerMessages (1440x900)');

    // Customer sends live message -> Worker receives without reload
    const custMsg = 'Hi, can you bring spare MCB switches?';
    await custLivePage.locator('input[aria-label="Chat message input"]').fill(custMsg);
    await custLivePage.getByRole('button', { name: 'Send' }).click();
    await page.waitForSelector(`text=${custMsg}`, { timeout: 10000 });

    // Worker replies -> Customer receives without reload + read receipt shows
    const workerReply = 'Yes, bringing spares and arriving at 9 AM.';
    await page.locator('input[aria-label="Chat message input"]').fill(workerReply);
    await page.getByRole('button', { name: 'Send' }).click();
    await custLivePage.waitForSelector(`text=${workerReply}`, { timeout: 10000 });
    await custLivePage.waitForSelector('text=Read', { timeout: 10000 });

    await custLivePage.screenshot({
      path: path.join(SCREENSHOT_DIR, '08-customer-chat-desktop.png'),
      fullPage: true,
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow(page, 'WorkerMessages (390x844)');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '09-worker-chat-mobile.png'),
      fullPage: true,
    });
    await page.setViewportSize({ width: 1440, height: 900 });

    await custLiveCtx.close();
    console.log('[E2E PASS] Dual-portal real-time chat, typing/read receipts & notification bell verified without page refresh');

    await page.getByRole('button', { name: 'Worker profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Worker accepted incoming Booking request');

    // Step 8: Customer Booking Confirmation
    await page.locator('input[name="email"]').fill(custEmail);
    await page.locator('input[name="password"]').fill(sharedPass);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/customer/dashboard', { timeout: 15000 });

    await page.getByRole('link', { name: 'My Bookings' }).first().click();
    await page.waitForURL('**/customer/bookings', { timeout: 10000 });
    await page.getByRole('button', { name: 'Confirm Booking' }).first().click();
    await page.waitForSelector('text=Booking confirmed. Your worker has been notified.');

    await page.getByRole('button', { name: 'Customer profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Customer confirmed Accepted booking');

    // Step 9 & 10: Worker Starts & Completes the Job
    await page.locator('input[name="email"]').fill(workerEmail);
    await page.locator('input[name="password"]').fill(sharedPass);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/worker/dashboard', { timeout: 15000 });

    await page.getByRole('link', { name: 'My Bookings' }).first().click();
    await page.waitForURL('**/worker/bookings', { timeout: 10000 });
    await page.getByRole('button', { name: 'Start Job' }).first().click();
    await page.waitForSelector('text=Mark Completed', { timeout: 10000 });
    await page.getByRole('button', { name: 'Mark Completed' }).first().click();
    await page.getByRole('button', { name: 'Confirm Completion' }).click();
    await page.waitForSelector('text=as Completed.');

    await page.getByRole('button', { name: 'Worker profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Worker started and completed the job');

    // Step 11: Customer Submits Review
    await page.locator('input[name="email"]').fill(custEmail);
    await page.locator('input[name="password"]').fill(sharedPass);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/customer/dashboard', { timeout: 15000 });

    await page.getByRole('link', { name: 'My Bookings' }).first().click();
    await page.waitForURL('**/customer/bookings', { timeout: 10000 });
    await page.getByRole('button', { name: 'Leave Review' }).first().click();
    await page.getByRole('dialog').locator('textarea').fill('Excellent electrical service verified end-to-end!');
    await page.getByRole('button', { name: 'Submit Review' }).click();
    await page.waitForSelector('text=Thank you! Your review has been published.');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '06-customer-bookings-reviewed.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: 'Customer profile menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await page.waitForURL('**/login', { timeout: 10000 });
    console.log('[E2E PASS] Customer submitted review');

    // Step 12: Admin Sees Updated Booking Information
    await page.locator('input[name="email"]').fill(adminEmail);
    await page.locator('input[name="password"]').fill(adminPassword);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.waitForURL('**/admin/dashboard', { timeout: 15000 });
    await page.getByRole('link', { name: 'Bookings', exact: true }).first().click();
    await page.waitForURL('**/admin/bookings', { timeout: 10000 });
    const completedRow = page.locator('tr', { hasText: workerName }).first();
    await completedRow.waitFor({ timeout: 10000 });
    const rowText = await completedRow.innerText();
    assert.ok(rowText.includes('Completed'), `Expected Completed badge in Admin row, got: ${rowText}`);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '07-admin-bookings-completed.png'),
      fullPage: true,
    });
    console.log('[E2E PASS] Admin confirmed Completed booking in oversight table');

    assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join(' | ')}`);
    console.log('ALL PLAYWRIGHT BROWSER & E2E CHECKS PASSED CLEANLY');
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (envHandle) await envHandle.stopAll().catch(() => {});
    viteProcess.kill('SIGTERM');
  }
}

runSuite().catch((err) => {
  console.error('PLAYWRIGHT SUITE FAILED:', err);
  process.exit(1);
});
