const prisma = require('../lib/prisma');

// GET /api/users/search?q=username
async function searchUsers(req, res) {
  const { q } = req.query;
  if (!q || q.length < 2) return res.status(400).json({ error: 'Query too short' });

  const users = await prisma.user.findMany({
    where: {
      username: { contains: q, mode: 'insensitive' },
      NOT: { id: req.user.userId },
    },
    select: { id: true, username: true, avatarUrl: true, plan: true },
    take: 20,
  });
  res.json(users);
}

// GET /api/users/:id
async function getUser(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: { id: true, username: true, avatarUrl: true, plan: true, createdAt: true },
  });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
}

// PATCH /api/users/me
async function updateMe(req, res) {
  const { username, avatarUrl } = req.body;
  const data = {};
  if (username) data.username = username;
  if (avatarUrl) data.avatarUrl = avatarUrl;

  const user = await prisma.user.update({
    where: { id: req.user.userId },
    data,
    select: { id: true, email: true, username: true, avatarUrl: true, plan: true },
  });
  res.json(user);
}

module.exports = { searchUsers, getUser, updateMe };
