import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot, Battery, MapPin, Activity, Zap, Home, Building, Plug,
  Search, Filter, ChevronRight, RefreshCw, Grid, List, X, Plus
} from 'lucide-react';
import { deviceAPI } from '../services/api';
import MainNavigation from '../components/MainNavigation';
import AddDeviceModal from '../components/AddDeviceModal';

const DeviceManagement = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({
    type: 'mobile_robot',
    status: 'all',
    search: ''
  });
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchDevices();
    fetchStats();
  }, [filters]);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (filters.type !== 'all') params.type = filters.type;
      if (filters.status !== 'all') params.status = filters.status;

      const response = await deviceAPI.getAll(params);
      let filtered = response.devices || [];

      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(d =>
          d.name?.toLowerCase().includes(searchLower) ||
          d.deviceId?.toLowerCase().includes(searchLower) ||
          d.location?.address?.toLowerCase().includes(searchLower)
        );
      }

      setDevices(filtered);
    } catch (err) {
      console.error('获取设备列表失败:', err);
      setError('获取设备列表失败，请稍后重试');
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await deviceAPI.getStats();
      setStats(response);
    } catch (err) {
      setStats({ deviceCounts: { mobile_robots: 0, home_storage: 0, commercial_storage: 0, fixed_stations: 0, total: 0 } });
    }
  };

  const handleTypeFilter = (type) => {
    setFilters(prev => ({ ...prev, type: prev.type === type ? 'all' : type }));
  };

  const handleStatusFilter = (status) => {
    setFilters(prev => ({ ...prev, status: prev.status === status ? 'all' : status }));
  };

  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleClearFilters = () => {
    setFilters({ type: 'all', status: 'all', search: '' });
  };

  const handleRefresh = () => {
    fetchDevices();
    fetchStats();
  };

  const handleViewDetail = (deviceId) => {
    navigate(`/devices/${deviceId}`);
  };

  const getDeviceIcon = (type) => {
    const icons = {
      mobile_robot: { icon: <Bot className="w-5 h-5" />, bg: 'bg-blue-100', text: 'text-blue-600' },
      home_storage: { icon: <Home className="w-5 h-5" />, bg: 'bg-green-100', text: 'text-green-600' },
      commercial_storage: { icon: <Building className="w-5 h-5" />, bg: 'bg-purple-100', text: 'text-purple-600' },
      fixed_station: { icon: <Plug className="w-5 h-5" />, bg: 'bg-orange-100', text: 'text-orange-600' }
    };
    return icons[type] || { icon: <Plug className="w-5 h-5" />, bg: 'bg-gray-100', text: 'text-gray-600' };
  };

  const getTypeLabel = (type) => {
    const labels = { mobile_robot: '移动机器人', home_storage: '家庭储能', commercial_storage: '工商业储能', fixed_station: '固定充电桩' };
    return labels[type] || type;
  };

  const getStatusBadge = (status) => {
    const badges = {
      available: { bg: 'bg-green-100', text: 'text-green-800', label: '可用' },
      busy: { bg: 'bg-blue-100', text: 'text-blue-800', label: '忙碌' },
      moving: { bg: 'bg-purple-100', text: 'text-purple-800', label: '移动中' },
      charging: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '充电中' },
      discharging: { bg: 'bg-orange-100', text: 'text-orange-800', label: '放电中' },
      offline: { bg: 'bg-red-100', text: 'text-red-800', label: '离线' },
      error: { bg: 'bg-red-100', text: 'text-red-800', label: '故障' },
      maintenance: { bg: 'bg-gray-100', text: 'text-gray-800', label: '维护中' }
    };
    return badges[status] || badges.maintenance;
  };

  const getBatteryColor = (level) => {
    if (level >= 80) return 'bg-green-500';
    if (level >= 50) return 'bg-yellow-500';
    if (level >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const typeFilters = [
    { type: 'mobile_robot', label: '移动机器人', count: stats.deviceCounts?.mobile_robots || 0, icon: Bot, color: 'blue', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', hover: 'hover:bg-blue-100', ring: 'ring-blue-500', iconBg: 'bg-blue-100', iconText: 'text-blue-600', dot: 'bg-blue-500' },
    { type: 'home_storage', label: '家庭储能', count: stats.deviceCounts?.home_storage || 0, icon: Home, color: 'green', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', hover: 'hover:bg-green-100', ring: 'ring-green-500', iconBg: 'bg-green-100', iconText: 'text-green-600', dot: 'bg-green-500' },
    { type: 'commercial_storage', label: '工商业储能', count: stats.deviceCounts?.commercial_storage || 0, icon: Building, color: 'purple', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', hover: 'hover:bg-purple-100', ring: 'ring-purple-500', iconBg: 'bg-purple-100', iconText: 'text-purple-600', dot: 'bg-purple-500' },
    { type: 'fixed_station', label: '固定充电桩', count: stats.deviceCounts?.fixed_stations || 0, icon: Plug, color: 'orange', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', hover: 'hover:bg-orange-100', ring: 'ring-orange-500', iconBg: 'bg-orange-100', iconText: 'text-orange-600', dot: 'bg-orange-500' }
  ];

  const activeFilters = [filters.type, filters.status].filter(f => f !== 'all');
  const hasActiveFilters = activeFilters.length > 0 || filters.search;

  const DeviceCard = ({ device }) => {
    const { icon, bg, text } = getDeviceIcon(device.type);
    const { bg: statusBg, text: statusText, label: statusLabel } = getStatusBadge(device.status);

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className={`p-2 rounded-lg mr-3 ${bg}`}>
              {React.cloneElement(icon, { className: text })}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{device.name}</h3>
              <p className="text-sm text-gray-500">{getTypeLabel(device.type)}</p>
            </div>
          </div>
          <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${statusBg} ${statusText}`}>
            {statusLabel}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
            <span className="truncate">{device.location?.address || '未知位置'}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Zap className="w-4 h-4 mr-2 text-primary-600" />
              <span className="text-sm text-gray-700">{device.power?.current?.toFixed(1) || 0} / {device.power?.maxPower || 0} kW</span>
            </div>
            {device.battery?.capacity > 0 && (
              <div className="flex items-center">
                <div className="w-16 h-2 bg-gray-100 rounded-full mr-2">
                  <div className={`h-full rounded-full ${getBatteryColor(device.battery.currentLevel)}`} style={{ width: `${device.battery.currentLevel}%` }} />
                </div>
                <span className="text-sm font-medium text-gray-700">{device.battery.currentLevel}%</span>
              </div>
            )}
          </div>

          {device.robot?.isMoving && (
            <div className="bg-purple-50 border border-purple-100 rounded-lg p-2">
              <p className="text-xs text-purple-700">正在移动到: {device.robot.destination}</p>
            </div>
          )}

          {device.storage && (
            <div className="bg-green-50 border border-green-100 rounded-lg p-2">
              <p className="text-xs text-green-700">容量: {device.storage.totalCapacity} kWh | 效率: {device.storage.efficiency}%</p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <button onClick={() => handleViewDetail(device._id)} className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            查看详情 <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
    );
  };

  const DeviceListItem = ({ device }) => {
    const { icon, bg, text } = getDeviceIcon(device.type);
    const { bg: statusBg, text: statusText, label: statusLabel } = getStatusBadge(device.status);

    return (
      <div onClick={() => handleViewDetail(device._id)} className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all duration-300 cursor-pointer">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1 min-w-0">
            <div className={`p-3 rounded-lg shrink-0 ${bg}`}>
              {React.cloneElement(icon, { className: `w-6 h-6 ${text}` })}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-gray-900 truncate">{device.name}</h3>
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full shrink-0 ${statusBg} ${statusText}`}>
                  {statusLabel}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="truncate">{device.deviceId}</span>
                <span>|</span>
                <span className="truncate">{getTypeLabel(device.type)}</span>
              </div>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
                  <span className="truncate max-w-xs">{device.location?.address || '未知位置'}</span>
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6 ml-4 shrink-0">
            <div className="text-right">
              <p className="text-xs text-gray-500">功率</p>
              <p className="font-semibold text-gray-900">{device.power?.current?.toFixed(1) || 0} kW</p>
            </div>
            {device.battery?.capacity > 0 && (
              <div className="text-right w-24">
                <p className="text-xs text-gray-500">电量</p>
                <div className="flex items-center justify-end gap-2">
                  <div className="w-12 h-2 bg-gray-100 rounded-full">
                    <div className={`h-full rounded-full ${getBatteryColor(device.battery.currentLevel)}`} style={{ width: `${device.battery.currentLevel}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{device.battery.currentLevel}%</span>
                </div>
              </div>
            )}
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <MainNavigation>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">设备管理</h2>
          <p className="text-gray-600">共 {stats.deviceCounts?.total || 0} 个设备</p>
        </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowAddModal(true)} className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Plus className="w-4 h-4 mr-2" />添加设备
            </button>
            <button onClick={handleRefresh} className="flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
              <RefreshCw className="w-4 h-4 mr-2" />刷新
            </button>
          </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">{error}</div>
      )}

      {/* 类型分类按钮 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {typeFilters.map(({ type, label, count, icon: Icon, bg, border, text, hover, ring, iconBg, iconText, dot }) => {
          const isActive = filters.type === type;
          return (
            <button
              key={type}
              onClick={() => handleTypeFilter(type)}
              className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
                isActive ? `ring-2 ${ring} ${bg} ${border}` : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center">
                <div className={`p-2 rounded-lg mr-3 ${isActive ? iconBg : 'bg-gray-100'}`}>
                  <Icon className={`w-5 h-5 ${isActive ? iconText : 'text-gray-600'}`} />
                </div>
                <div className="text-left">
                  <p className={`font-medium ${isActive ? text : 'text-gray-900'}`}>{label}</p>
                  <p className="text-sm text-gray-500">{count} 个</p>
                </div>
              </div>
              {isActive && <div className={`w-3 h-3 rounded-full ${dot}`} />}
            </button>
          );
        })}
      </div>

      {/* 筛选和搜索栏 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="p-4 border-b border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索设备名称、ID或位置..."
                value={filters.search}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {filters.search && (
                <button onClick={() => setFilters(prev => ({ ...prev, search: '' }))} className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <div className="flex gap-2">
                  {[
                    { value: 'all', label: '全部' },
                    { value: 'available', label: '可用' },
                    { value: 'charging', label: '充电中' },
                    { value: 'offline', label: '离线' }
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleStatusFilter(opt.value)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        filters.status === opt.value
                          ? 'bg-primary-100 text-primary-700 font-medium'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
            <span className="text-sm text-gray-500">当前筛选:</span>
            {filters.type !== 'all' && (
              <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                {getTypeLabel(filters.type)}
                <button onClick={() => setFilters(prev => ({ ...prev, type: 'all' }))} className="ml-1 hover:text-blue-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.status !== 'all' && (
              <span className="inline-flex items-center px-2 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-full">
                {getStatusBadge(filters.status).label}
                <button onClick={() => setFilters(prev => ({ ...prev, status: 'all' }))} className="ml-1 hover:text-yellow-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.search && (
              <span className="inline-flex items-center px-2 py-1 bg-gray-200 text-gray-700 text-sm rounded-full">
                搜索: "{filters.search}"
                <button onClick={() => setFilters(prev => ({ ...prev, search: '' }))} className="ml-1 hover:text-gray-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button onClick={handleClearFilters} className="ml-auto text-sm text-primary-600 hover:text-primary-700">
              清除筛选
            </button>
          </div>
        )}
      </div>

      {/* 设备列表 */}
      {loading && devices.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 text-primary-600 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">正在加载设备信息...</p>
          </div>
        </div>
      ) : devices.length > 0 ? (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
          {devices.map(device => (
            viewMode === 'grid' ? <DeviceCard key={device._id} device={device} /> : <DeviceListItem key={device._id} device={device} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
          <Bot className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">没有找到符合条件的设备</p>
          <button onClick={handleClearFilters} className="text-primary-600 hover:text-primary-700 font-medium">
            清除筛选条件
          </button>
        </div>
      )}
      <AddDeviceModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} onSuccess={fetchDevices} stats={stats} />
    </MainNavigation>
  );
};

export default DeviceManagement;
