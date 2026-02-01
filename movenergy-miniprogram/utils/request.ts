import { API_BASE_URL, REQUEST_TIMEOUT } from './config';

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: Record<string, string>;
  timeout?: number;
}

interface TokenManager {
  getToken: () => string | null;
  setToken: (token: string) => void;
  removeToken: () => void;
}

const tokenManager: TokenManager = {
  getToken: () => uni.getStorageSync('auth_token'),
  setToken: (token: string) => uni.setStorageSync('auth_token', token),
  removeToken: () => uni.removeStorageSync('auth_token'),
};

async function request<T>(options: RequestOptions): Promise<T> {
  const { url, method = 'GET', data, header = {}, timeout = REQUEST_TIMEOUT } = options;
  const token = tokenManager.getToken();

  const defaultHeader: Record<string, string> = {
    'Content-Type': 'application/json',
    ...header,
  };

  if (token) {
    defaultHeader['Authorization'] = `Bearer ${token}`;
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject({ message: '请求超时', code: 'TIMEOUT' });
    }, timeout);

    uni.request({
      url: `${API_BASE_URL}${url}`,
      method,
      data,
      header: defaultHeader,
      timeout,
      success: (res: any) => {
        clearTimeout(timer);
        
        if (res.statusCode === 401) {
          tokenManager.removeToken();
          uni.navigateTo({ url: '/pages/auth/login.vue' });
          reject({ message: '登录已过期，请重新登录', code: 'UNAUTHORIZED' });
          return;
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          const errorMsg = res.data?.message || `请求失败 (${res.statusCode})`;
          reject({ message: errorMsg, code: 'REQUEST_FAILED', ...res.data });
        }
      },
      fail: (err: any) => {
        clearTimeout(timer);
        reject({ message: '网络请求失败', code: 'NETWORK_ERROR', error: err });
      },
    });
  });
}

export function get<T>(url: string, params?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'GET', data: params, ...options });
}

export function post<T>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'POST', data, ...options });
}

export function put<T>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'PUT', data, ...options });
}

export function del<T>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<T> {
  return request<T>({ url, method: 'DELETE', data, ...options });
}

export function uploadFile(
  url: string,
  filePath: string,
  name: string = 'file',
  formData?: any
): Promise<any> {
  const token = tokenManager.getToken();
  
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${API_BASE_URL}${url}`,
      filePath,
      name,
      formData,
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success: (res: any) => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(res.data));
        } else {
          reject({ message: '上传失败', code: 'UPLOAD_FAILED' });
        }
      },
      fail: (err) => {
        reject({ message: '上传请求失败', code: 'UPLOAD_NETWORK_ERROR', error: err });
      },
    });
  });
}

export default request;
