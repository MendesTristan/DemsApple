import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { subscriptionsAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PLANS } from '../constants/config';

export default function SubscriptionScreen() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(null);

  async function subscribe(plan) {
    setLoading(plan);
    try {
      const { data } = await subscriptionsAPI.checkout(plan);
      await Linking.openURL(data.url);
    } catch (e) {
      Toast.show({ type: 'error', text1: 'Impossible d\'ouvrir le paiement' });
    } finally {
      setLoading(null);
    }
  }

  async function openPortal() {
    setLoading('PORTAL');
    try {
      const { data } = await subscriptionsAPI.portal();
      await Linking.openURL(data.url);
    } catch {
      Toast.show({ type: 'error', text1: 'Portail indisponible' });
    } finally {
      setLoading(null);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Choisissez votre plan</Text>
      <Text style={styles.subtitle}>Plan actuel : <Text style={{ color: '#8b5cf6' }}>{user?.plan}</Text></Text>

      {Object.entries(PLANS).map(([key, plan]) => {
        const isCurrent = user?.plan === key;
        return (
          <View key={key} style={[styles.card, isCurrent && styles.cardActive]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.planName, { color: plan.color }]}>{plan.name}</Text>
              <Text style={styles.price}>{plan.price}</Text>
            </View>

            {plan.features.map((f) => (
              <View key={f} style={styles.feature}>
                <Ionicons name="checkmark-circle" size={16} color={plan.color} />
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}

            {key !== 'FREE' && !isCurrent && (
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: plan.color }]}
                onPress={() => subscribe(key)}
                disabled={loading === key}
              >
                {loading === key
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.btnText}>Souscrire</Text>}
              </TouchableOpacity>
            )}
            {isCurrent && (
              <View style={styles.currentBadge}>
                <Text style={styles.currentText}>Plan actuel</Text>
              </View>
            )}
          </View>
        );
      })}

      {user?.plan !== 'FREE' && (
        <TouchableOpacity style={styles.portalBtn} onPress={openPortal} disabled={loading === 'PORTAL'}>
          {loading === 'PORTAL'
            ? <ActivityIndicator color="#8b5cf6" />
            : <Text style={styles.portalText}>Gérer mon abonnement</Text>}
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 20, paddingTop: 56 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subtitle: { color: '#6b7280', marginBottom: 24 },
  card: {
    backgroundColor: '#2d2d44', borderRadius: 16, padding: 20,
    marginBottom: 16, borderWidth: 2, borderColor: 'transparent',
  },
  cardActive: { borderColor: '#8b5cf6' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  planName: { fontSize: 18, fontWeight: 'bold' },
  price: { color: '#fff', fontSize: 16, fontWeight: '600' },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  featureText: { color: '#d1d5db', fontSize: 14 },
  btn: {
    borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 16,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  currentBadge: {
    backgroundColor: '#374151', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center', marginTop: 16,
  },
  currentText: { color: '#9ca3af', fontWeight: '600' },
  portalBtn: {
    borderWidth: 1, borderColor: '#8b5cf6', borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginTop: 8,
  },
  portalText: { color: '#8b5cf6', fontWeight: '600', fontSize: 15 },
});
