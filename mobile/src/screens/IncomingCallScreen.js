import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCallStore } from '../store/callStore';
import { useCall } from '../hooks/useCall';

export default function IncomingCallScreen() {
  const { incomingCall } = useCallStore();
  const { acceptCall, rejectCall } = useCall();

  if (!incomingCall) return null;

  const { callId, callType, callerId, callerName } = incomingCall;

  return (
    <View style={styles.container}>
      <Ionicons name="person-circle" size={100} color="#8b5cf6" />
      <Text style={styles.name}>{callerName || 'Utilisateur'}</Text>
      <Text style={styles.type}>
        Appel {callType === 'VIDEO' ? 'vidéo' : 'audio'} entrant
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, styles.reject]}
          onPress={() => rejectCall(callId, callerId)}
        >
          <Ionicons name="call" size={28} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.accept]}
          onPress={() => acceptCall(callId, callerId, callType)}
        >
          <Ionicons name="call" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#1a1a2e',
    alignItems: 'center', justifyContent: 'center',
  },
  name: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginTop: 16 },
  type: { color: '#6b7280', fontSize: 16, marginTop: 8, marginBottom: 48 },
  actions: { flexDirection: 'row', gap: 48 },
  btn: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center',
  },
  reject: { backgroundColor: '#ef4444' },
  accept: { backgroundColor: '#22c55e' },
});
