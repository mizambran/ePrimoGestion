/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/pages/ReportesPage.jsx
 * DESCRIPCIÓN: Dashboard Gerencial principal del sistema (ruta "/").
 * Integra KPIs ejecutivos, filtro por período para el Estado de Resultados
 * y vistas modulares de Trazabilidad, Rotación, Segmentación y Deudas.
 * ============================================================================
 */

import { useState, useEffect, useMemo } from 'react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { obtenerDatosDashboard } from '../services/reportesService';
import { EstadoResultadosCard } from '../components/EstadoResultadosCard';
import { TrazabilidadEquiposPanel } from '../components/TrazabilidadEquiposPanel';
import { RankingRotacionPanel } from '../components/RankingRotacionPanel';
import { SegmentacionClientesPanel } from '../components/SegmentacionClientesPanel';
import { PanelDeudasCruzadas } from '../components/PanelDeudasCruzadas';

export const ReportesPage = () => {
  const [vistaActiva, setVistaActiva] = useState('eerr'); // 'eerr' | 'trazabilidad' | 'rotacion' | 'clientes' | 'deudas'
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [tickActualizacion, setTickActualizacion] = useState(0);

  useEffect(() => {
    const refrescar = () => setTickActualizacion((n) => n + 1);
    window.addEventListener('eprimo-db-actualizada', refrescar);
    return () => window.removeEventListener('eprimo-db-actualizada', refrescar);
  }, []);

  const dashboard = useMemo(
    () => obtenerDatosDashboard({ fechaDesde, fechaHasta }),
    [fechaDesde, fechaHasta, tickActualizacion]
  );

  const { kpis } = dashboard;

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#f4f4f6]">
            Dashboard Gerencial
          </h1>
          <p className="text-xs text-[#8e89a3]">
            Rendimiento contable, trazabilidad de stock, rotación y cartera
          </p>
        </div>

        {/* Filtro rápido de fechas para EERR */}
        <div className="flex items-center gap-2 text-xs">
          <input
            type="date"
            value={fechaDesde}
            onChange={(e) => setFechaDesde(e.target.value)}
            title="Desde"
            className="bg-[#140e22] border border-white/10 rounded-xl px-2.5 py-1.5 text-white outline-none"
          />
          <span className="text-[#8e89a3]">a</span>
          <input
            type="date"
            value={fechaHasta}
            onChange={(e) => setFechaHasta(e.target.value)}
            title="Hasta"
            className="bg-[#140e22] border border-white/10 rounded-xl px-2.5 py-1.5 text-white outline-none"
          />
          {(fechaDesde || fechaHasta) && (
            <button
              type="button"
              onClick={() => {
                setFechaDesde('');
                setFechaHasta('');
              }}
              className="text-[#8b5cf6] hover:underline font-semibold cursor-pointer"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* 4 KPIs Principales */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-3.5">
          <div className="text-[11px] text-[#8e89a3]">Ventas Netas</div>
          <div className="text-base sm:text-lg font-extrabold text-[#f4f4f6] mt-1">
            {formatearMoneda(kpis.ventasNetas)}
          </div>
          <div className="text-[10px] text-[#8e89a3] mt-0.5">
            Ticket hoy: {formatearMoneda(kpis.ticketPromedioDia)}
          </div>
        </div>

        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-3.5">
          <div className="text-[11px] text-[#8e89a3]">Resultado Neto</div>
          <div
            className={`text-base sm:text-lg font-extrabold mt-1 ${
              kpis.resultadoNeto >= 0 ? 'text-[#34d399]' : 'text-rose-400'
            }`}
          >
            {formatearMoneda(kpis.resultadoNeto)}
          </div>
          <div className="text-[10px] text-[#8e89a3] mt-0.5">
            Rentabilidad: {kpis.margenNetoPct}%
          </div>
        </div>

        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-3.5">
          <div className="text-[11px] text-[#8e89a3]">
            Stock ({kpis.cantidadEquiposStock} eq.)
          </div>
          <div className="text-base sm:text-lg font-extrabold text-[#8b5cf6] mt-1">
            {formatearMoneda(kpis.capitalInmovilizadoCosto)}
          </div>
          <div className="text-[10px] text-[#8e89a3] mt-0.5">
            Venta est: {formatearMoneda(kpis.potencialVentaStock)}
          </div>
        </div>

        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-3.5">
          <div className="text-[11px] text-[#8e89a3]">A Cobrar vs Pagar</div>
          <div className="text-xs font-bold text-amber-400 mt-1">
            Cobrar: {formatearMoneda(kpis.totalPorCobrarClientes)}
          </div>
          <div className="text-xs font-bold text-rose-400 mt-0.5">
            Pagar: {formatearMoneda(kpis.totalDeudaProveedores)}
          </div>
        </div>
      </div>

      {/* Pestañas de navegación del Dashboard */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'eerr', label: 'Estado Resultados' },
          { id: 'trazabilidad', label: 'Trazabilidad IMEI' },
          { id: 'rotacion', label: 'Rotación Artículos' },
          { id: 'clientes', label: 'Clientes & Segmentos' },
          { id: 'deudas', label: 'Deudas & Saldos' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setVistaActiva(tab.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              vistaActiva === tab.id
                ? 'bg-[#8b5cf6] text-white'
                : 'bg-[#140e22] text-[#8e89a3] border border-white/10 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Renderizado del módulo analítico seleccionado */}
      {vistaActiva === 'eerr' && <EstadoResultadosCard eerr={dashboard.eerr} />}

      {vistaActiva === 'trazabilidad' && (
        <TrazabilidadEquiposPanel
          trazabilidadEquipos={dashboard.trazabilidadEquipos}
        />
      )}

      {vistaActiva === 'rotacion' && (
        <RankingRotacionPanel
          rankingRotacionBase={dashboard.rankingRotacionBase}
        />
      )}

      {vistaActiva === 'clientes' && (
        <SegmentacionClientesPanel
          kpis={dashboard.kpis}
          segmentacion={dashboard.segmentacion}
        />
      )}

      {vistaActiva === 'deudas' && (
        <PanelDeudasCruzadas
          deudasClientes={dashboard.deudasClientes}
          deudasProveedores={dashboard.deudasProveedores}
        />
      )}
    </div>
  );
};