import { expect, Page, Route, test } from '@playwright/test';

const user = {
  id: 'user-1',
  displayName: 'Alex Martin',
  email: 'alex@example.com',
  language: 'EN',
  timezone: 'Europe/Paris',
  emailNotificationsEnabled: true,
  emailVerified: true,
};

const monitor = {
  id: 'monitor-1',
  name: 'Payments API',
  url: 'https://payments.example.com/health',
  enabled: true,
  frequencyMinutes: 5,
  expectedStatus: 200,
  degradedThresholdMs: 1000,
  status: 'OPERATIONAL',
  lastHttpStatus: 200,
  lastResponseTimeMs: 184,
  lastCheckedAt: '2026-07-27T12:00:00Z',
  createdAt: '2026-07-20T12:00:00Z',
  availability30d: 99.98,
};

const metricResponse = {
  period: '24h',
  from: '2026-07-26T12:00:00Z',
  to: '2026-07-27T12:00:00Z',
  availability: 100,
  averageResponseMs: 191,
  totalChecks: 2,
  successfulChecks: 2,
  points: [
    {
      timestamp: '2026-07-27T10:00:00Z',
      averageResponseMs: 198,
      availability: 100,
      totalChecks: 1,
    },
    {
      timestamp: '2026-07-27T12:00:00Z',
      averageResponseMs: 184,
      availability: 100,
      totalChecks: 1,
    },
  ],
};

async function mockAuthenticatedApi(page: Page): Promise<void> {
  let manualCheckRan = false;
  await page.route('**/api/**', async (route: Route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const respond = (body: unknown, status = 200) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });

    if (path === '/api/auth/me') return respond(user);
    if (path === '/api/auth/csrf') return respond({ token: 'test-csrf-token' });
    if (path === '/api/monitors/monitor-1/checks' && request.method() === 'POST') {
      manualCheckRan = true;
      return respond({
        ...monitor,
        lastResponseTimeMs: 172,
        lastCheckedAt: '2026-07-27T12:05:00Z',
      });
    }
    if (path === '/api/monitors/monitor-1/checks') {
      const content = [
        {
          id: manualCheckRan ? 'check-2' : 'check-1',
          checkedAt: manualCheckRan ? '2026-07-27T12:05:00Z' : '2026-07-27T12:00:00Z',
          available: true,
          httpStatus: 200,
          responseTimeMs: manualCheckRan ? 172 : 184,
        },
      ];
      return respond({ content, totalElements: content.length, totalPages: 1, number: 0 });
    }
    if (path === '/api/monitors/monitor-1/metrics') {
      return respond(
        manualCheckRan
          ? { ...metricResponse, averageResponseMs: 182, totalChecks: 3, successfulChecks: 3 }
          : metricResponse,
      );
    }
    if (path === '/api/monitors/monitor-1') return respond(monitor);
    if (path === '/api/events') return route.abort();
    return respond({ code: 'NOT_FOUND' }, 404);
  });
}

test('authenticated user sees real monitor metrics and can run a manual check', async ({
  page,
}) => {
  await mockAuthenticatedApi(page);
  await page.goto('/app/monitors/monitor-1', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: 'Payments API' })).toBeVisible();
  await expect(page.getByText('99.98%')).toBeVisible();
  await expect(page.getByText('191 ms')).toBeVisible();
  await expect(page.getByRole('table')).toContainText('184 ms');

  await page.getByRole('button', { name: 'Check now' }).click();

  await expect(page.getByRole('table')).toContainText('172 ms');
  await expect(page.getByText('182 ms')).toBeVisible();
});

test('authenticated pages show an API failure instead of demo data', async ({ page }) => {
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/auth/me') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(user),
      });
    }
    if (path === '/api/auth/csrf') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{"token":"test"}',
      });
    }
    return route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: '{"code":"UNAVAILABLE"}',
    });
  });

  await page.goto('/app/dashboard', { waitUntil: 'domcontentloaded' });

  await expect(
    page.getByRole('heading', { name: 'Service temporarily unavailable' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(page.getByText(/Demo preview/i)).toHaveCount(0);
});
