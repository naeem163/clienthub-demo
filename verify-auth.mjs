import { chromium } from 'playwright'
import { writeFileSync } from 'fs'

const BASE = 'http://localhost:3099'
const browser = await chromium.launch()
const page = await browser.newPage()

async function shot(name) {
  await page.screenshot({ path: `/tmp/${name}.png`, fullPage: true })
  return `/tmp/${name}.png`
}

// 1. GET /dashboard unauthenticated — expect redirect to login
console.log('\n=== 1. Unauthenticated /dashboard redirect ===')
const res = await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle' })
console.log('Final URL:', page.url())
console.log('Status:', res?.status())
await shot('01-dashboard-redirect')

// 2. Signup page loads
console.log('\n=== 2. Signup page ===')
await page.goto(BASE + '/auth/signup', { waitUntil: 'networkidle' })
console.log('URL:', page.url())
await shot('02-signup-page')

// 3. Submit signup with valid data
console.log('\n=== 3. Successful signup ===')
await page.fill('[name=name]', 'Acme Corp')
await page.fill('[name=email]', 'acme@example.com')
await page.fill('[name=password]', 'Secret123')
await page.click('[type=submit]')
await page.waitForURL(BASE + '/dashboard', { timeout: 5000 })
console.log('Redirected to:', page.url())
await shot('03-dashboard-after-signup')

// 4. Log out
console.log('\n=== 4. Logout ===')
await page.click('[type=submit]')  // logout form button
await page.waitForURL(BASE + '/auth/login', { timeout: 5000 })
console.log('After logout URL:', page.url())
await shot('04-after-logout')

// 5. Login with the registered account
console.log('\n=== 5. Login ===')
await page.fill('[name=email]', 'acme@example.com')
await page.fill('[name=password]', 'Secret123')
await page.click('[type=submit]')
await page.waitForURL(BASE + '/dashboard', { timeout: 5000 })
console.log('After login URL:', page.url())
await shot('05-dashboard-after-login')

// 6. Probe: wrong password
console.log('\n=== 6. Probe: wrong password ===')
await page.click('[type=submit]')  // logout
await page.waitForURL(BASE + '/auth/login', { timeout: 5000 })
await page.fill('[name=email]', 'acme@example.com')
await page.fill('[name=password]', 'WrongPass1')
await page.click('[type=submit]')
await page.waitForTimeout(1500)
console.log('URL after wrong pw:', page.url())
const errMsg = await page.textContent('p.text-destructive, [class*=destructive]').catch(() => null)
console.log('Error message:', errMsg)
await shot('06-wrong-password')

// 7. Probe: signup validation (blank fields)
console.log('\n=== 7. Probe: signup validation ===')
await page.goto(BASE + '/auth/signup', { waitUntil: 'networkidle' })
await page.click('[type=submit]')
await page.waitForTimeout(1000)
const validationErrors = await page.$$eval('[class*=destructive]', els => els.map(e => e.textContent))
console.log('Validation errors:', validationErrors)
await shot('07-signup-validation')

// 8. Probe: duplicate email
console.log('\n=== 8. Probe: duplicate email ===')
await page.fill('[name=name]', 'Dup')
await page.fill('[name=email]', 'acme@example.com')
await page.fill('[name=password]', 'Secret456')
await page.click('[type=submit]')
await page.waitForTimeout(1500)
const dupMsg = await page.textContent('[class*=destructive]').catch(() => null)
console.log('Duplicate email message:', dupMsg)
await shot('08-duplicate-email')

// 9. Probe: authenticated user visiting /auth/login should redirect to dashboard
console.log('\n=== 9. Probe: authed user → /auth/login redirects to dashboard ===')
// First log back in
await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' })
await page.fill('[name=email]', 'acme@example.com')
await page.fill('[name=password]', 'Secret123')
await page.click('[type=submit]')
await page.waitForURL(BASE + '/dashboard', { timeout: 5000 })
// Now try to visit login page again
await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' })
console.log('Authed visit to /auth/login → final URL:', page.url())
await shot('09-authed-redirect')

await browser.close()
console.log('\n=== Done ===')
