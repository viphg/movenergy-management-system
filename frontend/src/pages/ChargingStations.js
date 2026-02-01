import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Zap, 
  MapPin, 
  Battery, 
  Clock,
  QrCode,
  Search,
  Filter
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ChargingStations = () => {
  const { user } = useAuth();
  const [chargers, setChargers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟获取充电桩数据
    setTimeout(() => {
      setChargers([
        {
          _id: '1',
          name: '充电桩 #001',
          location: 'A区-1楼停车场',
          status: 'available',
          power: 50,
          currentCharge: 0,
          totalCharge: 125.5,
          qrCode: 'CHARGER_001_QR'
        },
        {
          _id: '2',
          name: '充电桩 #002',
          location: 'A区-1楼停车场',
          status: 'charging',
          power: 45,
          currentCharge: 23.4,
          totalCharge: 98.2,
          qrCode: 'CHARGER_002_QR'
        },
        {
          _id: '3',
          name: '充电桩 #003',
          location: 'B区-2楼停车场',
          status: 'available',
          power: 60,
          currentCharge: 0,
          totalCharge: 156.8,
          qrCode: 'CHARGER_003_QR'
        },
        {
          _id: '4',
          name: '充电桩 #004',
          location: 'C区-室外停车场',
          status: 'offline',
          power: 0,
          currentCharge: 0,
          totalCharge: 203.1,
          qrCode: 'CHARGER_004_QR'
        },
        {
          _id: '5',
          name: '充电桩 #005',
          location: 'C区-室外停车场',
          status: 'maintenance',
          power: 0,
          currentCharge: 0,
          totalCharge: 87.6,
          qrCode: 'CHARGER_005_QR'
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusBadge = (status) => {
    const statusConfig = {
      available: { text: '可用', class: 'status-available' },
      charging: { text: '充电中', class: 'status-charging' },
      offline: { text: '离线', class: 'status-offline' },
      maintenance: { text: '维护中', class: 'status-offline' }
    };
    
    const config = statusConfig[status] || statusConfig.offline;
    return <span className={config.class}>{config.text}</span>;
  };

  const filteredChargers = chargers.filter(charger => {
    const matchesSearch = charger.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         charger.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || charger.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleStartCharging = async (chargerId) => {
    try {
      // 这里会调用API开始充电
      window.alert(`开始使用充电桩 ${chargerId}`);
    } catch (error) {
      window.alert('启动充电失败，请重试');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Zap className="w-8 h-8 text-primary-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">正在加载充电站信息...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/dashboard" className="flex items-center">
                <Zap className="w-8 h-8 text-primary-600 mr-3" />
                <h1 className="text-xl font-bold text-gray-900">充电桩管理系统</h1>
              </Link>
            </div>
            
            <nav className="hidden md:flex space-x-8">
              <Link 
                to="/dashboard" 
                className="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium"
              >
                仪表板
              </Link>
              <Link 
                to="/stations" 
                className="text-primary-600 border-b-2 border-primary-600 px-3 py-2 text-sm font-medium"
              >
                充电站点
              </Link>
              {user?.role === 'admin' && (
                <Link 
                  to="/admin" 
                  className="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium"
                >
                  管理后台
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">充电站点</h2>
          <p className="text-gray-600">查看并选择可用的充电桩进行充电</p>
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索充电桩名称或位置..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">所有状态</option>
                <option value="available">可用</option>
                <option value="charging">充电中</option>
                <option value="offline">离线</option>
                <option value="maintenance">维护中</option>
              </select>
            </div>
          </div>
        </div>

        {/* 充电桩卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredChargers.map((charger) => (
            <div key={charger._id} className="energy-card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{charger.name}</h3>
                  <p className="text-sm text-gray-600 flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {charger.location}
                  </p>
                </div>
                {getStatusBadge(charger.status)}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center mb-1">
                    <Battery className="w-4 h-4 text-primary-600 mr-2" />
                    <span className="text-sm text-gray-600">当前功率</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{charger.power} kW</p>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center mb-1">
                    <Zap className="w-4 h-4 text-energy-green mr-2" />
                    <span className="text-sm text-gray-600">累计充电</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{charger.totalCharge} kWh</p>
                </div>
              </div>

              {charger.status === 'charging' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-yellow-800">充电中</span>
                    <span className="text-sm font-medium text-yellow-900">{charger.currentCharge} kWh</span>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {charger.status === 'available' ? (
                  <button
                    onClick={() => handleStartCharging(charger._id)}
                    className="flex-1 energy-button-primary flex items-center justify-center"
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    扫码充电
                  </button>
                ) : (
                  <button 
                    disabled
                    className="flex-1 energy-button-secondary opacity-50 cursor-not-allowed"
                  >
                    {charger.status === 'charging' ? '使用中' : '不可用'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredChargers.length === 0 && (
          <div className="text-center py-12">
            <Zap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">没有找到符合条件的充电桩</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ChargingStations;