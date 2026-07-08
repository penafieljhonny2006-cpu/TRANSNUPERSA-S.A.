import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { 
  ClipboardList, 
  Wrench, 
  User, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  FileText,
  X,
  Play,
  Check
} from 'lucide-react';

export default function Orders() {
  const { profile } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Diagnostic closure modal state
  const [selectedOrderForClose, setSelectedOrderForClose] = useState(null);
  const [diagnostic, setDiagnostic] = useState('');
  const [closeLoading, setCloseLoading] = useState(false);
  const [closeError, setCloseError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('maintenance_orders')
        .select('*, vehicles(*), profiles(*)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus, additionalFields = {}) => {
    try {
      const updates = { 
        status: newStatus,
        ...additionalFields
      };
      
      const { error } = await supabase
        .from('maintenance_orders')
        .update(updates)
        .eq('id', orderId);

      if (error) throw error;
      fetchOrders();
    } catch (err) {
      console.error('Error updating order status:', err);
      alert('Error al actualizar el estado de la orden');
    }
  };

  const handleOpenCloseModal = (order) => {
    setSelectedOrderForClose(order);
    setDiagnostic('');
    setCloseError('');
  };

  const handleCloseOrderSubmit = async (e) => {
    e.preventDefault();
    setCloseError('');
    if (!diagnostic.trim()) {
      setCloseError('Por favor ingrese el diagnóstico técnico');
      return;
    }

    setCloseLoading(true);
    try {
      const { error } = await supabase
        .from('maintenance_orders')
        .update({
          status: 'finalizado',
          diagnostic: diagnostic,
          completed_at: new Date().toISOString()
        })
        .eq('id', selectedOrderForClose.id);

      if (error) throw error;
      
      setSelectedOrderForClose(null);
      fetchOrders();
    } catch (err) {
      console.error('Error closing order:', err);
      setCloseError(err.message || 'Error al cerrar la orden');
    } finally {
      setCloseLoading(false);
    }
  };

  const isTechnician = profile?.role === 'tecnico';
  const isReadOnly = profile?.role === 'supervisor';
  const isAdminOrJefe = profile?.role === 'admin' || profile?.role === 'jefe_mantenimiento';

  // Filter orders for technician
  const technicianOrders = orders.filter(o => o.assigned_to === profile?.id);

  // Grouping for Kanban Board
  const pendingOrders = orders.filter(o => o.status === 'pendiente');
  const progressOrders = orders.filter(o => o.status === 'en_proceso');
  const finishedOrders = orders.filter(o => o.status === 'finalizado');

  // Renders a single Kanban Card
  const renderCard = (order) => {
    return (
      <div 
        key={order.id} 
        className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm hover:shadow-md hover:-translate-y-[1px] transition-all space-y-3"
      >
        {/* Vehicle Unit and Plate */}
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-navy-100 text-navy-800 rounded-lg flex items-center justify-center font-bold text-xs">
              U
            </div>
            <div>
              <p className="text-xs font-bold text-navy-900">
                {order.vehicles?.unit_code || 'Unidad Desconocida'}
              </p>
              <p className="text-[10px] text-gray-500 font-bold font-mono tracking-wider">
                {order.vehicles?.plate}
              </p>
            </div>
          </div>
          
          <span className="text-xs font-bold text-navy-800 font-mono bg-navy-100/50 px-2.5 py-1 rounded-lg flex items-center border border-navy-100/30">
            <DollarSign className="w-3.5 h-3.5 text-navy-700 -mr-0.5" />
            {parseFloat(order.cost).toFixed(2)}
          </span>
        </div>

        {/* Work Description */}
        <div>
          <p className="text-xs text-gray-600 font-medium line-clamp-3 leading-relaxed">
            {order.description}
          </p>
        </div>

        {/* Assigned Technician */}
        <div className="flex items-center space-x-2 pt-2.5 border-t border-gray-50 text-[10px] text-gray-500 font-bold">
          <User className="w-3.5 h-3.5 text-gray-400" />
          <span>Asignado: {order.profiles?.full_name || 'Sin Asignar'}</span>
        </div>

        {/* Technical Diagnostic if finalized */}
        {order.status === 'finalizado' && order.diagnostic && (
          <div className="bg-green-50/50 border border-green-100 p-2.5 rounded-xl text-[10px] text-green-800 font-medium">
            <span className="font-bold uppercase tracking-wider block text-[9px] text-green-600 mb-0.5">Diagnóstico final:</span>
            {order.diagnostic}
          </div>
        )}

        {/* Management Actions (Jefe/Admin only, not for readonly supervisor) */}
        {isAdminOrJefe && (
          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-gray-50">
            {order.status === 'pendiente' && (
              <button
                onClick={() => handleUpdateStatus(order.id, 'en_proceso')}
                className="flex items-center text-[10px] font-bold text-accent-orange hover:text-accent-orange-hover bg-accent-orange/5 px-2.5 py-1.5 rounded-lg border border-accent-orange/20 cursor-pointer"
              >
                <span>Procesar</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>
            )}
            {order.status === 'en_proceso' && (
              <button
                onClick={() => handleOpenCloseModal(order)}
                className="flex items-center text-[10px] font-bold text-green-700 hover:text-green-800 bg-green-50 px-2.5 py-1.5 rounded-lg border border-green-200 cursor-pointer"
              >
                <span>Cerrar</span>
                <Check className="w-3.5 h-3.5 ml-1" />
              </button>
            )}
            {order.status === 'finalizado' && (
              <span className="text-[9px] font-bold text-green-600 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Listo
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title / Switcher */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">
            {isTechnician ? 'Mis Órdenes de Trabajo' : 'Work Orders Board'}
          </h2>
          <p className="text-xs text-gray-500 font-medium">
            {isTechnician 
              ? 'Gestión simplificada de órdenes técnicas asignadas' 
              : 'Flujo de trabajo y control de estados de mantenimiento preventivo y correctivo'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <span className="w-10 h-10 border-4 border-gray-200 border-t-accent-orange rounded-full animate-spin" />
          <span className="text-gray-400 text-sm font-medium">Cargando órdenes de trabajo...</span>
        </div>
      ) : isTechnician ? (
        /* ==========================================
           TECHNICIAN SIMPLIFIED VIEW (MOBILE PREFERRED)
           ========================================== */
        <div className="space-y-4 max-w-xl">
          <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
            <span>Órdenes Asignadas</span>
            <span>{technicianOrders.length} Total</span>
          </div>

          {technicianOrders.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center text-gray-500 text-xs font-medium">
              No tienes órdenes de trabajo asignadas en este momento.
            </div>
          ) : (
            <div className="space-y-4">
              {technicianOrders.map((order) => {
                const isPending = order.status === 'pendiente';
                const isProgress = order.status === 'en_proceso';
                const isFinished = order.status === 'finalizado';
                
                return (
                  <div 
                    key={order.id} 
                    className={`bg-white rounded-2xl shadow-sm border p-5 space-y-4 transition-all duration-200 ${
                      isPending ? 'border-l-4 border-l-slate-400 border-y-gray-150 border-r-gray-150' :
                      isProgress ? 'border-l-4 border-l-accent-orange border-y-gray-150 border-r-gray-150 bg-accent-orange-light/10' :
                      'border-l-4 border-l-green-500 border-y-gray-150 border-r-gray-150 opacity-90'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2">
                        <Truck className="w-5 h-5 text-navy-800" />
                        <div>
                          <h4 className="font-extrabold text-navy-900 text-sm">{order.vehicles?.unit_code}</h4>
                          <p className="text-[10px] text-gray-500 font-bold font-mono tracking-wider">{order.vehicles?.plate} • {order.vehicles?.brand_model}</p>
                        </div>
                      </div>

                      <span className={`text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                        isPending ? 'bg-slate-100 text-slate-700' :
                        isProgress ? 'bg-accent-orange/15 text-accent-orange' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {order.status === 'pendiente' ? 'Pendiente' : 
                         order.status === 'en_proceso' ? 'En Proceso' : 'Finalizado'}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                      <p className="text-xs text-gray-600 font-semibold uppercase text-[9px] tracking-wider mb-1">Descripción del problema / Tarea:</p>
                      <p className="text-xs text-gray-700 font-medium leading-relaxed">{order.description}</p>
                    </div>

                    {/* Diagnostic Display if finished */}
                    {isFinished && order.diagnostic && (
                      <div className="bg-green-50/50 border border-green-100 p-3 rounded-xl">
                        <p className="text-xs font-semibold text-green-600 uppercase text-[9px] tracking-wider mb-1">Tu Diagnóstico Técnico:</p>
                        <p className="text-xs text-green-800 font-medium leading-relaxed">{order.diagnostic}</p>
                      </div>
                    )}

                    {/* Action buttons for Technician */}
                    {!isFinished && (
                      <div className="pt-2 flex justify-end">
                        {isPending ? (
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'en_proceso')}
                            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-5 py-2.5 bg-accent-orange hover:bg-accent-orange-hover text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Iniciar Trabajo</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenCloseModal(order)}
                            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>Completar y Cerrar Orden</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ==========================================
           KANBAN BOARD VIEW (FOR ADMIN, JEFE, SUPERVISOR)
           ========================================== */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Column PENDIENTE */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/50 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200/80 pb-3 px-1">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 bg-slate-400 rounded-full" />
                <h3 className="font-extrabold text-navy-900 text-sm uppercase tracking-wider">Pendiente</h3>
              </div>
              <span className="bg-slate-200 text-slate-700 font-extrabold text-[10px] px-2 py-0.5 rounded-full">
                {pendingOrders.length}
              </span>
            </div>
            
            <div className="space-y-4 max-h-[calc(100vh-270px)] overflow-y-auto pr-1">
              {pendingOrders.length === 0 ? (
                <p className="text-center py-8 text-xs text-gray-400 font-medium border border-dashed border-gray-200 rounded-xl bg-white/50">
                  Sin órdenes pendientes.
                </p>
              ) : (
                pendingOrders.map(renderCard)
              )}
            </div>
          </div>

          {/* Column EN PROCESO */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/50 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200/80 pb-3 px-1">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 bg-accent-orange rounded-full animate-pulse" />
                <h3 className="font-extrabold text-navy-900 text-sm uppercase tracking-wider">En Proceso</h3>
              </div>
              <span className="bg-accent-orange text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full">
                {progressOrders.length}
              </span>
            </div>
            
            <div className="space-y-4 max-h-[calc(100vh-270px)] overflow-y-auto pr-1">
              {progressOrders.length === 0 ? (
                <p className="text-center py-8 text-xs text-gray-400 font-medium border border-dashed border-gray-200 rounded-xl bg-white/50">
                  Ninguna orden activa en taller.
                </p>
              ) : (
                progressOrders.map(renderCard)
              )}
            </div>
          </div>

          {/* Column FINALIZADO */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/50 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200/80 pb-3 px-1">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                <h3 className="font-extrabold text-navy-900 text-sm uppercase tracking-wider">Finalizado</h3>
              </div>
              <span className="bg-green-100 text-green-800 font-extrabold text-[10px] px-2 py-0.5 rounded-full">
                {finishedOrders.length}
              </span>
            </div>
            
            <div className="space-y-4 max-h-[calc(100vh-270px)] overflow-y-auto pr-1">
              {finishedOrders.length === 0 ? (
                <p className="text-center py-8 text-xs text-gray-400 font-medium border border-dashed border-gray-200 rounded-xl bg-white/50">
                  Aún no hay órdenes completadas.
                </p>
              ) : (
                finishedOrders.map(renderCard)
              )}
            </div>
          </div>
        </div>
      )}

      {/* DIAGNOSTIC / CLOSURE MODAL */}
      {selectedOrderForClose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy-950/40 backdrop-blur-sm" onClick={() => setSelectedOrderForClose(null)} />
          
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden z-10 animate-fade-in border border-gray-100">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <h3 className="font-extrabold text-navy-900 text-lg">Cerrar Orden de Trabajo</h3>
              </div>
              <button 
                onClick={() => setSelectedOrderForClose(null)}
                className="p-1 text-gray-400 hover:text-navy-900 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCloseOrderSubmit} className="p-6 space-y-4">
              {closeError && (
                <div className="p-3 bg-alert-red-light border-l-4 border-alert-red rounded text-alert-red text-xs font-semibold">
                  <span>{closeError}</span>
                </div>
              )}

              {/* Summary metadata */}
              <div className="bg-gray-50 p-4 rounded-xl text-xs space-y-1.5 border border-gray-100">
                <p className="text-navy-900">
                  <span className="font-bold">Vehículo:</span> {selectedOrderForClose.vehicles?.unit_code} ({selectedOrderForClose.vehicles?.plate})
                </p>
                <p className="text-navy-900">
                  <span className="font-bold">Trabajo Asignado:</span> {selectedOrderForClose.description}
                </p>
                <p className="text-navy-900">
                  <span className="font-bold">Costo Estimado:</span> ${parseFloat(selectedOrderForClose.cost).toFixed(2)}
                </p>
              </div>

              {/* Diagnostic Input */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">DIAGNÓSTICO TÉCNICO Y DETALLES DE CIERRE *</label>
                <textarea
                  required
                  placeholder="Detalle los trabajos realizados, repuestos cambiados y observaciones técnicas..."
                  rows="4"
                  value={diagnostic}
                  onChange={(e) => setDiagnostic(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedOrderForClose(null)}
                  className="flex-1 py-2.5 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={closeLoading}
                  className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center"
                >
                  {closeLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Cerrar Orden'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
