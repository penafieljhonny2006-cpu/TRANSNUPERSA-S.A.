import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  CheckCircle, 
  AlertTriangle,
  FileText
} from 'lucide-react';

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState('cost_per_vehicle');
  const [stats, setStats] = useState({
    totalCost: 0,
    completionRate: 0,
    activeAlertsCount: 0,
    totalOrdersCount: 0
  });
  const [chartData, setChartData] = useState({
    costs: [], // array of { name: 'Unit X', value: 120 }
    compliance: { finalized: 0, pending: 0, in_process: 0 },
    alerts: { telemetry: 0, compliance: 0, critical: 0 }
  });
  const [loading, setLoading] = useState(true);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      // 1. Fetch maintenance orders
      const { data: orders, error: ordersErr } = await supabase
        .from('maintenance_orders')
        .select('*, vehicles(*)');
      if (ordersErr) throw ordersErr;

      // 2. Fetch maintenance alerts
      const { data: alerts, error: alertsErr } = await supabase
        .from('maintenance_alerts')
        .select('*');
      if (alertsErr) throw alertsErr;

      // Calculate general stats
      const totalCost = (orders || []).reduce((acc, curr) => acc + parseFloat(curr.cost || 0), 0);
      const totalOrdersCount = (orders || []).length;
      const finalizedCount = (orders || []).filter(o => o.status === 'finalizado').length;
      const pendingCount = (orders || []).filter(o => o.status === 'pendiente').length;
      const progressCount = (orders || []).filter(o => o.status === 'en_proceso').length;
      const completionRate = totalOrdersCount > 0 ? Math.round((finalizedCount / totalOrdersCount) * 100) : 0;
      const activeAlertsCount = (alerts || []).length;

      setStats({
        totalCost,
        completionRate,
        activeAlertsCount,
        totalOrdersCount
      });

      // Calculate costs per vehicle
      const vehicleCostsMap = {};
      (orders || []).forEach(order => {
        const vCode = order.vehicles?.unit_code || 'Desconocido';
        vehicleCostsMap[vCode] = (vehicleCostsMap[vCode] || 0) + parseFloat(order.cost || 0);
      });
      const costsArray = Object.keys(vehicleCostsMap).map(key => ({
        name: key,
        value: vehicleCostsMap[key]
      })).sort((a, b) => b.value - a.value);

      // Calculate alerts distribution
      const telemetryAlerts = (alerts || []).filter(a => a.category === 'telemetry').length;
      const complianceAlerts = (alerts || []).filter(a => a.category === 'compliance').length;
      const criticalAlerts = (alerts || []).filter(a => a.category === 'critical').length;

      setChartData({
        costs: costsArray,
        compliance: { finalized: finalizedCount, pending: pendingCount, in_process: progressCount },
        alerts: { telemetry: telemetryAlerts, compliance: complianceAlerts, critical: criticalAlerts }
      });

    } catch (err) {
      console.error('Error fetching report details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  // SVG Chart Dimensions
  const viewWidth = 500;
  const viewHeight = 250;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-navy-900">Reports and Diagnostics</h2>
          <p className="text-xs text-gray-500 font-medium font-sans">Visualización del desempeño, costos operativos y cumplimiento de mantenimiento de la flota</p>
        </div>
        <div>
          <select
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value)}
            className="pl-4 pr-8 py-2.5 bg-gray-50 border border-gray-200 focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/20 rounded-xl text-sm font-semibold text-gray-700 outline-none appearance-none cursor-pointer"
          >
            <option value="cost_per_vehicle">Costo de Mantenimiento por Vehículo</option>
            <option value="compliance_rate">Cumplimiento de Órdenes de Trabajo</option>
            <option value="alerts_distribution">Distribución de Alertas de Flota</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <span className="w-10 h-10 border-4 border-gray-200 border-t-accent-orange rounded-full animate-spin" />
          <span className="text-gray-400 text-sm font-medium">Analizando datos e informes...</span>
        </div>
      ) : (
        <>
          {/* Dashboard Stats Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stat 1: Total Cost */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Costo Total Flota</p>
                <h3 className="text-xl font-extrabold text-navy-900 font-mono mt-0.5">${stats.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
              </div>
            </div>

            {/* Stat 2: Completion Rate */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-accent-orange/10 text-accent-orange flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tasa de Cumplimiento</p>
                <h3 className="text-xl font-extrabold text-navy-900 font-mono mt-0.5">{stats.completionRate}%</h3>
              </div>
            </div>

            {/* Stat 3: Active Alerts */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-alert-red/10 text-alert-red flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Alertas Activas</p>
                <h3 className="text-xl font-extrabold text-navy-900 font-mono mt-0.5">{stats.activeAlertsCount}</h3>
              </div>
            </div>

            {/* Stat 4: Total Orders */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-navy-100 text-navy-800 flex items-center justify-center">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Órdenes Emitidas</p>
                <h3 className="text-xl font-extrabold text-navy-900 font-mono mt-0.5">{stats.totalOrdersCount}</h3>
              </div>
            </div>
          </div>

          {/* Interactive Chart Display */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart Column (Span 2) */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between min-h-[350px]">
              <div>
                <h3 className="font-extrabold text-navy-900 text-base">
                  {selectedReport === 'cost_per_vehicle' && 'Distribución de Costos por Unidad Vehicular'}
                  {selectedReport === 'compliance_rate' && 'Tasa de Cierre de Órdenes de Trabajo'}
                  {selectedReport === 'alerts_distribution' && 'Distribución Relativa de Alertas'}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5 font-medium">Análisis visual interactivo generado en tiempo real</p>
              </div>

              {/* Graphic container */}
              <div className="my-6 flex justify-center items-center">
                {selectedReport === 'cost_per_vehicle' && (
                  chartData.costs.length === 0 ? (
                    <p className="text-xs text-gray-400 font-medium">No hay datos de costos disponibles.</p>
                  ) : (
                    /* SVG BAR CHART */
                    <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} className="w-full max-w-md h-auto">
                      {/* Grid Lines */}
                      <line x1="50" y1="20" x2="480" y2="20" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="50" y1="70" x2="480" y2="70" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="50" y1="120" x2="480" y2="120" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="50" y1="170" x2="480" y2="170" stroke="#F1F5F9" strokeWidth="1" />
                      <line x1="50" y1="220" x2="480" y2="220" stroke="#CBD5E1" strokeWidth="1.5" />

                      {/* Bars */}
                      {chartData.costs.slice(0, 5).map((item, index) => {
                        const maxVal = Math.max(...chartData.costs.map(c => c.value)) || 1;
                        const barHeight = (item.value / maxVal) * 160;
                        const barWidth = 40;
                        const spacing = 80;
                        const startX = 75 + index * spacing;
                        const startY = 220 - barHeight;

                        return (
                          <g key={item.name} className="group cursor-pointer">
                            <rect
                              x={startX}
                              y={startY}
                              width={barWidth}
                              height={barHeight}
                              rx="6"
                              className="fill-accent-orange hover:fill-accent-orange-hover transition-colors"
                            />
                            {/* Value tooltip label on hover */}
                            <text
                              x={startX + barWidth / 2}
                              y={startY - 8}
                              textAnchor="middle"
                              className="text-[10px] font-bold fill-navy-900 opacity-0 group-hover:opacity-100 transition-opacity font-mono"
                            >
                              ${item.value.toFixed(0)}
                            </text>
                            {/* X Axis Label */}
                            <text
                              x={startX + barWidth / 2}
                              y="238"
                              textAnchor="middle"
                              className="text-[9px] font-bold fill-gray-500 uppercase tracking-wider"
                            >
                              {item.name}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )
                )}

                {selectedReport === 'compliance_rate' && (
                  /* SVG DONUT CHART */
                  <div className="flex flex-col sm:flex-row items-center gap-8">
                    <svg viewBox="0 0 200 200" className="w-40 h-40">
                      {/* Background Circle */}
                      <circle cx="100" cy="100" r="70" fill="none" stroke="#F1F5F9" strokeWidth="20" />
                      
                      {/* Finalized Stroke (Green) */}
                      {(() => {
                        const total = stats.totalOrdersCount || 1;
                        const finalized = chartData.compliance.finalized;
                        const pct = finalized / total;
                        const dashArray = pct * 440; // 2 * pi * r (r=70 -> 2*3.1415*70 = 439.8)
                        const dashOffset = 440 - dashArray;

                        return (
                          <circle
                            cx="100"
                            cy="100"
                            r="70"
                            fill="none"
                            stroke="#10B981"
                            strokeWidth="20"
                            strokeDasharray="440"
                            strokeDashoffset={dashOffset}
                            transform="rotate(-90 100 100)"
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                          />
                        );
                      })()}

                      {/* Center Info */}
                      <text x="100" y="95" textAnchor="middle" className="text-2xl font-extrabold fill-navy-900 font-mono">
                        {stats.completionRate}%
                      </text>
                      <text x="100" y="115" textAnchor="middle" className="text-[9px] font-bold fill-gray-400 uppercase tracking-wider">
                        Completados
                      </text>
                    </svg>
                    
                    {/* Color Legend */}
                    <div className="space-y-2 text-xs font-semibold text-gray-600">
                      <div className="flex items-center space-x-2">
                        <span className="w-3.5 h-3.5 bg-green-500 rounded" />
                        <span>Finalizado: {chartData.compliance.finalized} órdenes</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="w-3.5 h-3.5 bg-accent-orange rounded" />
                        <span>En Proceso: {chartData.compliance.in_process} órdenes</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="w-3.5 h-3.5 bg-slate-400 rounded" />
                        <span>Pendiente: {chartData.compliance.pending} órdenes</span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedReport === 'alerts_distribution' && (
                  /* SVG HORIZONTAL BARS */
                  <div className="w-full max-w-sm space-y-5">
                    {/* Telemetry bar */}
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-accent-orange uppercase tracking-wider">TELEMETRÍA</span>
                        <span className="font-mono">{chartData.alerts.telemetry} alertas</span>
                      </div>
                      <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent-orange rounded-full transition-all duration-500" 
                          style={{ width: `${stats.activeAlertsCount > 0 ? (chartData.alerts.telemetry / stats.activeAlertsCount) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* Compliance bar */}
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-navy-700 uppercase tracking-wider">CUMPLIMIENTO</span>
                        <span className="font-mono">{chartData.alerts.compliance} alertas</span>
                      </div>
                      <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-navy-800 rounded-full transition-all duration-500" 
                          style={{ width: `${stats.activeAlertsCount > 0 ? (chartData.alerts.compliance / stats.activeAlertsCount) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* Critical bar */}
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-alert-red uppercase tracking-wider">CRÍTICO</span>
                        <span className="font-mono">{chartData.alerts.critical} alertas</span>
                      </div>
                      <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-alert-red rounded-full transition-all duration-500" 
                          style={{ width: `${stats.activeAlertsCount > 0 ? (chartData.alerts.critical / stats.activeAlertsCount) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chart footer */}
              <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                <span>TRANSNUPERSA S.A. Fleet Control</span>
                <span className="flex items-center text-green-600">
                  <TrendingUp className="w-3.5 h-3.5 mr-1" />
                  Operación Estable
                </span>
              </div>
            </div>

            {/* Side summary details card */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <div>
                <h3 className="font-extrabold text-navy-900 text-sm uppercase tracking-wider">Resumen Diagnóstico</h3>
                <p className="text-[10px] text-gray-400 font-semibold uppercase mt-0.5">Estado general del mantenimiento</p>
              </div>

              <div className="space-y-4 text-xs font-medium text-gray-600">
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                  <span className="font-bold text-[9px] text-gray-400 uppercase tracking-wider block mb-1">Costo Promedio / Orden</span>
                  <span className="text-base font-extrabold text-navy-900 font-mono">
                    ${stats.totalOrdersCount > 0 
                      ? (stats.totalCost / stats.totalOrdersCount).toLocaleString('en-US', { maximumFractionDigits: 2 }) 
                      : '0.00'}
                  </span>
                </div>

                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                  <span className="font-bold text-[9px] text-gray-400 uppercase tracking-wider block mb-1">Alertas Críticas Atendidas</span>
                  <span className="text-sm font-bold text-navy-900 flex items-center mt-1">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-1.5" />
                    Bajo control operacional
                  </span>
                </div>

                <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl space-y-1">
                  <span className="font-bold text-[9px] text-gray-400 uppercase tracking-wider block mb-1 font-sans">Observaciones Técnicas</span>
                  <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                    La tasa de cumplimiento se mantiene en un nivel óptimo del {stats.completionRate}%. Se recomienda planificar con antelación las alertas de cumplimiento vehicular antes de su vencimiento legal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
