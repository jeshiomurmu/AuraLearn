import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const baseUrl = 'http://localhost:3000';
const outputDir = 'docs/images';

async function takeScreenshots() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // Pages to capture
  const pages = [
    { path: '/', name: 'homepage.png', waitFor: 'main' },
    { path: '/dashboard', name: 'dashboard.png', waitFor: 'main' },
    { path: '/tutor', name: 'tutor.png', waitFor: 'main' },
    { path: '/documents', name: 'documents.png', waitFor: 'main' },
    { path: '/flashcards', name: 'flashcards.png', waitFor: 'main' },
    { path: '/settings/identity', name: 'identity-settings.png', waitFor: 'main' },
  ];

  for (const { path: pagePath, name, waitFor } of pages) {
    try {
      console.log(`Capturing ${name}...`);
      await page.goto(`${baseUrl}${pagePath}`, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForSelector(waitFor, { timeout: 10000 });
      await page.waitForTimeout(2000); // Wait for animations

      const screenshotPath = path.join(outputDir, name);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`Saved: ${screenshotPath}`);
    } catch (error) {
      console.error(`Failed to capture ${name}:`, error.message);
    }
  }

  await browser.close();
  console.log('All screenshots captured!');
}

takeScreenshots().catch(console.error);