/**
 * 能源监控中心页面组件
 * 
 * 该组件实现了能源管理系统的主仪表盘，展示实时能源数据、设备状态、统计信息等。
 * 包含多个交互式图表和数据可视化元素，支持实时数据更新和多维度分析。
 * 
 * 功能特性：
 * - 实时能源数据监控
 * - 设备状态统计
 * - 多维度数据可视化
 * - 告警中心
 * - 时间范围筛选
 * - 标签页切换
 * 
 * @component
 * @author MOVENERGY开发团队
 * @version 1.0.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ComposedChart, Treemap
} from 'recharts';
import {
  Zap, Battery, DollarSign, Activity, Home, Building2, Car, Plug, RefreshCw,
  BarChart3, TrendingUp, TrendingDown, Sun, Wind, Target, Leaf, MapPin, Navigation,
  Layers, Radio, Wifi, Signal, Map, Bot, Building, AlertTriangle, CheckCircle,
  Clock, Thermometer, Droplets, Flame, LeafyGreen, Cpu, Globe, Eye, Calendar
} from 'lucide-react';
import { deviceAPI } from '../services/api';
import MainNavigation from '../components/MainNavigation';

/**
 * 全局颜色配置对象
 * 定义了系统中使用的标准颜色方案
 */
const COLORS = {
  primary: '#0ea5e9',      // 主色调 - 蓝色
  success: '#22c55e',      // 成功状态 - 绿色
  warning: '#f59e0b',      // 警告状态 - 黄色
  danger: '#ef4444',       // 危险状态 - 红色
  purple: '#a855f7',       // 紫色
  cyan: '#06b6d4',         // 青色
  orange: '#f97316',       // 橙色
  pink: '#ec4899',         // 粉色
  chartColors: ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4', '#f97316', '#ec4899']  // 图表颜色序列
};

/**
 * 能源监控中心主组件
 * @returns {JSX.Element} 能源监控中心页面JSX元素
 */
