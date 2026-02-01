import { defineStore } from 'pinia';
import { getUserProfile, logout as authLogout, removeToken } from '../utils/auth';

interface UserState {
  user: {
    id: string;
    nickname: string;
    avatar: string;
    phone: string;
    balance: number;
    vipLevel: number;
    vehicleCount: number;
  } | null;
  isLoggedIn: boolean;
  loading: boolean;
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    user: null,
    isLoggedIn: false,
    loading: false,
  }),

  getters: {
    balance: (state) => state.user?.balance || 0,
    nickname: (state) => state.user?.nickname || '未登录',
    avatar: (state) => state.user?.avatar || '/static/images/default-avatar.png',
    vipLevel: (state) => state.user?.vipLevel || 0,
  },

  actions: {
    async fetchUserProfile() {
      this.loading = true;
      try {
        const profile = await getUserProfile();
        this.user = profile;
        this.isLoggedIn = true;
      } catch (error) {
        this.user = null;
        this.isLoggedIn = false;
      } finally {
        this.loading = false;
      }
    },

    setUser(user: UserState['user']) {
      this.user = user;
      this.isLoggedIn = !!user;
    },

    updateBalance(amount: number) {
      if (this.user) {
        this.user.balance += amount;
      }
    },

    async logout() {
      try {
        await authLogout();
      } catch (e) {
      } finally {
        this.user = null;
        this.isLoggedIn = false;
        removeToken();
      }
    },

    clearUser() {
      this.user = null;
      this.isLoggedIn = false;
    },
  },
});
