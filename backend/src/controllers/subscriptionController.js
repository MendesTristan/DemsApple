const prisma = require('../lib/prisma');
const {
  stripe,
  createCheckoutSession,
  createPortalSession,
  cancelSubscription,
} = require('../services/stripeService');

// POST /api/subscriptions/checkout
async function checkout(req, res) {
  const { plan } = req.body;
  if (!['AUDIO', 'VIDEO', 'PRO'].includes(plan)) {
    return res.status(400).json({ error: 'Invalid plan' });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  const session = await createCheckoutSession({ user, plan, prisma });

  res.json({ url: session.url });
}

// POST /api/subscriptions/portal
async function portal(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  if (!user.stripeCustomerId) {
    return res.status(400).json({ error: 'No active subscription' });
  }
  const session = await createPortalSession(user.stripeCustomerId);
  res.json({ url: session.url });
}

// DELETE /api/subscriptions
async function cancel(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  if (!user.subscriptionId) {
    return res.status(400).json({ error: 'No active subscription' });
  }
  await cancelSubscription(user.subscriptionId);
  res.json({ message: 'Subscription cancelled' });
}

// POST /webhook/stripe  (raw body, no auth middleware)
async function stripeWebhook(req, res) {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const { userId, plan } = session.metadata;
      await prisma.user.update({
        where: { id: userId },
        data: {
          plan,
          subscriptionId: session.subscription,
          stripeCustomerId: session.customer,
        },
      });
      break;
    }
    case 'invoice.paid': {
      const invoice = event.data.object;
      const sub = await stripe.subscriptions.retrieve(invoice.subscription);
      const periodEnd = new Date(sub.current_period_end * 1000);
      await prisma.user.updateMany({
        where: { subscriptionId: invoice.subscription },
        data: { subscriptionEnds: periodEnd },
      });
      break;
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object;
      await prisma.user.updateMany({
        where: { subscriptionId: sub.id },
        data: { plan: 'FREE', subscriptionId: null, subscriptionEnds: null },
      });
      break;
    }
  }

  res.json({ received: true });
}

module.exports = { checkout, portal, cancel, stripeWebhook };
