/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/TrazabilidadSheet.jsx
 * DESCRIPCIÓN: Muestra la historia completa (auditoría por IMEI) de un celular:
 * origen (proveedor o permuta), fecha de ingreso, costo inicial, gastos de
 * taller, fecha de venta, cliente comprador, días en ciclo y ganancia neta.
 * ============================================================================
 */

import {
  ArrowDownLeft,
  Wrench,
  ArrowUpRight,
  Clock,
  TrendingUp
} from 'lucide-react';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { obtenerTrazabilidadEquipo } from '../services/stockService';

export const TrazabilidadSheet = ({ abierto, alCerrar, articuloId }) => {
  const traza = articuloId ? obtenerTrazabilidadEquipo(articuloId) : null;

  return (
    <PanelDeslizable
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={traza ? traza.equipo.modelo : 'Trazabilidad de Unidad'}
      subtitulo={traza ? `IMEI: ${traza.equipo.imei} · Código: ${traza.equipo.codigo}` : ''}
      anchoMaximo="max-w-xl"
    >
      {!traza ? (
        <p className="text-sm text-[#8e89a3]">Seleccioná un equipo para ver su historial.</p>
      ) : (
        <div className="space-y-4">
          {/* Resumen superior de tiempo y margen */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#140e22] border border-white/10 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#8e89a3]">
                <Clock className="w-3.5 h-3.5 text-[#8b5cf6]" />
                <span>Tiempo en Ciclo</span>
              </div>
              <div className="text-lg font-bold text-[#f4f4f6] mt-1">
                {traza.diasEnCiclo} días
              </div>
            </div>

            <div className="bg-[#140e22] border border-white/10 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#8e89a3]">
                <TrendingUp className="w-3.5 h-3.5 text-[#34d399]" />
                <span>
                  {traza.ventaEquipo ? 'Ganancia Neta Real' : 'Margen Proyectado'}
                </span>
              </div>
              <div
                className={`text-lg font-bold mt-1 ${
                  traza.gananciaNeta >= 0 ? 'text-[#34d399]' : 'text-rose-400'
                }`}
              >
                {formatearMoneda(traza.gananciaNeta)}
              </div>
            </div>
          </div>

          {/* Línea de tiempo de movimientos del IMEI */}
          <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
            {/* 1. Ingreso al Stock */}
            <div className="p-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#f4f4f6]">
                    Ingreso ({traza.equipo.origen})
                  </div>
                  <div className="text-xs text-[#8e89a3]">
                    {traza.equipo.origenDetalle}
                  </div>
                  <div className="text-[11px] text-[#8e89a3] mt-0.5">
                    Fecha: {traza.equipo.fechaIngreso}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-rose-400 whitespace-nowrap">
                - {formatearMoneda(traza.equipo.costoCompra)}
              </span>
            </div>

            {/* 2. Gastos de Taller / Reacondicionamiento */}
            {traza.gastosEquipo.map((g) => (
              <div key={g.id} className="p-3.5 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#f4f4f6]">
                      {g.concepto}
                    </div>
                    <div className="text-[11px] text-[#8e89a3]">
                      Fecha: {g.fecha} · Cta {g.cuentaCodigo}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-400 whitespace-nowrap">
                  - {formatearMoneda(g.monto)}
                </span>
              </div>
            ))}

            {/* 3. Venta o Estado Actual */}
            {traza.ventaEquipo ? (
              <div className="p-3.5 flex items-start justify-between gap-3 bg-[#34d399]/5">
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#34d399]/15 text-[#34d399] flex items-center justify-center shrink-0 mt-0.5">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#34d399]">
                      Vendido · {traza.ventaEquipo.tipoComprobante} {traza.ventaEquipo.numero}
                    </div>
                    <div className="text-xs text-[#f4f4f6]">
                      Cliente: <strong>{traza.clienteComprador?.nombre || 'Consumidor Final'}</strong>
                    </div>
                    <div className="text-[11px] text-[#8e89a3]">
                      Fecha: {traza.ventaEquipo.fecha} · Pago: {traza.ventaEquipo.medioPago}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#34d399] whitespace-nowrap">
                  + {formatearMoneda(traza.ventaEquipo.precioBase)}
                </span>
              </div>
            ) : (
              <div className="p-3.5 flex items-center justify-between text-xs">
                <span className="text-[#8e89a3]">
                  Estado actual: <strong className="text-[#f4f4f6]">{traza.equipo.estado}</strong>
                </span>
                <span className="text-[#8e89a3]">
                  Precio lista: <strong className="text-[#f4f4f6]">{formatearMoneda(traza.equipo.precioVenta)}</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </PanelDeslizable>
  );
};