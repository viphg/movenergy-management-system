import React, { useState, useEffect } from 'react';
import { X, Bot, Home, Building, Plug, MapPin, Zap, Battery, Wifi, Save } from 'lucide-react';

const AddDeviceModal = ({ isOpen, onClose, onSuccess, stats }) => {
  const [formData, setFormData] = useState({
    type: 'mobile_robot',
    name: '',
    deviceId: '',
    status: 'available',
    location: {
      address: '',
      zone: '',
      floor: ''
    },
    power: {
      maxPower: 50,
      current: 0,
      voltage: 380
    },
    battery: {
      capacity: 100,
      currentLevel: 100,
      temperature: 25
    }
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const deviceTypes = [
    { value: 'mobile_robot', label: '移动机器人', icon: Bot, color: 'blue' },
    { value: 'home_storage', label: '家庭储能', icon: Home, color: 'green' },
    { value: 'commercial_storage', label: '工商业储能', icon: Building, color: 'purple' },
    { value: 'fixed_station', label: '固定充电桩', icon: Plug, color: 'orange' }
  ];

  const statusOptions = [
    { value: 'available', label: '可用' },
    { value: 'busy', label: '忙碌' },
    { value: 'charging', label: '充电中' },
    { value: 'offline', label: '离线' }
  ];

  const handleTypeChange = (type) => {
    const defaults = {
      mobile_robot: { maxPower: 50, capacity: 80 },
      home_storage: { maxPower: 5, capacity: 10 },
      commercial_storage: { maxPower: 500, capacity: 1000 },
      fixed_station: { maxPower: 120, capacity: 0 }
    };

    setFormData(prev => ({
      ...prev,
      type,
      name: '',
      power: { ...prev.power, maxPower: defaults[type].maxPower },
      battery: { ...prev.battery, capacity: defaults[type].capacity }
    }));
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleLocationChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      location: { ...prev.location, [field]: value }
    }));
  };

  const handlePowerChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      power: { ...prev.power, [field]: parseFloat(value) || 0 }
    }));
  };

  const handleBatteryChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      battery: { ...prev.battery, [field]: parseFloat(value) || 0 }
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = '设备名称不能为空';
    if (!formData.location.address.trim()) newErrors.address = '设备地址不能为空';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const { deviceAPI } = await import('../services/api');
      
      // Generate device ID if not provided
      const devicePayload = {
        ...formData,
        deviceId: formData.deviceId || `DEV_${Date.now()}_${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        location: {
          ...formData.location,
          type: 'Point',
          coordinates: [116.4074, 39.9042] // Default to Beijing
        }
      };

      await deviceAPI.create(devicePayload);
      onSuccess();
      onClose();
      setFormData({
        type: 'mobile_robot',
        name: '',
        deviceId: '',
        status: 'available',
        location: { address: '', zone: '', floor: '' },
        power: { maxPower: 50, current: 0, voltage: 380 },
        battery: { capacity: 100, currentLevel: 100, temperature: 25 }
      });
    } catch (error) {
      console.error('创建设备失败:', error);
      setErrors({ submit: error.response?.data?.message || '创建设备失败，请重试' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const selectedType = deviceTypes.find(t => t.value === formData.type);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-${selectedType.color}-100`}>
              <selectedType.icon className={`w-6 h-6 text-${selectedType.color}-600`} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">添加新设备</h2>
              <p className="text-sm text-gray-500">创建新的{selectedType.label}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {errors.submit && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {errors.submit}
            </div>
          )}

          {/* Device Type */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">设备类型</label>
            <div className="grid grid-cols-4 gap-3">
              {deviceTypes.map(type => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => handleTypeChange(type.value)}
                  className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${
                    formData.type === type.value
                      ? `border-${type.color}-500 bg-${type.color}-50`
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <type.icon className={`w-6 h-6 mb-2 ${formData.type === type.value ? `text-${type.color}-600` : 'text-gray-400'}`} />
                  <span className={`text-sm font-medium ${formData.type === type.value ? `text-${type.color}-700` : 'text-gray-600'}`}>
                    {type.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">设备名称 *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="输入设备名称"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
              />
              {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">设备ID</label>
              <input
                type="text"
                value={formData.deviceId}
                onChange={(e) => handleChange('deviceId', e.target.value)}
                placeholder="自动生成"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Location */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">设备位置 *</label>
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={formData.location.address}
                onChange={(e) => handleLocationChange('address', e.target.value)}
                placeholder="输入详细地址"
                className={`flex-1 px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.address ? 'border-red-300' : 'border-gray-200'}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-3 ml-8">
              <input
                type="text"
                value={formData.location.zone}
                onChange={(e) => handleLocationChange('zone', e.target.value)}
                placeholder="区域/分区"
                className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <input
                type="text"
                value={formData.location.floor}
                onChange={(e) => handleLocationChange('floor', e.target.value)}
                placeholder="楼层"
                className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Power & Battery */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                <Zap className="w-4 h-4 mr-2 text-orange-500" />
                功率参数
              </label>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">最大功率 (kW)</label>
                  <input
                    type="number"
                    value={formData.power.maxPower}
                    onChange={(e) => handlePowerChange('maxPower', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">电压 (V)</label>
                  <input
                    type="number"
                    value={formData.power.voltage}
                    onChange={(e) => handlePowerChange('voltage', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>

            {formData.type !== 'fixed_station' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <Battery className="w-4 h-4 mr-2 text-green-500" />
                  电池参数
                </label>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">电池容量 (kWh)</label>
                    <input
                      type="number"
                      value={formData.battery.capacity}
                      onChange={(e) => handleBatteryChange('capacity', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">初始电量 (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.battery.currentLevel}
                      onChange={(e) => handleBatteryChange('currentLevel', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Status */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">设备状态</label>
            <div className="flex gap-2">
              {statusOptions.map(status => (
                <button
                  key={status.value}
                  type="button"
                  onClick={() => handleChange('status', status.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.status === status.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {loading ? '保存中...' : '保存设备'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDeviceModal;
