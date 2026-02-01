const API_BASE_URL = 'http://10.0.2.2:5000/api';

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw {
      response: {
        status: response.status,
        data: data
      }
    };
  }
  return { data };
};

const request = async (method, endpoint, data = null) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const token = await AsyncStorage.getItem('token');
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(url, options);
  return handleResponse(response);
};

export const authAPI = {
  login: async (username, password) => {
    const result = await request('POST', '/auth/login', { username, password });
    if (result.data.token) {
      await AsyncStorage.setItem('token', result.data.token);
    }
    return result.data;
  },
  logout: async () => {
    await AsyncStorage.removeItem('token');
  },
  getProfile: async () => {
    return await request('GET', '/auth/profile');
  }
};

export const deviceAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/devices?${queryString}` : '/devices';
    return await request('GET', endpoint);
  },
  getById: async (id) => {
    return await request('GET', `/devices/${id}`);
  },
  create: async (deviceData) => {
    return await request('POST', '/devices', deviceData);
  },
  getStats: async () => {
    return await request('GET', '/devices/stats/overview');
  }
};

export const dispatchAPI = {
  createRequest: async (requestData) => {
    return await request('POST', '/dispatch/request', requestData);
  },
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/dispatch?${queryString}` : '/dispatch';
    return await request('GET', endpoint);
  },
  getById: async (taskId) => {
    return await request('GET', `/dispatch/${taskId}`);
  },
  getStats: async () => {
    return await request('GET', '/dispatch/stats/overview');
  }
};
