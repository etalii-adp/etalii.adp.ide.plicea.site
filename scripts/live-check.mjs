/* The live check of a publication (etalii.adp spec 105, FR-031): Chromium opens the showcase's IDE on the published
   site, which clones Plicea's examples through the relay, and waits for Atlas's first level in the Explorer. When it
   does not come, the run fails with what the relay and GitHub answered, so a broken publication is seen at once.
   Usage: node scripts/live-check.mjs [site address], with playwright installed beside it. */
import { chromium } from 'playwright';

const site = (process.argv[2] || 'https://plicea.net/').replace(/\/?$/, '/');
const WITHIN = 120000;

const browser = await chromium.launch();
const page = await browser.newPage();
const answers = [];
page.on('response', response => {
  const url = response.url();
  if (!url.startsWith(site)) answers.push(`${response.status()} ${response.request().method()} ${url}`);
});
page.on('requestfailed', request => answers.push(`failed ${request.method()} ${request.url()}: ${request.failure()?.errorText}`));
page.on('console', message => {
  if (message.type() === 'error') answers.push(`console: ${message.text()}`);
});

let failure = '';
try {
  await page.goto(`${site}ide/`);
  await page
    .locator('#tree .row', { has: page.locator('.nm:text-is("Atlas Platform")') })
    .first()
    .waitFor({ timeout: WITHIN });
  console.log(`${site}ide/ shows Atlas Platform from the clone.`);
} catch (error) {
  const toast = await page.locator('body > .toast').allInnerTexts().catch(() => []);
  failure = [
    `${site}ide/ did not show Atlas Platform within ${WITHIN / 1000} s: ${error.message.split('\n')[0]}`,
    ...(toast.length ? ['The page said:', ...toast.map(t => `  ${t}`)] : []),
    'What the relay and others answered:',
    ...(answers.length ? answers.slice(-40).map(a => `  ${a}`) : ['  nothing']),
  ].join('\n');
}
await browser.close();
if (failure) {
  console.error(failure);
  process.exit(1);
}
