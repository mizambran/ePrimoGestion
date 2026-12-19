/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/pages/ComprasPage.jsx
 * DESCRIPCIÓN: Página principal del módulo Compras y Proveedores.
 * Solo gestiona la estructura visual (UI) entre Cta. Cte., Facturas de
 * Compra y Órdenes de Pago.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { obtenerDatosModuloCompras } from '../services/comprasService';
import { FormularioFacturaCompra } from '../components/FormularioFacturaCompra';
import { FormularioOrdenPago } from '../components/FormularioOrdenPago';
import { CuentaCorrienteProveedores } from '../components/CuentaCorrienteProveedores';
import { ModalComprobante } from '../../shared/components/ModalComprobante';

export const ComprasPage = () => {
  const location = useLocation();
  const [pestanaActiva, setPestanaActiva] = useState('ctacte'); // 'ctacte' | 'compra' | 'op'
  const [proveedorParaOp, setProveedorParaOp] = useState(null);
  const [comprobanteActivo, setComprobanteActivo] = useState(null);

  const [datosCompras, setDatosCompras] = useState({
    proveedores: [],
    compras: [],
    ordenesPago: [],
    planCuentas: []
  });

  const cargarDatos = () => {
    setDatosCompras(obtenerDatosModuloCompras());
  };

  useEffect(() => {
    cargarDatos();
    window.addEventListener('eprimo-db-actualizada', cargarDatos);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarDatos);
  }, []);

  // Escucha accesos directos desde el botón flotante (+)
  useEffect(() => {
    const accion = location.state?.accionInicial;
    if (accion === 'nueva-compra') {
      setPestanaActiva('compra');
    } else if (accion === 'nueva-op') {
      setPestanaActiva('op');
    }
  }, [location.state]);

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#f4f4f6]">
          Compras y Proveedores
        </h1>
        <p className="text-xs text-[#8e89a3]">
          Facturas de compra con IVA (21%, 10.5%, 27%), gastos de estructura y órdenes de pago
        </p>
      </div>

      {/* Control segmentado de 3 pestañas */}
      <div className="grid grid-cols-3 bg-[#140e22] p-1 rounded-xl border border-white/10">
        <button
          type="button"
          onClick={() => setPestanaActiva('ctacte')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'ctacte'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          Cta. Cte.
        </button>

        <button
          type="button"
          onClick={() => setPestanaActiva('compra')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'compra'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          + Compra
        </button>

        <button
          type="button"
          onClick={() => setPestanaActiva('op')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'op'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          + Orden Pago
        </button>
      </div>

      {/* Vista activa */}
      {pestanaActiva === 'ctacte' && (
        <CuentaCorrienteProveedores
          proveedores={datosCompras.proveedores}
          compras={datosCompras.compras}
          ordenesPago={datosCompras.ordenesPago}
          alPagarProveedor={(provId) => {
            setProveedorParaOp(provId);
            setPestanaActiva('op');
          }}
          alVerComprobante={(comp) => setComprobanteActivo(comp)}
        />
      )}

      {pestanaActiva === 'compra' && (
        <FormularioFacturaCompra
          proveedores={datosCompras.proveedores}
          planCuentas={datosCompras.planCuentas}
          alFacturaGuardada={(compVisual) => {
            cargarDatos();
            setComprobanteActivo(compVisual);
            setPestanaActiva('ctacte');
          }}
        />
      )}

      {pestanaActiva === 'op' && (
        <FormularioOrdenPago
          proveedores={datosCompras.proveedores}
          compras={datosCompras.compras}
          proveedorPreseleccionadoId={proveedorParaOp}
          alOrdenPagoEmitida={(compVisual) => {
            cargarDatos();
            setComprobanteActivo(compVisual);
            setPestanaActiva('ctacte');
          }}
        />
      )}

      {/* Visor imprimible para Facturas de Compra y Órdenes de Pago */}
      <ModalComprobante
        comprobante={comprobanteActivo}
        alCerrar={() => setComprobanteActivo(null)}
      />
    </div>
  );
};