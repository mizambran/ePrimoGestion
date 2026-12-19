/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/components/FormularioOrdenPago.jsx
 * DESCRIPCIÓN: Emisión de Órdenes de Pago a Proveedores.
 * - Modo 1 ("Cancelación Facturas"): Selecciona proveedor, lista sus facturas
 *   pendientes, permite marcar cuáles pagar y aplicar saldo de anticipo previo.
 * - Modo 2 ("Anticipo a Proveedor"): Registra un pago adelantado que queda
 *   disponible como saldo a favor en la Cuenta Corriente del proveedor.
 * ============================================================================
 */

import { useState, useEffect, useMemo } from 'react';
import Swal from 'sweetalert2';
import { Banknote, CheckSquare, Square, Sparkles } from 'lucide-react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { registrarOrdenPago } from '../services/comprasService';

export const FormularioOrdenPago = ({
  proveedores,
  compras,
  proveedorPreseleccionadoId,
  alOrdenPagoEmitida
}) => {
  const [proveedorId, setProveedorId] = useState(
    proveedorPreseleccionadoId || proveedores[0]?.id || 'P01'
  );
  const [tipoOp, setTipoOp] = useState('Cancelación Facturas');
  const [fecha, setFecha] = useState(obtenerFechaHoy());
  const [medioPago, setMedioPago] = useState('Transferencia');
  const [observacion, setObservacion] = useState('');
  const [montoAnticipo, setMontoAnticipo] = useState('');

  // Mapa de facturas tildadas: { [facturaId]: { seleccionada: boolean, montoAplicar: number } }
  const [seleccionFacturas, setSeleccionFacturas] = useState({});

  useEffect(() => {
    if (proveedorPreseleccionadoId) {
      setProveedorId(proveedorPreseleccionadoId);
    }
  }, [proveedorPreseleccionadoId]);

  const proveedorActual = useMemo(
    () => proveedores.find((p) => p.id === proveedorId),
    [proveedores, proveedorId]
  );

  // Facturas con saldo pendiente > 0 del proveedor seleccionado
  const facturasPendientes = useMemo(
    () =>
      compras.filter(
        (c) => c.proveedorId === proveedorId && Number(c.saldoPendiente) > 0
      ),
    [compras, proveedorId]
  );

  // Cada vez que cambia el proveedor, inicializamos el mapa de facturas pendientes
  useEffect(() => {
    const inicial = {};
    facturasPendientes.forEach((f) => {
      inicial[f.id] = {
        seleccionada: false,
        montoAplicar: Number(f.saldoPendiente)
      };
    });
    setSeleccionFacturas(inicial);
    setMedioPago('Transferencia');
  }, [proveedorId, facturasPendientes]);

  const alternarFactura = (factura) => {
    setSeleccionFacturas((prev) => {
      const actual = prev[factura.id] || {
        seleccionada: false,
        montoAplicar: Number(factura.saldoPendiente)
      };
      return {
        ...prev,
        [factura.id]: {
          ...actual,
          seleccionada: !actual.seleccionada
        }
      };
    });
  };

  const cambiarMontoAplicado = (facturaId, maxSaldo, nuevoValor) => {
    const limpio = Math.max(0, Math.min(maxSaldo, Number(nuevoValor || 0)));
    setSeleccionFacturas((prev) => ({
      ...prev,
      [facturaId]: {
        seleccionada: limpio > 0,
        montoAplicar: limpio
      }
    }));
  };

  // Total acumulado de las facturas tildadas
  const totalSeleccionado = useMemo(() => {
    return Object.values(seleccionFacturas).reduce(
      (acum, item) => (item.seleccionada ? acum + Number(item.montoAplicar || 0) : acum),
      0
    );
  }, [seleccionFacturas]);

  const manejarEmitirOp = (e) => {
    e.preventDefault();
    try {
      const listaParaEnviar = Object.entries(seleccionFacturas)
        .filter(([, val]) => val.seleccionada && val.montoAplicar > 0)
        .map(([facturaId, val]) => ({
          facturaId,
          montoAplicar: val.montoAplicar
        }));

      const res = registrarOrdenPago({
        proveedorId,
        tipoOp,
        fecha,
        medioPago,
        observacion,
        montoAnticipo,
        facturasSeleccionadas: listaParaEnviar
      });

      setMontoAnticipo('');
      setObservacion('');
      alOrdenPagoEmitida(res.comprobanteVisual);
    } catch (error) {
      Swal.fire({
        title: 'No se pudo emitir la OP',
        text: error.message,
        icon: 'warning',
        confirmButtonColor: '#8b5cf6',
        background: '#140e22',
        color: '#f4f4f6'
      });
    }
  };

  const anticipoDisponible = Number(proveedorActual?.saldoAnticipo || 0);

  return (
    <form onSubmit={manejarEmitirOp} className="space-y-4">
      {/* SELECCIÓN DE PROVEEDOR Y MODALIDAD DE OP */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">Proveedor</label>
          <select
            value={proveedorId}
            onChange={(e) => setProveedorId(e.target.value)}
            className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          >
            {proveedores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.razonSocial} · Deuda: {formatearMoneda(p.deudaPendiente)}
              </option>
            ))}
          </select>
        </div>

        {/* Cartel informativo si el proveedor tiene Anticipos previos a favor */}
        {anticipoDisponible > 0 && (
          <div className="flex items-center justify-between bg-[#34d399]/10 border border-[#34d399]/30 rounded-xl px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#34d399] font-medium">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Este proveedor tiene saldo a favor (Anticipo):</span>
            </span>
            <strong className="text-[#34d399] text-sm">
              {formatearMoneda(anticipoDisponible)}
            </strong>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">
              Modalidad de Orden de Pago
            </label>
            <select
              value={tipoOp}
              onChange={(e) => setTipoOp(e.target.value)}
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2.5 text-sm font-semibold text-white outline-none"
            >
              <option value="Cancelación Facturas">Cancelar Facturas Pendientes</option>
              <option value="Anticipo a Proveedor">Orden de Pago sobre Anticipo</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Fecha OP</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
      </div>

      {/* MODO 1: LISTADO DE FACTURAS PENDIENTES A SELECCIONAR */}
      {tipoOp === 'Cancelación Facturas' ? (
        <div className="bg-[#140e22] border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
              Facturas Pendientes ({facturasPendientes.length})
            </span>
            <span className="text-xs text-[#8e89a3]">Tildá las que vas a pagar</span>
          </div>

          {facturasPendientes.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#8e89a3]">
              Este proveedor no tiene facturas pendientes de pago. Podés emitir una OP sobre Anticipo.
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {facturasPendientes.map((fc) => {
                const estadoSel = seleccionFacturas[fc.id] || {
                  seleccionada: false,
                  montoAplicar: Number(fc.saldoPendiente)
                };

                return (
                  <div
                    key={fc.id}
                    className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                      estadoSel.seleccionada ? 'bg-[#8b5cf6]/10' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => alternarFactura(fc)}
                      className="flex items-start gap-3 text-left cursor-pointer"
                    >
                      {estadoSel.seleccionada ? (
                        <CheckSquare className="w-5 h-5 text-[#8b5cf6] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 text-[#8e89a3] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-bold text-[#f4f4f6]">
                          {fc.tipoComprobante} {fc.numero}
                        </div>
                        <div className="text-[11px] text-[#8e89a3]">
                          Fecha: {fc.fecha} · Total Orig: {formatearMoneda(fc.totalFactura)}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center justify-end gap-2">
                      <span className="text-[11px] text-[#8e89a3]">A pagar ($):</span>
                      <input
                        type="number"
                        min="0"
                        max={Number(fc.saldoPendiente)}
                        value={estadoSel.montoAplicar}
                        onChange={(e) =>
                          cambiarMontoAplicado(
                            fc.id,
                            Number(fc.saldoPendiente),
                            e.target.value
                          )
                        }
                        className="w-32 bg-[#0c0814] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#34d399] text-right outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* MODO 2: MONTO DE ANTICIPO ADELANTADO */
        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
          <label className="block text-xs text-[#8e89a3]">
            Importe del Anticipo a Favor del Proveedor ($) *
          </label>
          <input
            type="number"
            min="1"
            value={montoAnticipo}
            onChange={(e) => setMontoAnticipo(e.target.value)}
            placeholder="Ej: 500000"
            required={tipoOp === 'Anticipo a Proveedor'}
            className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-base font-bold text-[#34d399] outline-none"
          />
          <p className="text-[11px] text-[#8e89a3]">
            Este importe quedará acreditado en la Cta. Cte. de{' '}
            <strong>{proveedorActual?.razonSocial}</strong> para cancelar futuras facturas.
          </p>
        </div>
      )}

      {/* MEDIO DE PAGO Y OBSERVACIÓN */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">Medio de Pago</label>
          <select
            value={medioPago}
            onChange={(e) => setMedioPago(e.target.value)}
            className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          >
            <option value="Transferencia">Transferencia Bancaria</option>
            <option value="Efectivo">Efectivo</option>
            <option value="Cheque">Cheque</option>
            {tipoOp === 'Cancelación Facturas' && anticipoDisponible > 0 && (
              <option value="Aplicación de Anticipo">
                Aplicación de Anticipo (Disponible: {formatearMoneda(anticipoDisponible)})
              </option>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">
            Observación / Referencia
          </label>
          <input
            type="text"
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
            placeholder="Ej: Transferencia Banco Santander / Reserva lote..."
            className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>
      </div>

      {/* TOTAL ORDEN DE PAGO Y BOTÓN CONFIRMAR */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl px-4 py-3.5 flex justify-between items-center">
        <span className="text-xs font-bold uppercase text-[#8e89a3]">
          Total Orden de Pago
        </span>
        <span className="text-xl font-extrabold text-[#fbbf24]">
          {formatearMoneda(
            tipoOp === 'Anticipo a Proveedor' ? montoAnticipo : totalSeleccionado
          )}
        </span>
      </div>

      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold py-3.5 rounded-2xl text-sm shadow-lg transition cursor-pointer"
      >
        <Banknote className="w-4 h-4" />
        <span>Emitir Orden de Pago</span>
      </button>
    </form>
  );
};