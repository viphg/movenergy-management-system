import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, Battery, TrendingUp, Activity, Settings, BarChart3,
  MapPin, ChevronRight, Bot, Home, Building, Plug
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import MainNavigation from '../components/MainNavigation';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalDevices: 680,
    availableDevices: 520,
    activeTasks: 12,
    todayEnergy: 1258.5
  });
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    setStats({
      totalDevices: 680,
      availableDevices: 520,
      activeTasks: 12,
      todayEnergy: 1258.5
    });

    setRecentActivity([
      { id: 1, type: 'charging', message: '充电机器人 #023 正在为车辆充电', time: '2分钟前', icon: Bot, color: 'text-yellow-600', bg: 'bg-yellow-100' },
      { id: 2, type: 'dispatch', message: '新的调度任务已分配', time: '5分钟前', icon: Activity, color: 'text-purple-600', bg: 'bg-purple-100' },
      { id: 3, type: 'device', message: '储能系统 #156 开始充电', time: '8分钟前', icon: Battery, color: 'text-green-600', bg: 'bg-green-100' },
      { id: 4, type: 'alert', message: '设备 #089 电量低于20%', time: '12分钟前', icon: Zap, color: 'text-red-600', bg: 'bg-red-100' },
    ]);
  }, []);

  const StatCard = ({ icon: Icon, title, value, change, trend, iconBg, iconColor }) => (
    <div className="bg-white rounded-2xl shadow-card p-5 hover:shadow-hover transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{value}</p>
          {change !== undefined && (
            <div className="flex items-center mt-2">
              <span className={`inline-flex items-center text-sm font-medium ${
                trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {trend === 'up' && <TrendingUp className="w-4 h-4 mr-1" />}
                {trend === 'down' && <TrendingUp className="w-4 h-4 mr-1 transform rotate-180" />}
                {change > 0 ? '+' : ''}{change}%
              </span>
              <span className="text-xs text-gray-400 ml-2">较昨日</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${iconBg} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>
    </div>
  );

  const DeviceTypeCard = ({ icon: Icon, title, count, color, borderColor, iconBg }) => (
    <Link
      to="/devices"
      className={`flex items-center p-4 bg-white rounded-xl border-2 ${borderColor} hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}
    >
      <div className={`p-3 rounded-xl ${iconBg} shadow-md`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div className="ml-4">
        <p className="text-2xl font-bold text-gray-900">{count}</p>
        <p className="text-sm text-gray-500">{title}</p>
      </div>
    </Link>
  );

  const ActivityItem = ({ activity }) => {
    const Icon = activity.icon;
    return (
      <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer">
        <div className={`p-2 rounded-lg ${activity.bg} shadow-sm`}>
          <Icon className={`w-4 h-4 ${activity.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900 truncate">{activity.message}</p>
          <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
        </div>
      </div>
    );
  };

  return (
    <MainNavigation>
      {/* 欢迎横幅 */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-500 to-primary-700 rounded-2xl p-6 mb-6 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full transform -translate-x-1/2 translate-y-1/2"></div>
        <div className="relative">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">欢迎回来，{user?.username || '用户'}！👋</h2>
              <p className="text-primary-100 text-sm">
                当前管理设备 <span className="font-semibold text-white">{stats.totalDevices}</span> 台，
                今日已充电 <span className="font-semibold text-white">{stats.todayEnergy.toLocaleString()} kWh</span>
              </p>
            </div>
            <Link
              to="/energy"
              className="hidden sm:flex items-center px-5 py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl text-white font-medium transition-all hover:scale-105"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              查看能源看板
            </Link>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Battery}
          title="设备总数"
          value={stats.totalDevices}
          change={8}
          trend="up"
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
        <StatCard
          icon={Zap}
          title="可用设备"
          value={stats.availableDevices}
          change={5}
          trend="up"
          iconBg="bg-green-100"
          iconColor="text-green-600"
        />
        <StatCard
          icon={Activity}
          title="活跃任务"
          value={stats.activeTasks}
          change={12}
          trend="up"
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          icon={TrendingUp}
          title="今日能源"
          value={`${stats.todayEnergy.toLocaleString()} kWh`}
          change={3}
          trend="up"
          iconBg="bg-orange-100"
          iconColor="text-orange-600"
        />
      </div>

      {/* 设备类型统计 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <DeviceTypeCard
          icon={Bot}
          title="移动机器人"
          count={100}
          borderColor="border-blue-200"
          iconBg="bg-blue-100"
          color="text-blue-600"
        />
        <DeviceTypeCard
          icon={Home}
          title="家庭储能"
          count={260}
          borderColor="border-green-200"
          iconBg="bg-green-100"
          color="text-green-600"
        />
        <DeviceTypeCard
          icon={Building}
          title="工商业储能"
          count={20}
          borderColor="border-purple-200"
          iconBg="bg-purple-100"
          color="text-purple-600"
        />
        <DeviceTypeCard
          icon={Plug}
          title="固定充电桩"
          count={300}
          borderColor="border-orange-200"
          iconBg="bg-orange-100"
          color="text-orange-600"
        />
      </div>

      {/* 主体内容 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧 - 最近活动 */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">最近活动</h3>
            <Link to="/dispatch" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
              查看全部 <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="space-y-1">
            {recentActivity.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        </div>

        {/* 中间 - 快捷操作 */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">快捷操作</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/devices"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-xl hover:bg-primary-50 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-3 bg-blue-100 rounded-xl mb-2 group-hover:bg-blue-200 transition-colors">
                <Battery className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700">设备管理</span>
            </Link>
            <Link
              to="/energy"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-xl hover:bg-green-50 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-3 bg-green-100 rounded-xl mb-2 group-hover:bg-green-200 transition-colors">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-green-700">能源看板</span>
            </Link>
            <Link
              to="/dispatch"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-xl hover:bg-purple-50 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-3 bg-purple-100 rounded-xl mb-2 group-hover:bg-purple-200 transition-colors">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-purple-700">调度管理</span>
            </Link>
            <Link
              to="/profile"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-xl hover:bg-orange-50 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-3 bg-orange-100 rounded-xl mb-2 group-hover:bg-orange-200 transition-colors">
                <Settings className="w-6 h-6 text-orange-600" />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-orange-700">个人设置</span>
            </Link>
          </div>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="flex items-center p-4 mt-3 bg-gray-50 rounded-xl hover:bg-red-50 hover:shadow-md transition-all duration-300 group"
            >
              <div className="p-3 bg-red-100 rounded-xl group-hover:bg-red-200 transition-colors">
                <Settings className="w-6 h-6 text-red-600" />
              </div>
              <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-red-700">系统管理</span>
            </Link>
          )}
        </div>

        {/* 右侧 - 系统信息 */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">系统状态</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3 animate-pulse"></div>
                <span className="text-sm font-medium text-green-700">系统正常运行</span>
              </div>
              <span className="text-xs text-green-600">在线</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">在线设备</span>
                <span className="text-sm font-semibold text-gray-900">{stats.availableDevices} / {stats.totalDevices}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(stats.availableDevices / stats.totalDevices) * 100}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">设备在线率</span>
                <span className="text-sm font-semibold text-green-600">{((stats.availableDevices / stats.totalDevices) * 100).toFixed(1)}%</span>
              </div>
            </div>
            <div className="pt-3 border-t border-gray-100 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">服务器</span>
                <span className="text-sm text-green-600 font-medium">正常运行</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">数据库</span>
                <span className="text-sm text-green-600 font-medium">已连接</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">版本</span>
                <span className="text-sm text-gray-900 font-medium">v1.0.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainNavigation>
  );
};

export default Dashboard;
