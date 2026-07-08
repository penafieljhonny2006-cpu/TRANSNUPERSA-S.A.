import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Pages
import Vehicles from './pages/Vehicles';
import Maintenance from './pages/Maintenance';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import AdminSettings from './pages/AdminSettings';

function DashboardContent() {
  const { profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('vehicles');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Set default tab based on user role when profile loads
  useEffect(() => {
    if (profile) {
      if (profile.role === 'tecnico') {
        setActiveTab('orders');
      } else if (profile.role === 'supervisor') {
        setActiveTab('reports');
      } else {
        setActiveTab('vehicles');
      }
    }
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light flex flex-col items-center justify-center space-y-3 font-sans">
        <span className="w-12 h-12 border-4 border-gray-200 border-t-accent-orange rounded-full animate-spin" />
        <span className="text-navy-900 font-bold text-sm">Cargando sesión...</span>
      </div>
    );
  }

  if (!profile) {
    return <Login />;
  }

  // Render active page component
  const renderActivePage = () => {
    switch (activeTab) {
      case 'vehicles':
        return <Vehicles />;
      case 'maintenance':
        return <Maintenance />;
      case 'orders':
        return <Orders />;
      case 'reports':
        return <Reports />;
      case 'admin':
        return profile.role === 'admin' ? <AdminSettings /> : <Vehicles />;
      default:
        return <Vehicles />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-bg-light font-sans antialiased text-navy-900">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
      />

      {/* Mobile Top Header */}
      <Header 
        setIsOpen={setIsSidebarOpen} 
        activeTab={activeTab} 
      />

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-72 min-h-screen flex flex-col">
        <div className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Active component with fade-in animation */}
          <div className="animate-fade-in">
            {renderActivePage()}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}
