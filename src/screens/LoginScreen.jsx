import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import useGoogleSignIn from '../hooks/useGoogleSignIn';
import PrimaryButton from '../components/PrimaryButton';
import { ALLOWED_DOMAIN, COLORS } from '../config/constants';

export default function LoginScreen() {
  const { error, setError } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const { signIn, ready } = useGoogleSignIn({ onError: setError });

  const handleLogin = async () => {
    setError('');
    setSubmitting(true);
    await signIn();
    setSubmitting(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>
          Sign in with your official @{ALLOWED_DOMAIN} account to continue.
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <PrimaryButton
          title="Continue with Google"
          onPress={handleLogin}
          loading={submitting}
          disabled={!ready}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: COLORS.background,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    padding: 28,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.muted,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  errorBox: {
    backgroundColor: COLORS.errorBg,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 14,
    textAlign: 'center',
  },
});