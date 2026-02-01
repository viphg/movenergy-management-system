import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DeviceManagement from './pages/DeviceManagement';
import DeviceDetail from './pages/DeviceDetail';
import DispatchManagement from './pages/DispatchManagement';
import DispatchDetail from './pages/DispatchDetail';
import AdminPanel from './pages/AdminPanel';
import UserProfile from './pages/UserProfile';
import EnergyDashboard from './pages/EnergyDashboard';
import AlertCenter from './pages/AlertCenter';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
            <Routes>
              <Route path="/" element={<EnergyDashboard />} />
              <Route path="/landing" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/devices" element={<DeviceManagement />} />
              <Route path="/devices/:id" element={<DeviceDetail />} />
              <Route path="/dispatch" element={<DispatchManagement />} />
              <Route path="/dispatch/:taskId" element={<DispatchDetail />} />
              <Route path="/alerts" element={<AlertCenter />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;