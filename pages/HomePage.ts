import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import logger from '../util/logger';

export class HomePage extends BasePage {
  readonly url = 'https://sauce-demo.myshopify.com/';
  readonly homeLink: string;
  readonly productsLink: string;
  readonly productCard: string;
  readonly productImage: string;

  constructor(page: Page) {
    super(page);
    // Selectors for common Shopify theme elements
    this.homeLink = 'a:has-text("Home")';
    this.productsLink = 'a:has-text("Products")';
    this.productCard = '.product-item';
    this.productImage = 'img[src*="product"]';
  }

  async navigateToHome() {
    logger.info('Navigating to Sauce Demo home page');
    await this.navigateTo(this.url);
    await this.page.waitForLoadState('networkidle');
  }

  async getProductByName(productName: string) {
    logger.info(`Getting product by name: ${productName}`);
    // Search for product by text content
    const productLink = this.page.locator(`a:has-text("${productName}")`);
    return productLink;
  }

  async clickProductByName(productName: string) {
    logger.info(`Clicking product: ${productName}`);
    const productLink = await this.getProductByName(productName);
    await productLink.first().click();
    await this.page.waitForLoadState('networkidle');
  }

  async getHomePageTitle(): Promise<string> {
    logger.info('Getting home page title');
    return await this.page.title();
  }

  async verifyPageLoaded() {
    logger.info('Verifying home page loaded');
    // Wait for page to fully load
    await this.page.waitForLoadState('networkidle');
    const title = await this.getHomePageTitle();
    logger.info(`Page title: ${title}`);
  }

  async getAllProducts() {
    logger.info('Getting all products');
    return await this.page.locator('.product-item, [class*="product"]').all();
  }
}
