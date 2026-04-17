import { create } from 'zustand';

export const useCallStore = create((set) => ({
  activeCall: null,        // { callId, callType, peer, status }
  incomingCall: null,      // { callId, callType, callerId, callerName }
  localStream: null,
  remoteStream: null,
  isMuted: false,
  isCameraOff: false,

  setActiveCall: (call) => set({ activeCall: call }),
  setIncomingCall: (call) => set({ incomingCall: call }),
  setLocalStream: (stream) => set({ localStream: stream }),
  setRemoteStream: (stream) => set({ remoteStream: stream }),
  setMuted: (v) => set({ isMuted: v }),
  setCameraOff: (v) => set({ isCameraOff: v }),

  clearCall: () =>
    set({
      activeCall: null,
      incomingCall: null,
      localStream: null,
      remoteStream: null,
      isMuted: false,
      isCameraOff: false,
    }),
}));
