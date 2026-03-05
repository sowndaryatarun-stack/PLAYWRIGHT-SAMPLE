import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import logger from '../util/logger';

export class ProductPage extends BasePage {
  readonly addToCartButton: string;
  readonly productTitle: string;
  readonly productPrice: string;
  readonly quantityInput: string;
  readonly cartIcon: string;

  constructor(page: Page) {
    super(page);
    // Selectors for product page
    this.addToCartButton = 'button:has-text("Add to cart"), button:has-text("Add to Cart"), [class*="add-to-cart"]';
    this.productTitle = 'h1, [class*="product-title"]';
    this.productPrice = '[class*="price"], .price';
    this.quantityInput = 'input[type="number"]';
    this.cartIcon = '[class*="cart"], a:has-text("Cart")';
  }

  async getProductTitle(): Promise<string> {
    logger.info('Getting product title');
    const title = await this.page.locator(this.productTitle).first().textContent();
    return title?.trim() || '';
  }

  async getProductPrice(): Promise<string> {
    logger.info('Getting product price');
    const price = await this.page.locator(this.productPrice).first().textContent();
    return price?.trim() || '';
  }

  async addToCart(quantity: number = 1) {
    logger.info(`Adding ${quantity} item(s) to cart`);
    
    // Set quantity if needed
    if (quantity > 1) {
      const quantityField = this.page.locator(this.quantityInput).first();
      if (await quantityField.isVisible().catch(() => false)) {
        await quantityField.fill(quantity.toString());
        logger.info(`Set quantity to ${quantity}`);
      }
    }

    // Click add to cart button
    const addButton = this.page.getByRole('button', { name: 'Add to cart' });
    await addButton.click();
    logger.info('Clicked Add to Cart button');
    
    // Wait for confirmation or redirect
    await this.page.waitForTimeout(1000);
  }

  async isAddToCartButtonVisible(): Promise<boolean> {
    logger.info('Checking if Add to Cart button is visible');
    const button = this.page.locator('button:has-text("Add to cart"), button:has-text("ADD TO CART"), button:has-text("Add to Cart")').first();
    return await button.isVisible().catch(() => false);
  }

  async goToCart() {
    logger.info('Navigating to cart');
    const cartButton = this.page.locator('a:has-text("Cart"), button:has-text("Cart"), [class*="cart-icon"]').first();
    await cartButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}
