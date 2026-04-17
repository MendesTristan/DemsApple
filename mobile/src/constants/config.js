export const API_URL = __DEV__
  ? 'http://192.168.1.x:4000'   // Replace with your local IP for device testing
  : 'https://api.demsapple.com';

export const SOCKET_URL = API_URL;

export const STRIPE_PUBLISHABLE_KEY = __DEV__
  ? 'pk_test_...'
  : 'pk_live_...';

export const PLANS = {
  FREE: {
    name: 'Free',
    price: '0€',
    features: ['Recherche utilisateurs'],
    color: '#6b7280',
  },
  AUDIO: {
    name: 'Audio',
    price: '4,99€/mois',
    features: ['Appels audio illimités', 'Historique des appels'],
    color: '#3b82f6',
  },
  VIDEO: {
    name: 'Video HD',
    price: '9,99€/mois',
    features: ['Appels vidéo HD', 'Appels audio illimités', 'Historique des appels'],
    color: '#8b5cf6',
  },
  PRO: {
    name: 'Pro',
    price: '19,99€/mois',
    features: ['Conférences multi-participants', 'Vidéo 4K', 'Support prioritaire'],
    color: '#f59e0b',
  },
};
