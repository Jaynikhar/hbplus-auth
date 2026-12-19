import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getAllUsers } from '../services/userService';
import PrimaryButton from '../components/PrimaryButton';
import { COLORS } from '../config/constants';

export default function DashboardScreen() {
  const { user, profile, isAdmin, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loggingOut, setLoggingOut] = useState(false);

  // Only admins load the user list
  useEffect(() => {
    if (isAdmin) {
      getAllUsers().then(setUsers).catch(() => setUsers([]));
    }
  }, [isAdmin]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        {user.photoURL ? (
          <Image source={{ uri: user.photoURL }} style={styles.avatar} />
        ) : null}

        <Text style={styles.title}>Hello, {user.displayName || 'there'} 👋</Text>
        <Text style={styles.email}>{user.email}</Text>

        <View style={[styles.badge, isAdmin && styles.adminBadge]}>
          <Text style={styles.badgeText}>{profile?.role?.toUpperCase()}</Text>
        </View>

        <Text style={styles.info}>
          {isAdmin
            ? 'You have admin access. You can see all registered users below.'
            : 'You are logged in as a standard user.'}
        </Text>

        <PrimaryButton
          title="Logout"
          variant="outline"
          onPress={handleLogout}
          loading={loggingOut}
        />
      </View>

      {isAdmin ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>All Users ({users.length})</Text>
          {users.map((item) => (
            <View key={item.uid} style={styles.row}>
              <Text style={styles.rowName}>{item.name || item.email}</Text>
              <Text style={styles.rowMeta}>
                {item.email} · {item.role}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 20,
    gap: 16,
    backgroundColor: COLORS.background,
  },
  card: {
    width: '100%',
    maxWidth: 600,
    padding: 28,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  email: { fontSize: 15, color: COLORS.muted, marginTop: 4, marginBottom: 12 },
  badge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 16,
  },
  adminBadge: { backgroundColor: COLORS.primary },
  badgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  info: {
    fontSize: 15,
    color: COLORS.muted,
    textAlign: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    alignSelf: 'flex-start',
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  row: {
    alignSelf: 'stretch',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  rowName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  rowMeta: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
});