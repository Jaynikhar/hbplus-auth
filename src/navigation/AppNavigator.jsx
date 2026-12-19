import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import Loader from '../components/Loader';

const Stack = createNativeStackNavigator();

// Makes URLs work in the browser: /login and /dashboard
const linking = {
  prefixes: [],
  config: {
    screens: {
      Login: 'login',
      Dashboard: 'dashboard',
    },
  },
};

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/*
          PROTECTED ROUTES:
          The Dashboard screen only exists when a user is logged in.
          If someone types /dashboard without logging in, that route
          doesn't exist for them, so they land on Login.
        */}
        {user ? (
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}