/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/components/FormularioOrdenPago.jsx
 * DESCRIPCIÓN: Emisión de órdenes de pago a proveedores, en dos modos:
 * - "Pagar facturas": se eligen las facturas pendientes del proveedor, se
 *   puede pagar solo una parte de cada una y se puede usar un anticipo que
 *   el proveedor tenga a favor.
 * - "Dejar un anticipo": pago adelantado que queda a favor en la cuenta
 *   corriente del proveedor.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { CheckSquare, Square } from 'lucide-react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';
import { registrarOrdenPago } from '../services/comprasService';

const MODOS = [
  { id: 'Cancelación Facturas', etiqueta: 'Pagar facturas' },
  { id: 'Anticipo a Proveedor', etiqueta: 'Dejar un anticipo' }
];

export const FormularioOrdenPago = ({
  proveedores,
  compras,
  proveedorPreseleccionadoId,
  alOrdenPagoEmitida
}) => {
  const [proveedorId, setProveedorId] = useState(
    proveedorPreseleccionadoId || proveedores[0]?.id || ''
  );
  const [tipoOp, setTipoOp] = useState('Cancelación Facturas');
  const [fecha, setFecha] = useState(obtenerFechaHoy());
  const [medioPago, setMedioPago] = useState('Transferencia');
  const [observacion, setObservacion] = useState('');
  const [montoAnticipo, setMontoAnticipo] = useState('');
  const [error, setError] = useState('');

  // Facturas elegidas: { [facturaId]: montoAPagar }
  const [seleccion, setSeleccion] = useState({});

  const proveedorActual = proveedores.find((p) => p.id === proveedorId);
  const anticipoDisponible = Number(proveedorActual?.saldoAnticipo || 0);

  const facturasPendientes = useMemo(
    () =>
      compras.filter((c) => c.proveedorId === proveedorId && Number(c.saldoPendiente) > 0),
    [compras, proveedorId]
  );

  const totalSeleccionado = useMemo(
    () => Object.values(seleccion).reduce((acum, monto) => acum + Number(monto || 0), 0),
    [seleccion]
  );

  const cambiarProveedor = (nuevoId) => {
    setProveedorId(nuevoId);
    setSeleccion({});
    setMedioPago('Transferencia');
    setError('');
  };

  const alternarFactura = (factura) => {
    setSeleccion((prev) => {
      const siguiente = { ...prev };
      if (factura.id in siguiente) {
        delete siguiente[factura.id];
      } else {
        siguiente[factura.id] = Number(factura.saldoPendiente);
      }
      return siguiente;
    });
  };

  const cambiarMonto = (factura, valor) => {
    const limpio = Math.max(0, Math.min(Number(factura.saldoPendiente), Number(valor || 0)));
    setSeleccion((prev) => ({ ...prev, [factura.id]: limpio }));
  };

  const totalOp = tipoOp === 'Anticipo a Proveedor' ? Number(montoAnticipo || 0) : totalSeleccionado;

  const manejarEnvio = (e) => {
    e.preventDefault();
    setError('');
    try {
      const facturasSeleccionadas = Object.entries(seleccion)
        .filter(([, monto]) => Number(monto) > 0)
        .map(([facturaId, monto]) => ({ facturaId, montoAplicar: Number(monto) }));

      const resultado = registrarOrdenPago({
        proveedorId,
        tipoOp,
        fecha,
        medioPago,
        observacion,
        montoAnticipo,
        facturasSeleccionadas
      });
      alOrdenPagoEmitida(resultado.comprobanteVisual);
    } catch (errorPago) {
      setError(errorPago.message);
    }
  };

  const puedeUsarAnticipo = tipoOp === 'Cancelación Facturas' && anticipoDisponible > 0;

  return (
    <form onSubmit={manejarEnvio} className="space-y-5">
      <Segmentado
        opciones={MODOS}
        valor={tipoOp}
        alCambiar={(modo) => {
          setTipoOp(modo);
          setError('');
          if (modo === 'Anticipo a Proveedor' && medioPago === 'Aplicación de Anticipo') {
            setMedioPago('Transferencia');
          }
        }}
      />

      <div>
        <label className="etiqueta">Proveedor</label>
        <select
          value={proveedorId}
          onChange={(e) => cambiarProveedor(e.target.value)}
          className="campo"
        >
          {proveedores.map((p) => (
            <option key={p.id} value={p.id}>
              {p.razonSocial} · debe {formatearMoneda(p.deudaPendiente)}
            </option>
          ))}
        </select>

        {anticipoDisponible > 0 && (
          <p className="text-sm text-positivo mt-2">
            Este proveedor tiene un anticipo a favor de {formatearMoneda(anticipoDisponible)}.
          </p>
        )}
      </div>

      {/* MODO 1: elegir las facturas a pagar */}
      {tipoOp === 'Cancelación Facturas' ? (
        <div>
          <div className="text-sm font-medium text-suave mb-2">
            Facturas pendientes ({facturasPendientes.length}) · tocá las que vas a pagar
          </div>

          {facturasPendientes.length === 0 ? (
            <div className="tarjeta p-6 text-center text-sm text-suave">
              Este proveedor no tiene facturas pendientes. Podés dejarle un anticipo.
            </div>
          ) : (
            <div className="tarjeta divide-y divide-linea overflow-hidden">
              {facturasPendientes.map((fc) => {
                const elegida = fc.id in seleccion;

                return (
                  <div
                    key={fc.id}
                    className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      elegida ? 'bg-marca-suave' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => alternarFactura(fc)}
                      aria-pressed={elegida}
                      className="flex items-start gap-3 text-left cursor-pointer"
                    >
                      {elegida ? (
                        <CheckSquare className="size-5 text-marca shrink-0 mt-0.5" />
                      ) : (
                        <Square className="size-5 text-suave shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-sm font-medium text-texto">
                          {fc.tipoComprobante} {fc.numero}
                        </div>
                        <div className="text-sm text-suave">
                          {fc.fecha} · Debe {formatearMoneda(fc.saldoPendiente)}
                        </div>
                      </div>
                    </button>

                    {elegida && (
                      <div className="flex items-center gap-2 sm:justify-end">
                        <span className="text-sm text-suave">Pagar ($)</span>
                        <input
                          type="number"
                          min="0"
                          max={Number(fc.saldoPendiente)}
                          value={seleccion[fc.id]}
                          onChange={(e) => cambiarMonto(fc, e.target.value)}
                          aria-label={`Monto a pagar de ${fc.numero}`}
                          className="campo w-36 py-1.5 text-right"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* MODO 2: anticipo */
        <div>
          <label className="etiqueta">Importe del anticipo ($)</label>
          <input
            type="number"
            min="1"
            value={montoAnticipo}
            onChange={(e) => setMontoAnticipo(e.target.value)}
            placeholder="Ej: 500000"
            required
            className="campo text-base font-semibold"
          />
          <p className="text-sm text-suave mt-2">
            Queda a favor en la cuenta de {proveedorActual?.razonSocial} y después se
            puede usar para pagar sus facturas.
          </p>
        </div>
      )}

      {/* Medio de pago y datos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="etiqueta">Medio de pago</label>
          <select
            value={medioPago}
            onChange={(e) => setMedioPago(e.target.value)}
            className="campo"
          >
            <option value="Transferencia">Transferencia</option>
            <option value="Efectivo">Efectivo</option>
            <option value="Cheque">Cheque</option>
            {puedeUsarAnticipo && (
              <option value="Aplicación de Anticipo">
                Usar anticipo ({formatearMoneda(anticipoDisponible)})
              </option>
            )}
          </select>
        </div>

        <div>
          <label className="etiqueta">Fecha</label>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
            className="campo"
          />
        </div>
      </div>

      <div>
        <label className="etiqueta">Observación (opcional)</label>
        <input
          type="text"
          value={observacion}
          onChange={(e) => setObservacion(e.target.value)}
          placeholder="Ej: Transferencia Banco Santander"
          className="campo"
        />
      </div>

      {/* Total */}
      <div className="tarjeta p-4 flex justify-between items-baseline">
        <span className="font-semibold text-texto">Total de la orden de pago</span>
        <span className="text-xl font-semibold text-texto">
          {formatearMoneda(totalOp)}
        </span>
      </div>

      {error && (
        <p role="alert" className="text-sm text-negativo">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primario w-full py-3">
        Emitir orden de pago
      </button>
    </form>
  );
};
