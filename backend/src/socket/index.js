const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

// Map userId -> socketId for routing calls
const onlineUsers = new Map();

function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: '*' },
  });

  // Authenticate socket connections via JWT and attach username
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Unauthorized'));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, username: true },
      });
      if (!user) return next(new Error('User not found'));
      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.username} (${socket.userId})`);
    onlineUsers.set(socket.userId, socket.id);

    // ─── WebRTC Signaling ───────────────────────────────────────────

    // Caller initiates a call — sends caller info to receiver
    socket.on('call:initiate', ({ targetUserId, callType, callId }) => {
      const targetSocket = onlineUsers.get(targetUserId);
      if (!targetSocket) {
        socket.emit('call:error', { message: 'User is offline' });
        return;
      }
      io.to(targetSocket).emit('call:incoming', {
        callId,
        callType,
        callerId: socket.userId,
        callerName: socket.username,
      });
    });

    // Receiver accepts the call — notify caller to start WebRTC offer
    socket.on('call:accept', ({ callId, callerId }) => {
      const callerSocket = onlineUsers.get(callerId);
      if (callerSocket) {
        io.to(callerSocket).emit('call:accepted', { callId });
      }
    });

    // Receiver rejects the call
    socket.on('call:reject', ({ callId, callerId }) => {
      const callerSocket = onlineUsers.get(callerId);
      if (callerSocket) {
        io.to(callerSocket).emit('call:rejected', { callId });
      }
    });

    // Exchange WebRTC offer
    socket.on('webrtc:offer', ({ targetUserId, offer, callId }) => {
      const targetSocket = onlineUsers.get(targetUserId);
      if (targetSocket) {
        io.to(targetSocket).emit('webrtc:offer', {
          offer,
          callId,
          from: socket.userId,
        });
      }
    });

    // Exchange WebRTC answer
    socket.on('webrtc:answer', ({ targetUserId, answer, callId }) => {
      const targetSocket = onlineUsers.get(targetUserId);
      if (targetSocket) {
        io.to(targetSocket).emit('webrtc:answer', {
          answer,
          callId,
          from: socket.userId,
        });
      }
    });

    // Exchange ICE candidates
    socket.on('webrtc:ice-candidate', ({ targetUserId, candidate, callId }) => {
      const targetSocket = onlineUsers.get(targetUserId);
      if (targetSocket) {
        io.to(targetSocket).emit('webrtc:ice-candidate', {
          candidate,
          callId,
          from: socket.userId,
        });
      }
    });

    // End call
    socket.on('call:end', ({ targetUserId, callId }) => {
      const targetSocket = onlineUsers.get(targetUserId);
      if (targetSocket) {
        io.to(targetSocket).emit('call:ended', { callId });
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.username} (${socket.userId})`);
      onlineUsers.delete(socket.userId);
    });
  });

  return io;
}

module.exports = { initSocket };
