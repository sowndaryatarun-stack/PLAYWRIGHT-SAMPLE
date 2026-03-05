import { test, expect } from '@playwright/test';
import logger from '../util/logger';


test.afterEach(async({page})=>{
  logger.info('Closing the page after each test');
  await page.close();
})

test('launchapp verify ', async({page})=>{

    logger.info('Test: launchapp verify - started');
    await page.goto('https://sauce-demo.myshopify.com/');
    await expect(page).toHaveTitle('Sauce Demo');

    await page.getByRole('link', { name: 'Home' }).click();

    await expect(page.getByRole('heading', { name: 'Just a demo site showing off what Sauce can do.' })).toBeVisible();
    logger.info('Test: launchapp verify - completed');
})

test('add to cart and checkout', async({page})=>{
    logger.info('Test: add to cart and checkout - started');
    await page.goto('https://sauce-demo.myshopify.com/');
    await page.getByRole('link', { name: 'Grey jacket Grey jacket £' }).click();
    await page.getByRole('button',{name: 'Add to cart'}).click();
    await page.getByRole('link',{name: 'Check Out'}).click();
  
    logger.info('Test: add to cart and checkout - completed');
});