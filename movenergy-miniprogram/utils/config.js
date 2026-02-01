// ===========================================
// MOVENERGY 小程序环境配置
// ===========================================
// 根据 NODE_ENV 自动选择不同的配置

const ENV = process.env.NODE_ENV || 'development';

const config = {
  development: {
    API_BASE_URL: 'http://localhost:5000/api',
    WS_URL: 'ws://localhost:5000',
    DEBUG: true,
  },

  production: {
    API_BASE_URL: 'https://api.movenergy.com/api',
    WS_URL: 'wss://api.movenergy.com',
    DEBUG: false,
  },
};

const currentConfig = config[ENV] || config.development;

export const API_BASE_URL = currentConfig.API_BASE_URL;
export const WS_URL = currentConfig.WS_URL;
export const DEBUG = currentConfig.DEBUG;

// 微信小程序配置
export const WECHAT_CONFIG = {
  appId: '', // 请在 manifest.json 中配置
};

// 超时时间 (毫秒)
export const REQUEST_TIMEOUT = 15000;

// 重试次数
export const RETRY_COUNT = 1;

// 日志级别
export const LOG_LEVEL = DEBUG ? 'debug' : 'error';

export default {
  API_BASE_URL,
  WS_URL,
  DEBUG,
  WECHAT_CONFIG,
  REQUEST_TIMEOUT,
  RETRY_COUNT,
  LOG_LEVEL,
};
