import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Truck, 
  AlertTriangle, 
  ClipboardList, 
  BarChart3, 
  Settings, 
  LogOut 
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen }) {
  const { profile, logout } = useAuth();

  if (!profile) return null;

  const getInitials = (name) => {
    if (!name) return 'US';
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'jefe_mantenimiento': return 'Jefe de Mantenimiento';
      case 'tecnico': return 'Técnico Mecánico';
      case 'supervisor': return 'Supervisor / Gerente';
      default: return 'Usuario';
    }
  };

  // Define navigation items based on role
  const navItems = [];

  // Technician has orders as priority
  if (profile.role === 'tecnico') {
    navItems.push(
      { id: 'orders', label: 'Mis Órdenes', icon: ClipboardList },
      { id: 'vehicles', label: 'Vehículos', icon: Truck },
      { id: 'maintenance', label: 'Alertas', icon: AlertTriangle }
    );
  } else {
    // Other roles
    navItems.push(
      { id: 'vehicles', label: 'Vehicles', icon: Truck },
      { id: 'maintenance', label: 'Maintenance', icon: AlertTriangle },
      { id: 'orders', label: 'Orders', icon: ClipboardList }
    );

    // Supervisor doesn't see Admin settings, Jefe doesn't see it, only Admin
    if (profile.role !== 'supervisor') {
      // reports
      navItems.push({ id: 'reports', label: 'Reports', icon: BarChart3 });
    } else {
      // Supervisor defaults to Reports first
      navItems.unshift({ id: 'reports', label: 'Reports', icon: BarChart3 });
    }

    if (profile.role === 'admin') {
      navItems.push({ id: 'admin', label: 'Settings', icon: Settings });
    }
  }

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setIsOpen(false); // Close sidebar on mobile
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-navy-950/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-bg-light border-r border-gray-200/80 flex flex-col justify-between transform lg:translate-x-0 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top brand heading */}
        <div className="p-6 border-b border-gray-200/50 flex items-center space-x-3 bg-white">
          <div className="w-10 h-10 bg-accent-orange/10 rounded-lg flex items-center justify-center">
            <Truck className="w-6 h-6 text-accent-orange" />
          </div>
          <span className="text-xl font-extrabold text-navy-900 tracking-tight">
            TRANSNUPERSA S.A.
          </span>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? 'bg-accent-orange text-white shadow-lg shadow-accent-orange/20 scale-[1.02]' 
                    : 'text-gray-500 hover:text-navy-900 hover:bg-gray-200/50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User active card at the bottom */}
        <div className="p-4 border-t border-gray-200/50 bg-white">
          <div className="flex items-center space-x-3 p-2 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-10 h-10 rounded-full bg-navy-800 text-white flex items-center justify-center font-bold text-sm shadow-inner">
              {getInitials(profile.full_name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-navy-900 truncate">
                {profile.full_name}
              </p>
              <p className="text-[10px] text-gray-500 font-semibold truncate uppercase tracking-wider">
                {getRoleLabel(profile.role)}
              </p>
            </div>
            <button 
              onClick={logout}
              className="p-1.5 text-gray-400 hover:text-alert-red hover:bg-alert-red-light rounded-lg transition-colors cursor-pointer"
              title="Cerrar Sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
