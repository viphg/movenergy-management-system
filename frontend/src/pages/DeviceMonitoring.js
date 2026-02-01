import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, ComposedChart, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  Zap, Battery, DollarSign, Activity, Sun, Wind, Home, Building2, Car, Plug,
  TrendingUp, TrendingDown, Target, Leaf, Flame, Thermometer, Droplets,
  Clock, Calendar, FileText, Download, RefreshCw, Cpu, Globe, Eye,
  AlertTriangle, CheckCircle, Info, Settings, ChevronRight, BarChart3
} from 'lucide-react';
import MainNavigation from '../components/MainNavigation';

const COLORS = {
  primary: '#0ea5e9',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#a855f7',
  cyan: '#06b6d4',
  orange: '#f97316',
  pink: '#ec4899',
  chartColors: ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4', '#f97316', '#ec4899']
};

const DeviceMonitoring = () => {
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    setLoading(false);
  }, []);

  const devices = useMemo(() => [
    { id: 'DEV001', name: '移动充电机器人 #001', type: 'mobile_robot', status: 'charging', location: '北京-朝阳区', battery: 78, power: 45, temp: 35, efficiency: 95 },
    { id: 'DEV002', name: '移动充电机器人 #002', type: 'mobile_robot', status: 'moving', location: '北京-海淀区', battery: 62, power: 28, temp: 32, efficiency: 92 },
    { id: 'DEV003', name: '家庭储能系统 #001', type: 'home_storage', status: 'discharging', location: '上海-浦东', battery: 45, power: -8, temp: 28, efficiency: 88 },
    { id: 'DEV004', name: '家庭储能系统 #002', type: 'home_storage', status: 'charging', location: '上海-徐汇', battery: 92, power: 5, temp: 25, efficiency: 97 },
    { id: 'DEV005', name: '工商业储能 #001', type: 'commercial_storage', status: 'charging', location: '广州-天河', battery: 65, power: 120, temp: 30, efficiency: 94 },
    { id: 'DEV006', name: '工商业储能 #002', type: 'commercial_storage', status: 'available', location: '广州-越秀', battery: 100, power: 0, temp: 24, efficiency: 99 },
    { id: 'DEV007', name: '固定充电桩 #001', type: 'fixed_station', status: 'charging', location: '深圳-南山', battery: null, power: 60, temp: 38, efficiency: 91 },
    { id: 'DEV008', name: '固定充电桩 #002', type: 'fixed_station', status: 'available', location: '深圳-福田', battery: null, power: 0, temp: 26, efficiency: 100 },
  ], []);

  const filteredDevices = devices.filter(d => {
    if (filterStatus !== 'all' && d.status !== filterStatus) return false;
    return true;
  });

  const stats = useMemo(() => ({
    total: devices.length,
    online: devices.filter(d => d.status !== 'offline').length,
    charging: devices.filter(d => d.status === 'charging').length,
    available: devices.filter(d => d.status === 'available').length,
    avgEfficiency: (devices.reduce((acc, d) => acc + d.efficiency, 0) / devices.length).toFixed(1),
    avgTemp: (devices.reduce((acc, d) => acc + d.temp, 0) / devices.length).toFixed(1)
  }), [devices]);

  const statusConfig = {
    available: { label: '可用', color: 'bg-green-500', text: 'text-green-600', bg: 'bg-green-50' },
    charging: { label: '充电中', color: 'bg-yellow-500', text: 'text-yellow-600', bg: 'bg-yellow-50' },
    discharging: { label: '放电中', color: 'bg-blue-500', text: 'text-blue-600', bg: 'bg-blue-50' },
    moving: { label: '移动中', color: 'bg-purple-500', text: 'text-purple-600', bg: 'bg-purple-50' },
    offline: { label: '离线', color: 'bg-gray-500', text: 'text-gray-600', bg: 'bg-gray-50' },
    fault: { label: '故障', color: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50' }
  };

  const typeConfig = {
    mobile_robot: { icon: '🤖', label: '移动机器人' },
    home_storage: { icon: '🏠', label: '家庭储能' },
    commercial_storage: { icon: '🏢', label: '工商业储能' },
    fixed_station: { icon: '🔌', label: '固定充电桩' }
  };

  const realTimeData = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      time: `${10 + Math.floor(i / 6)}:${String(i % 6 * 10).padStart(2, '0')}`,
      power: 80 + Math.random() * 40 + (i > 15 ? 20 : 0),
      temp: 28 + Math.random() * 8
    }));
  }, []);

  const efficiencyRadar = useMemo(() => [
    { subject: '充电效率', A: 95, fullMark: 100 },
    { subject: '放电效率', A: 92, fullMark: 100 },
    { subject: '能量转换', A: 88, fullMark: 100 },
    { subject: '热管理', A: 85, fullMark: 100 },
    { subject: '寿命保持', A: 90, fullMark: 100 },
    { subject: '响应速度', A: 98, fullMark: 100 },
  ], []);

  const DeviceCard = ({ device }) => {
    const status = statusConfig[device.status] || statusConfig.available;
    const type = typeConfig[device.type];
    return (
      <div
        onClick={() => setSelectedDevice(device)}
        className="bg-white rounded-2xl p-5 shadow-card hover:shadow-hover transition-all cursor-pointer group"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{type.icon}</div>
            <div>
              <h4 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">{device.name}</h4>
              <p className="text-xs text-gray-500">{device.id}</p>
            </div>
          </div>
          <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${status.bg} ${status.text}`}>
            {status.label}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-20">位置:</span>
            <span className="flex-1">{device.location}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-20">功率:</span>
            <span className={`flex-1 font-medium ${device.power >= 0 ? 'text-green-600' : 'text-blue-600'}`}>
              {device.power >= 0 ? `${device.power} kW` : `${device.power} kW`}
            </span>
          </div>
          {device.battery !== null && (
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-600">电量</span>
                <span className="font-medium text-gray-900">{device.battery}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    device.battery >= 80 ? 'bg-green-500' : device.battery >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${device.battery}%` }}
                ></div>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <Thermometer className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">{device.temp}°C</span>
            </div>
            <div className="flex items-center gap-1">
              <Activity className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-900">{device.efficiency}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <MainNavigation>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">设备监控</h2>
          <p className="text-gray-500 mt-1">实时监测 · 远程控制 · 故障诊断</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600'}`}
            >
              网格
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${viewMode === 'list' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600'}`}
            >
              列表
            </button>
          </div>
          <button onClick={() => setLoading(true)} className="p-2 bg-white rounded-xl shadow-card hover:shadow-hover">
            <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">设备总数</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <Cpu className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">在线设备</p>
              <p className="text-2xl font-bold text-green-600">{stats.online}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">充电中</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.charging}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-xl">
              <Zap className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">平均效率</p>
              <p className="text-2xl font-bold text-primary-600">{stats.avgEfficiency}%</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-xl">
              <Target className="w-5 h-5 text-primary-600" />
            </div>
          </div>
        </div>
      </div>

      {/* 筛选 */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { key: 'all', label: '全部' },
          { key: 'available', label: '可用' },
          { key: 'charging', label: '充电中' },
          { key: 'discharging', label: '放电中' },
          { key: 'moving', label: '移动中' },
          { key: 'offline', label: '离线' }
        ].map(item => (
          <button
            key={item.key}
            onClick={() => setFilterStatus(item.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filterStatus === item.key
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 shadow-card'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 设备列表 */}
        <div className="lg:col-span-2">
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
            {filteredDevices.map(device => (
              <DeviceCard key={device.id} device={device} />
            ))}
          </div>
        </div>

        {/* 右侧 - 实时数据和效率 */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="font-semibold text-gray-900 mb-4">实时功率曲线</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={realTimeData}>
                <defs>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip />
                <Area type="monotone" dataKey="power" stroke={COLORS.primary} fillOpacity={1} fill="url(#colorPower)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="font-semibold text-gray-900 mb-4">系统效率</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={efficiencyRadar}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar name="效率" dataKey="A" stroke={COLORS.primary} fill={COLORS.primary} fillOpacity={0.3} strokeWidth={2} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {selectedDevice && (
            <div className="bg-white rounded-2xl p-5 shadow-card">
              <h3 className="font-semibold text-gray-900 mb-4">设备详情</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">设备名称</span>
                  <span className="font-medium text-gray-900">{selectedDevice.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">设备ID</span>
                  <span className="font-medium text-gray-900">{selectedDevice.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">位置</span>
                  <span className="font-medium text-gray-900">{selectedDevice.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">状态</span>
                  <span className={`font-medium ${statusConfig[selectedDevice.status]?.text}`}>
                    {statusConfig[selectedDevice.status]?.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">效率</span>
                  <span className="font-medium text-green-600">{selectedDevice.efficiency}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainNavigation>
  );
};

export default DeviceMonitoring;
