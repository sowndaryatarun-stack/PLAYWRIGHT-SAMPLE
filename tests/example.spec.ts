import { test, expect } from '@playwright/test';
import logger from '../util/logger';


test.beforeEach(async ({ page }) => {
  logger.info('Navigating to Playwright homepage before each test');
  await page.goto('https://playwright.dev/');
});

test.afterEach(async({page})=>{
  logger.info('Closing the page after each test');
  await page.close();
})

test('has title',{tag: ['@smoke']}, async ({ page }) => {
  logger.info('Test: has title - started');
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
  logger.info('Test: has title - completed');
});

test('get started link', { tag: ['@smoke'] }, async ({ page }) => {
  logger.info('Test: get started link - started');

  await page.goto('https://playwright.dev/');
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
  
  logger.info('Test: get started link - completed');
});

