import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { callsAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

function formatDuration(seconds) {
  if (!seconds) return '--';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function CallHistoryScreen() {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    callsAPI.history()
      .then(({ data }) => setCalls(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator color="#8b5cf6" style={{ flex: 1, backgroundColor: '#1a1a2e' }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Historique</Text>
      <FlatList
        data={calls}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isCaller = item.callerId === user.id;
          const peer = isCaller ? item.receiver : item.caller;
          const missed = item.status === 'MISSED';
          return (
            <View style={styles.row}>
              <View style={styles.icon}>
                <Ionicons
                  name={item.type === 'VIDEO' ? 'videocam' : 'call'}
                  size={20}
                  color={missed ? '#ef4444' : '#8b5cf6'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.peer}>{peer?.username}</Text>
                <Text style={styles.meta}>
                  {isCaller ? 'Sortant' : 'Entrant'} · {item.type === 'VIDEO' ? 'Vidéo' : 'Audio'}
                  {missed ? ' · Manqué' : ''}
                </Text>
              </View>
              <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>Aucun appel pour le moment</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 20, paddingTop: 56 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#2d2d44', borderRadius: 12,
    padding: 14, marginBottom: 8,
  },
  icon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  peer: { color: '#fff', fontWeight: '600', fontSize: 15 },
  meta: { color: '#6b7280', fontSize: 12, marginTop: 2 },
  duration: { color: '#9ca3af', fontSize: 13 },
  empty: { color: '#6b7280', textAlign: 'center', marginTop: 48 },
});
