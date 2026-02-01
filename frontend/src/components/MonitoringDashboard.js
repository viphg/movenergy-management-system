import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Zap, 
  Thermometer, 
  AlertTriangle,
  TrendingUp,
  Battery,
  Power,
  Clock,
  MapPin
} from 'lucide-react';

const MonitoringDashboard = () => {
  const [monitoringData, setMonitoringData] = useState({
    chargers: [],
    alerts: [],
    stats: {
      totalPower: 0,
      totalCurrent: 0,
      averageTemp: 0,
      efficiency: 0
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟获取实时监控数据
    const fetchMonitoringData = async () => {
      const mockData = {
        chargers: [
          {
            _id: '1',
            name: '充电桩 #001',
            location: 'A区-1楼',
            status: 'charging',
            telemetry: {
              voltage: 380,
              current: 65.8,
              temperature: 28.5,
              frequency: 50.1,
              powerFactor: 0.96,
              power: 45.2,
              energyToday: 125.3
            }
          },
          {
            _id: '2',
            name: '充电桩 #002',
            location: 'A区-1楼',
            status: 'available',
            telemetry: {
              voltage: 378,
              current: 0,
              temperature: 25.2,
              frequency: 49.9,
              powerFactor: 0.98,
              power: 0,
              energyToday: 87.6
            }
          },
          {
            _id: '3',
            name: '充电桩 #003',
            location: 'B区-2楼',
            status: 'charging',
            telemetry: {
              voltage: 382,
              current: 52.3,
              temperature: 31.8,
              frequency: 50.0,
              powerFactor: 0.94,
              power: 38.7,
              energyToday: 156.2
            }
          },
          {
            _id: '4',
            name: '充电桩 #004',
            location: 'C区-室外',
            status: 'fault',
            telemetry: {
              voltage: 0,
              current: 0,
              temperature: 45.6,
              frequency: 0,
              powerFactor: 0,
              power: 0,
              energyToday: 0
            },
            faults: [{
              type: 'over_temperature',
              severity: 'high',
              description: '充电桩温度过高',
              timestamp: new Date()
            }]
          }
        ],
        alerts: [
          {
            id: 1,
            type: 'warning',
            message: '充电桩 #004 温度异常',
            timestamp: new Date(),
            severity: 'high'
          },
          {
            id: 2,
            type: 'info',
            message: '充电桩 #003 充电完成',
            timestamp: new Date(Date.now() - 300000),
            severity: 'low'
          }
        ],
        stats: {
          totalPower: 83.9,
          totalCurrent: 118.1,
          averageTemp: 32.8,
          efficiency: 94.2
        }
      };

      setMonitoringData(mockData);
      setLoading(false);
    };

    fetchMonitoringData();
    
    // 模拟实时更新
    const interval = setInterval(() => {
      setMonitoringData(prev => ({
        ...prev,
        chargers: prev.chargers.map(charger => ({
          ...charger,
          telemetry: charger.status === 'charging' ? {
            ...charger.telemetry,
            power: charger.telemetry.power + (Math.random() - 0.5) * 2,
            temperature: charger.telemetry.temperature + (Math.random() - 0.5) * 0.5,
            current: charger.telemetry.current + (Math.random() - 0.5) * 1
          } : charger.telemetry
        }))
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      available: 'bg-green-500',
      charging: 'bg-yellow-500 animate-pulse',
      offline: 'bg-gray-500',
      maintenance: 'bg-blue-500',
      fault: 'bg-red-500 animate-pulse'
    };
    return colors[status] || 'bg-gray-500';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'text-blue-600 bg-blue-100',
      medium: 'text-yellow-600 bg-yellow-100',
      high: 'text-red-600 bg-red-100',
      critical: 'text-purple-600 bg-purple-100'
    };
    return colors[severity] || colors.low;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-8 h-8 text-primary-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">正在加载监控数据...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 总体统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">总功率</p>
              <p className="text-2xl font-bold text-gray-900">{monitoringData.stats.totalPower.toFixed(1)} kW</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <Power className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">总电流</p>
              <p className="text-2xl font-bold text-gray-900">{monitoringData.stats.totalCurrent.toFixed(1)} A</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-xl">
              <Zap className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">平均温度</p>
              <p className="text-2xl font-bold text-gray-900">{monitoringData.stats.averageTemp.toFixed(1)}°C</p>
            </div>
            <div className="p-3 bg-green-100 rounded-xl">
              <Thermometer className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">系统效率</p>
              <p className="text-2xl font-bold text-gray-900">{monitoringData.stats.efficiency}%</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-xl">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* 实时监控表格和告警 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 充电桩实时状态 */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">充电桩实时状态</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">充电桩</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">位置</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">功率</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">温度</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">今日充电</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {monitoringData.chargers.map((charger) => (
                  <tr key={charger._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-3 ${getStatusColor(charger.status)}`} />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{charger.name}</div>
                          <div className="text-xs text-gray-500">
                            {charger.telemetry.voltage}V / {charger.telemetry.frequency}Hz
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-1" />
                        {charger.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        charger.status === 'charging' ? 'bg-yellow-100 text-yellow-800' :
                        charger.status === 'available' ? 'bg-green-100 text-green-800' :
                        charger.status === 'fault' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {charger.status === 'charging' ? '充电中' :
                         charger.status === 'available' ? '可用' :
                         charger.status === 'fault' ? '故障' :
                         charger.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{charger.telemetry.power.toFixed(1)} kW</div>
                      <div className="text-xs text-gray-500">{charger.telemetry.current.toFixed(1)} A</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm ${
                        charger.telemetry.temperature > 40 ? 'text-red-600 font-medium' : 'text-gray-900'
                      }`}>
                        {charger.telemetry.temperature.toFixed(1)}°C
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {charger.telemetry.energyToday.toFixed(1)} kWh
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 实时告警 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">实时告警</h3>
              <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                {monitoringData.alerts.length}
              </span>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {monitoringData.alerts.map((alert) => (
              <div key={alert.id} className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg ${getSeverityColor(alert.severity)}`}>
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            
            {monitoringData.alerts.length === 0 && (
              <div className="text-center py-8">
                <Battery className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">暂无告警信息</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonitoringDashboard;