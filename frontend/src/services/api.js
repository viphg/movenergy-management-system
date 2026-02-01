/**
 * API服务模块 - 与后端服务器通信的服务层
 * 
 * 该模块封装了所有与后端API的通信逻辑，包括：
 * - HTTP客户端配置（Axios）
 * - 请求/响应拦截器
 * - 认证、设备、调度、订单等各业务模块的API方法
 * 
 * @module apiService
 * @author MOVENERGY开发团队
 * @version 1.0.0
 */

import axios from 'axios';

// API基础URL配置
const API_BASE_URL = 'http://localhost:5000/api';

/**
 * 创建Axios实例，配置基础参数
 * @type {import('axios').AxiosInstance}
 */
const api = axios.create({
  baseURL: API_BASE_URL,        // API基础路径
  timeout: 10000,              // 请求超时时间（毫秒）
  headers: {
    'Content-Type': 'application/json'  // 默认内容类型
  }
});

/**
 * 请求拦截器 - 在每个请求发送前自动添加认证令牌
 * 从localStorage获取JWT令牌并添加到Authorization头部
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器 - 统一处理API响应和错误
 * 根据不同的HTTP状态码执行相应的错误处理逻辑
 */
api.interceptors.response.use(
  (response) => response,  // 成功响应直接返回
  (error) => {
    if (error.response) {
      // 服务器返回错误状态码
      const { status, data } = error.response;
      
      if (status === 401) {
        // 未授权 - 清除令牌并跳转登录页
        localStorage.removeItem('token');
        window.location.href = '/login';
      } else if (status === 403) {
        console.error('权限不足');
      } else if (status === 404) {
        console.error('资源不存在');
      } else {
        console.error(`服务器错误: ${data.message || '未知错误'}`);
      }
    } else if (error.request) {
      // 请求已发送但未收到响应（网络错误）
      console.error('网络错误，请检查连接');
    }
    
    return Promise.reject(error);
  }
);

// ==================== 认证相关 API ====================

/**
 * 认证相关API集合
 * 处理用户登录、注册、获取个人信息等认证相关的API调用
 */
export const authAPI = {
  /**
   * 用户登录
   * @param {string} username - 用户名
   * @param {string} password - 密码
   * @returns {Promise<Object>} 登录响应数据
   */
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },
  
  /**
   * 用户注册
   * @param {Object} userData - 用户注册数据
   * @returns {Promise<Object>} 注册响应数据
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },
  
  /**
   * 获取当前用户信息
   * @returns {Promise<Object>} 用户信息响应数据
   */
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  }
};

// ==================== 设备相关 API ====================

/**
 * 设备管理API集合
 * 处理充电桩、移动机器人、储能设备等各类设备的管理API调用
 */
export const deviceAPI = {
  /**
   * 获取所有设备（支持筛选和分页）
   * @param {Object} params - 查询参数（type, status, page, limit等）
   * @returns {Promise<Object>} 设备列表响应数据
   */
  getAll: async (params = {}) => {
    const response = await api.get('/devices', { params });
    return response.data;
  },
  
  /**
   * 获取单个设备详情
   * @param {string} id - 设备ID
   * @returns {Promise<Object>} 设备详情响应数据
   */
  getById: async (id) => {
    const response = await api.get(`/devices/${id}`);
    return response.data;
  },
  
  /**
   * 创建新设备（仅管理员）
   * @param {Object} deviceData - 设备数据
   * @returns {Promise<Object>} 创建结果响应数据
   */
  create: async (deviceData) => {
    const response = await api.post('/devices', deviceData);
    return response.data;
  },
  
  /**
   * 更新设备信息（仅管理员）
   * @param {string} id - 设备ID
   * @param {Object} deviceData - 更新的设备数据
   * @returns {Promise<Object>} 更新结果响应数据
   */
  update: async (id, deviceData) => {
    const response = await api.put(`/devices/${id}`, deviceData);
    return response.data;
  },
  
  /**
   * 删除设备（仅管理员）
   * @param {string} id - 设备ID
   * @returns {Promise<Object>} 删除结果响应数据
   */
  delete: async (id) => {
    const response = await api.delete(`/devices/${id}`);
    return response.data;
  },
  
  /**
   * 获取设备统计数据
   * @returns {Promise<Object>} 设备统计响应数据
   */
  getStats: async () => {
    const response = await api.get('/devices/stats/overview');
    return response.data;
  },
  
  /**
   * 获取机器人位置信息
   * @returns {Promise<Object>} 机器人位置响应数据
   */
  getRobotPositions: async () => {
    const response = await api.get('/devices/robots/positions');
    return response.data;
  },
  
  /**
   * 发送设备控制命令（仅管理员）
   * @param {string} id - 设备ID
   * @param {string} command - 控制命令
   * @param {Object} parameters - 命令参数
   * @returns {Promise<Object>} 控制结果响应数据
   */
  control: async (id, command, parameters = {}) => {
    const response = await api.post(`/devices/${id}/control`, { command, parameters });
    return response.data;
  },
  
  /**
   * 获取设备历史数据
   * @param {string} id - 设备ID
   * @param {string} startDate - 开始日期
   * @param {string} endDate - 结束日期
   * @returns {Promise<Object>} 历史数据响应数据
   */
  getHistory: async (id, startDate, endDate) => {
    const response = await api.get(`/devices/${id}/history`, {
      params: { startDate, endDate }
    });
    return response.data;
  }
};

