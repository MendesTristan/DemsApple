import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { RTCView } from 'react-native-webrtc';
import { Ionicons } from '@expo/vector-icons';
import { useCallStore } from '../store/callStore';
import { useCall } from '../hooks/useCall';

export default function CallScreen({ route }) {
  const { callType, peerId } = route.params;
  const { localStream, remoteStream, isMuted, isCameraOff } = useCallStore();
  const { hangUp, handleToggleMute, handleToggleCamera } = useCall();

  const isVideo = callType === 'VIDEO';

  return (
    <View style={styles.container}>
      {/* Remote video (full screen) */}
      {isVideo && remoteStream ? (
        <RTCView
          streamURL={remoteStream.toURL()}
          style={StyleSheet.absoluteFill}
          objectFit="cover"
        />
      ) : (
        <View style={styles.audioBackground}>
          <Ionicons name="person-circle" size={100} color="#8b5cf6" />
          <Text style={styles.peerName}>En appel...</Text>
        </View>
      )}

      {/* Local video (picture-in-picture) */}
      {isVideo && localStream && !isCameraOff && (
        <View style={styles.pip}>
          <RTCView
            streamURL={localStream.toURL()}
            style={styles.pipVideo}
            objectFit="cover"
            mirror
          />
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlBtn, isMuted && styles.controlActive]}
          onPress={handleToggleMute}
        >
          <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.hangupBtn} onPress={hangUp}>
          <Ionicons name="call" size={28} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>

        {isVideo && (
          <TouchableOpacity
            style={[styles.controlBtn, isCameraOff && styles.controlActive]}
            onPress={handleToggleCamera}
          >
            <Ionicons name={isCameraOff ? 'videocam-off' : 'videocam'} size={24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  audioBackground: {
    flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center',
  },
  peerName: { color: '#fff', fontSize: 20, marginTop: 16 },
  pip: {
    position: 'absolute', top: 60, right: 16,
    width: 100, height: 150, borderRadius: 12, overflow: 'hidden',
    borderWidth: 2, borderColor: '#8b5cf6',
  },
  pipVideo: { width: '100%', height: '100%' },
  controls: {
    position: 'absolute', bottom: 48,
    width: '100%', flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 24,
  },
  controlBtn: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  controlActive: { backgroundColor: '#4b5563' },
  hangupBtn: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center',
  },
});
