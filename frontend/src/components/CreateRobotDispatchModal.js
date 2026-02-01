import React, { useState, useEffect } from 'react';
import { X, MapPin, Navigation, Clock, Battery, Bot, Search } from 'lucide-react';
import { deviceAPI, dispatchAPI } from '../services/api';

const CreateRobotDispatchModal = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [robots, setRobots] = useState([]);
  const [robotsLoading, setRobotsLoading] = useState(false);

  const [formData, setFormData] = useState({
    robotId: '',
    city: '北京',
    pickupAddress: '',
    destinationAddress: '',
    scheduledTime: '',
    priority: 'normal',
    notes: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchAvailableRobots();
    }
  }, [isOpen]);

  const fetchAvailableRobots = async () => {
    try {
      setRobotsLoading(true);
      const response = await deviceAPI.getAll({ type: 'mobile_robot', status: 'available' });
      setRobots(response.devices || []);
    } catch (err) {
      console.error('获取机器人列表失败:', err);
      setRobots([]);
    } finally {
      setRobotsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const dispatchData = {
        type: 'robot_relocation',
        robotId: formData.robotId,
        locations: {
          pickup: {
            address: formData.pickupAddress || `${formData.city}市`,
            city: formData.city
          },
          destination: {
            address: formData.destinationAddress,
            city: formData.city
          }
        },
        priority: formData.priority,
        scheduledTime: formData.scheduledTime || new Date().toISOString(),
        notes: formData.notes
      };

      await dispatchAPI.createRequest(dispatchData);
      onSuccess?.();
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || '发起调度失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setFormData({
      robotId: '',
      city: '北京',
      pickupAddress: '',
      destinationAddress: '',
      scheduledTime: '',
      priority: 'normal',
      notes: ''
    });
    setError('');
    onClose();
  };

  const selectedRobot = robots.find(r => r._id === formData.robotId);

  const cities = ['北京', '上海', '广州', '深圳', '成都', '大连', '沈阳', '重庆'];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={handleClose} />

        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl">
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              发起机器人调度
            </h3>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4">
            {step === 1 && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                  <p className="text-sm text-blue-700">
                    此功能用于将移动充电机器人从一个位置调度到另一个位置。
                    选择可用的机器人并填写调度信息。
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    选择机器人 <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      name="robotId"
                      value={formData.robotId}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">请选择可用的移动充电机器人</option>
                      {robotsLoading ? (
                        <option disabled>加载中...</option>
                      ) : robots.length > 0 ? (
                        robots.map(robot => (
                          <option key={robot._id} value={robot._id}>
                            {robot.name} - {robot.location?.address || '位置未知'} (电量: {robot.battery?.currentLevel}%)
                          </option>
                        ))
                      ) : (
                        <option disabled>暂无可用机器人</option>
                      )}
                    </select>
                  </div>
                  {robots.length === 0 && !robotsLoading && (
                    <p className="text-xs text-gray-500 mt-1">当前没有可用的移动充电机器人</p>
                  )}
                </div>

                {selectedRobot && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Bot className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{selectedRobot.name}</p>
                        <p className="text-sm text-gray-500">
                          当前位置: {selectedRobot.location?.address || '未知'}
                        </p>
                      </div>
                      <div className="ml-auto flex items-center">
                        <Battery className="w-4 h-4 text-green-500 mr-1" />
                        <span className="text-sm font-medium text-gray-900">{selectedRobot.battery?.currentLevel}%</span>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    目标城市 <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {cities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    当前位置 (取车点) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="pickupAddress"
                      value={formData.pickupAddress}
                      onChange={handleInputChange}
                      placeholder="例如: 朝阳区某大厦停车场"
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    目标位置 (目的地) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Navigation className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="destinationAddress"
                      value={formData.destinationAddress}
                      onChange={handleInputChange}
                      placeholder="例如: 海淀区某科技园"
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      计划执行时间
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="datetime-local"
                        name="scheduledTime"
                        value={formData.scheduledTime}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      优先级
                    </label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="low">低</option>
                      <option value="normal">普通</option>
                      <option value="high">高</option>
                      <option value="urgent">紧急</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    备注说明
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="可选: 添加调度相关的备注信息"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-100">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              取消
            </button>
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                上一步
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={loading || !formData.robotId || !formData.destinationAddress}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  提交中...
                </>
              ) : (
                '发起调度'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateRobotDispatchModal;
