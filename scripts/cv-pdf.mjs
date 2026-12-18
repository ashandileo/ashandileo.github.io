// Prints output/cv.html to the downloadable CV PDF (A4, from the page's own @page rule).
// Run: npm run cv:pdf
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { root } from './paths.mjs';

const source = path.join(root, 'output/cv.html');
const target = path.join(root, 'public/assets/documents/Ashandi_Leonadi_CV_2026.pdf');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  // The Inter font comes from Google Fonts, so wait for the network to settle before printing.
  await page.goto(pathToFileURL(source).href, { waitUntil: 'networkidle' });
  await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true });
  console.log(`CV PDF → ${path.relative(root, target)}`);
} finally {
  await browser.close();
}
