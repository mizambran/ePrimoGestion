/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/PanelDeudasCruzadas.jsx
 * DESCRIPCIÓN: Paneles filtrables de saldos pendientes:
 * 1) Deuda de Clientes en Cuenta Corriente (filtrable por zona y mora).
 * 2) Deuda con Proveedores y saldos de Anticipos a favor.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

export const PanelDeudasCruzadas = ({ deudasClientes, deudasProveedores }) => {
  const [busquedaCliente, setBusquedaCliente] = useState('');
  const [soloVencidos, setSoloVencidos] = useState(false);
  const [busquedaProveedor, setBusquedaProveedor] = useState('');

  const clientesFiltrados = useMemo(() => {
    const q = busquedaCliente.toLowerCase().trim();
    return deudasClientes.filter((c) => {
      if (soloVencidos && c.saldoVencido <= 0) return false;
      return (
        !q ||
        c.nombre.toLowerCase().includes(q) ||
        c.zona.toLowerCase().includes(q)
      );
    });
  }, [deudasClientes, busquedaCliente, soloVencidos]);

  const proveedoresFiltrados = useMemo(() => {
    const q = busquedaProveedor.toLowerCase().trim();
    return deudasProveedores.filter(
      (p) =>
        !q ||
        p.razonSocial.toLowerCase().includes(q) ||
        p.cuit.includes(q) ||
        p.zona.toLowerCase().includes(q)
    );
  }, [deudasProveedores, busquedaProveedor]);

  return (
    <div className="space-y-5">
      {/* BLOQUE 1: DEUDA DE CLIENTES */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#f4f4f6]">
              Deuda de Clientes (A Cobrar)
            </h3>
            <label className="inline-flex items-center gap-1.5 text-xs text-[#8e89a3] cursor-pointer">
              <input
                type="checkbox"
                checked={soloVencidos}
                onChange={(e) => setSoloVencidos(e.target.checked)}
                className="accent-[#8b5cf6]"
              />
              <span>Solo con cuotas vencidas</span>
            </label>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#8e89a3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busquedaCliente}
              onChange={(e) => setBusquedaCliente(e.target.value)}
              placeholder="Filtrar deudores por nombre o zona..."
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-white/10">
          {clientesFiltrados.length === 0 ? (
            <div className="p-5 text-center text-xs text-[#8e89a3]">
              Sin saldos deudores con el filtro aplicado.
            </div>
          ) : (
            clientesFiltrados.map((c) => (
              <div
                key={c.id}
                className="p-4 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#f4f4f6]">{c.nombre}</div>
                  <div className="text-[#8e89a3]">
                    {c.zona} · {c.cuotasRestantes} cuota(s) pendiente(s)
                  </div>
                  {c.saldoVencido > 0 && (
                    <div className="text-rose-400 font-semibold mt-0.5">
                      Vencido: {formatearMoneda(c.saldoVencido)}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-sm font-extrabold text-amber-400">
                    {formatearMoneda(c.saldoPendiente)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* BLOQUE 2: DEUDA CON PROVEEDORES */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-white/10 space-y-3">
          <h3 className="text-sm font-bold text-[#f4f4f6]">
            Deuda con Proveedores (A Pagar)
          </h3>

          <div className="relative">
            <Search className="w-4 h-4 text-[#8e89a3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busquedaProveedor}
              onChange={(e) => setBusquedaProveedor(e.target.value)}
              placeholder="Filtrar proveedor por razón social, CUIT o zona..."
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-white/10">
          {proveedoresFiltrados.length === 0 ? (
            <div className="p-5 text-center text-xs text-[#8e89a3]">
              No hay deudas pendientes con proveedores.
            </div>
          ) : (
            proveedoresFiltrados.map((p) => (
              <div
                key={p.id}
                className="p-4 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#f4f4f6]">{p.razonSocial}</div>
                  <div className="text-[#8e89a3]">
                    CUIT {p.cuit} · {p.zona}
                  </div>
                  {p.anticipoFavor > 0 && (
                    <div className="text-[#34d399] font-semibold mt-0.5">
                      Anticipo a favor: {formatearMoneda(p.anticipoFavor)}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-sm font-extrabold text-rose-400">
                    {formatearMoneda(p.deudaBruta)}
                  </div>
                  {p.anticipoFavor > 0 && (
                    <div className="text-[11px] text-[#8e89a3]">
                      Neto: {formatearMoneda(p.saldoNetoPagar)}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};