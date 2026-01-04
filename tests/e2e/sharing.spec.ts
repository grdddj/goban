import { test, expect } from './fixtures';

const API_BASE = 'http://localhost:3001';

test.describe('Game Sharing Integration', () => {
  // Sharing tests need longer timeouts due to API interactions
  test.setTimeout(30000);

  test.beforeEach(async ({ resetDb }) => {
    // resetDb fixture resets the database before each test
    void resetDb;
  });

  test('share a game and retrieve it via share URL', async ({ page }) => {
    // Create a new game and play some moves
    await page.goto('/record/new/9');
    await page.waitForSelector('.board-canvas');

    const canvas = page.locator('.board-canvas');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('Canvas not found');

    const cellSize = box.width / 10;

    // Play a few moves
    await page.mouse.click(box.x + cellSize * 5, box.y + cellSize * 5); // Black center
    await page.mouse.click(box.x + cellSize * 3, box.y + cellSize * 3); // White
    await page.mouse.click(box.x + cellSize * 7, box.y + cellSize * 3); // Black

    // Wait for auto-save and Share button to appear (requires moves > 0 and game to be saved)
    await expect(page.getByRole('button', { name: 'Share game' })).toBeVisible({ timeout: 5000 });

    // Screenshot: Share button visible before sharing
    await expect(page.locator('.game-controls')).toHaveScreenshot('share-button-before.png');

    // Click Share button
    await page.getByRole('button', { name: 'Share game' }).click();

    // Wait for sharing to complete - share URL input appears
    const shareInput = page.locator('[aria-label="Share URL"]');
    await expect(shareInput).toBeVisible({ timeout: 10000 });

    // Capture and verify the real URL
    const shareUrl = await shareInput.inputValue();
    const shareIdMatch = shareUrl.match(/\/g\/([a-f0-9]{8})$/);
    expect(shareIdMatch).not.toBeNull();
    const shareId = shareIdMatch![1];

    // Normalize only the dynamic ID for consistent screenshot (keeps URL structure verified)
    await shareInput.evaluate(
      (el, url) => {
        (el as unknown as { value: string }).value = url;
      },
      shareUrl.replace(shareId, 'xxxxxxxx')
    );

    // Screenshot: After sharing with URL displayed
    await expect(page.locator('.game-controls')).toHaveScreenshot('share-button-after.png');

    // Navigate to the shared game URL
    await page.goto(`/g/${shareId}`);

    // Verify the shared game loads
    await expect(page.locator('.shared-page')).toBeVisible();
    await expect(page.locator('text=9x9 Shared Game')).toBeVisible();
    await expect(page.locator('.board-canvas')).toBeVisible();

    // Verify the shared page loaded with replay controls
    await expect(page.locator('.replay-controls')).toBeVisible();

    // Screenshot: Shared game page
    await expect(page).toHaveScreenshot('shared-game-page.png');
  });

  test('invalid share ID shows error page', async ({ page }) => {
    await page.goto('/g/00000000');

    await expect(page.getByRole('heading', { name: 'Game Not Found' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Go to Home' })).toBeVisible();

    // Screenshot: Game not found error page
    await expect(page).toHaveScreenshot('shared-game-not-found.png');
  });

  test('malformed share ID shows error page', async ({ page }) => {
    await page.goto('/g/invalid');

    await expect(page.getByRole('heading', { name: 'Game Not Found' })).toBeVisible();
  });

  test('can navigate from shared game back to home', async ({ page, request }) => {
    // First create a shared game via API
    const createResponse = await request.post(`${API_BASE}/api/games`, {
      data: {
        boardSize: 9,
        moves: [
          {
            type: 'place',
            position: { x: 4, y: 4 },
            color: 'black',
            timestamp: new Date().toISOString(),
          },
        ],
      },
    });
    expect(createResponse.ok()).toBeTruthy();
    const { shareId } = await createResponse.json();

    // Visit the shared game
    await page.goto(`/g/${shareId}`);
    await expect(page.locator('.shared-page')).toBeVisible();

    // Click back to home
    await page.getByRole('button', { name: /Navigate back:/ }).click();

    // Should be on home page
    await expect(page.locator('.home-page')).toBeVisible();
  });

  test('shared game displays title and description when provided', async ({ page, request }) => {
    // Create a shared game with title and description via API
    const createResponse = await request.post(`${API_BASE}/api/games`, {
      data: {
        boardSize: 19,
        moves: [
          {
            type: 'place',
            position: { x: 10, y: 10 },
            color: 'black',
            timestamp: new Date().toISOString(),
          },
        ],
        title: 'My Epic Game',
        description: 'A fascinating match between two masters',
      },
    });
    expect(createResponse.ok()).toBeTruthy();
    const { shareId } = await createResponse.json();

    // Visit the shared game
    await page.goto(`/g/${shareId}`);
    await expect(page.locator('.shared-page')).toBeVisible();

    // Verify title and description are displayed
    await expect(page.locator('h1:has-text("My Epic Game")')).toBeVisible();
    await expect(page.locator('text=A fascinating match between two masters')).toBeVisible();

    // Screenshot: Shared game with title and description
    await expect(page).toHaveScreenshot('shared-game-with-metadata.png');
  });

  test('shared game replay controls work', async ({ page, request }) => {
    // Create a shared game with multiple moves via API
    const moves = [
      {
        type: 'place',
        position: { x: 4, y: 4 },
        color: 'black',
        timestamp: new Date().toISOString(),
      },
      {
        type: 'place',
        position: { x: 10, y: 10 },
        color: 'white',
        timestamp: new Date().toISOString(),
      },
      {
        type: 'place',
        position: { x: 15, y: 15 },
        color: 'black',
        timestamp: new Date().toISOString(),
      },
    ];

    const createResponse = await request.post(`${API_BASE}/api/games`, {
      data: { boardSize: 19, moves },
    });
    expect(createResponse.ok()).toBeTruthy();
    const { shareId } = await createResponse.json();

    // Visit the shared game
    await page.goto(`/g/${shareId}`);
    await expect(page.locator('.shared-page')).toBeVisible();
    await expect(page.locator('.board-canvas')).toBeVisible();

    // Should start at the end of the game (replay starts at last move)
    await expect(page.locator('.replay-controls')).toBeVisible();
    await expect(page.locator('text=/ 3')).toBeVisible();

    // Navigate backwards
    await page.click('button[aria-label="Previous move"]');
    await page.waitForTimeout(100);

    // Navigate to start
    await page.click('button[aria-label="First move"]');
    await expect(page.locator('text=Move 0')).toBeVisible();

    // Navigate to end
    await page.click('button[aria-label="Last move"]');
    await expect(page.locator('text=Move 3')).toBeVisible();
  });
});
