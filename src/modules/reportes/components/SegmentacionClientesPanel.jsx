/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/SegmentacionClientesPanel.jsx
 * DESCRIPCIÓN: Cómo compran los clientes: ticket promedio, cada cuánto
 * recompran, de qué zona son y qué edades tienen.
 * ============================================================================
 */

import { useState } from 'react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

const ZONAS_VISIBLES = 6;

// Fila con barra proporcional (zona o rango de edad)
const FilaBarra = ({ titulo, detalle, monto, porcentaje }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-baseline gap-3 text-sm">
      <span className="text-texto">
        {titulo} <span className="text-suave">{detalle}</span>
      </span>
      <span className="font-medium text-texto shrink-0">{formatearMoneda(monto)}</span>
    </div>
    <div className="h-1.5 bg-campo rounded-full overflow-hidden">
      <div
        className="h-full bg-marca rounded-full"
        style={{ width: `${porcentaje}%` }}
      />
    </div>
  </div>
);

export const SegmentacionClientesPanel = ({ kpis, segmentacion }) => {
  const [verTodasLasZonas, setVerTodasLasZonas] = useState(false);

  const zonas = verTodasLasZonas
    ? segmentacion.segmentacionZonas
    : segmentacion.segmentacionZonas.slice(0, ZONAS_VISIBLES);

  const maxZona = Math.max(1, ...segmentacion.segmentacionZonas.map((z) => z.facturado));
  const maxEdad = Math.max(1, ...segmentacion.rangosEdad.map((r) => r.facturado));

  return (
    <div className="space-y-4">
      {/* Tres números clave */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Ticket de hoy</div>
          <div className="text-xl font-semibold text-texto mt-1">
            {formatearMoneda(kpis.ticketPromedioDia)}
          </div>
          <div className="text-sm text-suave mt-1">
            {kpis.cantidadVentasDia} venta(s) hoy
          </div>
        </div>

        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Ticket promedio</div>
          <div className="text-xl font-semibold text-texto mt-1">
            {formatearMoneda(kpis.ticketPromedioGeneral)}
          </div>
          <div className="text-sm text-suave mt-1">Por factura emitida</div>
        </div>

        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Recompra</div>
          <div className="text-xl font-semibold text-texto mt-1">
            {segmentacion.frecuenciaRecompraGlobalDias !== null
              ? `Cada ${segmentacion.frecuenciaRecompraGlobalDias} días`
              : 'Sin datos'}
          </div>
          <div className="text-sm text-suave mt-1">
            {segmentacion.frecuenciaRecompraGlobalDias !== null
              ? 'Tiempo promedio entre compras'
              : 'Aún no hay clientes que hayan vuelto a comprar'}
          </div>
        </div>
      </div>

      {/* Zonas */}
      <div className="tarjeta p-4 space-y-4">
        <h2 className="font-semibold text-texto">Ventas por zona</h2>

        {segmentacion.segmentacionZonas.length === 0 ? (
          <div className="text-sm text-suave">Todavía no hay clientes cargados.</div>
        ) : (
          <>
            {zonas.map((z) => (
              <FilaBarra
                key={z.zona}
                titulo={z.zona}
                detalle={`· ${z.clientes} cliente(s)`}
                monto={z.facturado}
                porcentaje={Math.round((z.facturado / maxZona) * 100)}
              />
            ))}

            {segmentacion.segmentacionZonas.length > ZONAS_VISIBLES && (
              <button
                type="button"
                onClick={() => setVerTodasLasZonas((v) => !v)}
                className="text-sm font-medium text-marca hover:underline cursor-pointer"
              >
                {verTodasLasZonas ? 'Ver menos' : 'Ver todas las zonas'}
              </button>
            )}
          </>
        )}
      </div>

      {/* Edades */}
      <div className="tarjeta p-4 space-y-4">
        <h2 className="font-semibold text-texto">Ventas por edad</h2>

        {segmentacion.rangosEdad.map((r) => (
          <FilaBarra
            key={r.rango}
            titulo={r.rango}
            detalle={`· ${r.clientes} cliente(s)`}
            monto={r.facturado}
            porcentaje={Math.round((r.facturado / maxEdad) * 100)}
          />
        ))}
      </div>

      {/* Clientes que vuelven a comprar */}
      {segmentacion.clientesRecompra.length > 0 && (
        <div className="tarjeta overflow-hidden">
          <h2 className="px-4 pt-4 pb-3 font-semibold text-texto">
            Clientes que vuelven a comprar
          </h2>

          <div className="divide-y divide-linea border-t border-linea">
            {segmentacion.clientesRecompra.map((cli) => (
              <div
                key={cli.id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-medium text-texto">{cli.nombre}</div>
                  <div className="text-sm text-suave">
                    {cli.zona} · {cli.cantidadCompras} compras
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-texto">
                    Cada {cli.frecuenciaDias} días
                  </div>
                  <div className="text-sm text-suave">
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
