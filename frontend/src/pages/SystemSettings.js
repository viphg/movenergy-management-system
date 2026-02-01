import React, { useState } from 'react';
import {
  Settings, User, Bell, Lock, Database, Globe, Cpu, Zap, Battery,
  ChevronRight, Toggle, Shield, Mail, Smartphone, MessageSquare, Key,
  Save, RefreshCw, CheckCircle, AlertTriangle
} from 'lucide-react';
import MainNavigation from '../components/MainNavigation';

const SystemSettings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);

  const [settings, setSettings] = useState({
    general: {
      systemName: '动电能源管理平台',
      language: 'zh-CN',
      timezone: 'Asia/Shanghai',
      dateFormat: 'YYYY-MM-DD',
      theme: 'light'
    },
    notifications: {
      emailEnabled: true,
      smsEnabled: false,
      pushEnabled: true,
      alarmSound: true,
      emailAddress: 'admin@movenergy.com',
      phone: '138****8888'
    },
    energy: {
      peakStart: '08:00',
      peakEnd: '22:00',
      valleyStart: '22:00',
      valleyEnd: '08:00',
      demandLimit: 500,
      autoOptimization: true
    },
    security: {
      sessionTimeout: 30,
      twoFactorAuth: false,
      ipWhitelist: '',
      loginAttempts: 5
    }
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'general', label: '通用设置', icon: Settings },
    { id: 'notifications', label: '通知设置', icon: Bell },
    { id: 'energy', label: '能源参数', icon: Zap },
    { id: 'security', label: '安全设置', icon: Lock },
    { id: 'users', label: '用户管理', icon: User },
    { id: 'system', label: '系统信息', icon: Cpu }
  ];

  const ToggleSwitch = ({ checked, onChange }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-primary-500' : 'bg-gray-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  const SettingItem = ({ label, description, children }) => (
    <div className="flex items-start justify-between py-4 border-b border-gray-100 last:border-0">
      <div className="flex-1 pr-4">
        <p className="font-medium text-gray-900">{label}</p>
        {description && <p className="text-sm text-gray-500 mt-0.5">{description}</p>}
      </div>
      <div>{children}</div>
    </div>
  );

  const SettingInput = ({ value, onChange, placeholder, type = 'text' }) => (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-48 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
    />
  );

  return (
    <MainNavigation>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">系统设置</h2>
          <p className="text-gray-500 mt-1">配置管理 · 参数设置 · 安全控制</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center px-5 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30"
        >
          {saved ? (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              已保存
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              保存设置
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 左侧导航 */}
        <div className="bg-white rounded-2xl shadow-card p-4 h-fit">
          <nav className="space-y-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 mr-3 ${activeTab === tab.id ? 'text-primary-600' : 'text-gray-400'}`} />
                  {tab.label}
                  <ChevronRight className={`w-4 h-4 ml-auto ${activeTab === tab.id ? 'text-primary-400' : 'text-gray-300'}`} />
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧内容 */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-card p-6">
          {activeTab === 'general' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">通用设置</h3>
              <div className="divide-y divide-gray-100">
                <SettingItem label="系统名称" description="显示在页面标题和Logo旁">
                  <SettingInput
                    value={settings.general.systemName}
                    onChange={(v) => setSettings({ ...settings, general: { ...settings.general, systemName: v } })}
                  />
                </SettingItem>
                <SettingItem label="语言" description="系统界面语言">
                  <select
                    value={settings.general.language}
                    onChange={(e) => setSettings({ ...settings, general: { ...settings.general, language: e.target.value } })}
                    className="w-48 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  >
                    <option value="zh-CN">简体中文</option>
                    <option value="en-US">English</option>
                  </select>
                </SettingItem>
                <SettingItem label="时区" description="系统默认时区">
                  <select
                    value={settings.general.timezone}
                    onChange={(e) => setSettings({ ...settings, general: { ...settings.general, timezone: e.target.value } })}
                    className="w-48 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  >
                    <option value="Asia/Shanghai">Asia/Shanghai (UTC+8)</option>
                    <option value="Asia/Tokyo">Asia/Tokyo (UTC+9)</option>
                    <option value="UTC">UTC (UTC+0)</option>
                  </select>
                </SettingItem>
                <SettingItem label="日期格式">
                  <select
                    value={settings.general.dateFormat}
                    onChange={(e) => setSettings({ ...settings, general: { ...settings.general, dateFormat: e.target.value } })}
                    className="w-48 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  >
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  </select>
                </SettingItem>
                <SettingItem label="主题模式">
                  <select
                    value={settings.general.theme}
                    onChange={(e) => setSettings({ ...settings, general: { ...settings.general, theme: e.target.value } })}
                    className="w-48 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  >
                    <option value="light">浅色模式</option>
                    <option value="dark">深色模式</option>
                    <option value="auto">跟随系统</option>
                  </select>
                </SettingItem>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">通知设置</h3>
              <div className="divide-y divide-gray-100">
                <SettingItem label="邮件通知" description="通过邮件接收重要通知">
                  <ToggleSwitch
                    checked={settings.notifications.emailEnabled}
                    onChange={(v) => setSettings({ ...settings, notifications: { ...settings.notifications, emailEnabled: v } })}
                  />
                </SettingItem>
                <SettingItem label="短信通知" description="通过短信接收紧急告警">
                  <ToggleSwitch
                    checked={settings.notifications.smsEnabled}
                    onChange={(v) => setSettings({ ...settings, notifications: { ...settings.notifications, smsEnabled: v } })}
                  />
                </SettingItem>
                <SettingItem label="推送通知" description="浏览器推送通知">
                  <ToggleSwitch
                    checked={settings.notifications.pushEnabled}
                    onChange={(v) => setSettings({ ...settings, notifications: { ...settings.notifications, pushEnabled: v } })}
                  />
                </SettingItem>
                <SettingItem label="告警声音" description="收到告警时播放声音">
                  <ToggleSwitch
                    checked={settings.notifications.alarmSound}
                    onChange={(v) => setSettings({ ...settings, notifications: { ...settings.notifications, alarmSound: v } })}
                  />
                </SettingItem>
                <SettingItem label="通知邮箱">
                  <SettingInput
                    value={settings.notifications.emailAddress}
                    onChange={(v) => setSettings({ ...settings, notifications: { ...settings.notifications, emailAddress: v } })}
                    placeholder="请输入邮箱地址"
                  />
                </SettingItem>
                <SettingItem label="通知手机">
                  <SettingInput
                    value={settings.notifications.phone}
                    onChange={(v) => setSettings({ ...settings, notifications: { ...settings.notifications, phone: v } })}
                    placeholder="请输入手机号"
                  />
                </SettingItem>
              </div>
            </div>
          )}

          {activeTab === 'energy' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">能源参数设置</h3>
              <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-800">峰谷电价设置</p>
                    <p className="text-sm text-blue-600 mt-1">合理设置峰谷时段可帮助优化用电成本，建议在谷时充电，峰时放电。</p>
                  </div>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                <SettingItem label="峰时开始时间">
                  <SettingInput
                    type="time"
                    value={settings.energy.peakStart}
                    onChange={(v) => setSettings({ ...settings, energy: { ...settings.energy, peakStart: v } })}
                  />
                </SettingItem>
                <SettingItem label="峰时结束时间">
                  <SettingInput
                    type="time"
                    value={settings.energy.peakEnd}
                    onChange={(v) => setSettings({ ...settings, energy: { ...settings.energy, peakEnd: v } })}
                  />
                </SettingItem>
                <SettingItem label="谷时开始时间">
                  <SettingInput
                    type="time"
                    value={settings.energy.valleyStart}
                    onChange={(v) => setSettings({ ...settings, energy: { ...settings.energy, valleyStart: v } })}
                  />
                </SettingItem>
                <SettingItem label="谷时结束时间">
                  <SettingInput
                    type="time"
                    value={settings.energy.valleyEnd}
                    onChange={(v) => setSettings({ ...settings, energy: { ...settings.energy, valleyEnd: v } })}
                  />
                </SettingItem>
                <SettingItem label="需求限制" description="最大用电负荷 (kW)">
                  <SettingInput
                    type="number"
                    value={settings.energy.demandLimit}
                    onChange={(v) => setSettings({ ...settings, energy: { ...settings.energy, demandLimit: v } })}
                  />
                </SettingItem>
                <SettingItem label="自动优化" description="系统自动调整储能充放电策略">
                  <ToggleSwitch
                    checked={settings.energy.autoOptimization}
                    onChange={(v) => setSettings({ ...settings, energy: { ...settings.energy, autoOptimization: v } })}
                  />
                </SettingItem>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">安全设置</h3>
              <div className="divide-y divide-gray-100">
                <SettingItem label="会话超时" description="无操作后自动退出 (分钟)">
                  <SettingInput
                    type="number"
                    value={settings.security.sessionTimeout}
                    onChange={(v) => setSettings({ ...settings, security: { ...settings.security, sessionTimeout: v } })}
                  />
                </SettingItem>
                <SettingItem label="双重认证" description="登录时需要手机验证码">
                  <ToggleSwitch
                    checked={settings.security.twoFactorAuth}
                    onChange={(v) => setSettings({ ...settings, security: { ...settings.security, twoFactorAuth: v } })}
                  />
                </SettingItem>
                <SettingItem label="最大登录尝试" description="失败次数后锁定账户">
                  <SettingInput
                    type="number"
                    value={settings.security.loginAttempts}
                    onChange={(v) => setSettings({ ...settings, security: { ...settings.security, loginAttempts: v } })}
                  />
                </SettingItem>
                <SettingItem label="IP白名单" description="允许访问的IP地址，多个用逗号分隔">
                  <input
                    type="text"
                    value={settings.security.ipWhitelist}
                    onChange={(e) => setSettings({ ...settings, security: { ...settings.security, ipWhitelist: e.target.value } })}
                    placeholder="如: 192.168.1.1, 10.0.0.0/24"
                    className="w-64 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                </SettingItem>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">用户管理</h3>
                <button className="px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors">
                  添加用户
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                      <th className="pb-3 font-medium">用户名</th>
                      <th className="pb-3 font-medium">角色</th>
                      <th className="pb-3 font-medium">状态</th>
                      <th className="pb-3 font-medium">最后登录</th>
                      <th className="pb-3 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {[
                      { name: 'admin', role: '管理员', status: 'online', lastLogin: '刚刚' },
                      { name: 'user', role: '普通用户', status: 'online', lastLogin: '5分钟前' },
                      { name: 'operator1', role: '操作员', status: 'offline', lastLogin: '2小时前' },
                      { name: 'viewer', role: '只读用户', status: 'offline', lastLogin: '1天前' },
                    ].map((user, index) => (
                      <tr key={index} className="text-sm">
                        <td className="py-3 font-medium text-gray-900">{user.name}</td>
                        <td className="py-3 text-gray-600">{user.role}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            user.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {user.status === 'online' ? '在线' : '离线'}
                          </span>
                        </td>
                        <td className="py-3 text-gray-500">{user.lastLogin}</td>
                        <td className="py-3">
                          <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">编辑</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">系统信息</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">系统版本</p>
                  <p className="font-semibold text-gray-900">v1.0.0</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Node.js版本</p>
                  <p className="font-semibold text-gray-900">v18.20.8</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">数据库</p>
                  <p className="font-semibold text-gray-900">MongoDB 6.0</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">运行时间</p>
                  <p className="font-semibold text-gray-900">15天 8小时</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">CPU使用率</p>
                  <p className="font-semibold text-green-600">23.5%</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">内存使用率</p>
                  <p className="font-semibold text-yellow-600">68.2%</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainNavigation>
  );
};

export default SystemSettings;
