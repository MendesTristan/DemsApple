const prisma = require('../lib/prisma');

// Plans hierarchy: FREE < AUDIO < VIDEO < PRO
const PLAN_RANK = { FREE: 0, AUDIO: 1, VIDEO: 2, PRO: 3 };

function requirePlan(minPlan) {
  return async (req, res, next) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Treat expired subscriptions as FREE
    const isExpired =
      user.plan !== 'FREE' &&
      user.subscriptionEnds &&
      user.subscriptionEnds <= new Date();

    const effectivePlan = isExpired ? 'FREE' : user.plan;

    if (PLAN_RANK[effectivePlan] < PLAN_RANK[minPlan]) {
      return res.status(403).json({
        error: effectivePlan === 'FREE'
          ? 'Subscription required'
          : `This feature requires the ${minPlan} plan`,
        requiredPlan: minPlan,
        currentPlan: effectivePlan,
      });
    }

    req.userPlan = effectivePlan;
    next();
  };
}

module.exports = { requirePlan };
