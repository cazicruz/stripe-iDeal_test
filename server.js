require('dotenv').config();
const express = require('express');
const path = require('path');
const Stripe = require('stripe');

const app = express();
const port = process.env.PORT || 4242;
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = Stripe(stripeSecretKey);

app.use(express.static(path.join(__dirname, 'public')));
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
// JSON parser only for normal routes
app.use('/create-checkout-session', express.json());
app.use('/config', express.json());
app.post('/create-checkout-session', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'ideal'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'Mini Ecom Widget',
              description: 'A simple single-product checkout example.',
              images: ['https://placehold.co/400x300?text=Mini+Ecom+Widget']
            },
            unit_amount: 2500
          },
          quantity: 1
        }
      ],
      success_url: `${req.headers.origin}/success.html`,
      cancel_url: `${req.headers.origin}/cancel.html`
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout session error:', error);
    res.status(500).json({ error: 'Unable to create checkout session' });
  }
});

app.get('/config', (req, res) => {
  res.json({ publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_YOUR_PUBLISHABLE_KEY' });
});

async function fulfillCheckout(sessionId) {
  // Don't put any keys in code. See https://docs.stripe.com/keys-best-practices.
  // Find your keys at https://dashboard.stripe.com/apikeys.
  // const stripe =stripe

  console.log('Fulfilling Checkout Session ' + sessionId);

  // TODO: Make this function safe to run multiple times,
  // even concurrently, with the same session ID

  // TODO: Make sure fulfillment hasn't already been
  // performed for this Checkout Session

  // Retrieve the Checkout Session from the API with line_items expanded
  const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['line_items'],
  });

  // Check the Checkout Session's payment_status property
  // to determine if fulfillment should be performed
  if (checkoutSession.payment_status === 'paid') {
    // TODO: Perform fulfillment of the line items

    // TODO: Record/save fulfillment status for this
    // Checkout Session
  }
}

app.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (request, response) => {
  const payload = request.body;
  // console.log('Received webhook:', payload);
  const sig = request.headers['stripe-signature'];
  console.log('Received webhook with signature:', sig);

  let event;

  try {
    event = stripe.webhooks.constructEvent(payload, sig, endpointSecret);
  } catch (err) {
    return response.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (
    event.type === 'checkout.session.completed'
    || event.type === 'checkout.session.async_payment_succeeded'
  ) {
    await fulfillCheckout(event.data.object.id);
    console.log('Checkout session completed:', event.data);
  }

  response.status(200).end();
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
  console.log('Set STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY before starting for Stripe integration.');
});
