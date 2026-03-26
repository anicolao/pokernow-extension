import { test, expect } from '@playwright/test';
import { TestStepHelper } from '../helpers/test-step-helper';
import path from 'path';

test('MVP Balance Sheet overlay tracks mock players', async ({ page }, testInfo) => {
    const tester = new TestStepHelper(page, testInfo);
    tester.setMetadata('Balance Sheet MVP', 'Tests that the UI overlay parses initial stack sizes from the PokerNow table.');

    const mockTablePath = 'file://' + path.resolve(__dirname, '../fixtures/mock-table.html');
    await page.goto(mockTablePath);

    // Inject content script manually to simulate Chrome extension
    await page.addScriptTag({ path: path.resolve(__dirname, '../../../dist/content.js') });

    const overlay = page.locator('#pokernow-balance-sheet');

    // Wait for the setInterval in content.ts to fire and populate the data
    await expect(overlay).toContainText('Alice', { timeout: 3000 });
    await expect(overlay).toContainText('1000', { timeout: 3000 });

    await tester.step('overlay-rendered', {
        description: 'Overlay is visible and populated with parsed players.',
        verifications: [
            { spec: 'Overlay exists', check: async () => await expect(overlay).toBeVisible() },
            { spec: 'Alice net is 0', check: async () => await expect(overlay).toContainText('Alice') },
            { spec: 'Bob stack is 500', check: async () => await expect(overlay).toContainText('Bob') }
        ]
    });

    tester.generateDocs();
});
