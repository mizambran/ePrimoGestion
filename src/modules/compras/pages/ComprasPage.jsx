/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/pages/ComprasPage.jsx
 * DESCRIPCIÓN: Pantalla de Compras y Proveedores. Muestra la cuenta corriente
 * de proveedores, las facturas de compra y las órdenes de pago. Cargar una
 * factura o pagar se hace en paneles que se abren desde los botones de arriba,
 * desde un proveedor o desde el botón flotante (+).
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Banknote } from 'lucide-react';
import { obtenerDatosModuloCompras } from '../services/comprasService';
import { FormularioFacturaCompra } from '../components/FormularioFacturaCompra';
import { FormularioOrdenPago } from '../components/FormularioOrdenPago';
import { CuentaCorrienteProveedores } from '../components/CuentaCorrienteProveedores';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { ModalComprobante } from '../../shared/components/ModalComprobante';

export const ComprasPage = () => {
  const location = useLocation();
  const [datosCompras, setDatosCompras] = useState(() => obtenerDatosModuloCompras());
  const [compraAbierta, setCompraAbierta] = useState(false);
  const [pagoAbierto, setPagoAbierto] = useState(false);
  const [proveedorParaPago, setProveedorParaPago] = useState('');
  const [comprobanteActivo, setComprobanteActivo] = useState(null);

  const cargarDatos = () => {
    setDatosCompras(obtenerDatosModuloCompras());
  };

  useEffect(() => {
    window.addEventListener('eprimo-db-actualizada', cargarDatos);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarDatos);
  }, []);

  // Acciones que llegan desde el botón flotante (+)
  useEffect(() => {
    const accion = location.state?.accionInicial;
    if (accion === 'nueva-compra') {
      setCompraAbierta(true);
    } else if (accion === 'nueva-op') {
      setProveedorParaPago('');
      setPagoAbierto(true);
    }
  }, [location.state]);

  const abrirPago = (proveedorId = '') => {
    setProveedorParaPago(proveedorId);
    setPagoAbierto(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-texto">Compras</h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => abrirPago('')}
            className="btn btn-suave"
          >
            <Banknote className="size-4" />
            <span>Pagar</span>
          </button>

          <button
            type="button"
            onClick={() => setCompraAbierta(true)}
            className="btn btn-primario"
          >
            <Plus className="size-4" />
            <span>Nueva compra</span>
          </button>
        </div>
      </div>

      <CuentaCorrienteProveedores
        proveedores={datosCompras.proveedores}
        compras={datosCompras.compras}
        ordenesPago={datosCompras.ordenesPago}
        alPagarProveedor={abrirPago}
        alVerComprobante={setComprobanteActivo}
      />

      {/* Factura de compra */}
      <PanelDeslizable
        abierto={compraAbierta}
        alCerrar={() => setCompraAbierta(false)}
        titulo="Factura de compra"
        subtitulo="Los equipos con IMEI entran solos al stock"
        anchoMaximo="max-w-3xl"
      >
        <FormularioFacturaCompra
          proveedores={datosCompras.proveedores}
          planCuentas={datosCompras.planCuentas}
          alFacturaGuardada={(comprobanteVisual) => {
            cargarDatos();
            setCompraAbierta(false);
            setComprobanteActivo(comprobanteVisual);
          }}
        />
      </PanelDeslizable>

      {/* Orden de pago */}
      <PanelDeslizable
        abierto={pagoAbierto}
        alCerrar={() => setPagoAbierto(false)}
        titulo="Orden de pago"
        subtitulo="Pagá facturas pendientes o dejá un anticipo a un proveedor"
        anchoMaximo="max-w-2xl"
      >
        <FormularioOrdenPago
          proveedores={datosCompras.proveedores}
          compras={datosCompras.compras}
          proveedorPreseleccionadoId={proveedorParaPago}
          alOrdenPagoEmitida={(comprobanteVisual) => {
            cargarDatos();
            setPagoAbierto(false);
            setComprobanteActivo(comprobanteVisual);
          }}
        />
      </PanelDeslizable>

      <ModalComprobante
        comprobante={comprobanteActivo}
        alCerrar={() => setComprobanteActivo(null)}
      />
    </div>
  );
};
