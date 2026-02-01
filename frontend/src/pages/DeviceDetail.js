import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Zap, Battery, MapPin, Thermometer, Activity, Clock,
  Settings, Wifi, Cpu, TrendingUp, BarChart3, Power, RefreshCw,
  Edit2, Save, X
} from 'lucide-react';
import { deviceAPI } from '../services/api';
import MainNavigation from '../components/MainNavigation';

const DeviceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  useEffect(() => {
    fetchDeviceDetail();
  }, [id]);

  const fetchDeviceDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await deviceAPI.getById(id);
      setDevice(data);
      setEditForm({
        name: data.name,
        'location.address': data.location?.address || '',
        'location.zone': data.location?.zone || '',
        'location.floor': data.location?.floor || '',
        'power.maxPower': data.power?.maxPower || 0,
        'battery.capacity': data.battery?.capacity || 0
      });
    } catch (err) {
      console.error('获取设备详情失败:', err);
      setError('获取设备详情失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    if (!isEditing) {
      setEditForm({
        name: device.name,
        'location.address': device.location?.address || '',
        'location.zone': device.location?.zone || '',
        'location.floor': device.location?.floor || '',
        'power.maxPower': device.power?.maxPower || 0,
        'battery.capacity': device.battery?.capacity || 0
      });
    }
    setIsEditing(!isEditing);
    setSaveMessage(null);
  };

  const handleInputChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveMessage(null);
      const updateData = {
        name: editForm.name,
        location: {
          ...device.location,
          address: editForm['location.address'],
          zone: editForm['location.zone'],
          floor: editForm['location.floor']
        },
        power: { ...device.power, maxPower: Number(editForm['power.maxPower']) },
        battery: { ...device.battery, capacity: Number(editForm['battery.capacity']) }
      };
      const updated = await deviceAPI.update(id, updateData);
      setDevice(updated);
      setIsEditing(false);
      setSaveMessage({ type: 'success', text: '设备信息已保存！' });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err) {
      console.error('保存失败:', err);
      setSaveMessage({ type: 'error', text: '保存失败，请重试' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      name: device.name,
      'location.address': device.location?.address || '',
      'location.zone': device.location?.zone || '',
      'location.floor': device.location?.floor || '',
      'power.maxPower': device.power?.maxPower || 0,
      'battery.capacity': device.battery?.capacity || 0
    });
    setSaveMessage(null);
  };

  const getStatusBadge = (status) => {
    const badges = {
      available: 'bg-green-100 text-green-800', busy: 'bg-blue-100 text-blue-800',
      moving: 'bg-purple-100 text-purple-800', charging: 'bg-yellow-100 text-yellow-800',
      discharging: 'bg-orange-100 text-orange-800', offline: 'bg-red-100 text-red-800',
      error: 'bg-red-100 text-red-800', maintenance: 'bg-gray-100 text-gray-800'
    };
    const labels = {
      available: '可用', busy: '忙碌', moving: '移动中', charging: '充电中',
      discharging: '放电中', offline: '离线', error: '故障', maintenance: '维护中'
    };
    return { badge: badges[status] || 'bg-gray-100 text-gray-800', label: labels[status] || status };
  };

  const getDeviceIcon = (type) => {
    const icons = {
      mobile_robot: '🤖', home_storage: '🏠', commercial_storage: '🏢', fixed_station: '🔌'
    };
    return icons[type] || '📟';
  };

  const renderEditField = (label, field, value, type = 'text') => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => handleInputChange(field, e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
    </div>
  );

  if (loading) {
    return (
      <MainNavigation>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 text-primary-600 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">正在加载设备详情...</p>
          </div>
        </div>
      </MainNavigation>
    );
  }

  if (error || !device) {
    return (
      <MainNavigation>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
              {error || '设备不存在'}
            </div>
            <button onClick={() => navigate('/devices')} className="text-primary-600 hover:text-primary-700">
              返回设备列表
            </button>
          </div>
        </div>
      </MainNavigation>
    );
  }

  const { badge: statusBadge, label: statusLabel } = getStatusBadge(device.status);
  const deviceInfo = getDeviceIcon(device.type);

  return (
    <MainNavigation>
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate('/devices')} className="flex items-center text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-5 h-5 mr-2" />
          返回设备列表
        </button>
        <div className="flex items-center space-x-3">
          {saveMessage && (
            <span className={`text-sm ${saveMessage.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
              {saveMessage.text}
            </span>
          )}
          {!isEditing ? (
            <button onClick={handleEditToggle} className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
              <Edit2 className="w-4 h-4 mr-2" />编辑
            </button>
          ) : (
            <div className="flex space-x-2">
              <button onClick={handleCancel} className="flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
                <X className="w-4 h-4 mr-2" />取消
              </button>
              <button onClick={handleSave} disabled={saving} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
                <Save className="w-4 h-4 mr-2" />{saving ? '保存中...' : '保存'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        {isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              {renderEditField('设备名称', 'name', editForm.name)}
              {renderEditField('设备地址', 'location.address', editForm['location.address'])}
            </div>
            <div>
              {renderEditField('所在区域', 'location.zone', editForm['location.zone'])}
              {renderEditField('楼层/位置', 'location.floor', editForm['location.floor'])}
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-start md:justify-between">
            <div className="flex items-start">
              <div className="text-5xl mr-6">{deviceInfo}</div>
              <div>
                <div className="flex items-center mb-2">
                  <h1 className="text-2xl font-bold text-gray-900 mr-4">{device.name}</h1>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${statusBadge}`}>{statusLabel}</span>
                </div>
                <p className="text-gray-600 mb-2">设备ID: {device.deviceId}</p>
                <p className="text-gray-600 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  {device.location?.address || '未知位置'}
                </p>
                <p className="text-sm text-gray-500">
                  类型: {device.type === 'mobile_robot' ? '移动机器人' : device.type === 'home_storage' ? '家庭储能' : device.type === 'commercial_storage' ? '工商业储能' : '固定充电桩'} |
                  最大功率: {device.power?.maxPower || 0} kW |
                  电池容量: {device.battery?.capacity || 0} kWh
                </p>
              </div>
            </div>
            <div className="mt-4 md:mt-0 flex flex-col items-end">
              <div className="text-right mb-4">
                <p className="text-sm text-gray-500">当前功率</p>
                <p className="text-3xl font-bold text-primary-600">
                  {device.power?.current?.toFixed(1) || 0} <span className="text-base font-normal">kW</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">电池电量</p>
                <div className="flex items-center justify-end mt-1">
                  <Battery className={`w-6 h-6 mr-2 ${
                    device.battery?.currentLevel >= 80 ? 'text-green-500' :
                    device.battery?.currentLevel >= 50 ? 'text-yellow-500' :
                    device.battery?.currentLevel >= 20 ? 'text-orange-500' : 'text-red-500'
                  }`} />
                  <span className="text-2xl font-bold">{device.battery?.currentLevel}%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-primary-600" />电力参数
          </h3>
          {isEditing ? (
            <div>
              {renderEditField('最大功率 (kW)', 'power.maxPower', editForm['power.maxPower'], 'number')}
              <div className="space-y-3 mt-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">当前功率</span>
                  <span className="font-medium">{device.power?.current?.toFixed(1) || 0} kW</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">电压</span>
                  <span className="font-medium">{device.power?.voltage || 0} V</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">频率</span>
                  <span className="font-medium">{device.power?.frequency || 0} Hz</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">当前功率</span>
                <span className="font-medium">{device.power?.current?.toFixed(1) || 0} kW</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">最大功率</span>
                <span className="font-medium">{device.power?.maxPower || 0} kW</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">电压</span>
                <span className="font-medium">{device.power?.voltage || 0} V</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">电流</span>
                <span className="font-medium">{device.power?.current?.toFixed(1) || 0} A</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">频率</span>
                <span className="font-medium">{device.power?.frequency || 0} Hz</span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Battery className="w-5 h-5 mr-2 text-green-600" />电池状态
          </h3>
          {isEditing ? (
            <div>
              {renderEditField('电池容量 (kWh)', 'battery.capacity', editForm['battery.capacity'], 'number')}
              <div className="space-y-3 mt-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">当前电量</span>
                  <span className="font-medium">{device.battery?.currentLevel}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">温度</span>
                  <span className="font-medium">{device.battery?.temperature?.toFixed(1) || 0}°C</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">当前电量</span>
                <span className="font-medium">{device.battery?.currentLevel}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">电池容量</span>
                <span className="font-medium">{device.battery?.capacity || 0} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">温度</span>
                <span className="font-medium">{device.battery?.temperature?.toFixed(1) || 0}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">循环次数</span>
                <span className="font-medium">{device.battery?.cycleCount || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">健康度</span>
                <span className="font-medium">{device.battery?.health || 100}%</span>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>电量</span>
                  <span>{device.battery?.currentLevel}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className={`h-2 rounded-full ${
                    device.battery?.currentLevel >= 80 ? 'bg-green-500' :
                    device.battery?.currentLevel >= 50 ? 'bg-yellow-500' :
                    device.battery?.currentLevel >= 20 ? 'bg-orange-500' : 'bg-red-500'
                  }`} style={{ width: `${device.battery?.currentLevel || 0}%` }}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Wifi className="w-5 h-5 mr-2 text-blue-600" />连接状态
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">信号强度</span>
              <span className="font-medium">{device.connectivity?.signalStrength || 0}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">通信协议</span>
              <span className="font-medium uppercase">{device.connectivity?.protocol || '未知'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">最后心跳</span>
              <span className="font-medium text-sm">
                {device.connectivity?.lastHeartbeat ? new Date(device.connectivity.lastHeartbeat).toLocaleString() : '未知'}
              </span>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span>信号</span>
                <span>{device.connectivity?.signalStrength || 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${device.connectivity?.signalStrength || 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {device.statistics && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />统计数据
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">总充电次数</span>
                <span className="font-medium">{device.statistics.totalSessions || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">总充电量</span>
                <span className="font-medium">{device.statistics.totalEnergy?.toFixed(1) || 0} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">总收入</span>
                <span className="font-medium text-green-600">¥{device.statistics.totalRevenue?.toFixed(2) || 0}</span>
              </div>
            </div>
          </div>
        )}

        {device.maintenance && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-2 text-gray-600" />维护信息
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">固件版本</span>
                <span className="font-medium">v{device.maintenance.firmwareVersion || '1.0.0'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">总运行时长</span>
                <span className="font-medium">{device.maintenance.totalRuntime || 0} 小时</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">需要更新</span>
                <span className={`font-medium ${device.maintenance.needsUpdate ? 'text-yellow-600' : 'text-green-600'}`}>
                  {device.maintenance.needsUpdate ? '是' : '否'}
                </span>
              </div>
            </div>
          </div>
        )}

        {device.robot && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-purple-600" />机器人状态
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">移动速度</span>
                <span className="font-medium">{device.robot.speed || 0} km/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">续航里程</span>
                <span className="font-medium">{device.robot.range || 0} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">正在移动</span>
                <span className={`font-medium ${device.robot.isMoving ? 'text-purple-600' : 'text-gray-500'}`}>
                  {device.robot.isMoving ? '是' : '否'}
                </span>
              </div>
              {device.robot.destination && (
                <div className="mt-2 p-2 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-800">目的地: {device.robot.destination}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {device.storage && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Power className="w-5 h-5 mr-2 text-green-600" />储能参数
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">总容量</span>
                <span className="font-medium">{device.storage.totalCapacity || 0} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">可用容量</span>
                <span className="font-medium">{device.storage.usableCapacity || 0} kWh</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">充电功率</span>
                <span className="font-medium">{device.storage.chargeRate || 0} kW</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">放电功率</span>
                <span className="font-medium">{device.storage.dischargeRate || 0} kW</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">系统效率</span>
                <span className="font-medium">{device.storage.efficiency || 0}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">峰谷套利</span>
                <span className={`font-medium ${device.storage.peakShavingEnabled ? 'text-green-600' : 'text-gray-500'}`}>
                  {device.storage.peakShavingEnabled ? '启用' : '禁用'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainNavigation>
  );
};

export default DeviceDetail;
