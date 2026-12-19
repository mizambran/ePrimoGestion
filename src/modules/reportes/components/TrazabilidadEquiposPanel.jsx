/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/TrazabilidadEquiposPanel.jsx
 * DESCRIPCIÓN: Auditoría completa por unidad (IMEI). Muestra la cadena:
 * Ingreso -> Costo Adquisición -> Gastos Taller -> Venta -> Ganancia Neta.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

export const TrazabilidadEquiposPanel = ({ trazabilidadEquipos }) => {
  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('TODOS'); // 'TODOS' | 'VENDIDOS' | 'STOCK'

  const listaFiltrada = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return trazabilidadEquipos.filter((item) => {
      if (estadoFiltro === 'VENDIDOS' && !item.vendido) return false;
      if (estadoFiltro === 'STOCK' && item.vendido) return false;

      return (
        !q ||
        item.modelo.toLowerCase().includes(q) ||
        item.imei.toLowerCase().includes(q) ||
        (item.clienteNombre && item.clienteNombre.toLowerCase().includes(q)) ||
        (item.origenDetalle && item.origenDetalle.toLowerCase().includes(q))
      );
    });
  }, [trazabilidadEquipos, busqueda, estadoFiltro]);

  return (
    <div className="space-y-4">
      {/* Buscador y filtro de estado */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8e89a3] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar trazabilidad por IMEI, modelo, proveedor o cliente..."
            className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#8e89a3] outline-none"
          />
        </div>

        <div className="flex gap-1.5">
          {[
            { id: 'TODOS', label: 'Todos' },
            { id: 'VENDIDOS', label: 'Vendidos' },
            { id: 'STOCK', label: 'En Stock' }
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setEstadoFiltro(btn.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                estadoFiltro === btn.id
                  ? 'bg-[#8b5cf6] text-white'
                  : 'bg-[#140e22] text-[#8e89a3] border border-white/10 hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tarjetas de trazabilidad completa por unidad */}
      <div className="space-y-3">
        {listaFiltrada.map((eq) => (
          <div
            key={eq.id}
            className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3"
          >
            {/* Cabecera del equipo */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-[#f4f4f6]">
                    {eq.modelo}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      eq.vendido
                        ? 'bg-[#34d399]/15 text-[#34d399]'
                        : eq.estado === 'En Taller'
                        ? 'bg-amber-400/15 text-amber-400'
                        : 'bg-[#8b5cf6]/15 text-[#8b5cf6]'
                    }`}
                  >
                    {eq.estado}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-[#8e89a3] mt-0.5">
                  IMEI: {eq.imei} · {eq.diasEnStock} días en ciclo
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] uppercase text-[#8e89a3]">
                  {eq.vendido ? 'Ganancia Real' : 'Ganancia Proyectada'}
                </div>
                <div
                  className={`text-sm font-extrabold ${
                    eq.gananciaNeta >= 0 ? 'text-[#34d399]' : 'text-rose-400'
                  }`}
                >
                  {formatearMoneda(eq.gananciaNeta)} ({eq.margenPorcentaje}%)
                </div>
              </div>
            </div>

            {/* Cadena paso a paso: Ingreso -> Costo -> Gastos -> Venta */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#0c0814] border border-white/10 rounded-xl p-3 text-xs">
              <div>
                <div className="text-[10px] text-[#8e89a3]">1. Ingreso</div>
                <div className="font-semibold text-[#f4f4f6] mt-0.5">
                  {eq.fechaIngreso}
                </div>
                <div className="text-[10px] text-[#8e89a3] truncate">
                  {eq.origenDetalle}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-[#8e89a3]">2. Costo Compra</div>
                <div className="font-semibold text-[#f4f4f6] mt-0.5">
                  {formatearMoneda(eq.costoCompra)}
                </div>
                <div className="text-[10px] text-[#8e89a3]">{eq.origen}</div>
              </div>

              <div>
                <div className="text-[10px] text-[#8e89a3]">3. Gastos Taller</div>
                <div className="font-semibold text-amber-400 mt-0.5">
                  + {formatearMoneda(eq.gastosTaller)}
                </div>
                <div className="text-[10px] text-[#8e89a3]">
                  Total: {formatearMoneda(eq.costoTotalReal)}
                </div>
              </div>

              <div>
                <div className="text-[10px] text-[#8e89a3]">
                  {eq.vendido ? '4. Venta Efectiva' : '4. Precio Lista'}
                </div>
                <div className="font-bold text-[#34d399] mt-0.5">
                  {formatearMoneda(eq.precioVenta)}
                </div>
                <div className="text-[10px] text-[#8e89a3] truncate">
                  {eq.vendido
                    ? `${eq.fechaVenta} · ${eq.clienteNombre}`
                    : 'Pendiente de venta'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};