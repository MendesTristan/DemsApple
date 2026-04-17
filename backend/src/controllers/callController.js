const prisma = require('../lib/prisma');
const { v4: uuidv4 } = require('uuid');

// POST /api/calls/initiate
async function initiateCall(req, res) {
  const { receiverId, callType } = req.body;

  if (!['AUDIO', 'VIDEO'].includes(callType)) {
    return res.status(400).json({ error: 'callType must be AUDIO or VIDEO' });
  }

  // Video calls require at least VIDEO plan
  if (callType === 'VIDEO' && !['VIDEO', 'PRO'].includes(req.userPlan)) {
    return res.status(403).json({
      error: 'Video calls require the VIDEO plan',
      requiredPlan: 'VIDEO',
      currentPlan: req.userPlan,
    });
  }

  const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
  if (!receiver) return res.status(404).json({ error: 'Receiver not found' });

  const call = await prisma.call.create({
    data: {
      id: uuidv4(),
      callerId: req.user.userId,
      receiverId,
      type: callType,
      status: 'PENDING',
    },
  });

  res.status(201).json(call);
}

// PATCH /api/calls/:id/status
async function updateCallStatus(req, res) {
  const { status } = req.body;
  const { id } = req.params;

  if (!['PENDING', 'ACTIVE', 'ENDED', 'MISSED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const call = await prisma.call.findUnique({ where: { id } });
  if (!call) return res.status(404).json({ error: 'Call not found' });

  const isParticipant =
    call.callerId === req.user.userId || call.receiverId === req.user.userId;
  if (!isParticipant) return res.status(403).json({ error: 'Forbidden' });

  const data = { status };
  if (status === 'ACTIVE') data.startedAt = new Date();
  if (status === 'ENDED' || status === 'MISSED') {
    data.endedAt = new Date();
    if (call.startedAt) {
      data.duration = Math.floor((Date.now() - call.startedAt.getTime()) / 1000);
    }
  }

  const updated = await prisma.call.update({ where: { id }, data });
  res.json(updated);
}

// GET /api/calls/history
async function callHistory(req, res) {
  const calls = await prisma.call.findMany({
    where: {
      OR: [{ callerId: req.user.userId }, { receiverId: req.user.userId }],
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      caller: { select: { id: true, username: true, avatarUrl: true } },
      receiver: { select: { id: true, username: true, avatarUrl: true } },
    },
  });
  res.json(calls);
}

module.exports = { initiateCall, updateCallStatus, callHistory };
