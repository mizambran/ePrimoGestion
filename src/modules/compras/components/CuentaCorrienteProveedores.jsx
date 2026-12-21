/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/components/CuentaCorrienteProveedores.jsx
 * DESCRIPCIÓN: Cuenta corriente de proveedores en tres vistas simples:
 * - Proveedores: cuánto se le debe a cada uno y los anticipos a favor.
 *   Al tocar uno se ve su detalle y se puede iniciar el pago.
 * - Facturas: facturas de compra (por defecto, las pendientes).
 * - Pagos: órdenes de pago emitidas.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search, ChevronRight, Banknote } from 'lucide-react';
import {
  formatearMoneda,
  obtenerBaseLocal
} from '../../shared/services/baseDatosLocalService';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { Segmentado } from '../../shared/components/Segmentado';
import {
  construirVistaFacturaCompra,
  construirVistaOrdenPago
} from '../services/comprasService';

const PASO = 20;

const Dato = ({ etiqueta, valor, clase = 'text-texto' }) => (
  <div className="flex justify-between gap-3 text-sm">
    <span className="text-suave">{etiqueta}</span>
    <span className={`text-right ${clase}`}>{valor}</span>
  </div>
);

export const CuentaCorrienteProveedores = ({
  proveedores,
  compras,
  ordenesPago,
  alPagarProveedor,
  alVerComprobante
}) => {
  const [vista, setVista] = useState('proveedores'); // 'proveedores' | 'facturas' | 'pagos'
  const [busqueda, setBusqueda] = useState('');
  const [soloConSaldo, setSoloConSaldo] = useState(true);
  const [estadoFacturas, setEstadoFacturas] = useState('pendientes'); // 'pendientes' | 'todas'
  const [visibles, setVisibles] = useState(PASO);
  const [proveedorDetalle, setProveedorDetalle] = useState(null);

  const totales = useMemo(
    () => ({
      deuda: proveedores.reduce((acum, p) => acum + Number(p.deudaPendiente || 0), 0),
      anticipos: proveedores.reduce((acum, p) => acum + Number(p.saldoAnticipo || 0), 0)
    }),
    [proveedores]
  );

  const pendientes = compras.filter((f) => Number(f.saldoPendiente) > 0);

  const opcionesVista = [
    { id: 'proveedores', etiqueta: 'Proveedores' },
    { id: 'facturas', etiqueta: `Facturas (${compras.length})` },
    { id: 'pagos', etiqueta: `Pagos (${ordenesPago.length})` }
  ];

  const cambiarVista = (nueva) => {
    setVista(nueva);
    setBusqueda('');
    setVisibles(PASO);
  };

  const cambiarBusqueda = (texto) => {
    setBusqueda(texto);
    setVisibles(PASO);
  };

  const q = busqueda.toLowerCase().trim();

  // Proveedores: primero los que tienen más saldo
  const proveedoresFiltrados = useMemo(
    () =>
      proveedores
        .filter((p) => {
          if (soloConSaldo && p.deudaPendiente <= 0 && p.saldoAnticipo <= 0) return false;
          return (
            !q ||
            p.razonSocial.toLowerCase().includes(q) ||
            p.cuit.includes(q) ||
            p.zona.toLowerCase().includes(q)
          );
        })
        .sort(
          (a, b) =>
            b.deudaPendiente + b.saldoAnticipo - (a.deudaPendiente + a.saldoAnticipo)
        ),
    [proveedores, q, soloConSaldo]
  );

  const facturasFiltradas = useMemo(
    () =>
      compras.filter((f) => {
        if (estadoFacturas === 'pendientes' && Number(f.saldoPendiente) <= 0) return false;
        return (
          !q ||
          f.proveedorNombre.toLowerCase().includes(q) ||
          f.numero.toLowerCase().includes(q)
        );
      }),
    [compras, q, estadoFacturas]
  );

  const pagosFiltrados = useMemo(
    () =>
      ordenesPago.filter(
        (op) =>
          !q ||
          op.proveedorNombre.toLowerCase().includes(q) ||
          op.numero.toLowerCase().includes(q)
      ),
    [ordenesPago, q]
  );

  const pagarDesdeDetalle = (id) => {
    setProveedorDetalle(null);
    alPagarProveedor(id);
  };

  const facturasDelProveedor = proveedorDetalle
    ? pendientes.filter((f) => f.proveedorId === proveedorDetalle.id)
    : [];

  return (
    <div className="space-y-4">
      {/* Totales */}
      <div className="grid grid-cols-2 gap-3">
        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Deuda con proveedores</div>
          <div className="text-xl font-semibold text-texto mt-1">
            {formatearMoneda(totales.deuda)}
          </div>
        </div>

        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Anticipos a favor</div>
          <div className="text-xl font-semibold text-positivo mt-1">
            {formatearMoneda(totales.anticipos)}
          </div>
        </div>
      </div>

      <Segmentado opciones={opcionesVista} valor={vista} alCambiar={cambiarVista} />

      <div className="relative">
        <Search className="size-4 text-suave absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => cambiarBusqueda(e.target.value)}
          placeholder={
            vista === 'proveedores'
              ? 'Buscar proveedor, CUIT o zona'
              : 'Buscar por proveedor o número'
          }
          className="campo pl-10"
        />
      </div>

      {/* VISTA: PROVEEDORES */}
      {vista === 'proveedores' && (
        <>
          <label className="inline-flex items-center gap-2 text-sm text-suave cursor-pointer">
            <input
              type="checkbox"
              checked={soloConSaldo}
              onChange={(e) => {
                setSoloConSaldo(e.target.checked);
                setVisibles(PASO);
              }}
              className="size-4 accent-marca"
            />
            <span>Mostrar solo proveedores con saldo</span>
          </label>

          {proveedoresFiltrados.length === 0 ? (
            <div className="tarjeta p-8 text-center text-sm text-suave">
              No hay proveedores para mostrar con ese filtro.
            </div>
          ) : (
            <div className="tarjeta divide-y divide-linea overflow-hidden">
              {proveedoresFiltrados.slice(0, visibles).map((prov) => (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => setProveedorDetalle(prov)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-texto truncate">
                      {prov.razonSocial}
                    </div>
                    <div className="text-sm text-suave truncate">
                      CUIT {prov.cuit} · {prov.zona}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="font-semibold text-texto">
                        {formatearMoneda(prov.deudaPendiente)}
                      </div>
                      {prov.saldoAnticipo > 0 && (
                        <div className="text-sm text-positivo">
                          Anticipo {formatearMoneda(prov.saldoAnticipo)}
                        </div>
                      )}
                    </div>
                    <ChevronRight className="size-4 text-suave" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* VISTA: FACTURAS */}
      {vista === 'facturas' && (
        <>
          <Segmentado
            opciones={[
              { id: 'pendientes', etiqueta: `Pendientes (${pendientes.length})` },
              { id: 'todas', etiqueta: 'Todas' }
            ]}
            valor={estadoFacturas}
            alCambiar={(valor) => {
              setEstadoFacturas(valor);
              setVisibles(PASO);
            }}
          />

          {facturasFiltradas.length === 0 ? (
            <div className="tarjeta p-8 text-center text-sm text-suave">
              No hay facturas para mostrar. Cargá una con &quot;Nueva compra&quot;.
            </div>
          ) : (
            <div className="tarjeta divide-y divide-linea overflow-hidden">
              {facturasFiltradas.slice(0, visibles).map((fc) => (
                <button
                  key={fc.id}
                  type="button"
                  onClick={() =>
                    alVerComprobante(construirVistaFacturaCompra(fc, obtenerBaseLocal()))
                  }
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-texto truncate">
                      {fc.proveedorNombre}
                    </div>
                    <div className="text-sm text-suave truncate">
                      {fc.tipoComprobante} {fc.numero} · {fc.fecha}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="font-semibold text-texto">
                        {formatearMoneda(fc.totalFactura)}
                      </div>
                      <div
                        className={`text-sm ${
                          fc.saldoPendiente > 0 ? 'text-alerta' : 'text-suave'
                        }`}
                      >
                        {fc.saldoPendiente > 0
                          ? `Debe ${formatearMoneda(fc.saldoPendiente)}`
                          : 'Pagada'}
                      </div>
                    </div>
                    <ChevronRight className="size-4 text-suave" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* VISTA: PAGOS (ÓRDENES DE PAGO) */}
      {vista === 'pagos' && (
        <>
          {pagosFiltrados.length === 0 ? (
            <div className="tarjeta p-8 text-center text-sm text-suave">
              Todavía no hay órdenes de pago. Emití una con el botón &quot;Pagar&quot;.
            </div>
          ) : (
            <div className="tarjeta divide-y divide-linea overflow-hidden">
              {pagosFiltrados.slice(0, visibles).map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() =>
                    alVerComprobante(construirVistaOrdenPago(op, obtenerBaseLocal()))
                  }
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-texto truncate">
                      {op.proveedorNombre}
                    </div>
                    <div className="text-sm text-suave truncate">
                      {op.numero} · {op.fecha} · {op.medioPago}
                      {op.tipo === 'Anticipo a Proveedor' && ' · Anticipo'}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="font-semibold text-texto">
                      {formatearMoneda(op.montoTotal)}
                    </div>
                    <ChevronRight className="size-4 text-suave" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {((vista === 'proveedores' && proveedoresFiltrados.length > visibles) ||
        (vista === 'facturas' && facturasFiltradas.length > visibles) ||
        (vista === 'pagos' && pagosFiltrados.length > visibles)) && (
        <button
          type="button"
          onClick={() => setVisibles((n) => n + PASO)}
          className="btn btn-suave w-full"
        >
          Ver más
        </button>
      )}

      {/* DETALLE DEL PROVEEDOR */}
      <PanelDeslizable
        abierto={Boolean(proveedorDetalle)}
        alCerrar={() => setProveedorDetalle(null)}
        titulo={proveedorDetalle ? proveedorDetalle.razonSocial : ''}
        subtitulo={
          proveedorDetalle
            ? `CUIT ${proveedorDetalle.cuit} · ${proveedorDetalle.zona}`
            : ''
        }
        anchoMaximo="max-w-lg"
      >
        {proveedorDetalle && (
          <div className="space-y-4">
            <div className="tarjeta p-4 space-y-2">
              <Dato
                etiqueta="Deuda"
                valor={formatearMoneda(proveedorDetalle.deudaPendiente)}
              />
              <Dato
                etiqueta="Anticipo a favor"
                valor={formatearMoneda(proveedorDetalle.saldoAnticipo)}
                clase={proveedorDetalle.saldoAnticipo > 0 ? 'text-positivo' : 'text-texto'}
              />
              <Dato
                etiqueta="Total comprado"
                valor={formatearMoneda(proveedorDetalle.totalComprado)}
              />
            </div>

            <div>
              <div className="text-sm font-medium text-suave mb-2">
                Facturas pendientes ({facturasDelProveedor.length})
              </div>

              {facturasDelProveedor.length === 0 ? (
                <div className="text-sm text-suave">No hay facturas pendientes.</div>
              ) : (
                <div className="tarjeta divide-y divide-linea overflow-hidden">
                  {facturasDelProveedor.map((fc) => (
                    <div
                      key={fc.id}
                      className="p-3.5 flex items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <div className="text-texto">
                          {fc.tipoComprobante} {fc.numero}
                        </div>
                        <div className="text-suave">{fc.fecha}</div>
                      </div>
                      <span className="font-semibold text-alerta">
                        {formatearMoneda(fc.saldoPendiente)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => pagarDesdeDetalle(proveedorDetalle.id)}
              className="btn btn-primario w-full py-3"
            >
              <Banknote className="size-4" />
              <span>Pagar a este proveedor</span>
            </button>
          </div>
        )}
      </PanelDeslizable>
    </div>
  );
};