const EnergyDashboard = () => {
  // 状态管理
  const [timeRange, setTimeRange] = useState('today');    // 时间范围筛选器 ('today', 'week', 'month')
  const [loading, setLoading] = useState(true);           // 加载状态
  const [stats, setStats] = useState(null);              // 统计数据
  const [devices, setDevices] = useState([]);            // 设备列表
  const [alerts, setAlerts] = useState([]);              // 告警信息列表
  const [activeTab, setActiveTab] = useState('overview'); // 激活的标签页
  const chartRef = useRef(null);                         // 图表容器引用

  /**
   * 组件挂载时获取数据并设置定时刷新
   */
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // 每30秒刷新一次数据
    return () => clearInterval(interval); // 组件卸载时清理定时器
  }, [timeRange]); // timeRange变化时重新获取数据

  /**
   * 获取仪表盘数据
   * 从API获取统计信息和设备列表
   */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const statsRes = await deviceAPI.getStats();           // 获取统计信息
      const devicesRes = await deviceAPI.getAll({ limit: 10000 }); // 获取所有设备（限制数量）
      setStats(statsRes);
      setDevices(devicesRes.devices || []);

      // 模拟告警数据（实际应用中应从API获取）
      setAlerts([
        { id: 1, type: 'warning', message: '设备 #089 电量低于20%', time: '5分钟前', device: '移动机器人 #089' },
        { id: 2, type: 'info', message: '新的设备已上线', time: '12分钟前', device: '家庭储能 #156' },
        { id: 3, type: 'success', message: '充电任务完成', time: '25分钟前', device: '固定充电桩 #203' },
      ]);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 实时统计数据计算
   * 基于设备列表计算各种实时指标
   */
  const realtimeStats = useMemo(() => {
    if (!devices.length) return {
      totalPower: 0, todayEnergy: 0, todayRevenue: 0,
      onlineDevices: 0, totalDevices: 0, avgEfficiency: 0,
      carbonSaved: 0, activeTasks: 0
    };

    let totalPower = 0, todayEnergy = 0, todayRevenue = 0, onlineDevices = 0, activeTasks = 0;

    devices.forEach(device => {
      totalPower += device.power?.current || 0;                    // 累加当前功率
      todayEnergy += device.statistics?.todayEnergy || device.power?.current || 0; // 累加今日能量
      todayRevenue += device.statistics?.todayRevenue || 0;        // 累加今日收入
      if (device.status !== 'offline') onlineDevices++;            // 统计在线设备
      if (device.status === 'charging' || device.status === 'discharging') activeTasks++; // 统计活跃任务
    });

    const avgEfficiency = devices.length > 0 ? (onlineDevices / devices.length * 100).toFixed(1) : 0; // 计算平均效率
    const carbonSaved = (todayEnergy * 0.5).toFixed(1);          // 计算碳减排量（简化计算）

    return { 
      totalPower, 
      todayEnergy, 
      todayRevenue, 
      onlineDevices, 
      totalDevices: devices.length, 
      avgEfficiency, 
      carbonSaved, 
      activeTasks 
    };
  }, [devices]); // 当设备列表变化时重新计算

  /**
   * 能耗趋势数据生成
   * 生成24小时的能耗趋势模拟数据
   */
  const energyTrendData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => ({
      hour: `${i}:00`,                                    // 小时标签
      consumption: Math.floor(Math.random() * 100) + 50 + (i >= 9 && i <= 18 ? 50 : 0), // 消耗量（工作时间更高）
      production: Math.floor(Math.random() * 60) + 20,     // 产量
      solar: Math.floor(Math.random() * 40) + (i >= 6 && i <= 18 ? 20 : 0), // 太阳能产量（白天有）
      grid: Math.floor(Math.random() * 30) + 10           // 电网供应
    }));
    return hours;
  }, []);

  /**
   * 设备类型分布数据
   * 统计不同类型设备的数量
   */
  const deviceTypeData = [
    { name: '移动机器人', value: devices.filter(d => d.type === 'mobile_robot').length || 100, color: COLORS.primary },
    { name: '家庭储能', value: devices.filter(d => d.type === 'home_storage').length || 260, color: COLORS.success },
    { name: '工商业储能', value: devices.filter(d => d.type === 'commercial_storage').length || 20, color: COLORS.purple },
    { name: '固定充电桩', value: devices.filter(d => d.type === 'fixed_station').length || 300, color: COLORS.orange }
  ];

  /**
   * 设备状态分布数据
   * 统计不同状态设备的数量
   */
  const statusData = [
    { name: '正常运行', value: 520, color: COLORS.success },
    { name: '充电中', value: 85, color: COLORS.warning },
    { name: '忙碌', value: 45, color: COLORS.cyan },
    { name: '离线', value: 30, color: COLORS.danger }
  ];

  /**
   * 城市分布数据
   * 按城市统计设备数量、能量和收入
   */
  const cityData = [
    { city: '北京', devices: 340, energy: 458.5, revenue: 12580 },
    { city: '上海', devices: 120, energy: 198.2, revenue: 5420 },
    { city: '广州', devices: 85, energy: 156.8, revenue: 3890 },
    { city: '深圳', devices: 65, energy: 125.5, revenue: 3180 },
    { city: '成都', devices: 45, energy: 89.2, revenue: 2150 },
    { city: '其他', devices: 25, energy: 48.3, revenue: 980 }
  ];

  /**
   * 周度对比数据
   * 按星期统计能量、任务数和收入
   */
  const weeklyComparison = [
    { day: '周一', energy: 2850, tasks: 45, revenue: 8560 },
    { day: '周二', energy: 3120, tasks: 52, revenue: 9240 },
    { day: '周三', energy: 2980, tasks: 48, revenue: 8920 },
    { day: '周四', energy: 3250, tasks: 55, revenue: 9750 },
    { day: '周五', energy: 3480, tasks: 62, revenue: 10420 },
    { day: '周六', energy: 3850, tasks: 68, revenue: 11550 },
    { day: '周日', energy: 3620, tasks: 65, revenue: 10860 }
  ];

  /**
   * 统计卡片组件
   * 显示单个统计数据的卡片
   * @param {Object} props - 组件属性
   * @param {React.Component} props.icon - 图标组件
   * @param {string} props.title - 标题文本
   * @param {number|string} props.value - 数值
   * @param {string} props.unit - 单位
   * @param {'up'|'down'} props.trend - 趋势方向
   * @param {string} props.trendValue - 趋势数值
   * @param {string} props.color - 背景色类名
   * @param {Function} props.onClick - 点击事件处理函数
   * @returns {JSX.Element} 统计卡片JSX元素
   */
  const StatCard = ({ icon: Icon, title, value, unit, trend, trendValue, color, onClick }) => (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-5 shadow-card hover:shadow-hover transition-all duration-300 cursor-pointer group`}
    >
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-xl ${color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center text-sm ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="ml-1">{trendValue}</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">
          {typeof value === 'number' ? value.toLocaleString() : value}
          <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>
        </p>
      </div>
    </div>
  );

  /**
   * 告警项组件
   * 显示单条告警信息
   * @param {Object} props - 组件属性
   * @param {Object} props.alert - 告警对象
   * @returns {JSX.Element} 告警项JSX元素
   */
  const AlertItem = ({ alert }) => {
    const icons = {
      warning: AlertTriangle,  // 警告图标
      success: CheckCircle,    // 成功图标
      info: Activity,         // 信息图标
      error: AlertTriangle    // 错误图标
    };
    const colors = {
      warning: 'text-yellow-600 bg-yellow-100',  // 警告颜色
      success: 'text-green-600 bg-green-100',    // 成功颜色
      info: 'text-blue-600 bg-blue-100',        // 信息颜色
      error: 'text-red-600 bg-red-100'         // 错误颜色
    };
    const Icon = icons[alert.type] || Activity;

    return (
      <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer">
        <div className={`p-2 rounded-lg ${colors[alert.type]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900 truncate">{alert.message}</p>
          <p className="text-xs text-gray-500 mt-0.5">{alert.device} • {alert.time}</p>
        </div>
      </div>
    );
  };

  /**
   * 标签页配置
   * 定义仪表盘的不同视图标签页
   */
  const tabs = [
    { id: 'overview', label: '总览', icon: Layers },        // 总览标签页
    { id: 'energy', label: '能源分析', icon: Zap },         // 能源分析标签页
    { id: 'devices', label: '设备管理', icon: Battery },    // 设备管理标签页
    { id: 'revenue', label: '收益分析', icon: DollarSign } // 收益分析标签页
  ];

  return (
    <MainNavigation>
      {/* 页面标题和时间范围筛选器 */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">能源监控中心</h2>
          <p className="text-gray-500 mt-1">实时监控 · 数据分析 · 智能调度</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-xl p-1">
            {['today', 'week', 'month'].map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  timeRange === range ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range === 'today' ? '今日' : range === 'week' ? '本周' : '本月'}
              </button>
            ))}
          </div>
          <button onClick={fetchDashboardData} className="p-2 bg-white rounded-xl shadow-card hover:shadow-hover transition-all">
            <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                  : 'bg-white text-gray-600 hover:bg-gray-50 shadow-card'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 统计卡片网格 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Zap}
          title="总功率"
          value={realtimeStats.totalPower}
          unit="kW"
          trend="up"
          trendValue="+5.2%"
          color="bg-blue-500"
        />
        <StatCard
          icon={Battery}
          title="今日充电量"
          value={realtimeStats.todayEnergy}
          unit="kWh"
          trend="up"
          trendValue="+12.3%"
          color="bg-green-500"
        />
        <StatCard
          icon={DollarSign}
          title="今日收益"
          value={`¥${realtimeStats.todayRevenue.toLocaleString()}`}
          unit=""
          trend="up"
          trendValue="+8.7%"
          color="bg-purple-500"
        />
        <StatCard
          icon={Leaf}
          title="碳减排"
          value={realtimeStats.carbonSaved}
          unit="kg CO₂"
          trend="up"
          trendValue="+15.2%"
          color="bg-cyan-500"
        />
      </div>

      {/* 核心指标卡片网格 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">设备在线率</span>
            <span className="text-xs text-green-600 font-medium">{realtimeStats.avgEfficiency}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${realtimeStats.avgEfficiency}%` }}></div>
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-400">
            <span>在线 {realtimeStats.onlineDevices}</span>
            <span>总计 {realtimeStats.totalDevices}</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">活跃任务</span>
            <Activity className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{realtimeStats.activeTasks}</p>
          <p className="text-xs text-gray-400 mt-1">正在进行中</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">平均效率</span>
            <Target className="w-4 h-4 text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">94.2%</p>
          <p className="text-xs text-green-600 mt-1">↑ 较昨日</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">系统状态</span>
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <p className="text-lg font-semibold text-green-600">正常运行</p>
          <p className="text-xs text-gray-400 mt-1">最后更新: 刚刚</p>
        </div>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* 能耗趋势图 - 显示24小时能耗变化 */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">能耗趋势</h3>
            <div className="flex gap-4 text-sm">
              <span className="flex items-center"><span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>消耗</span>
              <span className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>光伏</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={energyTrendData}>
              <defs>
                <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={COLORS.success} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="hour" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Area type="monotone" dataKey="consumption" stroke={COLORS.primary} fillOpacity={1} fill="url(#colorConsumption)" strokeWidth={2} />
              <Area type="monotone" dataKey="solar" stroke={COLORS.success} fillOpacity={1} fill="url(#colorSolar)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 设备类型分布饼图 - 显示不同类型设备占比 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">设备分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={deviceTypeData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {deviceTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {deviceTypeData.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-xs text-gray-600">{item.name}</span>
                <span className="text-xs font-medium text-gray-900 ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 底部区域 - 告警和城市数据 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 告警中心 - 显示系统告警信息 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">告警中心</h3>
            <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-medium rounded-full">{alerts.length} 条</span>
          </div>
          <div className="space-y-1">
            {alerts.map(alert => (
              <AlertItem key={alert.id} alert={alert} />
            ))}
          </div>
          <button className="w-full mt-4 py-2 text-sm text-primary-600 hover:text-primary-700 font-medium">
            查看全部告警 →
          </button>
        </div>

        {/* 城市分布柱状图 - 按城市统计设备数量 */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">城市分布</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={cityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
              <XAxis type="number" stroke="#94a3b8" fontSize={12} />
              <YAxis dataKey="city" type="category" stroke="#94a3b8" fontSize={12} width={60} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="devices" fill={COLORS.primary} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </MainNavigation>
  );
};

export default EnergyDashboard;
