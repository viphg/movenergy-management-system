import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, ComposedChart, Treemap
} from 'recharts';
import {
  Zap, Battery, DollarSign, Activity, TrendingUp, TrendingDown, Leaf, Target, Flame,
  Clock, Calendar, FileText, Download, RefreshCw, Filter, ChevronDown, BarChart3,
  Sun, Wind, Home, Building2, Car, Plug, AlertTriangle, CheckCircle
} from 'lucide-react';
import MainNavigation from '../components/MainNavigation';

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#06b6d4'];

const EnergyReports = () => {
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('daily');
  const [dateRange, setDateRange] = useState('last7days');

  useEffect(() => {
    setLoading(false);
  }, []);

  const reportTypes = [
    { id: 'daily', label: '日报', icon: Clock },
    { id: 'weekly', label: '周报', icon: Calendar },
    { id: 'monthly', label: '月报', icon: BarChart3 },
    { id: 'annual', label: '年报', icon: FileText },
  ];

  const energyData = useMemo(() => ({
    daily: {
      consumption: [
        { time: '00:00', electricity: 45, water: 12, gas: 8 },
        { time: '04:00', electricity: 38, water: 10, gas: 6 },
        { time: '08:00', electricity: 85, water: 25, gas: 15 },
        { time: '12:00', electricity: 120, water: 35, gas: 22 },
        { time: '16:00', electricity: 145, water: 42, gas: 28 },
        { time: '20:00', electricity: 135, water: 38, gas: 25 },
        { time: '23:59', electricity: 95, water: 28, gas: 18 },
      ],
      total: { electricity: 2458, water: 685, gas: 420 },
      cost: { electricity: 1568.50, water: 285.60, gas: 520.80 },
      peak: { time: '16:00', value: 145 },
      valley: { time: '04:00', value: 38 },
      avgLoad: 102.3
    },
    weekly: {
      consumption: [
        { day: '周一', electricity: 2450, water: 680, gas: 420 },
        { day: '周二', electricity: 2580, water: 720, gas: 450 },
        { day: '周三', electricity: 2420, water: 690, gas: 430 },
        { day: '周四', electricity: 2650, water: 740, gas: 480 },
        { day: '周五', electricity: 2780, water: 760, gas: 510 },
        { day: '周六', electricity: 2890, water: 820, gas: 540 },
        { day: '周日', electricity: 2720, water: 780, gas: 490 },
      ],
      total: { electricity: 18490, water: 5190, gas: 3320 },
      cost: { electricity: 11852.80, water: 2165.80, gas: 4116.80 },
      peak: { day: '周六', value: 2890 },
      valley: { day: '周三', value: 2420 },
      avgLoad: 2641.4
    },
    monthly: {
      consumption: [
        { date: '1-5日', electricity: 12500, water: 3500, gas: 2200 },
        { date: '6-10日', electricity: 13200, water: 3680, gas: 2350 },
        { date: '11-15日', electricity: 12800, water: 3550, gas: 2280 },
        { date: '16-20日', electricity: 13500, water: 3750, gas: 2420 },
        { date: '21-25日', electricity: 13900, water: 3850, gas: 2500 },
        { date: '26-30日', electricity: 14200, water: 3920, gas: 2580 },
      ],
      total: { electricity: 80100, water: 22250, gas: 14330 },
      cost: { electricity: 51264.00, water: 9285.50, gas: 17768.50 },
      peak: { date: '26-30日', value: 14200 },
      valley: { date: '1-5日', value: 12500 },
      avgLoad: 2670.0
    }
  }), []);

  const currentData = energyData[reportType] || energyData.daily;

  const energyTypeData = [
    { name: '电力', value: currentData.total.electricity, color: '#0ea5e9', unit: 'kWh', cost: currentData.cost.electricity },
    { name: '水', value: currentData.total.water, color: '#06b6d4', unit: 'm³', cost: currentData.cost.water },
    { name: '燃气', value: currentData.total.gas, color: '#f59e0b', unit: 'm³', cost: currentData.cost.gas },
  ];

  const costDistribution = [
    { name: '电力', value: currentData.cost.electricity, color: '#0ea5e9' },
    { name: '水', value: currentData.cost.water, color: '#06b6d4' },
    { name: '燃气', value: currentData.cost.gas, color: '#f59e0b' },
  ];

  const StatCard = ({ title, value, unit, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-2xl p-5 shadow-card hover:shadow-hover transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">
        {typeof value === 'number' ? value.toLocaleString() : value}
        <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>
      </p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );

  const ComparisonCard = ({ title, current, previous, unit, trend }) => {
    const change = ((current - previous) / previous * 100).toFixed(1);
    const isPositive = change > 0;
    return (
      <div className="bg-white rounded-2xl p-5 shadow-card">
        <p className="text-sm text-gray-500 mb-2">{title}</p>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {current.toLocaleString()}<span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              上期: {previous.toLocaleString()} {unit}
            </p>
          </div>
          <div className={`flex items-center text-sm ${isPositive ? 'text-red-500' : 'text-green-500'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="ml-1">{Math.abs(change)}%</span>
          </div>
        </div>
      </div>
    );
  };

  const handleExport = (format) => {
    alert(`正在导出 ${format.toUpperCase()} 格式报表...`);
  };

  return (
    <MainNavigation>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">能耗报表</h2>
          <p className="text-gray-500 mt-1">多维度能耗分析 · 自动统计 · 智能报表</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-xl p-1">
            {reportTypes.map(type => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setReportType(type.id)}
                  className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                    reportType === type.id ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-1.5" />
                  {type.label}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => handleExport('pdf')}
            className="flex items-center px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            导出报表
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="总用电量"
          value={currentData.total.electricity}
          unit="kWh"
          icon={Zap}
          color="bg-blue-500"
          subtitle="较上期 -5.2%"
        />
        <StatCard
          title="总用水量"
          value={currentData.total.water}
          unit="m³"
          icon={Droplets}
          color="bg-cyan-500"
          subtitle="较上期 -2.1%"
        />
        <StatCard
          title="总用气量"
          value={currentData.total.gas}
          unit="m³"
          icon={Flame}
          color="bg-orange-500"
          subtitle="较上期 -3.8%"
        />
        <StatCard
          title="总能耗成本"
          value={(currentData.cost.electricity + currentData.cost.water + currentData.cost.gas).toFixed(2)}
          unit="元"
          icon={DollarSign}
          color="bg-green-500"
          subtitle="较上期 -4.5%"
        />
      </div>

      {/* 能耗趋势图 */}
      <div className="bg-white rounded-2xl p-5 shadow-card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">能耗趋势分析</h3>
          <div className="flex gap-4 text-sm">
            <span className="flex items-center"><span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>电力</span>
            <span className="flex items-center"><span className="w-3 h-3 bg-cyan-500 rounded-full mr-2"></span>水</span>
            <span className="flex items-center"><span className="w-3 h-3 bg-orange-500 rounded-full mr-2"></span>燃气</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={currentData.consumption}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey={reportType === 'daily' ? 'time' : reportType === 'weekly' ? 'day' : 'date'} stroke="#94a3b8" fontSize={12} />
            <YAxis yAxisId="left" stroke="#94a3b8" fontSize={12} />
            <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={12} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Legend />
            <Bar yAxisId="left" dataKey="electricity" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="电力(kWh)" />
            <Bar yAxisId="left" dataKey="water" fill="#06b6d4" radius={[4, 4, 0, 0]} name="水(m³)" />
            <Bar yAxisId="left" dataKey="gas" fill="#f59e0b" radius={[4, 4, 0, 0]} name="燃气(m³)" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* 能耗分析 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* 能耗构成 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">能耗构成</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={energyTypeData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {energyTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {energyTypeData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{item.value.toLocaleString()} {item.unit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 成本分析 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">成本分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={costDistribution}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {costDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `¥${value.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {costDistribution.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">¥{item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 峰谷分析 */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">峰谷分析</h3>
          <div className="space-y-4">
            <div className="p-4 bg-red-50 rounded-xl border border-red-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-red-600 font-medium">最高负荷</span>
                <TrendingUp className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-xl font-bold text-gray-900">{currentData.peak.value} {reportType === 'daily' ? 'kW' : 'kWh'}</p>
              <p className="text-xs text-gray-500 mt-1">{reportType === 'daily' ? '时间: ' : '日期: '}{currentData.peak[reportType === 'daily' ? 'time' : reportType === 'weekly' ? 'day' : 'date']}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl border border-green-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-green-600 font-medium">最低负荷</span>
                <TrendingDown className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-xl font-bold text-gray-900">{currentData.valley.value} {reportType === 'daily' ? 'kW' : 'kWh'}</p>
              <p className="text-xs text-gray-500 mt-1">{reportType === 'daily' ? '时间: ' : '日期: '}{currentData.valley[reportType === 'daily' ? 'time' : reportType === 'weekly' ? 'day' : 'date']}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-blue-600 font-medium">平均负荷</span>
                <Activity className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-xl font-bold text-gray-900">{currentData.avgLoad} {reportType === 'daily' ? 'kW' : 'kWh'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 环比分析 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ComparisonCard
          title="用电量"
          current={currentData.total.electricity}
          previous={currentData.total.electricity * 1.05}
          unit="kWh"
        />
        <ComparisonCard
          title="用水量"
          current={currentData.total.water}
          previous={currentData.total.water * 1.02}
          unit="m³"
        />
        <ComparisonCard
          title="用气量"
          current={currentData.total.gas}
          previous={currentData.total.gas * 1.04}
          unit="m³"
        />
      </div>
    </MainNavigation>
  );
};

export default EnergyReports;
