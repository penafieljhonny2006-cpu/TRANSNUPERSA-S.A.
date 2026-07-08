import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  X, 
  Calendar, 
  Wrench, 
  DollarSign, 
  User, 
  FileText 
} from 'lucide-react';

export default function Vehicles() {
  const { profile } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  
  // Detail Modal state
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [maintenanceHistory, setMaintenanceHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Add Vehicle Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    unit_code: '',
    description: 'Heavy Logistics',
    plate: '',
    brand_model: '',
    current_mileage: '',
    image_url: ''
  });
  const [addError, setAddError] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .order('unit_code', { ascending: true });
      if (error) throw error;
      setVehicles(data || []);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchMaintenanceHistory = async (vehicleId) => {
    setHistoryLoading(true);
    try {
      // Query completed orders
      const { data, error } = await supabase
        .from('maintenance_orders')
        .select('*, profiles(*)')
        .eq('vehicle_id', vehicleId)
        .eq('status', 'finalizado')
        .order('completed_at', { ascending: false });
      
      if (error) throw error;
      setMaintenanceHistory(data || []);
    } catch (err) {
      console.error('Error fetching maintenance history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleOpenDetail = (vehicle) => {
    setSelectedVehicle(vehicle);
    fetchMaintenanceHistory(vehicle.id);
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setAddError('');
    
    if (!newVehicle.unit_code || !newVehicle.plate || !newVehicle.brand_model || !newVehicle.current_mileage) {
      setAddError('Por favor complete todos los campos obligatorios');
      return;
    }

    // Plate format check (PBA-1234)
    const plateRegex = /^[A-Z]{3}-\d{4}$/;
    if (!plateRegex.test(newVehicle.plate.toUpperCase())) {
      setAddError('El formato de la placa debe ser AAA-1234');
      return;
    }

    setAddLoading(true);
    try {
      const image = newVehicle.image_url.trim() || 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=300&q=80';
      const { data, error } = await supabase
        .from('vehicles')
        .insert([{
          unit_code: newVehicle.unit_code,
          description: newVehicle.description,
          plate: newVehicle.plate.toUpperCase(),
          brand_model: newVehicle.brand_model,
          current_mileage: parseInt(newVehicle.current_mileage, 10),
          image_url: image
        }]);

      if (error) throw error;

      setIsAddModalOpen(false);
      setNewVehicle({
        unit_code: '',
        description: 'Heavy Logistics',
        plate: '',
        brand_model: '',
        current_mileage: '',
        image_url: ''
      });
      fetchVehicles();
    } catch (err) {
      console.error('Error adding vehicle:', err);
      setAddError(err.message || 'Error al agregar el vehículo');
    } finally {
      setAddLoading(false);
    }
  };

  // Filter & Search Logic
  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = 
      v.unit_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.brand_model.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesType = selectedType === 'All' || v.description === selectedType;
    
    return matchesSearch && matchesType;
  });

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredVehicles.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const canEdit = profile?.role === 'admin' || profile?.role === 'jefe_mantenimiento';

  return (
    <div className="space-y-6">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex-1 w-full flex flex-col sm:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search by unit, plate, model..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/20 rounded-xl text-sm transition-all outline-none"
            />
          </div>

          {/* Filter dropdown */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
              <Filter className="w-4 h-4" />
            </span>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 pr-8 py-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/20 rounded-xl text-sm transition-all outline-none appearance-none font-medium cursor-pointer text-gray-700"
            >
              <option value="All">All Types</option>
              <option value="Heavy Logistics">Heavy Logistics</option>
              <option value="Urban Delivery">Urban Delivery</option>
              <option value="Regional Hauling">Regional Hauling</option>
            </select>
          </div>
        </div>

        {/* Add button (Admin / Jefe) */}
        {canEdit && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-5 py-2.5 bg-accent-orange hover:bg-accent-orange-hover text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-accent-orange/20 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Añadir Vehículo</span>
          </button>
        )}
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <span className="w-10 h-10 border-4 border-gray-200 border-t-accent-orange rounded-full animate-spin" />
            <span className="text-gray-400 text-sm font-medium">Cargando flota de vehículos...</span>
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="py-20 text-center text-gray-500">
            No se encontraron vehículos que coincidan con la búsqueda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Foto</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Unidad</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Descripción</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Placa</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Marca/Modelo</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Kilometraje</th>
                  <th className="p-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {currentItems.map((vehicle) => (
                  <tr 
                    key={vehicle.id} 
                    className="hover:bg-gray-50/50 transition-colors group cursor-pointer"
                    onClick={() => handleOpenDetail(vehicle)}
                  >
                    <td className="p-4">
                      <img 
                        src={vehicle.image_url || 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=300&q=80'} 
                        alt={vehicle.unit_code}
                        className="w-14 h-10 object-cover rounded-lg border border-gray-100 group-hover:scale-105 transition-transform" 
                      />
                    </td>
                    <td className="p-4 font-bold text-navy-900 group-hover:text-accent-orange transition-colors">
                      {vehicle.unit_code}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                        vehicle.description === 'Heavy Logistics' ? 'bg-navy-100 text-navy-800' :
                        vehicle.description === 'Urban Delivery' ? 'bg-orange-100 text-accent-orange bg-opacity-10' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {vehicle.description}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-gray-600 font-mono text-sm">
                      {vehicle.plate}
                    </td>
                    <td className="p-4 text-gray-600 font-medium">
                      {vehicle.brand_model}
                    </td>
                    <td className="p-4 text-right font-bold text-navy-800 font-mono text-sm">
                      {vehicle.current_mileage.toLocaleString()} km
                    </td>
                    <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => handleOpenDetail(vehicle)}
                        className="p-2 text-gray-400 hover:text-accent-orange hover:bg-accent-orange/10 rounded-xl transition-colors cursor-pointer"
                        title="Ver detalle"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer / Pagination */}
        {!loading && filteredVehicles.length > 0 && (
          <div className="p-4 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <span className="text-xs font-medium text-gray-500">
              Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, filteredVehicles.length)} de {filteredVehicles.length} vehículos
            </span>
            <div className="flex items-center space-x-2">
              <button
                disabled={currentPage === 1}
                onClick={handlePrevPage}
                className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-semibold rounded-lg disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                Anterior
              </button>
              <span className="text-xs text-gray-500 font-bold px-2">
                Pág {currentPage} de {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={handleNextPage}
                className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-semibold rounded-lg disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DETAIL MODAL (SLIDE-OVER STYLE) */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-navy-950/40 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedVehicle(null)}
          />

          {/* Slider Panel */}
          <div className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-accent-orange/10 rounded-lg flex items-center justify-center">
                  <Truck className="w-6 h-6 text-accent-orange" />
                </div>
                <div>
                  <h3 className="font-extrabold text-navy-900 text-lg">{selectedVehicle.unit_code}</h3>
                  <p className="text-xs text-gray-500 font-semibold font-mono tracking-wider">{selectedVehicle.plate}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedVehicle(null)}
                className="p-2 text-gray-400 hover:text-navy-900 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Truck Card Image & Spec Sheet */}
              <div className="relative rounded-2xl overflow-hidden h-48 border border-gray-100">
                <img 
                  src={selectedVehicle.image_url || 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=600&q=80'} 
                  alt="Vehículo" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                  <div>
                    <span className="bg-accent-orange text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                      {selectedVehicle.description}
                    </span>
                    <h4 className="text-white font-extrabold text-lg mt-1">{selectedVehicle.brand_model}</h4>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Kilometraje Actual</p>
                  <p className="text-lg font-bold text-navy-900 font-mono mt-0.5">{selectedVehicle.current_mileage.toLocaleString()} km</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Estado Operativo</p>
                  <p className="text-sm font-bold text-green-600 flex items-center mt-1">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full mr-1.5 animate-pulse" />
                    Disponible
                  </p>
                </div>
              </div>

              {/* Maintenance History */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-navy-900 uppercase tracking-wider flex items-center">
                  <Wrench className="w-4.5 h-4.5 text-accent-orange mr-2" />
                  Historial de Mantenimientos
                </h4>

                {historyLoading ? (
                  <div className="py-8 flex justify-center">
                    <span className="w-6 h-6 border-2 border-gray-200 border-t-accent-orange rounded-full animate-spin" />
                  </div>
                ) : maintenanceHistory.length === 0 ? (
                  <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-6 text-center text-xs text-gray-500 font-medium">
                    No hay registros de mantenimientos finalizados para este vehículo.
                  </div>
                ) : (
                  <div className="relative border-l-2 border-gray-150 pl-4 ml-2 space-y-6">
                    {maintenanceHistory.map((order) => (
                      <div key={order.id} className="relative group">
                        {/* Timeline Circle */}
                        <span className="absolute -left-[23px] top-1.5 bg-white border-2 border-accent-orange w-4 h-4 rounded-full flex items-center justify-center group-hover:bg-accent-orange transition-colors" />
                        
                        {/* History Card */}
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <span className="text-xs font-bold text-navy-900">
                              {order.description}
                            </span>
                            <span className="text-xs font-bold text-navy-800 font-mono bg-navy-100/50 px-2 py-0.5 rounded flex items-center">
                              <DollarSign className="w-3 h-3 text-navy-700 mr-0.5" />
                              {parseFloat(order.cost).toFixed(2)}
                            </span>
                          </div>
                          
                          {order.diagnostic && (
                            <p className="text-xs text-gray-500 mt-1 bg-gray-50 p-2 rounded border border-gray-100">
                              <span className="font-bold block text-[10px] text-gray-400 uppercase tracking-wider mb-0.5">Diagnóstico Técnico:</span>
                              {order.diagnostic}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 pt-2 border-t border-gray-50 text-[10px] text-gray-400 font-semibold">
                            <span className="flex items-center">
                              <Calendar className="w-3.5 h-3.5 mr-1" />
                              {new Date(order.completed_at || order.created_at).toLocaleDateString()}
                            </span>
                            {order.profiles && (
                              <span className="flex items-center">
                                <User className="w-3.5 h-3.5 mr-1" />
                                {order.profiles.full_name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-6 border-t border-gray-100 bg-gray-50">
              <button 
                onClick={() => setSelectedVehicle(null)}
                className="w-full py-2.5 bg-white hover:bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl border border-gray-200 transition-colors cursor-pointer"
              >
                Cerrar Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD VEHICLE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy-950/40 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
          
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden z-10 animate-fade-in">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-extrabold text-navy-900 text-lg">Añadir Nuevo Vehículo</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-gray-400 hover:text-navy-900 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddVehicle} className="p-6 space-y-4">
              {addError && (
                <div className="p-3 bg-alert-red-light border-l-4 border-alert-red rounded text-alert-red text-xs font-semibold flex items-center">
                  <span>{addError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {/* Unit Code */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">CÓDIGO UNIDAD *</label>
                  <input
                    type="text"
                    required
                    placeholder="Unit 106"
                    value={newVehicle.unit_code}
                    onChange={(e) => setNewVehicle({...newVehicle, unit_code: e.target.value})}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all"
                  />
                </div>
                
                {/* Plate */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">PLACA *</label>
                  <input
                    type="text"
                    required
                    placeholder="PBA-1234"
                    value={newVehicle.plate}
                    onChange={(e) => setNewVehicle({...newVehicle, plate: e.target.value})}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm font-mono outline-none transition-all"
                  />
                </div>
              </div>

              {/* Brand Model */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">MARCA / MODELO *</label>
                <input
                  type="text"
                  required
                  placeholder="Hino 700"
                  value={newVehicle.brand_model}
                  onChange={(e) => setNewVehicle({...newVehicle, brand_model: e.target.value})}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all"
                />
              </div>

              {/* Type Description */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">TIPO DE VEHÍCULO *</label>
                <select
                  value={newVehicle.description}
                  onChange={(e) => setNewVehicle({...newVehicle, description: e.target.value})}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all font-semibold text-gray-700 cursor-pointer"
                >
                  <option value="Heavy Logistics">Heavy Logistics</option>
                  <option value="Urban Delivery">Urban Delivery</option>
                  <option value="Regional Hauling">Regional Hauling</option>
                </select>
              </div>

              {/* Current Mileage */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">KILOMETRAJE ACTUAL *</label>
                <input
                  type="number"
                  required
                  placeholder="120000"
                  value={newVehicle.current_mileage}
                  onChange={(e) => setNewVehicle({...newVehicle, current_mileage: e.target.value})}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all font-mono"
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">URL IMAGEN (OPCIONAL)</label>
                <input
                  type="url"
                  placeholder="https://ejemplo.com/camion.jpg"
                  value={newVehicle.image_url}
                  onChange={(e) => setNewVehicle({...newVehicle, image_url: e.target.value})}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange rounded-xl text-sm outline-none transition-all"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={addLoading}
                  className="flex-1 py-2.5 bg-accent-orange hover:bg-accent-orange-hover text-white text-sm font-semibold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center"
                >
                  {addLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
