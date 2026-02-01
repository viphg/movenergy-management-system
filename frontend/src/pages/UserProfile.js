import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, User, Phone, Mail, CreditCard, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const UserProfile = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('info');
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const handleLogout = () => {
    logout();
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    window.alert('个人信息更新成功！');
  };

  const tabs = [
    { id: 'info', label: '个人信息', icon: User },
    { id: 'payment', label: '支付方式', icon: CreditCard },
    { id: 'settings', label: '账户设置', icon: Settings }
  ];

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
                className="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium"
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
              <Link 
                to="/profile" 
                className="text-primary-600 border-b-2 border-primary-600 px-3 py-2 text-sm font-medium"
              >
                个人中心
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                欢迎，{user?.username}
              </span>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 侧边栏 */}
          <div className="lg:col-span-1">
            <div className="energy-card">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-charging rounded-full mx-auto mb-4 flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{user?.username}</h3>
                <p className="text-sm text-gray-600">{user?.email}</p>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full mt-2 ${
                  user?.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                }`}>
                  {user?.role === 'admin' ? '管理员' : '普通用户'}
                </span>
              </div>
              
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-3" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* 主要内容 */}
          <div className="lg:col-span-3">
            {/* 个人信息 */}
            {activeTab === 'info' && (
              <div className="energy-card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">个人信息</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        用户名
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        邮箱
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        手机号
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        会员等级
                      </label>
                      <input
                        type="text"
                        value="青铜会员"
                        disabled
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl bg-gray-50"
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button type="submit" className="energy-button-primary">
                      保存更改
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 支付方式 */}
            {activeTab === 'payment' && (
              <div className="energy-card">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">支付方式</h3>
                  <button className="energy-button-primary text-sm">
                    添加支付方式
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                          <CreditCard className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">支付宝</p>
                          <p className="text-sm text-gray-500">138****8888</p>
                        </div>
                      </div>
                      <button className="text-primary-600 hover:text-primary-700 text-sm">
                        管理
                      </button>
                    </div>
                  </div>
                  
                  <div className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                          <CreditCard className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">微信支付</p>
                          <p className="text-sm text-gray-500">未绑定</p>
                        </div>
                      </div>
                      <button className="text-primary-600 hover:text-primary-700 text-sm">
                        绑定
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 账户设置 */}
            {activeTab === 'settings' && (
              <div className="energy-card">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">账户设置</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">充电完成通知</p>
                      <p className="text-sm text-gray-500">充电完成时发送通知</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white transition translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">预约提醒</p>
                      <p className="text-sm text-gray-500">预约充电前发送提醒</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-primary-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white transition translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">优惠信息</p>
                      <p className="text-sm text-gray-500">接收优惠活动和促销信息</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white transition translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserProfile;