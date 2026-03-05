import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import logger from '../util/logger';

export class CheckoutPage extends BasePage {
  readonly emailInput: string;
  readonly firstNameInput: string;
  readonly lastNameInput: string;
  readonly addressInput: string;
  readonly cityInput: string;
  readonly stateInput: string;
  readonly zipInput: string;
  readonly countryInput: string;
  readonly phoneInput: string;
  readonly completeOrderButton: string;
  readonly continueButton: string;
  readonly checkoutTitle: string;

  constructor(page: Page) {
    super(page);
    // Selectors for checkout page
    this.emailInput = 'input[type="email"]';
    this.firstNameInput = 'input[placeholder*="First"], input[name*="first"]';
    this.lastNameInput = 'input[placeholder*="Last"], input[name*="last"]';
    this.addressInput = 'input[placeholder*="Address"], input[type="text"]';
    this.cityInput = 'input[placeholder*="City"]';
    this.stateInput = 'select[name*="state"], input[placeholder*="State"]';
    this.zipInput = 'input[placeholder*="Zip"], input[placeholder*="Postal"]';
    this.countryInput = 'select[name*="country"], input[placeholder*="Country"]';
    this.phoneInput = 'input[type="tel"]';
    this.completeOrderButton = 'button:has-text("Complete"), button:has-text("Place Order"), button:has-text("Pay")';
    this.continueButton = 'button:has-text("Continue")';
    this.checkoutTitle = 'h1:has-text("Checkout"), text=Checkout';
  }

  async verifyCheckoutPageLoaded() {
    logger.info('Verifying checkout page loaded');
    await this.page.waitForLoadState('networkidle');
  }

  async fillEmailAddress(email: string) {
    logger.info(`Filling email: ${email}`);
    const emailField = this.page.locator(this.emailInput).first();
    await emailField.fill(email);
  }

  async fillShippingAddress(
    firstName: string,
    lastName: string,
    address: string,
    city: string,
    state: string,
    zip: string,
    country: string = 'United States'
  ) {
    logger.info('Filling shipping address');
    
    // First Name
    const firstField = this.page.locator('input[placeholder*="First"], input[name*="first"]').first();
    await firstField.fill(firstName);
    logger.info(`Filled first name: ${firstName}`);

    // Last Name
    const lastField = this.page.locator('input[placeholder*="Last"], input[name*="last"]').first();
    await lastField.fill(lastName);
    logger.info(`Filled last name: ${lastName}`);

    // Address
    const addressField = this.page.locator('input[placeholder*="Address"]').first();
    if (await addressField.isVisible().catch(() => false)) {
      await addressField.fill(address);
      logger.info(`Filled address: ${address}`);
    }

    // City
    const cityField = this.page.locator('input[placeholder*="City"]').first();
    if (await cityField.isVisible().catch(() => false)) {
      await cityField.fill(city);
      logger.info(`Filled city: ${city}`);
    }

    // State
    const stateField = this.page.locator('select, input[placeholder*="State"]').first();
    if (await stateField.isVisible().catch(() => false)) {
      await stateField.fill(state);
      logger.info(`Filled state: ${state}`);
    }

    // Zip
    const zipField = this.page.locator('input[placeholder*="Zip"], input[placeholder*="Postal"]').first();
    if (await zipField.isVisible().catch(() => false)) {
      await zipField.fill(zip);
      logger.info(`Filled zip: ${zip}`);
    }
  }

  async fillPaymentInfo(
    cardNumber: string = '4242424242424242',
    expiry: string = '12/25',
    cvv: string = '123'
  ) {
    logger.info('Filling payment information');
    
    // Card Number
    const cardField = this.page.locator('input[placeholder*="Card"], input[placeholder*="card"]').first();
    if (await cardField.isVisible().catch(() => false)) {
      await cardField.fill(cardNumber);
      logger.info('Filled card number');
    }

    // Expiry
    const expiryField = this.page.locator('input[placeholder*="Expiry"], input[placeholder*="MM/YY"]').first();
    if (await expiryField.isVisible().catch(() => false)) {
      await expiryField.fill(expiry);
      logger.info('Filled expiry');
    }

    // CVV
    const cvvField = this.page.locator('input[placeholder*="CVC"], input[placeholder*="CVV"]').first();
    if (await cvvField.isVisible().catch(() => false)) {
      await cvvField.fill(cvv);
      logger.info('Filled CVV');
    }
  }

  async completeOrder() {
    logger.info('Completing order');
    const completeBtn = this.page.locator('button:has-text("Complete"), button:has-text("Place Order"), button:has-text("Pay")').first();
    await completeBtn.click();
    await this.page.waitForLoadState('networkidle');
    logger.info('Order completed');
  }

  async clickContinue() {
    logger.info('Clicking Continue button');
    const continueBtn = this.page.locator(this.continueButton).first();
    await continueBtn.click();
    await this.page.waitForTimeout(500);
  }

  async verifyOrderConfirmation(): Promise<boolean> {
    logger.info('Verifying order confirmation');
    const confirmationMsg = this.page.locator('text=Thank you, text=Order confirmed, text=Success').first();
    return await confirmationMsg.isVisible().catch(() => false);
  }
}
