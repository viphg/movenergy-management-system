import { get, post } from './request';

interface LoginParams {
  phone: string;
  code?: string;
  password?: string;
}

interface LoginResult {
  token: string;
  user: {
    id: string;
    nickname: string;
    avatar: string;
    phone: string;
    balance: number;
  };
}

export async function loginByPhone(params: LoginParams): Promise<LoginResult> {
  return post<LoginResult>('/auth/login', params);
}

export async function getPhoneCode(phone: string): Promise<void> {
  return post('/auth/send-code', { phone });
}

export async function getWechatCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (loginRes) => {
        resolve(loginRes.code);
      },
      fail: (err) => {
        reject(err);
      },
    });
  });
}

export async function loginByWechat(code: string): Promise<LoginResult> {
  return post<LoginResult>('/auth/wechat-login', { code });
}

export function getToken(): string | null {
  return uni.getStorageSync('auth_token');
}

export function setToken(token: string): void {
  uni.setStorageSync('auth_token', token);
}

export function removeToken(): void {
  uni.removeStorageSync('auth_token');
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

export async function logout(): Promise<void> {
  try {
    await post('/auth/logout');
  } catch (e) {
  } finally {
    removeToken();
    uni.reLaunch({ url: '/pages/auth/login.vue' });
  }
}

export async function getUserProfile(): Promise<any> {
  return get('/user/profile');
}
