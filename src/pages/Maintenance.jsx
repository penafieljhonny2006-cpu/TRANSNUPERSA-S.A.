import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { 
  Activity, 
  ShieldAlert, 
  FileWarning, 
  Plus, 
  X, 
  CheckCircle,
  Truck,
  User,
  Wrench,
  DollarSign
} from 'lucide-react';

export default function Maintenance() {
  const { profile } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Schedule Modal state
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedTechId, setSelectedTechId] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [scheduleError, setScheduleError] = useState('');
  const [scheduleSuccess, setScheduleSuccess] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch alerts with vehicle relation
      const { data: alertsData, error: alertsErr } = await supabase
        .from('maintenance_alerts')
        .select('*, vehicles(*)');
      if (alertsErr) throw alertsErr;
      setAlerts(alertsData || []);

      // 2. Fetch vehicles for the dropdown
      const { data: vehiclesData, error: vehiclesErr } = await supabase
        .from('vehicles')
        .select('*')
        .order('unit_code', { ascending: true });
      if (vehiclesErr) throw vehiclesErr;
      setVehicles(vehiclesData || []);

      // 3. Fetch technicians for assignment
      const { data: techData, error: techErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'tecnico');
      if (techErr) throw techErr;
      setTechnicians(techData || []);
    } catch (err) {
      console.error('Error fetching maintenance overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setScheduleError('');
    setScheduleSuccess(false);

    if (!selectedVehicleId || !selectedTechId || !description || !cost) {
      setScheduleError('Por favor complete todos los campos obligatorios');
      return;
    }

    setSubmitLoading(true);
    try {
      const { data, error } = await supabase
        .from('maintenance_orders')
        .insert([{
          vehicle_id: selectedVehicleId,
          assigned_to: selectedTechId,
          status: 'pendiente',
          cost: parseFloat(cost),
          description: description,
          diagnostic: ''
        }]);

      if (error) throw error;

      setScheduleSuccess(true);
      setSelectedVehicleId('');
      setSelectedTechId('');
      setDescription('');
      setCost('');
      
      // Refresh alerts list
      fetchData();

      // Close modal after 1.5 seconds
      setTimeout(() => {
        setIsScheduleOpen(false);
        setScheduleSuccess(false);
      }, 1500);
    } catch (err) {
      console.error('Error scheduling maintenance:', err);
      setScheduleError(err.message || 'Error al programar el mantenimiento');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getAlertStyle = (category) => {
    switch (category) {
      case 'telemetry':
        return {
          iconBg: 'bg-accent-orange/15 text-accent-orange',
          icon: Activity,
          cardStyle: 'bg-white border border-gray-150 hover:border-accent-orange/30'
        };
      case 'compliance':
        return {
          iconBg: 'bg-navy-800/10 text-navy-800',
          icon: FileWarning,
          cardStyle: 'bg-white border border-gray-150 hover:border-navy-800/30'
        };
      case 'critical':
        return {
          iconBg: 'bg-alert-red/15 text-alert-red',
          icon: ShieldAlert,
          cardStyle: 'bg-alert-red-light/60 border-l-4 border-alert-red border-y-gray-150 border-r-gray-150 hover:bg-alert-red-light/80'
        };
      default:
        return {
          iconBg: 'bg-gray-100 text-gray-500',
          icon: Activity,
          cardStyle: 'bg-white border border-gray-150'
        };
    }
  };

  const canEdit = profile?.role === 'admin' || profile?.role === 'jefe_mantenimiento';

  return (
    <div className="relative min-h-[calc(100vh-120px)] space-y-6">
      {/* Title section */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Maintenance Overview</h2>
          <p className="text-xs text-gray-500 font-medium">Panel general de alertas y cumplimiento preventivo/correctivo</p>
        </div>
        <span className="px-3 py-1 bg-navy-100/50 text-navy-900 text-xs font-bold rounded-lg border border-navy-100">
          {alerts.length} Alertas Activas
        </span>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <span className="w-10 h-10 border-4 border-gray-200 border-t-accent-orange rounded-full animate-spin" />
            <span className="text-gray-400 text-sm font-medium">Buscando alertas de mantenimiento...</span>
          </div>
        ) : alerts.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center text-gray-500">
            No hay alertas activas en el sistema. Todo se encuentra al día.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 max-w-4xl">
            {alerts.map((alert) => {
              const { iconBg, icon: AlertIcon, cardStyle } = getAlertStyle(alert.category);
              return (
                <div 
                  key={alert.id}
                  className={`p-5 rounded-2xl shadow-sm flex items-start gap-4 transition-all duration-200 hover:-translate-y-[1px] hover:shadow-md ${cardStyle}`}
                >
                  {/* Category icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${iconBg}`}>
                    <AlertIcon className="w-6 h-6" />
                  </div>

                  {/* Information block */}
                  <div className="flex-1 min-w-0">
                    <span className="block text-[10px] font-bold text-gray-400 tracking-wider uppercase">
                      {alert.label}
                    </span>
                    <h3 className="text-sm md:text-base font-extrabold text-navy-900 mt-0.5">
                      {alert.title}
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 mt-1">
                      {alert.description}
                    </p>
                    {alert.vehicles && (
                      <div className="flex items-center space-x-2 mt-3 pt-2 border-t border-gray-100/50 text-[10px] font-bold text-navy-900/60 uppercase font-mono">
                        <Truck className="w-3.5 h-3.5" />
                        <span>{alert.vehicles.unit_code} ({alert.vehicles.plate})</span>
                        <span>•</span>
                        <span>{alert.vehicles.brand_model}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Action Button (Admin / Jefe) */}
      {canEdit && (
        <button
          onClick={() => setIsScheduleOpen(true)}
          className="fixed bottom-8 right-8 z-35 flex items-center space-x-2 px-6 py-4 bg-accent-orange hover:bg-accent-orange-hover active:bg-accent-orange-dark text-white font-bold rounded-full shadow-2xl hover:shadow-accent-orange/45 scale-100 hover:scale-105 active:scale-95 transition-all cursor-pointer group"
          title="Programar Mantenimiento"
        >
          <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-200" />
          <span className="text-sm tracking-wide">+ Schedule Maint.</span>
        </button>
      )}

      {/* SCHEDULE MAINTENANCE MODAL */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy-950/40 backdrop-blur-sm" onClick={() => setIsScheduleOpen(false)} />
          
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden z-10 animate-fade-in border border-gray-100">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Wrench className="w-5 h-5 text-accent-orange" />
                <h3 className="font-extrabold text-navy-900 text-lg">Programar Mantenimiento</h3>
              </div>
              <button 
                onClick={() => setIsScheduleOpen(false)}
                className="p-1 text-gray-400 hover:text-navy-900 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
              {scheduleError && (
                <div className="p-3 bg-alert-red-light border-l-4 border-alert-red rounded text-alert-red text-xs font-semibold">
                  <span>{scheduleError}</span>
                </div>
              )}

              {scheduleSuccess && (
                <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded text-green-700 text-xs font-semibold flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                  <span>¡Mantenimiento programado con éxito!</span>
                </div>
              )}

              {/* Vehicle Select */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">VEHÍCULO *</label>
                <select
                  required
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm font-semibold text-gray-700 outline-none transition-all cursor-pointer"
                >
                  <option value="">Seleccione vehículo...</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.unit_code} - {v.plate} ({v.brand_model})
                    </option>
                  ))}
                </select>
              </div>

              {/* Technician Select */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">ASIGNAR A TÉCNICO *</label>
                <select
                  required
                  value={selectedTechId}
                  onChange={(e) => setSelectedTechId(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm font-semibold text-gray-700 outline-none transition-all cursor-pointer"
                >
                  <option value="">Seleccione técnico...</option>
                  {technicians.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.full_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Estimated Cost */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">COSTO ESTIMADO ($) *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                    <DollarSign className="w-4 h-4" />
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="250.00"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm font-mono outline-none transition-all"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">DESCRIPCIÓN DE TRABAJO *</label>
                <textarea
                  required
                  placeholder="Describa el mantenimiento preventivo o correctivo a realizar..."
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="flex-1 py-2.5 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitLoading || scheduleSuccess}
                  className="flex-1 py-2.5 bg-accent-orange hover:bg-accent-orange-hover text-white text-sm font-semibold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center"
                >
                  {submitLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Programar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
