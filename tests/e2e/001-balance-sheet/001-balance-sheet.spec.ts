import { test, expect, chromium } from '@playwright/test';
import { TestStepHelper } from '../helpers/test-step-helper';
import path from 'path';

test('MVP Balance Sheet overlay on real PokerNow site', async ({}, testInfo) => {
  const pathToExtension = path.join(__dirname, '../../../dist');
  const userDataDir = '/tmp/test-user-data-dir-' + Math.random().toString(36).substring(7);
  
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    args: [
      `--headless=new`,
      `--disable-extensions-except=${pathToExtension}`,
      `--load-extension=${pathToExtension}`
    ]
  });

  const page = context.pages().length > 0 ? context.pages()[0] : await context.newPage();
  const tester = new TestStepHelper(page, testInfo);
  tester.setMetadata('Balance Sheet Live Test', 'Tests that the UI overlay injects correctly on a live PokerNow website without any mocked HTML.');

  // Go to the main pokernow club domain, where the content script should still inject
  await page.goto('https://www.pokernow.club/');

  const overlay = page.locator('#pokernow-balance-sheet');

  await tester.step('overlay-injected-live', {
    description: 'Overlay is successfully injected and visible on the real PokerNow website.',
    verifications: [
      { spec: 'Overlay exists', check: async () => await expect(overlay).toBeVisible({ timeout: 10000 }) },
      { spec: 'Overlay shows Balance Sheet header', check: async () => await expect(overlay).toContainText('Balance Sheet', { timeout: 5000 }) },
      { spec: 'Overlay displays waiting for players', check: async () => await expect(overlay).toContainText('Waiting for players...', { timeout: 5000 }) }
    ]
  });

  tester.generateDocs();
  await context.close();
});
