import React, { useEffect } from 'react';
import { StripeProvider } from '@stripe/stripe-react-native';
import Toast from 'react-native-toast-message';
import Navigation from './src/navigation';
import { useAuthStore } from './src/store/authStore';
import { STRIPE_PUBLISHABLE_KEY } from './src/constants/config';

export default function App() {
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    init();
  }, []);

  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <Navigation />
      <Toast />
    </StripeProvider>
  );
}
