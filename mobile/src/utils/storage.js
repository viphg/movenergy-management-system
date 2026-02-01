import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  setItem: async (key, value) => {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (e) {
      console.error('AsyncStorage setItem error:', e);
    }
  },
  getItem: async (key) => {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (e) {
      console.error('AsyncStorage getItem error:', e);
      return null;
    }
  },
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.error('AsyncStorage removeItem error:', e);
    }
  }
};

export const TOKEN_KEY = 'token';
export const USER_KEY = 'user';

export const getToken = () => storage.getItem(TOKEN_KEY);
export const setToken = (token) => storage.setItem(TOKEN_KEY, token);
export const removeToken = () => storage.removeItem(TOKEN_KEY);
