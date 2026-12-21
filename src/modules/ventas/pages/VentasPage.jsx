/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/pages/VentasPage.jsx
 * DESCRIPCIÓN: Pantalla de Ventas. Muestra el historial de comprobantes
 * (facturas, notas de crédito y recibos). La venta nueva y el recibo se
 * cargan en paneles que se abren desde el botón "Nueva venta" o desde el
 * botón flotante (+).
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { obtenerDatosModuloVentas } from '../services/ventasService';
import { FormularioNuevaVenta } from '../components/FormularioNuevaVenta';
import { ListaComprobantesVenta } from '../components/ListaComprobantesVenta';
import { ReciboSheet } from '../components/ReciboSheet';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { ModalComprobante } from '../../shared/components/ModalComprobante';

export const VentasPage = () => {
  const location = useLocation();
  const [datosVentas, setDatosVentas] = useState(() => obtenerDatosModuloVentas());
  const [ventaAbierta, setVentaAbierta] = useState(false);
  const [reciboAbierto, setReciboAbierto] = useState(false);
  const [comprobanteActivo, setComprobanteActivo] = useState(null);

  const cargarDatos = () => {
    setDatosVentas(obtenerDatosModuloVentas());
  };

  useEffect(() => {
    window.addEventListener('eprimo-db-actualizada', cargarDatos);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarDatos);
  }, []);

  // Acciones que llegan desde el botón flotante (+)
  useEffect(() => {
    const accion = location.state?.accionInicial;
    if (accion === 'nueva-venta') setVentaAbierta(true);
    if (accion === 'nuevo-recibo') setReciboAbierto(true);
  }, [location.state]);

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-texto">Ventas</h1>

        <button
          type="button"
          onClick={() => setVentaAbierta(true)}
          className="btn btn-primario"
        >
          <Plus className="size-4" />
          <span>Nueva venta</span>
        </button>
      </div>

      <ListaComprobantesVenta
        comprobantes={datosVentas.comprobantes}
        alVerComprobante={setComprobanteActivo}
        alActualizarDatos={cargarDatos}
      />

      {/* Venta nueva: se arma en 3 pasos (cliente, venta y cobro) */}
      <PanelDeslizable
        abierto={ventaAbierta}
        alCerrar={() => setVentaAbierta(false)}
        titulo="Nueva venta"
        anchoMaximo="max-w-xl"
      >
        <FormularioNuevaVenta
          equiposDisponibles={datosVentas.equiposDisponibles}
          clientes={datosVentas.clientes}
          alVentaRegistrada={(comprobanteVisual) => {
            cargarDatos();
            setVentaAbierta(false);
            setComprobanteActivo(comprobanteVisual);
          }}
        />
      </PanelDeslizable>

      <ReciboSheet
        abierto={reciboAbierto}
        alCerrar={() => setReciboAbierto(false)}
        clientes={datosVentas.clientes}
        alEmitido={(comprobanteVisual) => {
          cargarDatos();
          setReciboAbierto(false);
          setComprobanteActivo(comprobanteVisual);
        }}
      />

      {/* Comprobante listo para ver, imprimir o guardar como PDF */}
      <ModalComprobante
        comprobante={comprobanteActivo}
        alCerrar={() => setComprobanteActivo(null)}
      />
    </div>
  );
};