// ==================== 调度相关 API ====================

/**
 * 调度管理API集合
 * 处理充电请求、任务调度、队列管理等调度相关的API调用
 */
export const dispatchAPI = {
  /**
   * 创建充电请求
   * @param {Object} requestData - 请求数据
   * @returns {Promise<Object>} 创建结果响应数据
   */
  createRequest: async (requestData) => {
    const response = await api.post('/dispatch/request', requestData);
    return response.data;
  },
  
  /**
   * 获取所有调度任务
   * @param {Object} params - 查询参数
   * @returns {Promise<Object>} 调度任务列表响应数据
   */
  getAll: async (params = {}) => {
    const response = await api.get('/dispatch', { params });
    return response.data;
  },
  
  /**
   * 获取单个调度任务详情
   * @param {string} taskId - 任务ID
   * @returns {Promise<Object>} 调度任务详情响应数据
   */
  getById: async (taskId) => {
    const response = await api.get(`/dispatch/${taskId}`);
    return response.data;
  },
  
  /**
   * 更新任务状态（仅管理员）
   * @param {string} taskId - 任务ID
   * @param {string} status - 新状态
   * @param {string} notes - 备注信息
   * @returns {Promise<Object>} 更新结果响应数据
   */
  updateStatus: async (taskId, status, notes) => {
    const response = await api.put(`/dispatch/${taskId}/status`, { status, notes });
    return response.data;
  },
  
  /**
   * 取消调度任务
   * @param {string} taskId - 任务ID
   * @param {string} reason - 取消原因
   * @returns {Promise<Object>} 取消结果响应数据
   */
  cancel: async (taskId, reason) => {
    const response = await api.post(`/dispatch/${taskId}/cancel`, { reason });
    return response.data;
  },
  
  /**
   * 获取调度统计信息
   * @returns {Promise<Object>} 调度统计响应数据
   */
  getStats: async () => {
    const response = await api.get('/dispatch/stats/overview');
    return response.data;
  },
  
  /**
   * 获取实时调度队列（仅管理员）
   * @returns {Promise<Object>} 调度队列响应数据
   */
  getQueue: async () => {
    const response = await api.get('/dispatch/queue/realtime');
    return response.data;
  }
};

// ==================== 订单相关 API ====================

/**
 * 订单管理API集合
 * 处理充电订单的开始、停止、历史记录等相关的API调用
 */
export const orderAPI = {
  /**
   * 开始充电
   * @param {string} chargerId - 充电桩ID
   * @returns {Promise<Object>} 开始充电响应数据
   */
  startCharging: async (chargerId) => {
    const response = await api.post('/orders/start', { chargerId });
    return response.data;
  },
  
  /**
   * 停止充电
   * @param {string} orderId - 订单ID
   * @returns {Promise<Object>} 停止充电响应数据
   */
  stopCharging: async (orderId) => {
    const response = await api.post(`/orders/${orderId}/stop`);
    return response.data;
  },
  
  /**
   * 获取充电历史记录
   * @returns {Promise<Object>} 充电历史响应数据
   */
  getHistory: async () => {
    const response = await api.get('/orders/history');
    return response.data;
  }
};

// ==================== 测试 API ====================

/**
 * 测试相关API集合
 * 用于前端演示的测试API调用
 */
export const testAPI = {
  /**
   * 获取测试充电桩列表（无需认证）
   * @returns {Promise<Object>} 测试充电桩列表响应数据
   */
  getTestChargers: async () => {
    const response = await api.get('/test/chargers');
    return response.data;
  }
};

export default api;