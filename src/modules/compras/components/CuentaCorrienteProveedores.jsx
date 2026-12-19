/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/components/CuentaCorrienteProveedores.jsx
 * DESCRIPCIÓN: Cuenta Corriente de Proveedores, historial de Facturas de
 * Compra y Órdenes de Pago emitidas. Permite ver deudas, anticipos a favor
 * e iniciar una Orden de Pago directa sobre cualquier proveedor.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search, Banknote, Printer } from 'lucide-react';
import {
  formatearMoneda,
  obtenerBaseLocal
} from '../../shared/services/baseDatosLocalService';
import {
  construirVistaFacturaCompra,
  construirVistaOrdenPago
} from '../services/comprasService';

export const CuentaCorrienteProveedores = ({
  proveedores,
  compras,
  ordenesPago,
  alPagarProveedor,
  alVerComprobante
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [subVista, setSubVista] = useState('saldos'); // 'saldos' | 'facturas' | 'ops'

  // Totales globales de deuda y anticipos
  const totales = useMemo(() => {
    const deudaTotal = proveedores.reduce(
      (acum, p) => acum + Number(p.deudaPendiente || 0),
      0
    );
    const anticiposTotal = proveedores.reduce(
      (acum, p) => acum + Number(p.saldoAnticipo || 0),
      0
    );
    return { deudaTotal, anticiposTotal };
  }, [proveedores]);

  // Proveedores filtrados (priorizando quienes tienen deuda o anticipos activos)
  const proveedoresFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return proveedores
      .filter(
        (p) =>
          !q ||
          p.razonSocial.toLowerCase().includes(q) ||
          p.cuit.includes(q) ||
          p.zona.toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          b.deudaPendiente + b.saldoAnticipo - (a.deudaPendiente + a.saldoAnticipo)
      );
  }, [proveedores, busqueda]);

  return (
    <div className="space-y-4">
      {/* KPIs rápidos de Proveedores */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-[#8e89a3]">Deuda Total Proveedores</div>
          <div className="text-lg sm:text-xl font-extrabold text-rose-400 mt-1">
            {formatearMoneda(totales.deudaTotal)}
          </div>
        </div>

        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-[#8e89a3]">Anticipos a Favor</div>
          <div className="text-lg sm:text-xl font-extrabold text-[#34d399] mt-1">
            {formatearMoneda(totales.anticiposTotal)}
          </div>
        </div>
      </div>

      {/* Subnavegación */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'saldos', etiqueta: 'Saldos Cta. Cte.' },
          { id: 'facturas', etiqueta: `Facturas Compra (${compras.length})` },
          { id: 'ops', etiqueta: `Órdenes de Pago (${ordenesPago.length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubVista(tab.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              subVista === tab.id
                ? 'bg-[#8b5cf6] text-white'
                : 'bg-[#140e22] text-[#8e89a3] border border-white/10 hover:text-white'
            }`}
          >
            {tab.etiqueta}
          </button>
        ))}
      </div>

      {/* VISTA 1: SALDOS POR PROVEEDOR */}
      {subVista === 'saldos' && (
        <>
          <div className="relative">
            <Search className="w-4 h-4 text-[#8e89a3] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar proveedor por razón social, CUIT o zona..."
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#8e89a3] outline-none"
            />
          </div>

          <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
            {proveedoresFiltrados.map((prov) => (
              <div
                key={prov.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-[#f4f4f6]">
                    {prov.razonSocial}
                  </div>
                  <div className="text-xs text-[#8e89a3]">
                    CUIT {prov.cuit} · {prov.zona}
                  </div>
                  <div className="flex flex-wrap gap-3 mt-1.5 text-xs">
                    <span>
                      Deuda:{' '}
                      <strong
                        className={
                          prov.deudaPendiente > 0 ? 'text-rose-400' : 'text-[#8e89a3]'
                        }
                      >
                        {formatearMoneda(prov.deudaPendiente)}
                      </strong>
                    </span>
                    {prov.saldoAnticipo > 0 && (
                      <span>
                        Anticipo a favor:{' '}
                        <strong className="text-[#34d399]">
                          {formatearMoneda(prov.saldoAnticipo)}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => alPagarProveedor(prov.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1c1430] hover:bg-[#271d42] border border-white/10 text-xs font-semibold text-[#fbbf24] transition cursor-pointer shrink-0"
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>Emitir OP</span>
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* VISTA 2: HISTORIAL DE FACTURAS DE COMPRA */}
      {subVista === 'facturas' && (
        <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
          {compras.map((fc) => (
            <div key={fc.id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#8b5cf6]/15 text-[#8b5cf6] font-bold">
                    {fc.tipoComprobante}
                  </span>
                  <span className="text-xs font-mono font-bold text-white">
                    {fc.numero}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#f4f4f6] mt-1">
                  {fc.proveedorNombre}
                </div>
                <div className="text-xs text-[#8e89a3]">
                  Fecha: {fc.fecha} · Neto: {formatearMoneda(fc.totalNeto)} · IVA:{' '}
                  {formatearMoneda(fc.totalIva)}
                </div>
              </div>

              <div className="text-right space-y-1.5">
                <div className="text-sm font-extrabold text-[#f4f4f6]">
                  {formatearMoneda(fc.totalFactura)}
                </div>
                <div
                  className={`text-[11px] font-semibold ${
                    fc.saldoPendiente > 0 ? 'text-rose-400' : 'text-[#34d399]'
                  }`}
                >
                  {fc.saldoPendiente > 0
                    ? `Debe: ${formatearMoneda(fc.saldoPendiente)}`
                    : 'Pagada'}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    alVerComprobante(
                      construirVistaFacturaCompra(fc, obtenerBaseLocal())
                    )
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1c1430] text-[11px] text-[#8e89a3] hover:text-white cursor-pointer"
                >
                  <Printer className="w-3 h-3" />
                  <span>Ver</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VISTA 3: HISTORIAL DE ÓRDENES DE PAGO */}
      {subVista === 'ops' && (
        <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
          {ordenesPago.map((op) => (
            <div key={op.id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      op.tipo === 'Anticipo a Proveedor'
                        ? 'bg-emerald-500/15 text-[#34d399]'
                        : 'bg-amber-400/15 text-amber-400'
                    }`}
                  >
                    {op.tipo}
                  </span>
                  <span className="text-xs font-mono font-bold text-white">
                    {op.numero}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#f4f4f6] mt-1">
                  {op.proveedorNombre}
                </div>
                <div className="text-xs text-[#8e89a3]">
                  {op.fecha} · {op.medioPago} · {op.observacion}
                </div>
              </div>

              <div className="text-right space-y-1.5">
                <div className="text-sm font-extrabold text-[#fbbf24]">
                  {formatearMoneda(op.montoTotal)}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    alVerComprobante(
                      construirVistaOrdenPago(op, obtenerBaseLocal())
                    )
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1c1430] text-[11px] text-[#8e89a3] hover:text-white cursor-pointer"
                >
                  <Printer className="w-3 h-3" />
                  <span>Imprimir OP</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};