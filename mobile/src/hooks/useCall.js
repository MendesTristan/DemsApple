import { useEffect, useCallback, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { getSocket, connectSocket } from '../services/socket';
import {
  createPeerConnection,
  createOffer,
  handleOffer,
  handleAnswer,
  addIceCandidate,
  getLocalStream,
  endCall,
  toggleMute,
  toggleCamera,
} from '../services/webrtc';
import { callsAPI } from '../services/api';
import { useCallStore } from '../store/callStore';

export function useCall() {
  const navigation = useNavigation();
  const {
    activeCall,
    setActiveCall,
    setIncomingCall,
    setLocalStream,
    setRemoteStream,
    setMuted,
    setCameraOff,
    clearCall,
  } = useCallStore();

  // Ref to hold pending call info for the caller side (survives re-renders)
  const pendingCallRef = useRef(null);

  useEffect(() => {
    let socket = getSocket();
    let cancelled = false;

    // If socket isn't ready yet, wait for it
    if (!socket) {
      connectSocket().then((s) => {
        if (cancelled) return;
        socket = s;
        attachListeners();
      });
    } else {
      attachListeners();
    }

    function attachListeners() {
      if (!socket) return;

    // Receiver gets an incoming call notification
    socket.on('call:incoming', ({ callId, callType, callerId, callerName }) => {
      setIncomingCall({ callId, callType, callerId, callerName });
      navigation.navigate('IncomingCall');
    });

    // Caller: receiver accepted — NOW start WebRTC (get stream + send offer)
    socket.on('call:accepted', async ({ callId }) => {
      const pending = pendingCallRef.current;
      if (!pending || pending.callId !== callId) return;

      const stream = await getLocalStream(pending.callType === 'VIDEO');
      setLocalStream(stream);

      createPeerConnection(
        (remoteStream) => setRemoteStream(remoteStream),
        (candidate) =>
          socket.emit('webrtc:ice-candidate', {
            targetUserId: pending.peerId,
            candidate,
            callId,
          })
      );

      const offer = await createOffer();
      socket.emit('webrtc:offer', { targetUserId: pending.peerId, offer, callId });

      await callsAPI.updateStatus(callId, 'ACTIVE');
      setActiveCall({ ...pending, status: 'ACTIVE' });
    });

    socket.on('call:rejected', () => {
      pendingCallRef.current = null;
      clearCall();
      navigation.goBack();
    });

    socket.on('call:ended', () => {
      pendingCallRef.current = null;
      endCall();
      clearCall();
      navigation.goBack();
    });

    // Receiver: gets the WebRTC offer after accepting
    socket.on('webrtc:offer', async ({ offer, callId, from }) => {
      // localStream was already obtained in acceptCall
      createPeerConnection(
        (stream) => setRemoteStream(stream),
        (candidate) =>
          socket.emit('webrtc:ice-candidate', {
            targetUserId: from,
            candidate,
            callId,
          })
      );
      const answer = await handleOffer(offer);
      socket.emit('webrtc:answer', { targetUserId: from, answer, callId });
    });

    socket.on('webrtc:answer', async ({ answer }) => {
      await handleAnswer(answer);
    });

    socket.on('webrtc:ice-candidate', async ({ candidate }) => {
      await addIceCandidate(candidate);
    });

    } // end attachListeners

    return () => {
      cancelled = true;
      if (socket) {
        socket.off('call:incoming');
        socket.off('call:accepted');
        socket.off('call:rejected');
        socket.off('call:ended');
        socket.off('webrtc:offer');
        socket.off('webrtc:answer');
        socket.off('webrtc:ice-candidate');
      }
    };
  }, []);

  // Caller initiates — only sends call:initiate, waits for accepted before WebRTC
  const startCall = useCallback(async (receiverId, callType) => {
    const socket = getSocket();
    const { data: call } = await callsAPI.initiate(receiverId, callType);

    const pending = { callId: call.id, callType, peerId: receiverId, status: 'PENDING' };
    pendingCallRef.current = pending;
    setActiveCall(pending);

    socket.emit('call:initiate', { targetUserId: receiverId, callType, callId: call.id });
    navigation.navigate('Call', { callId: call.id, callType, peerId: receiverId });
  }, []);

  // Receiver accepts — get local stream FIRST, then emit accept so caller sends offer
  const acceptCall = useCallback(async (callId, callerId, callType) => {
    const socket = getSocket();

    const stream = await getLocalStream(callType === 'VIDEO');
    setLocalStream(stream);

    socket.emit('call:accept', { callId, callerId });
    setActiveCall({ callId, callType, peerId: callerId, status: 'ACTIVE' });
    navigation.navigate('Call', { callId, callType, peerId: callerId });
  }, []);

  const rejectCall = useCallback((callId, callerId) => {
    const socket = getSocket();
    socket.emit('call:reject', { callId, callerId });
    clearCall();
  }, []);

  const hangUp = useCallback(async () => {
    const socket = getSocket();
    const call = activeCall || pendingCallRef.current;
    if (call) {
      socket.emit('call:end', { targetUserId: call.peerId, callId: call.callId });
      await callsAPI.updateStatus(call.callId, 'ENDED');
    }
    pendingCallRef.current = null;
    endCall();
    clearCall();
    navigation.goBack();
  }, [activeCall]);

  const handleToggleMute = useCallback(() => {
    const muted = toggleMute();
    setMuted(muted);
  }, []);

  const handleToggleCamera = useCallback(() => {
    const off = toggleCamera();
    setCameraOff(off);
  }, []);

  return { startCall, acceptCall, rejectCall, hangUp, handleToggleMute, handleToggleCamera };
}
