import { test as base, expect } from '@playwright/test';

const API_BASE = 'http://localhost:3001';

export const test = base.extend<{ resetDb: void }>({
  resetDb: async ({ request }, use) => {
    // Reset database before test
    const response = await request.post(`${API_BASE}/api/test/reset-db`);
    expect(response.ok()).toBeTruthy();
    await use();
  },
});

export { expect };
