/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/ModalComprobante.jsx
 * DESCRIPCIÓN: Visor detallado e imprimible para los comprobantes generados
 * en el sistema: Facturas, Notas de Crédito, Recibos y Órdenes de Pago.
 * ============================================================================
 */

import { Printer, X, CheckCircle2 } from 'lucide-react';
import { formatearMoneda } from '../services/baseDatosLocalService';

export const ModalComprobante = ({ comprobante, alCerrar }) => {
  if (!comprobante) return null;

  // Ejecuta el cuadro de impresión nativo del navegador (permite guardar PDF)
  const imprimirComprobante = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) alCerrar();
      }}
    >
      <div className="bg-[#140e22] print:bg-white border border-white/15 print:border-gray-300 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl">
        {/* Barra superior de acciones (se oculta al imprimir) */}
        <div className="no-print flex items-center justify-between px-5 py-3.5 bg-[#1c1430] border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#34d399]">
            <CheckCircle2 className="w-4 h-4" />
            <span>Comprobante generado correctamente</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={imprimirComprobante}
              className="flex items-center gap-1.5 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              type="button"
              onClick={alCerrar}
              className="p-1.5 rounded-lg bg-white/5 text-[#8e89a3] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cuerpo del documento fiscal / interno */}
        <div className="p-6 text-[#f4f4f6] print:text-gray-900 space-y-5">
          {/* Encabezado Emisor y Tipo de Comprobante */}
          <div className="flex justify-between items-start border-b border-white/10 print:border-gray-300 pb-4">
            <div>
              <div className="text-lg font-extrabold tracking-widest">
                E-PRIMO SHOP
              </div>
              <div className="text-xs text-[#8e89a3] print:text-gray-600 mt-1">
                San Miguel de Tucumán, Tucumán
              </div>
              <div className="text-xs text-[#8e89a3] print:text-gray-600">
                Gestión Comercial y Servicio Técnico
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-lg bg-[#8b5cf6]/20 print:bg-gray-100 text-[#8b5cf6] print:text-gray-900 text-xs font-bold uppercase tracking-wide">
                {comprobante.tipoComprobante}
              </span>
              <div className="text-sm font-mono font-bold mt-1.5">
                N° {comprobante.numero}
              </div>
              <div className="text-xs text-[#8e89a3] print:text-gray-600">
                Fecha: {comprobante.fecha}
              </div>
            </div>
          </div>

          {/* Datos del Receptor (Cliente o Proveedor) */}
          <div className="bg-[#1c1430]/70 print:bg-gray-50 p-3.5 rounded-xl border border-white/10 print:border-gray-200 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-[#8e89a3] print:text-gray-500">
                {comprobante.rolContraparte || 'Cliente'}:
              </span>
              <span className="font-semibold">{comprobante.nombreContraparte}</span>
            </div>
            {comprobante.documentoContraparte && (
              <div className="flex justify-between">
                <span className="text-[#8e89a3] print:text-gray-500">DNI / CUIT:</span>
                <span>{comprobante.documentoContraparte}</span>
              </div>
            )}
            {comprobante.medioPago && (
              <div className="flex justify-between">
                <span className="text-[#8e89a3] print:text-gray-500">Forma de Pago:</span>
                <span className="font-medium text-[#34d399] print:text-gray-900">
                  {comprobante.medioPago}
                </span>
              </div>
            )}
            {comprobante.comprobanteAsociado && (
              <div className="flex justify-between">
                <span className="text-[#8e89a3] print:text-gray-500">Comprobante Asociado:</span>
                <span className="font-mono">{comprobante.comprobanteAsociado}</span>
              </div>
            )}
          </div>

          {/* Detalle de conceptos / ítems */}
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#8e89a3] print:text-gray-500 font-semibold mb-2">
              Detalle de la Operación
            </div>
            <div className="border border-white/10 print:border-gray-200 rounded-xl divide-y divide-white/10 print:divide-gray-200">
              {(comprobante.lineas || []).map((linea, i) => (
                <div key={i} className="p-3 flex justify-between items-center text-xs gap-3">
                  <div>
                    <div className="font-medium">{linea.descripcion}</div>
                    {linea.detalle && (
                      <div className="text-[#8e89a3] print:text-gray-500 text-[11px]">
                        {linea.detalle}
                      </div>
                    )}
                  </div>
                  <div className="font-semibold whitespace-nowrap">
                    {formatearMoneda(linea.importe)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resumen de Totales */}
          <div className="border-t border-white/10 print:border-gray-300 pt-3 space-y-1.5 text-xs">
            {comprobante.subtotal !== undefined && (
              <div className="flex justify-between text-[#8e89a3] print:text-gray-600">
                <span>Subtotal</span>
                <span>{formatearMoneda(comprobante.subtotal)}</span>
              </div>
            )}
            {comprobante.descuentoPermuta > 0 && (
              <div className="flex justify-between text-amber-400 print:text-gray-700">
                <span>Toma Equipo en Permuta</span>
                <span>- {formatearMoneda(comprobante.descuentoPermuta)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-base font-bold pt-1">
              <span>TOTAL</span>
              <span className="text-[#34d399] print:text-gray-900">
                {formatearMoneda(comprobante.total)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};