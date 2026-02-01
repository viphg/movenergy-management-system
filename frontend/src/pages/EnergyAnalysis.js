import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import {
  Zap, Sun, Wind, Battery, Home, Building2, Factory, Car, Plug,
  TrendingUp, TrendingDown, Target, Leaf, Flame, Globe,
  Calendar, Clock, DollarSign, BarChart3, Activity, MapPin,
  ChevronRight, RefreshCw, Download, Filter
} from 'lucide-react';
import MainNavigation from '../components/MainNavigation';

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4'];

const EnergyAnalysis = () => {
  const [timeRange, setTimeRange] = useState('month');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, [timeRange]);

  const timeRanges = [
    { id: 'day', label: '日' },
    { id: 'week', label: '周' },
    { id: 'month', label: '月' },
    { id: 'year', label: '年' }
  ];

  const energyData = {
    day: {
      trend: [
        { time: '00:00', solar: 0, wind: 12, grid: 35, storage: -5 },
        { time: '04:00', solar: 0, wind: 15, grid: 38, storage: -8 },
        { time: '08:00', solar: 25, wind: 18, grid: 65, storage: 10 },
        { time: '12:00', solar: 85, wind: 22, grid: 80, storage: -30 },
        { time: '16:00', solar: 65, wind: 25, grid: 75, storage: -15 },
        { time: '20:00', solar: 10, wind: 20, grid: 95, storage: 5 },
        { time: '23:59', solar: 0, wind: 14, grid: 55, storage: -2 }
      ],
      summary: { total: 2450, solar: 420, wind: 320, grid: 1580, storage: 130, cost: 1256, carbon: 1250 }
    },
    month: {
      trend: [
        { date: '1-5日', solar: 1850, wind: 1420, grid: 6800, storage: -850 },
        { date: '6-10日', solar: 2100, wind: 1580, grid: 6200, storage: -1200 },
        { date: '11-15日', solar: 1950, wind: 1350, grid: 7100, storage: -980 },
        { date: '16-20日', solar: 2200, wind: 1680, grid: 5900, storage: -1450 },
        { date: '21-25日', solar: 2350, wind: 1720, grid: 5500, storage: -1680 },
        { date: '26-30日', solar: 2100, wind: 1580, grid: 6200, storage: -1200 }
      ],
      summary: { total: 42580, solar: 12550, weight: 9330, grid: 37700, storage: -7360, cost: 25890, carbon: 21580 }
    },
    year: {
      trend: [
        { month: '1月', solar: 35000, wind: 28000, grid: 125000, storage: -18000 },
        { month: '2月', solar: 38000, wind: 32000, grid: 118000, storage: -22000 },
        { month: '3月', solar: 45000, wind: 35000, grid: 108000, storage: -28000 },
        { month: '4月', solar: 52000, wind: 38000, grid: 95000, storage: -35000 },
        { month: '5月', solar: 58000, wind: 35000, grid: 88000, storage: -42000 },
        { month: '6月', solar: 55000, wind: 32000, grid: 92000, storage: -38000 }
      ],
      summary: { total: 680000, solar: 210000, wind: 180000, grid: 560000, storage: -150000, cost: 358000, carbon: 345000 }
    }
  };

  const currentData = energyData[timeRange] || energyData.month;

  const energySourceData = [
    { name: '光伏发电', value: currentData.summary.solar, color: '#f59e0b', unit: 'kWh', percent: (currentData.summary.solar / currentData.summary.total * 100).toFixed(1) },
    { name: '风电', value: currentData.summary.wind || currentData.summary.weight, color: '#0ea5e9', unit: 'kWh', percent: (((currentData.summary.wind || currentData.summary.weight) / currentData.summary.total) * 100).toFixed(1) },
    { name: '电网', value: currentData.summary.grid, color: '#94a3b8', unit: 'kWh', percent: (currentData.summary.grid / currentData.summary.total * 100).toFixed(1) },
    { name: '储能调度', value: Math.abs(currentData.summary.storage), color: '#22c55e', unit: 'kWh', percent: (Math.abs(currentData.summary.storage) / currentData.summary.total * 100).toFixed(1) }
  ];

  const comparisonData = [
    { name: '上期', value: currentData.summary.total * 1.08, color: '#94a3b8' },
    { name: '本期', value: currentData.summary.total, color: '#0ea5e9' }
  ];

  const StatCard = ({ title, value, unit, change, icon: Icon, color, note }) => (
    <div className="bg-white rounded-2xl p-5 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {change && (
          <div className={`flex items-center text-sm ${change > 0 ? 'text-red-500' : 'text-green-500'}`}>
            {change > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="ml-1">{Math.abs(change)}%</span>
          </div>
        )}
      </div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">
        {typeof value === 'number' ? value.toLocaleString() : value}
        <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>
      </p>
      {note && <p className="text-xs text-gray-400 mt-1">{note}</p>}
    </div>
  );

  return (
    <MainNavigation>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">能源分析</h2>
          <p className="text-gray-500 mt-1">多能互补 · 优化调度 · 降本增效</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-xl p-1">
            {timeRanges.map(range => (
              <button
                key={range.id}
                onClick={() => setTimeRange(range.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  timeRange === range.id ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
          <button className="flex items-center px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors">
            <Download className="w-4 h-4 mr-2" />
            导出报表
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard
          title="总用电量"
          value={currentData.summary.total}
          unit="kWh"
          change={-8.5}
          icon={Zap}
          color="bg-blue-500"
        />
        <StatCard
          title="光伏发电"
          value={currentData.summary.solar}
          unit="kWh"
          change={12.3}
          icon={Sun}
          color="bg-yellow-500"
          note="占比 29.5%"
        />
        <StatCard
          title="风力发电"
          value={currentData.summary.wind || currentData.summary.weight}
          unit="kWh"
          change={8.7}
          icon={Wind}
          color="bg-cyan-500"
          note="占比 21.9%"
        />
        <StatCard
          title="储能调度"
          value={Math.abs(currentData.summary.storage)}
          unit="kWh"
          change={-15.2}
          icon={Battery}
          color="bg-green-500"
          note="削峰填谷"
        />
        <StatCard
          title="碳减排"
          value={currentData.summary.carbon}
          unit="kg CO₂"
          change={-10.5}
          icon={Leaf}
          color="bg-purple-500"
          note="等效植树"
        />
      </div>

      {/* 能耗趋势图 */}
      <div className="bg-white rounded-2xl p-5 shadow-card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">能源供给趋势</h3>
          <div className="flex gap-4 text-sm">
            <span className="flex items-center"><span className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>光伏</span>
            <span className="flex items-center"><span className="w-3 h-3 bg-cyan-500 rounded-full mr-2"></span>风电</span>
            <span className="flex items-center"><span className="w-3 h-3 bg-gray-400 rounded-full mr-2"></span>电网</span>
            <span className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>储能</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={currentData.trend}>
            <defs>
              <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorWind" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorGrid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#64748b" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorStorage" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey={timeRange === 'day' ? 'time' : timeRange === 'month' ? 'date' : 'month'} stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
            <Area type="monotone" dataKey="solar" stroke="#f59e0b" fillOpacity={1} fill="url(#colorSolar)" strokeWidth={2} stackSeparator=" " />
            <Area type="monotone" dataKey="wind" stroke="#06b6d4" fillOpacity={1} fill="url(#colorWind)" strokeWidth={2} stackSeparator=" " />
            <Area type="monotone" dataKey="grid" stroke="#64748b" fillOpacity={1} fill="url(#colorGrid)" strokeWidth={2} stackSeparator=" " />
            <Area type="monotone" dataKey="storage" stroke="#22c55e" fillOpacity={1} fill="url(#colorStorage)" strokeWidth={2} stackSeparator=" " />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 能源构成和成本分析 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* 能源构成 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">能源构成</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={energySourceData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {energySourceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value.toLocaleString()} kWh`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {energySourceData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{item.percent}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 环比对比 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">环比对比</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={comparisonData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
              <XAxis type="number" stroke="#94a3b8" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={12} width={50} />
              <Tooltip formatter={(value) => `${value.toLocaleString()} kWh`} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {comparisonData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 bg-green-50 rounded-xl">
            <p className="text-sm text-green-700">
              本期较上期节省 <span className="font-semibold">8.5%</span> 能耗
            </p>
          </div>
        </div>

        {/* 成本分析 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">成本分析</h3>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-blue-600 font-medium">总成本</span>
                <DollarSign className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-2xl font-bold text-gray-900">¥{currentData.summary.cost.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">较上期节省 ¥{(currentData.summary.cost * 0.085).toFixed(0)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">峰时用电</p>
                <p className="font-semibold text-gray-900">{(currentData.summary.grid * 0.6).toLocaleString()} kWh</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">谷时用电</p>
                <p className="font-semibold text-gray-900">{(currentData.summary.grid * 0.4).toLocaleString()} kWh</p>
              </div>
            </div>
            <div className="p-3 bg-green-50 rounded-xl border border-green-100">
              <p className="text-sm text-green-700">
                储能调度节省约 <span className="font-semibold">¥{(currentData.summary.cost * 0.12).toFixed(0)}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 节能建议 */}
      <div className="bg-white rounded-2xl p-5 shadow-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">智能优化建议</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-100">
            <div className="flex items-center gap-2 mb-2">
              <Sun className="w-5 h-5 text-yellow-600" />
              <span className="font-medium text-yellow-800">光伏优化</span>
            </div>
            <p className="text-sm text-yellow-700">建议在 12:00-14:00 增加储能充电，充分利用光伏高峰</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <Battery className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">储能调度</span>
            </div>
            <p className="text-sm text-blue-700">建议谷时（22:00-次日8:00）充满储能，峰时放电</p>
          </div>
          <div className="p-4 bg-green-50 rounded-xl border border-green-100">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-800">负荷管理</span>
            </div>
            <p className="text-sm text-green-700">建议将部分非必要负荷调整至谷时运行，可节省 12% 电费</p>
          </div>
        </div>
      </div>
    </MainNavigation>
  );
};

export default EnergyAnalysis;
