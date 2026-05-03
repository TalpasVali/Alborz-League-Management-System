import puppeteer from 'puppeteer';
import { mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;

const BASE = 'http://localhost:4200';

async function shot(page, name) {
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });
  console.log(`✓ ${name}.png`);
}

async function login(page) {
  await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('input[type="email"]', { timeout: 8000 });
  await page.type('input[type="email"]', 'admin@liga.com');
  await page.type('input[type="password"]', 'Parola123!');
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 10000 });
  console.log('✓ Autentificat ca admin');
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1280, height: 900 }
  });

  const page = await browser.newPage();

  // --- Fan pages ---
  await page.goto(`${BASE}/fan/home`, { waitUntil: 'networkidle2' });
  await shot(page, '01-fan-home');

  await page.goto(`${BASE}/fan/standings`, { waitUntil: 'networkidle2' });
  await shot(page, '02-fan-standings');

  await page.goto(`${BASE}/fan/matches`, { waitUntil: 'networkidle2' });
  await shot(page, '03-fan-matches');

  await page.goto(`${BASE}/fan/disciplinary`, { waitUntil: 'networkidle2' });
  await shot(page, '04-fan-disciplinary');

  // --- Auth ---
  await page.goto(`${BASE}/auth/login`, { waitUntil: 'networkidle2' });
  await shot(page, '05-auth-login');

  await page.goto(`${BASE}/auth/register`, { waitUntil: 'networkidle2' });
  await shot(page, '06-auth-register');

  // --- Admin (requires login) ---
  await login(page);

  await page.goto(`${BASE}/admin/dashboard`, { waitUntil: 'networkidle2' });
  await shot(page, '07-admin-dashboard');

  await page.goto(`${BASE}/admin/competition`, { waitUntil: 'networkidle2' });
  await shot(page, '08-admin-competition');

  await page.goto(`${BASE}/admin/fields`, { waitUntil: 'networkidle2' });
  await shot(page, '09-admin-fields');

  await page.goto(`${BASE}/admin/teams`, { waitUntil: 'networkidle2' });
  await shot(page, '10-admin-teams');

  await page.goto(`${BASE}/admin/matches`, { waitUntil: 'networkidle2' });
  await shot(page, '11-admin-matches');

  await page.goto(`${BASE}/admin/standings`, { waitUntil: 'networkidle2' });
  await shot(page, '12-admin-standings');

  await page.goto(`${BASE}/admin/sanctions`, { waitUntil: 'networkidle2' });
  await shot(page, '13-admin-sanctions');

  await page.goto(`${BASE}/admin/transfers`, { waitUntil: 'networkidle2' });
  await shot(page, '14-admin-transfers');

  await page.goto(`${BASE}/admin/users`, { waitUntil: 'networkidle2' });
  await shot(page, '15-admin-users');

  await page.goto(`${BASE}/admin/sponsors`, { waitUntil: 'networkidle2' });
  await shot(page, '16-admin-sponsors');

  await page.goto(`${BASE}/admin/news`, { waitUntil: 'networkidle2' });
  await shot(page, '17-admin-news');

  await browser.close();
  console.log('\n✅ Toate screenshot-urile au fost salvate în folderul screenshots/');
})();
