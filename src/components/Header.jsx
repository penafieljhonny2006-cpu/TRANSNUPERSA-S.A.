import React from 'react';
import { Menu, Truck } from 'lucide-react';

export default function Header({ setIsOpen, activeTab }) {
  const getPageTitle = (tab) => {
    switch (tab) {
      case 'vehicles': return 'Vehículos';
      case 'maintenance': return 'Resumen de Mantenimiento';
      case 'orders': return 'Órdenes de Trabajo';
      case 'reports': return 'Reportes Estadísticos';
      case 'admin': return 'Configuración del Sistema';
      default: return 'Portal de Gestión';
    }
  };

  return (
    <header className="lg:hidden h-16 bg-white border-b border-gray-200/80 px-4 flex items-center justify-between sticky top-0 z-30">
      {/* Brand logo left */}
      <div className="flex items-center space-x-2">
        <Truck className="w-6 h-6 text-accent-orange" />
        <span className="font-extrabold text-sm text-navy-900 tracking-tight">
          TRANSNUPERSA S.A.
        </span>
        <span className="text-gray-300 text-xs">|</span>
        <span className="text-xs font-semibold text-gray-500">
          {getPageTitle(activeTab)}
        </span>
      </div>

      {/* Hamburger menu button right */}
      <button 
        onClick={() => setIsOpen(true)}
        className="p-2 text-navy-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>
    </header>
  );
}
