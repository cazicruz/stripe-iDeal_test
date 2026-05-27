# Mini E-commerce App with Stripe Checkout

This is a small demo app with one product and a Stripe Checkout integration.

## Setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Create a `.env` file or set environment variables:

   ```powershell
   $env:STRIPE_SECRET_KEY = 'sk_test_...'
   $env:STRIPE_PUBLISHABLE_KEY = 'pk_test_...'
   ```

3. Start the app:

   ```powershell
   npm start
   ```

4. Open `http://localhost:4242` in your browser.

## Notes

- The app uses Express to serve a static storefront and a `/create-checkout-session` endpoint.
- Replace the placeholder Stripe keys with your own test keys from the Stripe dashboard.
- The product is a single item priced at $25.00.
# stripe-iDeal_test
