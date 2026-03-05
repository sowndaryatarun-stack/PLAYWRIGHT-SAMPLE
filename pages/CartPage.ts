import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import logger from '../util/logger';

export class CartPage extends BasePage {
  readonly checkoutButton: string;
  readonly cartItems: string;
  readonly emptyCartMessage: string;
  readonly continueShoppingButton: string;
  readonly removeItemButton: string;
  readonly cartTotal: string;

  constructor(page: Page) {
    super(page);
    // Selectors for cart page
    this.checkoutButton = 'button:has-text("Checkout"), a:has-text("Checkout"), [class*="checkout"]';
    this.cartItems = '[class*="cart-item"], tr[class*="item"]';
    this.emptyCartMessage = 'text=Your cart is empty';
    this.continueShoppingButton = 'button:has-text("Continue Shopping"), a:has-text("Continue Shopping")';
    this.removeItemButton = 'button:has-text("Remove"), button:has-text("Delete")';
    this.cartTotal = '[class*="total"], .total-price';
  }

  async verifyCartLoaded() {
    logger.info('Verifying cart page loaded');
    await this.page.waitForLoadState('networkidle');
  }

  async getCartItemCount(): Promise<number> {
    logger.info('Getting cart item count');
    const items = await this.page.locator(this.cartItems).count();
    logger.info(`Cart has ${items} items`);
    return items;
  }

  async verifyItemInCart(productName: string): Promise<boolean> {
    logger.info(`Verifying ${productName} in cart`);
    const item = this.page.locator(`text=${productName}`);
    return await item.isVisible().catch(() => false);
  }

  async getCartTotal(): Promise<string> {
    logger.info('Getting cart total');
    const total = await this.page.locator(this.cartTotal).last().textContent();
    return total?.trim() || '';
  }

  async isCartEmpty(): Promise<boolean> {
    logger.info('Checking if cart is empty');
    const emptyMsg = this.page.locator(this.emptyCartMessage);
    return await emptyMsg.isVisible().catch(() => false);
  }

  async proceedToCheckout() {
    logger.info('Proceeding to checkout');
    const checkoutBtn = this.page.locator('button:has-text("Checkout"), a:has-text("Checkout")').first();
    await checkoutBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  async removeItem(productName: string) {
    logger.info(`Removing ${productName} from cart`);
    // Find the remove button near the product
    const itemLoc = this.page.locator(`text=${productName}`).locator('..').locator(this.removeItemButton);
    await itemLoc.click();
    logger.info(`Removed ${productName}`);
  }

  async continueShopping() {
    logger.info('Clicking Continue Shopping');
    const continueBtn = this.page.locator(this.continueShoppingButton).first();
    await continueBtn.click();
    await this.page.waitForLoadState('networkidle');
  }
}
