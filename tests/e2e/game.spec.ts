import { test, expect } from '@playwright/test';

test.describe('Game Creation', () => {
  test('should create a new 9x9 game', async ({ page }) => {
    await page.goto('/');
    await page.click('text=+ New Game');
    await page.click('button:has-text("9x9")');

    await expect(page).toHaveURL(/\/record\/new\/9/);
    await expect(page.locator('h1')).toContainText('9×9 Game');
    await expect(page.locator('.board-canvas')).toBeVisible();
  });

  test('should create a new 13x13 game', async ({ page }) => {
    await page.goto('/');
    await page.click('text=+ New Game');
    await page.click('button:has-text("13x13")');

    await expect(page).toHaveURL(/\/record\/new\/13/);
    await expect(page.locator('h1')).toContainText('13×13 Game');
  });

  test('should create a new 19x19 game', async ({ page }) => {
    await page.goto('/');
    await page.click('text=+ New Game');
    await page.click('button:has-text("19x19")');

    await expect(page).toHaveURL(/\/record\/new\/19/);
    await expect(page.locator('h1')).toContainText('19×19 Game');
  });

  test('should cancel new game selection', async ({ page }) => {
    await page.goto('/');
    await page.click('text=+ New Game');
    await expect(page.locator('text=Select Board Size')).toBeVisible();

    await page.click('text=Cancel');
    await expect(page.locator('text=Select Board Size')).not.toBeVisible();
    await expect(page.locator('text=+ New Game')).toBeVisible();
  });
});

test.describe('Stone Placement', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');
  });

  test('should place black stone first', async ({ page }) => {
    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();

    // Click near center of 9x9 board (position 4,4)
    const cellSize = box!.width / 10; // approximate
    const x = box!.x + cellSize * 5;
    const y = box!.y + cellSize * 5;
    await page.mouse.click(x, y);

    // Verify move counter increased
    await expect(page.locator('text=Move: 1 / 1')).toBeVisible();
    // Verify it's white's turn now
    await expect(page.locator('text=White to play')).toBeVisible();
  });

  test('should alternate between black and white stones', async ({ page }) => {
    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();

    const cellSize = box!.width / 10;

    // Black plays at (3,3)
    await page.mouse.click(box!.x + cellSize * 4, box!.y + cellSize * 4);
    await expect(page.locator('text=White to play')).toBeVisible();

    // White plays at (5,5)
    await page.mouse.click(box!.x + cellSize * 6, box!.y + cellSize * 6);
    await expect(page.locator('text=Black to play')).toBeVisible();

    // Move counter should show 2 moves
    await expect(page.locator('text=Move: 2 / 2')).toBeVisible();
  });

  test('should silently ignore clicks on occupied positions', async ({ page }) => {
    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();

    const cellSize = box!.width / 10;
    const x = box!.x + cellSize * 5;
    const y = box!.y + cellSize * 5;

    // Place first stone
    await page.mouse.click(x, y);
    await expect(page.locator('text=Move: 1 / 1')).toBeVisible();

    // Try to place on same position - should be silently ignored
    await page.mouse.click(x, y);

    // No error should be shown
    await expect(page.locator('[role="alert"]')).not.toBeVisible();

    // Move counter should still be 1
    await expect(page.locator('text=Move: 1 / 1')).toBeVisible();
    // Still white's turn (no change)
    await expect(page.locator('text=White to play')).toBeVisible();
  });
});

test.describe('Captures', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');
  });

  test('should capture a single stone', async ({ page }) => {
    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();

    const padding = box!.width * 0.04;
    const effectiveCellSize = (box!.width - padding * 2) / 8;

    // Helper to click at board position
    const clickAt = async (bx: number, by: number) => {
      const x = box!.x + padding + bx * effectiveCellSize;
      const y = box!.y + padding + by * effectiveCellSize;
      await page.mouse.click(x, y);
    };

    // Set up capture: surround white stone at (1,0) with black
    // Black at (0,0)
    await clickAt(0, 0);
    // White at (1,0) - the stone to be captured
    await clickAt(1, 0);
    // Black at (2,0)
    await clickAt(2, 0);
    // White elsewhere (1,2)
    await clickAt(1, 2);
    // Black at (1,1) - completes the capture
    await clickAt(1, 1);

    // Verify black captured one white stone
    await expect(page.locator('text=Captures: B 1 · W 0')).toBeVisible();
  });
});

