import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { disconnectSocket } from '../services/socket';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  async function handleLogout() {
    disconnectSocket();
    await logout();
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user?.username?.[0]?.toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{user?.username}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <View style={styles.planBadge}>
        <Ionicons name="star" size={16} color="#f59e0b" />
        <Text style={styles.planText}>Plan {user?.plan}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Compte</Text>
        <View style={styles.row}>
          <Ionicons name="mail-outline" size={20} color="#6b7280" />
          <Text style={styles.rowText}>{user?.email}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons name="calendar-outline" size={20} color="#6b7280" />
          <Text style={styles.rowText}>
            Membre depuis {new Date(user?.createdAt).toLocaleDateString('fr-FR')}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', padding: 20, paddingTop: 56, alignItems: 'center' },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#8b5cf6', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  name: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  email: { color: '#6b7280', fontSize: 14, marginBottom: 12 },
  planBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#2d2d44', paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, marginBottom: 32,
  },
  planText: { color: '#f59e0b', fontWeight: '600' },
  section: { width: '100%', backgroundColor: '#2d2d44', borderRadius: 16, padding: 16, marginBottom: 24 },
  sectionTitle: { color: '#6b7280', fontSize: 12, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rowText: { color: '#d1d5db', fontSize: 14 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 24,
    borderWidth: 1, borderColor: '#ef4444', borderRadius: 12,
  },
  logoutText: { color: '#ef4444', fontWeight: '600', fontSize: 15 },
});
