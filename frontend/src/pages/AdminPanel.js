import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Settings, 
  Plus, 
  Edit2, 
  Trash2, 
  Download,
  Upload,
  AlertTriangle,
  CheckCircle,
  Clock,
  Power,
  Thermometer,
  Zap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('chargers');
  const [chargers, setChargers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 检查管理员权限
    if (user?.role !== 'admin') {
      // 重定向到仪表板
      window.location.href = '/dashboard';
      return;
    }

    fetchData();
  }, [user]);

  const fetchData = async () => {
    // 模拟获取数据
    const mockChargers = [
      {
        _id: '1',
        name: '充电桩 #001',
        location: 'A区-1楼停车场',
        status: 'online',
        telemetry: {
          voltage: 380,
          current: 65.8,
          temperature: 28.5,
          power: 45.2
        },
        maintenance: {
          otaVersion: '1.0.0',
          needsUpdate: true,
          lastService: new Date('2024-01-15'),
          nextService: new Date('2024-07-15')
        }
      },
      {
        _id: '2',
        name: '充电桩 #002',
        location: 'A区-1楼停车场',
        status: 'offline',
        telemetry: {
          voltage: 0,
          current: 0,
          temperature: 45.6,
          power: 0
        },
        maintenance: {
          otaVersion: '1.0.0',
          needsUpdate: false,
          lastService: new Date('2024-01-10'),
          nextService: new Date('2024-07-10')
        }
      }
    ];

    const mockAlerts = [
      {
        id: 1,
        chargerId: '2',
        chargerName: '充电桩 #002',
        type: 'communication_error',
        severity: 'high',
        message: '通信连接中断',
        timestamp: new Date(Date.now() - 300000),
        resolved: false
      },
      {
        id: 2,
        chargerId: '1',
        chargerName: '充电桩 #001',
        type: 'ota_update',
        severity: 'low',
        message: '固件更新可用',
        timestamp: new Date(Date.now() - 600000),
        resolved: false
      }
    ];

    setChargers(mockChargers);
    setAlerts(mockAlerts);
    setLoading(false);
  };

  const handleOTAUpdate = async (chargerId) => {
    window.alert(`开始为充电桩 ${chargerId} 进行OTA升级`);
    // 这里会调用OTA升级API
  };

  const handleRemoteDiagnosis = async (chargerId) => {
    window.alert(`开始远程诊断充电桩 ${chargerId}`);
    // 这里会调用远程诊断API
  };

  const handleRestartCharger = async (chargerId) => {
    if (window.confirm('确定要重启这个充电桩吗？')) {
      window.alert(`充电桩 ${chargerId} 正在重启...`);
      // 这里会调用重启API
    }
  };

  const getSeverityBadge = (severity) => {
    const badges = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800',
      critical: 'bg-purple-100 text-purple-800'
    };
    return badges[severity] || badges.low;
  };

  const getStatusBadge = (status) => {
    const badges = {
      online: 'bg-green-100 text-green-800',
      offline: 'bg-red-100 text-red-800',
      maintenance: 'bg-yellow-100 text-yellow-800'
    };
    return badges[status] || badges.offline;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Settings className="w-8 h-8 text-primary-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">正在加载管理面板...</p>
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
                <h1 className="text-xl font-bold text-gray-900">充电桩管理系统 - 管理后台</h1>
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
                className="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium"
              >
                充电站点
              </Link>
              <Link 
                to="/admin" 
                className="text-primary-600 border-b-2 border-primary-600 px-3 py-2 text-sm font-medium"
              >
                管理后台
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 标签导航 */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {['chargers', 'alerts', 'maintenance', 'pricing'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab === 'chargers' && '充电桩管理'}
                  {tab === 'alerts' && '告警管理'}
                  {tab === 'maintenance' && '智能运维'}
                  {tab === 'pricing' && '计费策略'}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* 充电桩管理 */}
        {activeTab === 'chargers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">充电桩管理</h2>
              <button className="energy-button-primary flex items-center">
                <Plus className="w-4 h-4 mr-2" />
                添加充电桩
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      充电桩信息
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      状态
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      实时数据
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      OTA版本
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {chargers.map((charger) => (
                    <tr key={charger._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{charger.name}</div>
                          <div className="text-sm text-gray-500">{charger.location}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(charger.status)}`}>
                          {charger.status === 'online' ? '在线' : '离线'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <Power className="w-3 h-3 mr-1" />
                            {charger.telemetry.power.toFixed(1)} kW
                          </div>
                          <div className="flex items-center">
                            <Thermometer className="w-3 h-3 mr-1" />
                            {charger.telemetry.temperature.toFixed(1)}°C
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>
                          <div>v{charger.maintenance.otaVersion}</div>
                          {charger.maintenance.needsUpdate && (
                            <span className="text-xs text-yellow-600">需要更新</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleRemoteDiagnosis(charger._id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="远程诊断"
                          >
                            <Settings className="w-4 h-4" />
                          </button>
                          {charger.maintenance.needsUpdate && (
                            <button
                              onClick={() => handleOTAUpdate(charger._id)}
                              className="text-green-600 hover:text-green-900"
                              title="OTA升级"
                            >
                              <Upload className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleRestartCharger(charger._id)}
                            className="text-yellow-600 hover:text-yellow-900"
                            title="重启"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                          <button className="text-gray-600 hover:text-gray-900">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 告警管理 */}
        {activeTab === 'alerts' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">告警管理</h2>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center space-x-4">
                      <div className={`p-2 rounded-lg ${getSeverityBadge(alert.severity)}`}>
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{alert.message}</h4>
                        <p className="text-sm text-gray-500">
                          {alert.chargerName} • {new Date(alert.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityBadge(alert.severity)}`}>
                        {alert.severity}
                      </span>
                      <button className="energy-button-secondary text-sm">
                        处理
                      </button>
                      <button className="energy-button-secondary text-sm">
                        忽略
                      </button>
                    </div>
                  </div>
                ))}
                
                {alerts.length === 0 && (
                  <div className="text-center py-12">
                    <CheckCircle className="w-12 h-12 text-green-300 mx-auto mb-4" />
                    <p className="text-gray-500">暂无告警信息</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 智能运维 */}
        {activeTab === 'maintenance' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">智能运维</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="energy-card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">远程诊断</h3>
                <p className="text-gray-600 mb-4">对充电桩进行远程故障诊断和健康检查</p>
                <button className="energy-button-primary w-full">
                  批量诊断
                </button>
              </div>
              
              <div className="energy-card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">OTA升级</h3>
                <p className="text-gray-600 mb-4">远程推送固件更新，提升充电桩功能</p>
                <button className="energy-button-primary w-full">
                  检查更新
                </button>
              </div>
              
              <div className="energy-card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">预防性维护</h3>
                <p className="text-gray-600 mb-4">基于数据分析的智能维护建议</p>
                <button className="energy-button-primary w-full">
                  查看建议
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 计费策略 */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">计费策略</h2>
            
            <div className="energy-card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">分时电价设置</h3>
              <p className="text-gray-600 mb-4">设置不同时段的电价，优化充电成本</p>
              <button className="energy-button-primary">
                配置电价策略
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPanel;