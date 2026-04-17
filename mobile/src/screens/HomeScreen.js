import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usersAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useCall } from '../hooks/useCall';
import { connectSocket } from '../services/socket';

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [searching, setSearching] = useState(false);
  const { user } = useAuthStore();
  const { startCall } = useCall();

  useEffect(() => {
    connectSocket().catch(console.error);
  }, []);

  useEffect(() => {
    if (query.length < 2) { setUsers([]); return; }
    const timeout = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await usersAPI.search(query);
        setUsers(data);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Bonjour, {user?.username} 👋</Text>
      <Text style={styles.plan}>Plan actuel : <Text style={styles.planBadge}>{user?.plan}</Text></Text>

      <TextInput
        style={styles.search}
        placeholder="Rechercher un utilisateur..."
        placeholderTextColor="#6b7280"
        value={query}
        onChangeText={setQuery}
      />

      {searching && <ActivityIndicator color="#8b5cf6" style={{ marginTop: 16 }} />}

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.username[0].toUpperCase()}</Text>
            </View>
            <Text style={styles.username}>{item.username}</Text>
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.callBtn, { backgroundColor: '#3b82f6' }]}
                onPress={() => startCall(item.id, 'AUDIO')}
              >
                <Ionicons name="call" size={18} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.callBtn, { backgroundColor: '#8b5cf6' }]}
                onPress={() => startCall(item.id, 'VIDEO')}
              >
                <Ionicons name="videocam" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          query.length >= 2 && !searching ? (
            <Text style={styles.empty}>Aucun utilisateur trouvé</Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 20, paddingTop: 56 },
  greeting: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  plan: { color: '#6b7280', marginBottom: 20 },
  planBadge: { color: '#8b5cf6', fontWeight: '700' },
  search: {
    backgroundColor: '#2d2d44', color: '#fff', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, marginBottom: 8,
  },
  userRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#2d2d44', borderRadius: 12,
    padding: 12, marginVertical: 4,
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#8b5cf6', alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  username: { flex: 1, color: '#fff', fontSize: 15 },
  actions: { flexDirection: 'row', gap: 8 },
  callBtn: { padding: 8, borderRadius: 8 },
  empty: { color: '#6b7280', textAlign: 'center', marginTop: 32 },
});
