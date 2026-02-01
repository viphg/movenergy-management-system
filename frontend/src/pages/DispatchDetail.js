import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  ArrowLeft, MapPin, Clock, Battery, Zap, Bot, Car, CheckCircle,
  AlertTriangle, Navigation, Phone, MessageSquare, FileText, RefreshCw,
  ChevronRight, Play, Pause, Map, BarChart3, Activity
} from 'lucide-react';
import MainNavigation from '../components/MainNavigation';

const DispatchDetail = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    fetchTaskDetail();
    const interval = setInterval(fetchTaskDetail, 10000);
    return () => clearInterval(interval);
  }, [taskId]);

  const fetchTaskDetail = () => {
    setLoading(false);
    setTask({
      taskId: 'TASK_001',
      type: 'charging_request',
      status: 'in_progress',
      priority: 'high',
      createdAt: new Date(Date.now() - 3600000),
      estimatedDuration: 35,
      currentPhase: 'moving_to_destination',
      progress: 65,

      user: {
        name: '张三',
        phone: '138****8888',
        vehicleType: '特斯拉 Model 3',
        licensePlate: '京A·12345'
      },

      device: {
        name: '移动充电机器人 #023',
        type: 'mobile_robot',
        battery: { currentLevel: 78, capacity: 100 },
        power: { current: 45, maxPower: 60 }
      },

      locations: {
        pickup: { address: '北京市朝阳区某大厦地下停车场B1层', lat: 39.9042, lng: 116.4074 },
        destination: { address: '北京市朝阳区某某科技园地面停车场', lat: 39.9142, lng: 116.4174 }
      },

      charging: {
        currentLevel: 15,
        targetLevel: 85,
        requiredEnergy: 45.2,
        estimatedCost: 125.80
      },

      tracking: {
        currentPhase: 'moving_to_destination',
        progress: 65,
        estimatedRemaining: 12,
        distance: { total: 3500, remaining: 1200, traveled: 2300 },
        currentSpeed: 25
      },

      phases: [
        { id: 'dispatching', label: '调度中', completed: true, time: '10:30' },
        { id: 'moving_to_pickup', label: '前往取车点', completed: true, time: '10:35' },
        { id: 'pickup', label: '取车中', completed: true, time: '10:42' },
        { id: 'moving_to_destination', label: '前往充电点', completed: false, time: null },
        { id: 'charging', label: '充电中', completed: false, time: null },
        { id: 'returning', label: '返回中', completed: false, time: null }
      ],

      timeline: [
        { time: '10:30', event: '任务已创建', status: 'completed' },
        { time: '10:32', event: '机器人已分配', status: 'completed' },
        { time: '10:35', event: '机器人出发前往取车点', status: 'completed' },
        { time: '10:42', event: '到达取车点，开始取车', status: 'completed' },
        { time: '10:48', event: '前往充电点', status: 'completed' },
        { time: '10:55', event: '正在充电中', status: 'in_progress' },
        { time: '11:30', event: '预计充电完成', status: 'pending' }
      ]
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-gray-100 text-gray-600',
      in_progress: 'bg-blue-100 text-blue-600',
      completed: 'bg-green-100 text-green-600',
      error: 'bg-red-100 text-red-600'
    };
    return colors[status] || colors.pending;
  };

  const getPhaseLabel = (phase) => {
    const labels = {
      dispatching: '调度中',
      moving_to_pickup: '前往取车点',
      pickup: '取车中',
      moving_to_destination: '前往充电点',
      charging: '充电中',
      returning: '返回中',
      completed: '已完成'
    };
    return labels[phase] || phase;
  };

  const powerData = Array.from({ length: 20 }, (_, i) => ({
    time: `${10 + Math.floor(i / 2)}:${i % 2 === 0 ? '00' : '30'}`,
    power: Math.floor(Math.random() * 30) + 30 + (i > 10 ? 15 : 0),
    battery: 20 + i * 3
  }));

  const tabs = [
    { id: 'info', label: '任务信息', icon: FileText },
    { id: 'tracking', label: '实时追踪', icon: Map },
    { id: 'charging', label: '充电数据', icon: Battery },
    { id: 'timeline', label: '时间线', icon: Clock }
  ];

  return (
    <MainNavigation>
      <div className="mb-6">
        <button onClick={() => navigate('/dispatch')} className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="w-5 h-5 mr-2" />
          返回调度列表
        </button>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-900">{task?.taskId}</h2>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(task?.status === 'in_progress' ? 'in_progress' : task?.status)}`}>
                {task?.status === 'in_progress' ? '进行中' : task?.status === 'completed' ? '已完成' : '等待中'}
              </span>
              <span className="px-3 py-1 text-sm font-medium rounded-full bg-red-100 text-red-600">
                {task?.priority === 'high' ? '高优先级' : task?.priority === 'normal' ? '普通' : '低'}
              </span>
            </div>
            <p className="text-gray-500">创建时间: {task?.createdAt?.toLocaleString()}</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors">
              <Phone className="w-4 h-4 mr-2" />
              联系用户
            </button>
            <button className="flex items-center px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
              <MessageSquare className="w-4 h-4 mr-2" />
              发送消息
            </button>
          </div>
        </div>
      </div>

      {/* 进度条 */}
      <div className="bg-white rounded-2xl p-6 shadow-card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">任务进度</h3>
          <span className="text-2xl font-bold text-primary-600">{task?.progress}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 mb-4">
          <div
            className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${task?.progress}%` }}
          ></div>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>当前阶段: {getPhaseLabel(task?.currentPhase)}</span>
          <span>预计剩余: {task?.tracking?.estimatedRemaining} 分钟</span>
        </div>
      </div>

      {/* 标签页 */}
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

      {/* 标签页内容 */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-5 shadow-card">
              <h3 className="font-semibold text-gray-900 mb-4">用户信息</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">用户姓名</p>
                  <p className="font-medium text-gray-900">{task?.user?.name}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">联系电话</p>
                  <p className="font-medium text-gray-900">{task?.user?.phone}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">车辆类型</p>
                  <p className="font-medium text-gray-900">{task?.user?.vehicleType}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">车牌号码</p>
                  <p className="font-medium text-gray-900">{task?.user?.licensePlate}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-card">
              <h3 className="font-semibold text-gray-900 mb-4">位置信息</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-xs text-blue-600 font-medium mb-1">取车点</p>
                    <p className="text-gray-900">{task?.locations?.pickup?.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 bg-green-50 rounded-xl border border-green-100">
                  <Navigation className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="text-xs text-green-600 font-medium mb-1">充电点</p>
                    <p className="text-gray-900">{task?.locations?.destination?.address}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-5 shadow-card">
              <h3 className="font-semibold text-gray-900 mb-4">设备状态</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <Bot className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{task?.device?.name}</p>
                  <p className="text-xs text-gray-500">移动充电机器人</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">电量</span>
                    <span className="font-medium text-gray-900">{task?.device?.battery?.currentLevel}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${task?.device?.battery?.currentLevel}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">当前功率</span>
                    <span className="font-medium text-gray-900">{task?.device?.power?.current} / {task?.device?.power?.maxPower} kW</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(task?.device?.power?.current / task?.device?.power?.maxPower) * 100}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-card">
              <h3 className="font-semibold text-gray-900 mb-4">充电需求</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">当前电量</span>
                  <span className="font-medium text-gray-900">{task?.charging?.currentLevel}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">目标电量</span>
                  <span className="font-medium text-green-600">{task?.charging?.targetLevel}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">需充电量</span>
                  <span className="font-medium text-gray-900">{task?.charging?.requiredEnergy} kWh</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">预计费用</span>
                  <span className="font-medium text-gray-900">¥{task?.charging?.estimatedCost}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tracking' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="font-semibold text-gray-900 mb-4">实时位置</h3>
            <div className="aspect-video bg-gray-100 rounded-xl flex items-center justify-center">
              <MapPin className="w-12 h-12 text-primary-500" />
              <span className="ml-2 text-gray-500">地图组件占位</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">总距离</p>
                <p className="font-semibold text-gray-900">{task?.tracking?.distance?.total}m</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">已行驶</p>
                <p className="font-semibold text-green-600">{task?.tracking?.distance?.traveled}m</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">剩余</p>
                <p className="font-semibold text-orange-600">{task?.tracking?.distance?.remaining}m</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-card">
            <h3 className="font-semibold text-gray-900 mb-4">任务阶段</h3>
            <div className="space-y-3">
              {task?.phases?.map((phase, index) => (
                <div key={phase.id} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    phase.completed ? 'bg-green-500 text-white' : phase.id === task?.currentPhase ? 'bg-blue-500 text-white animate-pulse' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {phase.completed ? <CheckCircle className="w-4 h-4" /> : <span className="text-sm">{index + 1}</span>}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${phase.id === task?.currentPhase ? 'text-blue-600' : phase.completed ? 'text-gray-900' : 'text-gray-400'}`}>
                      {phase.label}
                    </p>
                    {phase.time && <p className="text-xs text-gray-400">{phase.time}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'charging' && (
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="font-semibold text-gray-900 mb-4">充电功率曲线</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={powerData}>
              <defs>
                <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="power" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorPower)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="font-semibold text-gray-900 mb-4">任务时间线</h3>
          <div className="space-y-4">
            {task?.timeline?.map((item, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${item.status === 'completed' ? 'bg-green-500' : item.status === 'in_progress' ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                  {index < task.timeline.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-1"></div>}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900">{item.event}</p>
                    <span className="text-sm text-gray-500">{item.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </MainNavigation>
  );
};

export default DispatchDetail;