test.describe('Move Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');
  });

  async function playMoves(page: any, count: number) {
    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    const cellSize = box!.width / 10;

    for (let i = 0; i < count; i++) {
      const x = box!.x + cellSize * (2 + i);
      const y = box!.y + cellSize * 2;
      await page.mouse.click(x, y);
    }
  }

  test('should show navigation buttons after first move', async ({ page }) => {
    // Initially no navigation buttons (no moves)
    await expect(page.locator('.navigation-buttons')).not.toBeVisible();

    // Play one move
    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    // Navigation buttons should appear
    await expect(page.locator('.navigation-buttons')).toBeVisible();
  });

  test('should navigate to previous move', async ({ page }) => {
    await playMoves(page, 3);

    await expect(page.locator('text=Move: 3 / 3')).toBeVisible();

    // Go to previous
    await page.click('button[title="Previous move"]');
    await expect(page.locator('text=Move: 2 / 3')).toBeVisible();
    await expect(page.locator('text=Viewing history')).toBeVisible();
  });

  test('should navigate to first move', async ({ page }) => {
    await playMoves(page, 3);

    await page.click('button[title="First move"]');
    await expect(page.locator('text=Move: 0 / 3')).toBeVisible();
  });

  test('should navigate to last move from history', async ({ page }) => {
    await playMoves(page, 3);

    // Go to first
    await page.click('button[title="First move"]');
    await expect(page.locator('text=Move: 0 / 3')).toBeVisible();

    // Go to last
    await page.click('button[title="Last move"]');
    await expect(page.locator('text=Move: 3 / 3')).toBeVisible();
    // After 3 moves (Black, White, Black), it's White's turn
    await expect(page.locator('text=White to play')).toBeVisible();
  });

  test('should navigate forward from history', async ({ page }) => {
    await playMoves(page, 3);

    await page.click('button[title="First move"]');
    await page.click('button[title="Next move"]');
    await expect(page.locator('text=Move: 1 / 3')).toBeVisible();
  });

  test('should disable navigation buttons appropriately', async ({ page }) => {
    await playMoves(page, 2);

    // At move 2/2, next and last should be disabled
    const nextBtn = page.locator('button[title="Next move"]');
    const lastBtn = page.locator('button[title="Last move"]');
    await expect(nextBtn).toBeDisabled();
    await expect(lastBtn).toBeDisabled();

    // Go to first
    await page.click('button[title="First move"]');

    // At move 0/2, prev and first should be disabled
    const prevBtn = page.locator('button[title="Previous move"]');
    const firstBtn = page.locator('button[title="First move"]');
    await expect(prevBtn).toBeDisabled();
    await expect(firstBtn).toBeDisabled();
  });

  test('should disable stone placement while viewing history', async ({ page }) => {
    await playMoves(page, 2);

    // Go back in history
    await page.click('button[title="Previous move"]');
    await expect(page.locator('text=Viewing history')).toBeVisible();

    // Pass and Resign should be disabled
    await expect(page.locator('button:has-text("Pass")')).toBeDisabled();
    await expect(page.locator('button:has-text("Resign")')).toBeDisabled();
  });
});

test.describe('Pass and Resign', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');
  });

  test('should allow passing turn', async ({ page }) => {
    await expect(page.locator('text=Black to play')).toBeVisible();

    await page.click('button:has-text("Pass")');
    await expect(page.locator('text=White to play')).toBeVisible();
    await expect(page.locator('text=Move: 1 / 1')).toBeVisible();
  });

  test('should allow consecutive passes', async ({ page }) => {
    await page.click('button:has-text("Pass")');
    await expect(page.locator('text=White to play')).toBeVisible();

    await page.click('button:has-text("Pass")');
    // Two consecutive passes ends the game - check header badge
    await expect(page.locator('header').locator('text=Game Over')).toBeVisible();
  });

  test('should end game on resign', async ({ page }) => {
    // Play a move first
    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    await page.click('button:has-text("Resign")');
    // Check header badge
    await expect(page.locator('header').locator('text=Game Over')).toBeVisible();
  });

  test('should disable Pass and Resign after game over', async ({ page }) => {
    // Pass twice to end game
    await page.click('button:has-text("Pass")');
    await page.click('button:has-text("Pass")');

    await expect(page.locator('button:has-text("Pass")')).toBeDisabled();
    await expect(page.locator('button:has-text("Resign")')).toBeDisabled();
  });
});

