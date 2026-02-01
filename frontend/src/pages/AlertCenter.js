import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle, Info, X, Filter, Search, Clock, MapPin,
  Battery, Wifi, Zap, Thermometer, Droplets, Flame, Bell, RefreshCw
} from 'lucide-react';
import MainNavigation from '../components/MainNavigation';

const AlertCenter = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(false);
    setAlerts([
      { id: 1, type: 'warning', level: 'medium', category: 'battery', title: '设备电量低', message: '移动机器人 #089 当前电量仅剩 15%', device: '移动机器人 #089', location: '北京-朝阳区', time: '5分钟前', acknowledged: false },
      { id: 2, type: 'error', level: 'high', category: 'offline', title: '设备离线', message: '固定充电桩 #203 已离线超过 30 分钟', device: '固定充电桩 #203', location: '上海-浦东新区', time: '12分钟前', acknowledged: false },
      { id: 3, type: 'success', level: 'low', category: 'task', title: '任务完成', message: '充电任务已完成，车辆已离开', device: '移动机器人 #156', location: '广州-天河区', time: '25分钟前', acknowledged: true },
      { id: 4, type: 'info', level: 'low', category: 'online', title: '新设备上线', message: '家庭储能 #456 已成功接入系统', device: '家庭储能 #456', location: '深圳-南山区', time: '32分钟前', acknowledged: true },
      { id: 5, type: 'warning', level: 'medium', category: 'temperature', title: '温度异常', message: '工商业储能 #012 温度偏高 (45°C)', device: '工商业储能 #012', location: '成都-高新区', time: '45分钟前', acknowledged: false },
      { id: 6, type: 'error', level: 'high', category: 'fault', title: '故障告警', message: '充电枪连接异常，请检查', device: '固定充电桩 #089', location: '北京-海淀区', time: '1小时前', acknowledged: true },
      { id: 7, type: 'info', level: 'low', category: 'update', title: '系统更新', message: '设备固件版本 v2.3.1 已发布', device: '系统', location: '-', time: '2小时前', acknowledged: true },
      { id: 8, type: 'warning', level: 'low', category: 'maintenance', title: '维护提醒', message: '设备 #123 即将到达维护周期', device: '固定充电桩 #123', location: '杭州-西湖区', time: '3小时前', acknowledged: false },
    ]);
  };

  const alertTypeConfig = {
    warning: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-200' },
    error: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100', border: 'border-red-200' },
    success: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', border: 'border-green-200' },
    info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-100', border: 'border-blue-200' }
  };

  const levelConfig = {
    high: 'bg-red-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500'
  };

  const categoryLabels = {
    battery: '电量告警',
    offline: '离线告警',
    task: '任务通知',
    online: '设备状态',
    temperature: '温度异常',
    fault: '故障告警',
    update: '系统通知',
    maintenance: '维护提醒'
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filter !== 'all' && alert.type !== filter) return false;
    if (filter === 'unread' && alert.acknowledged) return false;
    if (searchText && !alert.title.toLowerCase().includes(searchText.toLowerCase()) && !alert.device.toLowerCase().includes(searchText.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: alerts.length,
    unread: alerts.filter(a => !a.acknowledged).length,
    high: alerts.filter(a => a.level === 'high').length,
    warning: alerts.filter(a => a.type === 'warning').length
  };

  const handleAcknowledge = (id) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  };

  const handleAcknowledgeAll = () => {
    setAlerts(alerts.map(a => ({ ...a, acknowledged: true })));
  };

  return (
    <MainNavigation>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">告警中心</h2>
          <p className="text-gray-500 mt-1">实时监控 · 及时处理 · 安全无忧</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleAcknowledgeAll} className="px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors">
            全部已读
          </button>
          <button onClick={fetchAlerts} className="p-2 bg-white rounded-xl shadow-card hover:shadow-hover transition-all">
            <RefreshCw className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">告警总数</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <Bell className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">未读告警</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.unread}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">紧急告警</p>
              <p className="text-2xl font-bold text-red-600">{stats.high}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <Flame className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">今日告警</p>
              <p className="text-2xl font-bold text-gray-900">{stats.warning}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-xl">
              <Zap className="w-5 h-5 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* 筛选和搜索 */}
      <div className="bg-white rounded-2xl shadow-card p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索告警..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[
              { key: 'all', label: '全部' },
              { key: 'unread', label: '未读' },
              { key: 'warning', label: '警告' },
              { key: 'error', label: '错误' },
              { key: 'success', label: '成功' },
              { key: 'info', label: '通知' }
            ].map(item => (
              <button
                key={item.key}
                onClick={() => setFilter(item.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === item.key
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 告警列表 */}
      <div className="space-y-4">
        {filteredAlerts.map(alert => {
          const config = alertTypeConfig[alert.type];
          const Icon = config.icon;
          return (
            <div
              key={alert.id}
              className={`bg-white rounded-2xl p-5 shadow-card border-l-4 ${config.border} ${
                alert.acknowledged ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl ${config.bg}`}>
                  <Icon className={`w-5 h-5 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-2 h-2 rounded-full ${levelConfig[alert.level]}`}></span>
                        <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                          {categoryLabels[alert.category]}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">{alert.message}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Battery className="w-3 h-3" />
                          {alert.device}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {alert.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {alert.time}
                        </span>
                      </div>
                    </div>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => handleAcknowledge(alert.id)}
                        className="px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      >
                        标记已读
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredAlerts.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-card">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">没有找到相关告警</p>
          </div>
        )}
      </div>
    </MainNavigation>
  );
};

export default AlertCenter;
