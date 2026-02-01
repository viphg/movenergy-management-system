import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Zap, 
  Bot, 
  Home, 
  Building, 
  Plug,
  ArrowRight,
  User,
  Lock,
  Menu,
  X
} from 'lucide-react';

const LandingPage = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const features = [
    {
      icon: <Bot className="w-8 h-8" />,
      title: "移动充电机器人",
      description: "智能调度，自动导航，实时位置追踪，为用户提供便捷的移动充电服务",
      color: "bg-blue-100 text-blue-600"
    },
    {
      icon: <Home className="w-8 h-8" />,
      title: "家庭户用储能",
      description: "智能充放电管理，峰谷电价优化，提高家庭能源使用效率",
      color: "bg-green-100 text-green-600"
    },
    {
      icon: <Building className="w-8 h-8" />,
      title: "工商业储能",
      description: "大容量储能系统，支持峰谷套利，备用电源，降低用电成本",
      color: "bg-purple-100 text-purple-600"
    },
    {
      icon: <Plug className="w-8 h-8" />,
      title: "固定充电桩",
      description: "传统充电桩管理，支持多种充电标准，可靠的充电基础设施",
      color: "bg-orange-100 text-orange-600"
    }
  ];

  const stats = [
    { label: "管理设备类型", value: "4+" },
    { label: "智能调度算法", value: "99%" },
    { label: "能源优化效率", value: "30%" },
    { label: "用户满意度", value: "95%" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* 导航栏 */}
      <nav className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex items-center">
                <Zap className="w-8 h-8 text-primary-600 mr-3" />
                <h1 className="text-xl font-bold text-gray-900">智能充电与储能管理平台</h1>
              </div>
            </div>
            
            {/* 桌面导航 */}
            <div className="hidden md:flex space-x-8">
              <Link 
                to="/login" 
                className="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors"
              >
                登录
              </Link>
              <Link 
                to="/register" 
                className="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors"
              >
                注册
              </Link>
              <Link 
                to="/dashboard" 
                className="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors"
              >
                进入系统
              </Link>
            </div>

            {/* 移动端菜单按钮 */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-gray-700 hover:text-primary-600"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* 移动端菜单 */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link 
                to="/login" 
                className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                登录
              </Link>
              <Link 
                to="/register" 
                className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                注册
              </Link>
              <Link 
                to="/dashboard" 
                className="block px-3 py-2 text-gray-700 hover:text-primary-600 rounded-md text-base font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                进入系统
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* 主要内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero 区域 */}
        <div className="text-center mb-16">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-charging rounded-3xl mb-6 shadow-lg">
              <Zap className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              智能充电与<br />储能管理平台
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              整合移动充电机器人、家庭储能、工商业储能的智能管理平台，实现设备统一监控、智能调度、能源优化
            </p>
          </div>

          {/* CTA 按钮 */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/login"
              className="inline-flex items-center px-8 py-4 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors shadow-lg"
            >
              <User className="w-5 h-5 mr-2" />
              立即登录
            </Link>
            <Link 
              to="/register"
              className="inline-flex items-center px-8 py-4 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:border-primary-600 hover:text-primary-600 transition-colors"
            >
              注册账户
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link 
              to="/dashboard"
              className="inline-flex items-center px-8 py-4 bg-energy-green text-white font-semibold rounded-xl hover:bg-green-700 transition-colors shadow-lg"
            >
              演示模式
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>

          {/* 演示账户信息 */}
          <div className="mt-8 p-6 bg-white/80 backdrop-blur rounded-xl border border-gray-200 max-w-md mx-auto">
            <h3 className="font-semibold text-gray-900 mb-3">快速体验</h3>
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">管理员账户：</span>
                <span className="font-mono text-gray-900">admin / 123456</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">普通用户：</span>
                <span className="font-mono text-gray-900">user / 123456</span>
              </div>
            </div>
          </div>
        </div>

        {/* 统计数据 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                {stat.value}
              </div>
              <div className="text-gray-600">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* 功能特性 */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">核心功能特性</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              提供全方位的智能充电与储能解决方案，满足不同场景的能源管理需求
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 使用流程 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">简单三步，开始使用</h2>
            <p className="text-xl text-gray-600">
              快速上手，立即体验智能充电与储能管理
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 font-bold text-lg">
                1
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">注册登录</h3>
              <p className="text-gray-600">
                创建账户或使用演示账户快速登录系统
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 font-bold text-lg">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">管理设备</h3>
              <p className="text-gray-600">
                添加移动机器人、储能设备，开始智能管理
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6 font-bold text-lg">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">智能调度</h3>
              <p className="text-gray-600">
                创建充电请求，系统自动调度最优设备执行任务
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>© 2024 智能充电与储能管理平台. All rights reserved.</p>
            <p className="mt-2 text-sm">
              🤖 让能源管理更智能 • 🌱 让充电更便捷
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;