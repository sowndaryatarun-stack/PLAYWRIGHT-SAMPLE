# Playwright E-Commerce Test Automation

A comprehensive test automation framework using Playwright with Page Object Model (POM) architecture for testing the Sauce Demo Shopify store.

## Project Overview

This project demonstrates best practices in Playwright test automation using the Page Object Model design pattern. It includes:
- Modular page classes for maintainability
- Winston logger integration for detailed test logging
- Allure reporting for test results
- Comprehensive test coverage for e-commerce workflows
- Smoke test tagging support

## Project Structure

```
playwrite-sample/
├── pages/                          # Page Object Model classes
│   ├── BasePage.ts                 # Base class with common methods
│   ├── HomePage.ts                 # Home page object
│   ├── ProductPage.ts              # Product page object
│   ├── CartPage.ts                 # Cart page object
│   └── CheckoutPage.ts             # Checkout page object
├── tests/                          # Test files
│   ├── example.spec.ts             # Basic example tests
│   ├── locatorslabs.spec.ts        # E-commerce workflow tests
│   └── sauce-demo-pom.spec.ts      # POM-based e-commerce tests
├── util/                           # Utility modules
│   └── logger.ts                   # Winston logger configuration
├── playwright.config.ts            # Playwright configuration
├── package.json                    # Dependencies and scripts
└── README.md                       # This file
```

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Install Playwright browsers:
```bash
npx playwright install
```

## Configuration

### Playwright Config (playwright.config.ts)

- **testDir**: `./tests` - Location of test files
- **reporter**: Allure Playwright - Test report generation
- **headed**: `true` - Run tests with browser UI visible
- **screenshot**: `only-on-failure` - Capture screenshots on test failure
- **trace**: `on-first-retry` - Collect trace on first retry
- **projects**: Chrome (Chromium) only

### Logger Configuration (util/logger.ts)

Winston logger is configured to output:
- Console logs with timestamp and log level
- File logs to `test.log` in the project root

## Running Tests

### All Tests
```bash
npx playwright test
```

### Specific Test File
```bash
npx playwright test tests/sauce-demo-pom.spec.ts
```

### Smoke Tests Only
```bash
npx playwright test --grep @smoke
```

### Headed Mode (with browser visible)
```bash
npx playwright test --headed
```

### Headed + Specific File
```bash
npx playwright test tests/sauce-demo-pom.spec.ts --headed
```

### Debug Mode
```bash
npx playwright test --debug
```

## Test Reports

### HTML Report
```bash
npx playwright show-report
```

### Allure Report
```bash
npx allure generate ./allure-results --clean
npx allure open ./allure-report
```

## Page Object Model Structure

### BasePage.ts
Base class containing common utilities shared across all pages:
- `navigateTo()` - Navigate to a URL
- `click()` - Click an element
- `fill()` - Fill input fields
- `getText()` - Get element text
- `isVisible()` - Check element visibility
- `waitForElement()` - Wait for element presence

### HomePage.ts
Methods for interacting with the home page:
- `navigateToHome()` - Navigate to home page
- `getProductByName()` - Get product by name
- `clickProductByName()` - Click product by name
- `getAllProducts()` - Get all available products
- `getHomePageTitle()` - Get page title

### ProductPage.ts
Methods for product page interactions:
- `addToCart()` - Add product to cart
- `getProductTitle()` - Get product title
- `getProductPrice()` - Get product price
- `isAddToCartButtonVisible()` - Verify add to cart button
- `goToCart()` - Navigate to cart

### CartPage.ts
Methods for cart page interactions:
- `getCartItemCount()` - Get number of items in cart
- `verifyItemInCart()` - Verify specific item in cart
- `getCartTotal()` - Get cart total price
- `isCartEmpty()` - Check if cart is empty
- `proceedToCheckout()` - Navigate to checkout
- `removeItem()` - Remove item from cart

### CheckoutPage.ts
Methods for checkout process:
- `fillEmailAddress()` - Enter email
- `fillShippingAddress()` - Fill shipping details
- `fillPaymentInfo()` - Fill payment details
- `completeOrder()` - Complete purchase
- `verifyOrderConfirmation()` - Verify order success

## Test Scenarios

### sauce-demo-pom.spec.ts

1. **Navigate to home and verify page loaded** (@smoke)
   - Navigates to Sauce Demo homepage
   - Verifies page title contains "Sauce Demo"

2. **Add product to cart** (@smoke)
   - Navigates to home
   - Clicks on Grey jacket product
   - Adds product to cart

3. **Add product to cart and proceed to checkout** (@smoke)
   - Adds product to cart
   - Verifies cart has items
   - Navigates to checkout page

4. **Complete full checkout flow** (@smoke)
   - Adds product to cart
   - Navigates to checkout
   - Verifies checkout page loaded

### locatorslabs.spec.ts

1. **Launch app verify**
   - Navigates to Sauce Demo
   - Clicks Home link
   - Verifies home page content

2. **Add to cart and checkout**
   - Navigates to site
   - Clicks Grey jacket product
   - Adds to cart
   - Proceeds to checkout

## Logging

All actions are logged via Winston logger with timestamps. Logs appear:
- **Console**: Real-time test execution logs
- **File**: `test.log` in project root with complete test execution details

### Log Format
```
2026-03-05 13:03:05 [INFO]: Navigating to Sauce Demo home page
2026-03-05 13:03:10 [INFO]: Test: Navigate to home - completed
```

## CI/CD Integration

The Playwright config supports CI/CD environments:
- Detects CI environment via `process.env.CI`
- Adjusts retries, workers, and other settings for CI runs
- Supports parallel test execution

## Dependencies

- **@playwright/test**: ^1.x - Playwright test framework
- **winston**: ^3.x - Logging library
- **allure-playwright**: Latest - Allure reporter for Playwright

## Best Practices Implemented

1. **Page Object Model** - Separates test logic from page interactions
2. **Logger Integration** - Comprehensive logging for debugging
3. **Base Classes** - DRY principle with shared functionality
4. **Selector Management** - Centralized selector definitions
5. **Wait Strategies** - Proper wait mechanisms (networkidle, explicit waits)
6. **Error Handling** - Try-catch blocks for robust test execution
7. **Test Tagging** - Support for test categorization (@smoke tags)
8. **Headed Mode** - Easy debugging with browser visibility

## Troubleshooting

### Tests Timing Out
- Increase timeout in playwright.config.ts
- Add explicit waits: `await page.waitForLoadState('networkidle')`

### Selectors Not Finding Elements
- Use Playwright Inspector: `npx playwright test --debug`
- Run codegen to identify correct selectors: `npx playwright codegen`

### Logger Not Working
- Verify winston is installed: `npm list winston`
- Check logger.ts is importing correctly
- Ensure test.log is writable

### Allure Report Issues
- Ensure allure-results directory exists
- Install Allure if not present: `npm install -g allure-commandline`
- Check allure version: `allure --version`

## Contributing

When adding new tests:
1. Create tests in the `tests/` directory
2. Use Page Objects from `pages/` directory
3. Add appropriate logging via logger
4. Tag smoke tests with `@smoke`
5. Follow existing naming conventions

## License

MIT

## Contact

For questions or issues, please refer to the Playwright documentation at https://playwright.dev
