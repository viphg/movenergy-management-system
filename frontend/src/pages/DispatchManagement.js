import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Clock, Zap, Battery, Bot, Plus, Search, Calendar, User, CheckCircle,
  AlertCircle, Truck, BarChart3, PieChart as PieChartIcon, TrendingUp, Navigation, Car, Timer,
  Target, Zap as ZapIcon, Thermometer, Signal, RefreshCw, Filter, ChevronRight, X,
  DollarSign, TrendingDown, ChevronLeft, ChevronRight as ChevronRightIcon
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart as RePieChart, Pie, Cell
} from 'recharts';
import { dispatchAPI } from '../services/api';
import MainNavigation from '../components/MainNavigation';
import CreateRobotDispatchModal from '../components/CreateRobotDispatchModal';

const COLORS = ['#22c55e', '#f59e0b', '#3b82f6', '#94a3b8'];

const DispatchManagement = () => {
  const [dispatches, setDispatches] = useState([]);
  const [stats, setStats] = useState({});
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showRobotDispatch, setShowRobotDispatch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filters, setFilters] = useState({ search: '', status: 'all' });
  const [orderTimeRange, setOrderTimeRange] = useState('today');

  useEffect(() => {
    fetchDispatches();
    fetchStats();
  }, [filterStatus, filters]);

  const fetchDispatches = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus !== 'all') {
        params.status = filterStatus;
      }
      
      const response = await dispatchAPI.getAll(params);
      const dispatchesData = response.dispatches || [];
      
      const processedDispatches = dispatchesData.map(d => ({
        ...d,
        city: d.locations?.pickup?.address?.split('市')[0] || '未知',
        device: {
          ...d.device,
          battery: d.device?.battery || d.battery?.currentLevel || 75
        }
      }));
      
      setDispatches(processedDispatches);
    } catch (error) {
      console.error('获取调度任务失败，使用模拟数据:', error);
      
      const cities = ['北京', '上海', '大连', '沈阳', '成都', '广州', '深圳', '重庆'];
      const vehicleTypes = ['特斯拉 Model 3', '蔚来 ES6', '小鹏 P7', '比亚迪 汉', '理想 ONE'];
      const names = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];
      const statuses = ['pending', 'assigned', 'in_progress', 'completed', 'completed', 'completed', 'completed'];

      const mockDispatches = Array.from({ length: 10 }, (_, i) => {
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const city = cities[Math.floor(Math.random() * cities.length)];
        
        return {
          _id: `${i + 1}`,
          taskId: `TASK_${String(i + 1).padStart(3, '0')}`,
          type: 'charging_request',
          status: status,
          user: {
            name: names[Math.floor(Math.random() * names.length)],
            contact: `138****${String(Math.floor(Math.random() * 9000) + 1000)}`
          },
          device: {
            name: `移动充电机器人 #${String(Math.floor(Math.random() * 100)).padStart(3, '0')}`,
            type: 'mobile_robot',
            battery: Math.floor(Math.random() * 40) + 60,
            location: { address: `${city}市朝阳区某停车场` }
          },
          locations: {
            pickup: { address: `${city}市某区取车点` },
            destination: { address: `${city}市某区充电点` }
          },
          charging: {
            vehicleType: vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)],
            currentLevel: Math.floor(Math.random() * 30) + 5,
            targetLevel: Math.floor(Math.random() * 30) + 70,
            requiredEnergy: Math.floor(Math.random() * 50) + 20,
            estimatedCost: (Math.random() * 80 + 30).toFixed(2),
            actualEnergy: status === 'completed' ? Math.floor(Math.random() * 50) + 20 : null,
            actualCost: status === 'completed' ? (Math.random() * 80 + 30).toFixed(2) : null
          },
          tracking: {
            currentPhase: status === 'completed' ? 'completed' : 'moving_to_destination',
            progress: status === 'completed' ? 100 : Math.floor(Math.random() * 60) + 30,
            estimatedRemaining: status === 'completed' ? 0 : Math.floor(Math.random() * 30) + 5
          },
          city: city
        };
      });

      setDispatches(mockDispatches);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const statsData = await dispatchAPI.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('获取统计数据失败:', error);
      setStats({
        taskCounts: { pending: 3, assigned: 2, in_progress: 6, completed: 156, failed: 1, cancelled: 2, total: 170 },
        todayStats: { requested: 12, completed: 8, inProgress: 4 }
      });
    }
  };

  // 充电订单统计数据
  const orderStats = useMemo(() => ({
    today: { energy: 5.7980, count: 61, totalRevenue: 17.31, electricityFee: 11.55, serviceFee: 5.76, change: 100 },
    yesterday: { energy: 0, count: 0, totalRevenue: 0, electricityFee: 0, serviceFee: 0, change: 0 },
    last7days: { energy: 156.5, count: 458, totalRevenue: 485.20, electricityFee: 320.50, serviceFee: 164.70, change: 12.5 },
    last30days: { energy: 892.3, count: 1856, totalRevenue: 2658.40, electricityFee: 1756.80, serviceFee: 901.60, change: 8.3 }
  }), []);

  const currentOrderStats = orderStats[orderTimeRange] || orderStats.today;

  const orderTimeRanges = [
    { key: 'today', label: '今日' },
    { key: 'yesterday', label: '昨日' },
    { key: 'last7days', label: '近7天' },
    { key: 'last30days', label: '近30天' }
  ];

  const orderTrendData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => ({
      time: `${i + 1}日`,
      energy: Math.floor(Math.random() * 30) + 10,
      revenue: Math.floor(Math.random() * 100) + 50
    }));
  }, []);

  const filteredDispatches = dispatches;

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      assigned: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    const labels = {
      pending: '等待中',
      assigned: '已分配',
      in_progress: '进行中',
      completed: '已完成',
      failed: '失败',
      cancelled: '已取消'
    };
    return { badge: badges[status] || 'bg-gray-100 text-gray-800', label: labels[status] || status };
  };

  const formatTime = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('zh-CN');
  };

  return (
    <MainNavigation>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">调度管理</h2>
          <p className="text-gray-600">共 {dispatches.length} 个调度任务</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowRequestForm(true)}
            className="flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />创建充电请求
          </button>
          <button 
            onClick={() => setShowRobotDispatch(true)}
            className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Bot className="w-4 h-4 mr-2" />发起机器人调度
          </button>
        </div>
      </div>

      {/* 充电订单统计 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">充电数据订单记录</h3>
            <div className="flex bg-gray-100 rounded-xl p-1">
              {orderTimeRanges.map(range => (
                <button
                  key={range.key}
                  onClick={() => setOrderTimeRange(range.key)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                    orderTimeRange === range.key ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">充电电量（度）</p>
              <p className="text-2xl font-bold text-gray-900">{currentOrderStats.energy}</p>
              <div className="flex items-center justify-center mt-1">
                {currentOrderStats.change >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-red-500 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-green-500 mr-1" />
                )}
                <span className={`text-xs ${currentOrderStats.change >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {currentOrderStats.change >= 0 ? '+' : ''}{currentOrderStats.change}%
                </span>
              </div>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">充电次数（单）</p>
              <p className="text-2xl font-bold text-gray-900">{currentOrderStats.count}</p>
              <div className="flex items-center justify-center mt-1">
                {currentOrderStats.change >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-red-500 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-green-500 mr-1" />
                )}
                <span className={`text-xs ${currentOrderStats.change >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {currentOrderStats.change >= 0 ? '+' : ''}{currentOrderStats.change}%
                </span>
              </div>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">充电实收金额（元）</p>
              <p className="text-2xl font-bold text-gray-900">{currentOrderStats.totalRevenue.toFixed(2)}</p>
              <div className="flex items-center justify-center mt-1">
                {currentOrderStats.change >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-red-500 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-green-500 mr-1" />
                )}
                <span className={`text-xs ${currentOrderStats.change >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                  {currentOrderStats.change >= 0 ? '+' : ''}{currentOrderStats.change}%
                </span>
              </div>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">订单实收电费（元）</p>
              <p className="text-2xl font-bold text-gray-900">{currentOrderStats.electricityFee.toFixed(2)}</p>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">订单实收服务费（元）</p>
              <p className="text-2xl font-bold text-gray-900">{currentOrderStats.serviceFee.toFixed(2)}</p>
            </div>
          </div>

          {/* 趋势图 */}
          {orderTimeRange !== 'today' && orderTimeRange !== 'yesterday' && (
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={orderTrendData}>
                  <defs>
                    <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="energy" stroke="#22c55e" fillOpacity={1} fill="url(#colorEnergy)" strokeWidth={2} name="充电电量(度)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* 任务列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索任务、用户..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <div className="flex gap-2">
                {[
                  { value: 'all', label: '全部' },
                  { value: 'pending', label: '等待中' },
                  { value: 'in_progress', label: '进行中' },
                  { value: 'completed', label: '已完成' }
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setFilterStatus(opt.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      filterStatus === opt.value
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">任务信息</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">用户/车辆</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">位置</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">充电需求</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">进度</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">状态</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">费用</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredDispatches.length > 0 ? filteredDispatches.map((dispatch) => {
                const { badge: statusBadge, label: statusLabel } = getStatusBadge(dispatch.status);
                
                return (
                  <tr key={dispatch._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{dispatch.taskId}</div>
                        <div className="text-xs text-gray-500">{dispatch.city}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{dispatch.user?.name}</div>
                        <div className="text-xs text-gray-500">{dispatch.charging?.vehicleType}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900 flex items-center">
                        <MapPin className="w-3 h-3 mr-1 text-gray-400" />
                        {dispatch.locations?.pickup?.address?.split('市')[1]?.substring(0, 8) || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-gray-900">
                          {dispatch.charging?.currentLevel}% → {dispatch.charging?.targetLevel}%
                        </div>
                        <div className="text-xs text-gray-500">
                          需 {dispatch.charging?.requiredEnergy || 0} kWh
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="w-20">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-500">{dispatch.tracking?.currentPhase || '-'}</span>
                          <span className="text-gray-700">{Math.round(dispatch.tracking?.progress || 0)}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full ${
                              dispatch.status === 'completed' ? 'bg-green-500' : 
                              dispatch.status === 'in_progress' ? 'bg-blue-500' : 'bg-yellow-500'
                            }`}
                            style={{ width: `${dispatch.tracking?.progress || 0}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${statusBadge}`}>
                        {statusLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        ¥{dispatch.charging?.actualCost || dispatch.charging?.estimatedCost || 0}
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="7" className="px-4 py-12 text-center">
                    <Truck className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">没有找到符合条件的任务</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CreateRobotDispatchModal 
        isOpen={showRobotDispatch} 
        onClose={() => setShowRobotDispatch(false)} 
        onSuccess={fetchDispatches}
      />
    </MainNavigation>
  );
};

export default DispatchManagement;
