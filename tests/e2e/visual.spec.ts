import { test, expect } from '@playwright/test';

/**
 * Visual Regression Tests
 *
 * These tests capture screenshots and compare them against baselines.
 *
 * Usage:
 *   # Generate/update baseline screenshots
 *   npx playwright test tests/e2e/visual.spec.ts --update-snapshots
 *
 *   # Run visual comparison tests
 *   npx playwright test tests/e2e/visual.spec.ts
 *
 *   # View diff report if tests fail
 *   npx playwright show-report
 */

test.describe('Visual Regression', () => {
  test.describe('Home Page', () => {
    test('default state', async ({ page }) => {
      await page.goto('/');
      await page.waitForSelector('.home-page');
      await expect(page).toHaveScreenshot('home-default.png');
    });

    test('new game selector open', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Start new game' }).click();
      await page.waitForSelector('text=Select Board Size');
      await expect(page).toHaveScreenshot('home-new-game-selector.png');
    });
  });

  test.describe('Record Page', () => {
    test('empty 9x9 board', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.board-canvas');
      // Wait for canvas to render
      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('record-9x9-empty.png');
    });

    test('empty 13x13 board', async ({ page }) => {
      await page.goto('/record/new/13');
      await page.waitForSelector('.board-canvas');
      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('record-13x13-empty.png');
    });

    test('empty 19x19 board', async ({ page }) => {
      await page.goto('/record/new/19');
      await page.waitForSelector('.board-canvas');
      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('record-19x19-empty.png');
    });

    test('9x9 board with stones', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      const cellSize = box.width / 10;

      // Play several moves to create an interesting position
      await page.mouse.click(box.x + cellSize * 5, box.y + cellSize * 5); // Black center
      await page.mouse.click(box.x + cellSize * 3, box.y + cellSize * 3); // White
      await page.mouse.click(box.x + cellSize * 7, box.y + cellSize * 3); // Black
      await page.mouse.click(box.x + cellSize * 3, box.y + cellSize * 7); // White
      await page.mouse.click(box.x + cellSize * 7, box.y + cellSize * 7); // Black

      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('record-9x9-with-stones.png');
    });

    test('13x13 board with stones', async ({ page }) => {
      await page.goto('/record/new/13');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      const cellSize = box.width / 14;

      // Play several moves to create an interesting position
      await page.mouse.click(box.x + cellSize * 7, box.y + cellSize * 7); // Black center
      await page.mouse.click(box.x + cellSize * 4, box.y + cellSize * 4); // White
      await page.mouse.click(box.x + cellSize * 10, box.y + cellSize * 4); // Black
      await page.mouse.click(box.x + cellSize * 4, box.y + cellSize * 10); // White
      await page.mouse.click(box.x + cellSize * 10, box.y + cellSize * 10); // Black
      await page.mouse.click(box.x + cellSize * 7, box.y + cellSize * 4); // White
      await page.mouse.click(box.x + cellSize * 7, box.y + cellSize * 10); // Black

      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('record-13x13-with-stones.png');
    });

    test('19x19 board with stones', async ({ page }) => {
      await page.goto('/record/new/19');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      const cellSize = box.width / 20;

      // Play several moves to create an interesting position (star points and center)
      await page.mouse.click(box.x + cellSize * 10, box.y + cellSize * 10); // Black center
      await page.mouse.click(box.x + cellSize * 4, box.y + cellSize * 4); // White 3-3
      await page.mouse.click(box.x + cellSize * 16, box.y + cellSize * 4); // Black 3-3
      await page.mouse.click(box.x + cellSize * 4, box.y + cellSize * 16); // White 3-3
      await page.mouse.click(box.x + cellSize * 16, box.y + cellSize * 16); // Black 3-3
      await page.mouse.click(box.x + cellSize * 10, box.y + cellSize * 4); // White
      await page.mouse.click(box.x + cellSize * 10, box.y + cellSize * 16); // Black
      await page.mouse.click(box.x + cellSize * 4, box.y + cellSize * 10); // White
      await page.mouse.click(box.x + cellSize * 16, box.y + cellSize * 10); // Black

      await page.waitForTimeout(100);
      await expect(page).toHaveScreenshot('record-19x19-with-stones.png');
    });

    test('game controls - black to play', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.game-controls');
      await expect(page.locator('.game-controls')).toHaveScreenshot('controls-black-to-play.png');
    });

    test('game controls - white to play', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      // Play one move
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page.locator('[aria-label="Game status"]')).toHaveText('White to play');

      await expect(page.locator('.game-controls')).toHaveScreenshot('controls-white-to-play.png');
    });

    test('game controls - viewing history', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      // Play moves
      const cellSize = box.width / 10;
      await page.mouse.click(box.x + cellSize * 3, box.y + cellSize * 3);
      await page.mouse.click(box.x + cellSize * 5, box.y + cellSize * 5);
      await page.mouse.click(box.x + cellSize * 7, box.y + cellSize * 7);

      // Go back in history
      await page.getByRole('button', { name: 'Previous move' }).click();
      await expect(page.locator('[aria-label="Game status"]')).toContainText('Reviewing');

      await expect(page.locator('.game-controls')).toHaveScreenshot('controls-viewing-history.png');
    });

    test('game controls - game over', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.game-controls');

      // Pass twice to end game
      await page.getByRole('button', { name: 'Pass turn' }).click();
      await page.getByRole('button', { name: 'Pass turn' }).click();
      await expect(page.locator('header').locator('text=Game Over')).toBeVisible();

      await expect(page.locator('.game-controls')).toHaveScreenshot('controls-game-over.png');
    });
  });

  test.describe('Not Found Page', () => {
    test('404 page', async ({ page }) => {
      await page.goto('/nonexistent-route');
      await page.waitForSelector('.not-found-page');
      await expect(page).toHaveScreenshot('404-page.png');
    });
  });

  test.describe('Hover Preview', () => {
    test('shows black stone preview on hover', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      const cellSize = box.width / 10;

      // Hover over an empty intersection (top-left area)
      await page.mouse.move(box.x + cellSize * 3, box.y + cellSize * 3);
      await page.waitForTimeout(50);

      await expect(canvas).toHaveScreenshot('hover-preview-black.png');
    });

    test('shows white stone preview on hover after black plays', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      const cellSize = box.width / 10;

      // Black plays at center
      await page.mouse.click(box.x + cellSize * 5, box.y + cellSize * 5);
      await expect(page.locator('[aria-label="Game status"]')).toHaveText('White to play');

      // Hover over a different empty intersection
      await page.mouse.move(box.x + cellSize * 3, box.y + cellSize * 3);
      await page.waitForTimeout(50);

      await expect(canvas).toHaveScreenshot('hover-preview-white.png');
    });

    test('no preview when hovering over occupied intersection', async ({ page }) => {
      await page.goto('/record/new/9');
      await page.waitForSelector('.board-canvas');

      const canvas = page.locator('.board-canvas');
      const box = await canvas.boundingBox();
      if (!box) throw new Error('Canvas not found');

      const cellSize = box.width / 10;

      // Black plays at center
      await page.mouse.click(box.x + cellSize * 5, box.y + cellSize * 5);

      // Hover over the occupied intersection (where black just played)
      await page.mouse.move(box.x + cellSize * 5, box.y + cellSize * 5);
      await page.waitForTimeout(50);

      await expect(canvas).toHaveScreenshot('hover-preview-occupied.png');
    });
  });
});
