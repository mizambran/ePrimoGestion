/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/SegmentacionClientesPanel.jsx
 * DESCRIPCIÓN: Análisis de comportamiento y perfil de clientes:
 * - Ticket promedio del día y ticket promedio histórico.
 * - Frecuencia de recompra promedio en días.
 * - Segmentación por Zona geográfica y por Rango de Edad.
 * ============================================================================
 */

import { MapPin, Repeat, Users } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

export const SegmentacionClientesPanel = ({ kpis, segmentacion }) => {
  const maxFacturadoZona = Math.max(
    1,
    ...segmentacion.segmentacionZonas.map((z) => z.facturado)
  );

  return (
    <div className="space-y-4">
      {/* KPIs de Ticket Promedio y Frecuencia de Recompra */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-[#8e89a3]">Ticket Promedio del Día</div>
          <div className="text-lg font-extrabold text-[#34d399] mt-1">
            {formatearMoneda(kpis.ticketPromedioDia)}
          </div>
          <div className="text-[11px] text-[#8e89a3] mt-0.5">
            {kpis.cantidadVentasDia} operación(es) hoy
          </div>
        </div>

        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-[#8e89a3]">Ticket Promedio General</div>
          <div className="text-lg font-extrabold text-[#f4f4f6] mt-1">
            {formatearMoneda(kpis.ticketPromedioGeneral)}
          </div>
          <div className="text-[11px] text-[#8e89a3] mt-0.5">
            Promedio por factura emitida
          </div>
        </div>

        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-[#8e89a3]">Frecuencia de Recompra</div>
          <div className="text-lg font-extrabold text-[#8b5cf6] mt-1">
            {segmentacion.frecuenciaRecompraGlobalDias !== null
              ? `Cada ${segmentacion.frecuenciaRecompraGlobalDias} días`
              : 'Sin recompras aún'}
          </div>
          <div className="text-[11px] text-[#8e89a3] mt-0.5">
            Intervalo promedio entre compras
          </div>
        </div>
      </div>

      {/* Distribución por Zona Geográfica */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
          <MapPin className="w-4 h-4 text-[#8b5cf6]" />
          <span>Segmentación por Zona / Localidad</span>
        </div>

        <div className="space-y-3">
          {segmentacion.segmentacionZonas.map((z) => {
            const anchoPct = Math.round((z.facturado / maxFacturadoZona) * 100);
            return (
              <div key={z.zona} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#f4f4f6]">
                    {z.zona}{' '}
                    <span className="text-[#8e89a3] font-normal">
                      ({z.clientes} cliente/s · {z.operaciones} op.)
                    </span>
                  </span>
                  <strong className="text-[#34d399]">
                    {formatearMoneda(z.facturado)}
                  </strong>
                </div>
                <div className="w-full h-2 bg-[#0c0814] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#8b5cf6] rounded-full"
                    style={{ width: `${anchoPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Distribución por Rango de Edad */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
          <Users className="w-4 h-4 text-[#34d399]" />
          <span>Segmentación por Rango Etario</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {segmentacion.rangosEdad.map((r) => (
            <div
              key={r.rango}
              className="bg-[#0c0814] border border-white/10 rounded-xl p-3 space-y-1"
            >
              <div className="text-xs font-bold text-[#f4f4f6]">{r.rango}</div>
              <div className="text-[11px] text-[#8e89a3]">
                {r.clientes} cliente(s)
              </div>
              <div className="text-xs font-extrabold text-[#34d399]">
                {formatearMoneda(r.facturado)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detalle de Clientes Recurrentes */}
      {segmentacion.clientesRecompra.length > 0 && (
        <div className="bg-[#140e22] border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
            <Repeat className="w-4 h-4 text-amber-400" />
            <span>Clientes con Recompra Activa</span>
          </div>

          <div className="divide-y divide-white/10">
            {segmentacion.clientesRecompra.map((cli) => (
              <div
                key={cli.id}
                className="px-4 py-3 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-[#f4f4f6]">{cli.nombre}</div>
                  <div className="text-[#8e89a3]">
                    {cli.zona} · {cli.cantidadCompras} compras registradas
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#8b5cf6]">
                    Cada {cli.frecuenciaDias} días
                  </div>
                  <div className="text-[11px] text-[#34d399]">
                    {formatearMoneda(cli.totalFacturado)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};