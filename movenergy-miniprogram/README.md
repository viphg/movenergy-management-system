# MOVENERGY 微信小程序

智能能源管理充电服务小程序

## 项目结构

```
movenergy-miniprogram/
├── pages/
│   ├── tabBar/           # 底部导航页面
│   │   ├── home/         # 首页
│   │   ├── map/          # 地图页
│   │   └── orders/       # 订单页
│   ├── charging/         # 充电流程
│   │   ├── scan.vue      # 扫码页
│   │   ├── process.vue   # 充电中
│   │   └── complete.vue  # 充电完成
│   ├── vehicle/          # 车辆管理
│   ├── profile/          # 个人中心
│   ├── station/          # 电站详情
│   ├── orders/           # 订单详情
│   └── auth/             # 认证页面
├── components/           # 公共组件
├── static/               # 静态资源
├── utils/
│   ├── request.ts        # 网络请求封装
│   └── auth.ts           # 认证相关
├── store/                # Pinia 状态管理
├── pages.json            # 页面路由配置
├── manifest.json         # 应用配置
└── package.json
```

## 开发环境

- **Node.js**: 18+
- **开发工具**: HBuilderX 或 微信开发者工具
- **框架**: Vue 3 + Pinia + uni-app

## 安装依赖

```bash
npm install
```

## 开发命令

```bash
# HBuilderX
直接打开项目目录

# CLI 开发
npm run dev:mp-weixin    # 开发模式
npm build:mp-weixin      # 生产构建
```

## 配置说明

### 1. AppID 配置

在 `manifest.json` 中配置你的微信小程序 AppID：

```json
{
  "appid": "你的AppID"
}
```

### 2. 接口配置

在 `utils/request.ts` 中修改接口基础地址：

```typescript
const BASE_URL = 'http://localhost:3000/api';
```

### 3. 域名配置

在小程序后台配置以下域名：
- request 合法域名
- socket 合法域名
- uploadFile 合法域名
- downloadFile 合法域名

## 功能模块

### 用户端功能

- [x] 用户登录/注册
- [x] 首页展示
- [x] 扫码充电
- [x] 充电过程监控
- [x] 充电完成支付
- [x] 订单管理
- [x] 车辆管理
- [x] 钱包充值
- [x] 优惠券
- [x] 电站搜索
- [x] 电站详情
- [x] 个人中心

### 运营端功能 (待开发)

- [ ] 电站管理
- [ ] 订单管理
- [ ] 数据统计
- [ ] 用户管理

## API 接口

### 认证接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /auth/login | 手机号登录 |
| POST | /auth/wechat-login | 微信登录 |
| POST | /auth/logout | 退出登录 |

### 充电接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /charging/start | 开始充电 |
| POST | /charging/stop | 结束充电 |
| GET | /charging/status | 获取充电状态 |
| GET | /charging/history | 充电记录 |

### 电站接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /stations | 电站列表 |
| GET | /stations/:id | 电站详情 |
| GET | /stations/nearby | 附近电站 |

## 注意事项

1. 微信支付需要企业资质
2. 需要配置业务域名
3. 小程序需要发布审核

## License

MIT
