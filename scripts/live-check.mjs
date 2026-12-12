/* The live check of a publication (etalii.adp spec 105, FR-031): Chromium opens the IDE of the online version on the published
   site, makes an account on the sign-in page where it is sent there (accounts are kept in the browser, spec 105
   amendment 1), and waits for Atlas's first level in the Explorer, which the clone brings through the relay. When it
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
  if (message.type() === 'error' || message.type() === 'warning') answers.push(`console: ${message.text()}`);
});
page.on('pageerror', error => answers.push(`page error: ${error.message}`));
/* the clone runs in a shared worker, whose requests the page does not see: the context's do */
page.context().on('request', request => {
  if (!request.url().startsWith(site)) answers.push(`asked ${request.method()} ${request.url()}`);
});

let failure = '';
try {
  await page.goto(`${site}ide/`);
  /* a browser with no account is sent to the sign-in page: make one, and the online version opens the IDE on Atlas */
  const create = page.locator('#createForm:visible');
  const atlas = page.locator('#tree .row', { has: page.locator('.nm:text-is("Atlas Platform")') }).first();
  await create.or(atlas).first().waitFor({ timeout: WITHIN });
  if (await create.isVisible()) {
    await page.fill('#cr-name', 'Live check');
    await page.fill('#cr-email', 'live-check@plicea.net');
    await page.fill('#cr-pw', 'the live check of a publication');
    await page.fill('#cr-pw2', 'the live check of a publication');
    await page.locator('#createForm [type=submit]').click();
    await page.waitForURL(/\/ide\//, { timeout: WITHIN });
  }
  await page
    .locator('#tree .row', { has: page.locator('.nm:text-is("Atlas Platform")') })
    .first()
    .waitFor({ timeout: WITHIN });
  console.log(`${site}ide/ shows Atlas Platform from the clone.`);
} catch (error) {
  const toast = await page.locator('body > .toast').allInnerTexts().catch(() => []);
  const shown = await page.evaluate(() => document.body.innerText.slice(0, 2000)).catch(() => '');
  await page.screenshot({ path: 'live-check.png', fullPage: true }).catch(() => {});
  failure = [
    `${site}ide/ did not show Atlas Platform within ${WITHIN / 1000} s: ${error.message.split('\n')[0]}`,
    ...(toast.length ? ['The page said:', ...toast.map(t => `  ${t}`)] : []),
    `The page showed: ${shown.replace(/\s+/g, ' ').trim() || 'nothing'}`,
    `At: ${page.url()}`,
    'What the relay and others answered:',
    ...(answers.length ? answers.slice(-40).map(a => `  ${a}`) : ['  nothing']),
  ].join('\n');
}
await browser.close();
if (failure) {
  console.error(failure);
  process.exit(1);
}
