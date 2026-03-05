import { Page } from '@playwright/test';
import logger from '../util/logger';

export class BasePage {
  protected page: Page;
  readonly baseSelectors = {
    body: 'body',
    main: 'main',
    container: '[class*="container"]'
  };

  constructor(page: Page) {
    this.page = page;
  }

  async navigateTo(url: string) {
    logger.info(`Navigating to ${url}`);
    await this.page.goto(url);
  }

  async waitForElement(selector: string, timeout: number = 5000) {
    logger.info(`Waiting for element: ${selector}`);
    await this.page.waitForSelector(selector, { timeout });
  }

  async click(selector: string) {
    logger.info(`Clicking element: ${selector}`);
    await this.page.click(selector);
  }

  async fill(selector: string, text: string) {
    logger.info(`Filling ${selector} with ${text}`);
    await this.page.fill(selector, text);
  }

  async getText(selector: string): Promise<string> {
    logger.info(`Getting text from ${selector}`);
    return await this.page.textContent(selector) || '';
  }

  async isVisible(selector: string): Promise<boolean> {
    logger.info(`Checking if ${selector} is visible`);
    try {
      await this.page.waitForSelector(selector, { timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  async getPage(): Promise<Page> {
    return this.page;
  }
}