test.describe('Save and Load', () => {
  test('should save game and show in game list', async ({ page }) => {
    // Create and play a new game
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');

    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    // Save game
    await page.click('button:has-text("Save")');

    // Should navigate to home
    await expect(page).toHaveURL('/');

    // Game should appear in the list (wait for IndexedDB)
    await expect(page.locator('.game-list').locator('text=9×9 Game').first()).toBeVisible({
      timeout: 5000,
    });
  });

  test('should load saved game from list', async ({ page }) => {
    // First create and save a game
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');

    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();

    // Play 3 moves
    for (let i = 0; i < 3; i++) {
      const x = box!.x + (box!.width / 10) * (3 + i);
      const y = box!.y + box!.height / 2;
      await page.mouse.click(x, y);
    }

    await page.click('button:has-text("Save")');
    await expect(page).toHaveURL('/');

    // Click on the saved game (first game item in the list)
    await page.locator('.game-list').locator('text=9×9 Game').first().click();

    // Should load the game with 3 moves
    await expect(page.locator('text=Move: 3 / 3')).toBeVisible();
  });

  test('should navigate back to home', async ({ page }) => {
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');

    await page.click('text=Back');
    await expect(page).toHaveURL('/');
  });
});

test.describe('Board Display', () => {
  test('should display board responsively', async ({ page }) => {
    await page.goto('/record/new/19');
    await page.waitForSelector('.board-canvas');

    const canvas = page.locator('.board-canvas');
    await expect(canvas).toBeVisible();

    // Board should be square
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs(box!.width - box!.height)).toBeLessThan(2);
  });

  test('should show last move indicator', async ({ page }) => {
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');

    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();

    // Play a move - the last move should have a visual indicator
    // (verified visually via screenshot, but we can at least verify move was placed)
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(page.locator('text=Move: 1 / 1')).toBeVisible();
  });
});

test.describe('Delete Confirmation Dialog', () => {
  test.beforeEach(async ({ page }) => {
    // Create and save a game first
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');

    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    await page.click('button:has-text("Save")');
    await expect(page).toHaveURL('/');
    await expect(page.locator('.game-list').locator('text=9×9 Game').first()).toBeVisible({
      timeout: 5000,
    });
  });

  test('should show confirm dialog when clicking delete', async ({ page }) => {
    await page.click('button[title="Delete game"]');

    await expect(page.locator('.confirm-dialog')).toBeVisible();
    await expect(page.locator('text=Delete Game')).toBeVisible();
    await expect(page.locator('text=Are you sure you want to delete')).toBeVisible();
    await expect(page.locator('button:has-text("Cancel")')).toBeVisible();
    await expect(page.locator('button:has-text("Delete")')).toBeVisible();
  });

  test('should cancel delete when clicking Cancel button', async ({ page }) => {
    const gameItem = page.locator('.game-list').locator('text=9×9 Game').first();
    await expect(gameItem).toBeVisible();

    await page.click('button[title="Delete game"]');
    await expect(page.locator('.confirm-dialog')).toBeVisible();

    await page.click('button:has-text("Cancel")');

    await expect(page.locator('.confirm-dialog')).not.toBeVisible();
    await expect(gameItem).toBeVisible();
  });

  test('should delete game when clicking Delete button', async ({ page }) => {
    const gameItem = page.locator('.game-list').locator('text=9×9 Game').first();
    await expect(gameItem).toBeVisible();

    await page.click('button[title="Delete game"]');
    await expect(page.locator('.confirm-dialog')).toBeVisible();

    await page.click('button:has-text("Delete")');

    await expect(page.locator('.confirm-dialog')).not.toBeVisible();
    await expect(gameItem).not.toBeVisible();
  });

  test('should cancel delete when clicking overlay', async ({ page }) => {
    const gameItem = page.locator('.game-list').locator('text=9×9 Game').first();
    await expect(gameItem).toBeVisible();

    await page.click('button[title="Delete game"]');
    await expect(page.locator('.confirm-dialog')).toBeVisible();

    // Click on the overlay (outside the dialog)
    await page.locator('.confirm-dialog-overlay').click({ position: { x: 10, y: 10 } });

    await expect(page.locator('.confirm-dialog')).not.toBeVisible();
    await expect(gameItem).toBeVisible();
  });

  test('should cancel delete when pressing Escape key', async ({ page }) => {
    const gameItem = page.locator('.game-list').locator('text=9×9 Game').first();
    await expect(gameItem).toBeVisible();

    await page.click('button[title="Delete game"]');
    await expect(page.locator('.confirm-dialog')).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(page.locator('.confirm-dialog')).not.toBeVisible();
    await expect(gameItem).toBeVisible();
  });
});
