const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PLANS = {
  AUDIO: process.env.STRIPE_PRICE_AUDIO,
  VIDEO: process.env.STRIPE_PRICE_VIDEO,
  PRO: process.env.STRIPE_PRICE_PRO,
};

async function getOrCreateCustomer(user) {
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const customer = await stripe.customers.create({
    email: user.email,
    metadata: { userId: user.id },
  });
  return customer.id;
}

async function createCheckoutSession({ user, plan, prisma }) {
  const priceId = PLANS[plan];
  if (!priceId) throw new Error(`Unknown plan: ${plan}`);

  const customerId = await getOrCreateCustomer(user);

  // Save customerId if new
  if (!user.stripeCustomerId) {
    await prisma.user.update({
      where: { id: user.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.CLIENT_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/subscription/cancel`,
    metadata: { userId: user.id, plan },
  });

  return session;
}

async function createPortalSession(customerId) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.CLIENT_URL}/profile`,
  });
  return session;
}

async function cancelSubscription(subscriptionId) {
  return stripe.subscriptions.cancel(subscriptionId);
}

module.exports = { stripe, createCheckoutSession, createPortalSession, cancelSubscription };
