import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { getToken, TOKEN_KEY } from './src/utils/storage';
import storage from './src/utils/storage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await storage.getItem(TOKEN_KEY);
      setIsLoggedIn(!!token);
    } catch (error) {
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    await storage.removeItem(TOKEN_KEY);
    setIsLoggedIn(false);
  };

  if (loading) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AppNavigator isLoggedIn={isLoggedIn} />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
