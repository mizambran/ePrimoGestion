/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/ModalComprobante.jsx
 * DESCRIPCIÓN: Visor imprimible de los comprobantes del sistema: Facturas,
 * Notas de Crédito, Recibos y Órdenes de Pago. Al imprimir (o guardar como
 * PDF) sale solamente el comprobante, en blanco y negro.
 * ============================================================================
 */

import { Printer, X } from 'lucide-react';
import { formatearMoneda } from '../services/baseDatosLocalService';

export const ModalComprobante = ({ comprobante, alCerrar }) => {
  if (!comprobante) return null;

  return (
    <div
      className="zona-impresion fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) alCerrar();
      }}
    >
      <div className="bg-tarjeta border border-linea w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl">
        {/* Acciones (no se imprimen) */}
        <div className="no-print flex items-center justify-between gap-2 px-5 py-3 border-b border-linea">
          <span className="text-sm text-suave">Comprobante</span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-primario py-2"
            >
              <Printer className="size-4" />
              <span>Imprimir o guardar PDF</span>
            </button>
            <button
              type="button"
              onClick={alCerrar}
              aria-label="Cerrar"
              className="size-9 rounded-lg flex items-center justify-center text-suave hover:text-texto hover:bg-campo transition cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div className="p-6 text-texto space-y-5">
          {/* Emisor y tipo de comprobante */}
          <div className="flex justify-between items-start gap-4 border-b border-linea pb-4">
            <div>
              <div className="text-lg font-bold tracking-wide">E-Primo Shop</div>
              <div className="text-sm text-suave mt-1">
                San Miguel de Tucumán, Tucumán
              </div>
              <div className="text-sm text-suave">
                Gestión comercial y servicio técnico
              </div>
            </div>

            <div className="text-right">
              <div className="text-base font-semibold">
                {comprobante.tipoComprobante}
              </div>
              <div className="text-sm font-mono mt-0.5">N° {comprobante.numero}</div>
              <div className="text-sm text-suave">Fecha: {comprobante.fecha}</div>
            </div>
          </div>

          {/* Cliente o proveedor */}
          <div className="bg-campo p-3.5 rounded-xl text-sm space-y-1.5">
            <div className="flex justify-between gap-3">
              <span className="text-suave">
                {comprobante.rolContraparte || 'Cliente'}
              </span>
              <span className="font-medium text-right">
                {comprobante.nombreContraparte}
              </span>
            </div>
            {comprobante.documentoContraparte && (
              <div className="flex justify-between gap-3">
                <span className="text-suave">DNI / CUIT</span>
                <span>{comprobante.documentoContraparte}</span>
              </div>
            )}
            {comprobante.medioPago && (
              <div className="flex justify-between gap-3">
                <span className="text-suave">Forma de pago</span>
                <span className="font-medium">{comprobante.medioPago}</span>
              </div>
            )}
            {comprobante.comprobanteAsociado && (
              <div className="flex justify-between gap-3">
                <span className="text-suave">Comprobante asociado</span>
                <span className="font-mono">{comprobante.comprobanteAsociado}</span>
              </div>
            )}
          </div>

          {/* Detalle */}
          <div>
            <div className="text-sm font-medium text-suave mb-2">Detalle</div>
            <div className="border border-linea rounded-xl divide-y divide-linea">
              {(comprobante.lineas || []).map((linea, i) => (
                <div
                  key={i}
                  className="p-3 flex justify-between items-center text-sm gap-3"
                >
                  <div>
                    <div className="font-medium">{linea.descripcion}</div>
                    {linea.detalle && (
                      <div className="text-suave text-xs mt-0.5">{linea.detalle}</div>
                    )}
                  </div>
                  <div className="font-semibold whitespace-nowrap">
                    {formatearMoneda(linea.importe)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totales */}
          <div className="border-t border-linea pt-3 space-y-1.5 text-sm">
            {comprobante.subtotal !== undefined && (
              <div className="flex justify-between text-suave">
                <span>Subtotal</span>
                <span>{formatearMoneda(comprobante.subtotal)}</span>
              </div>
            )}
            {comprobante.descuentoPermuta > 0 && (
              <div className="flex justify-between text-alerta">
                <span>Equipo recibido en permuta</span>
                <span>- {formatearMoneda(comprobante.descuentoPermuta)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-lg font-bold pt-1">
              <span>Total</span>
              <span className="text-positivo">{formatearMoneda(comprobante.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
