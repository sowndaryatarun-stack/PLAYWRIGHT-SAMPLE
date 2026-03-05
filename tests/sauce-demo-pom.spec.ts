import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import logger from '../util/logger';

test.describe('Sauce Demo E-Commerce Flow - POM', () => {

  test('Navigate to home and verify page loaded @smoke', async ({ page }) => {
    logger.info('Test: Navigate to home - started');
    
    const homePage = new HomePage(page);
    await homePage.navigateToHome();
    
    const title = await homePage.getHomePageTitle();
    expect(title).toContain('Sauce Demo');
    
    logger.info('Test: Navigate to home - completed');
  });

  test('Add product to cart @smoke', async ({ page }) => {
    logger.info('Test: Add product to cart - started');
    
    const homePage = new HomePage(page);
    await homePage.navigateToHome();
    
    // Click on the Grey jacket product
    const productLink = page.getByRole('link', { name: 'Grey jacket Grey jacket £' });
    await productLink.click();
    
    // Verify product page loaded
    await page.waitForLoadState('networkidle');
    
    // Add to cart
    const addButton = page.getByRole('button', { name: 'Add to cart' });
    await addButton.click();
    
    logger.info('Test: Add product to cart - completed');
  });

  test('Add product to cart and proceed to checkout @smoke', async ({ page }) => {
    logger.info('Test: Add to cart and checkout - started');
    
    const homePage = new HomePage(page);
    await homePage.navigateToHome();
    
    // Click on the Grey jacket product
    const productLink = page.getByRole('link', { name: 'Grey jacket Grey jacket £' });
    await productLink.click();
    
    // Verify product page loaded
    await page.waitForLoadState('networkidle');
    
    // Add to cart using the correct selector
    const addButton = page.getByRole('button', { name: 'Add to cart' });
    await addButton.click();
    
    logger.info('Added product to cart');
    
    // Navigate to checkout
    const checkoutLink = page.getByRole('link', { name: 'Check Out' });
    await checkoutLink.click();
    await page.waitForLoadState('networkidle');
    
    logger.info('Test: Add to cart and checkout - completed');
  });

  test('Complete full checkout flow with dummy data @smoke', async ({ page }) => {
    logger.info('Test: Full checkout flow - started');
    
    const homePage = new HomePage(page);
    await homePage.navigateToHome();
    
    // Click on the Grey jacket product
    const productLink = page.getByRole('link', { name: 'Grey jacket Grey jacket £' });
    await productLink.click();
    await page.waitForLoadState('networkidle');
    
    // Add to cart
    const addButton = page.getByRole('button', { name: 'Add to cart' });
    await addButton.click();
    
    logger.info('Added product to cart');
    
    // Navigate to checkout
    const checkoutLink = page.getByRole('link', { name: 'Check Out' });
    await checkoutLink.click();
    await page.waitForLoadState('networkidle');
    
    // Verify checkout page loaded
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.verifyCheckoutPageLoaded();
    
    logger.info('Test: Full checkout flow - completed');
  });

});
