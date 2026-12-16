import { expect, test } from '@playwright/test';

const CORE_ROUTES = [
  '/',
  '/experiments',
  '/recent',
  '/simulators',
  '/workstation/circuits',
  '/workstation/cro',
  '/workstation/mcu8051',
  '/workstation/iot',
  '/workstation/verilog',
  '/self-test',
  '/about',
  '/settings',
  '/labs/electronic-circuits-lab',
  '/labs/microcontroller-interfacing-lab',
  '/labs/iot-sensors-lab',
  '/labs/verilog-hdl-lab',
  '/route-not-found-404'
];

const EXPERIMENT_ROUTES: string[] = [
  ...Array.from({ length: 16 }, (_, i) => `/labs/electronic-circuits-lab/exp/${i + 1}`),
  ...Array.from({ length: 16 }, (_, i) => `/labs/microcontroller-interfacing-lab/exp/${i + 1}`),
  ...Array.from({ length: 13 }, (_, i) => `/labs/iot-sensors-lab/exp/${i + 1}`),
  ...Array.from({ length: 15 }, (_, i) => `/labs/verilog-hdl-lab/exp/${i + 1}`)
];

const ALL_ROUTES = [...CORE_ROUTES, ...EXPERIMENT_ROUTES];

test.describe('Mr. Quant Full-Route & 360px Mobile Responsive Verification', () => {
  test('opens all core routes, 4 labs, 5 workstations, and all 60 experiments with zero errors and no 360px horizontal overflow', async ({
    page
  }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    const overflows: Array<{ route: string; scrollWidth: number; clientWidth: number }> = [];

    for (const route of ALL_ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.waitForSelector('main.mq-page-content');

      // Ensure lazy route finished loading
      await expect(page.locator('main.mq-page-content')).not.toContainText('LOADING MODULE...');

      if (route === '/self-test') {
        await expect(page.locator('main.mq-page-content')).toContainText('77 / 77 checks PASSED');
      }

      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      }));

      if (dims.scrollWidth > dims.clientWidth) {
        overflows.push({ route, ...dims });
      }
    }

    expect(errors).toEqual([]);
    expect(overflows).toEqual([]);
  });

  test('8051 simulator displays explicit error banner for unsupported instructions', async ({ page }) => {
    await page.goto('/labs/microcontroller-interfacing-lab/exp/3', { waitUntil: 'networkidle' });
    const editor = page.getByLabel('8051 Assembly Program Editor');
    await editor.fill('MOV A, #10H\nLCALL DELAY\nEND');
    await page.getByRole('button', { name: 'Run Program' }).click();
    await expect(page.getByRole('status')).toContainText('Unsupported 8051 instruction at line 2: LCALL');
  });
});
