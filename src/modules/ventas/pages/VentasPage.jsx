/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/pages/VentasPage.jsx
 * DESCRIPCIÓN: Página principal del módulo Ventas. Solo maneja la UI y
 * alterna entre el formulario de Nueva Venta y el historial de Comprobantes.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { obtenerDatosModuloVentas } from '../services/ventasService';
import { FormularioNuevaVenta } from '../components/FormularioNuevaVenta';
import { ListaComprobantesVenta } from '../components/ListaComprobantesVenta';
import { ModalComprobante } from '../../shared/components/ModalComprobante';

export const VentasPage = () => {
  const location = useLocation();
  const [pestanaActiva, setPestanaActiva] = useState('nueva');
  const [datosVentas, setDatosVentas] = useState({
    equiposDisponibles: [],
    clientes: [],
    comprobantes: []
  });
  const [comprobanteActivo, setComprobanteActivo] = useState(null);

  const cargarDatos = () => {
    setDatosVentas(obtenerDatosModuloVentas());
  };

  useEffect(() => {
    cargarDatos();
    window.addEventListener('eprimo-db-actualizada', cargarDatos);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarDatos);
  }, []);

  // Si venimos desde el botón flotante (+), abre directo "Nueva Venta"
  useEffect(() => {
    if (location.state?.accionInicial === 'nueva-venta') {
      setPestanaActiva('nueva');
    }
  }, [location.state]);

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#f4f4f6]">
          Ventas y Facturación
        </h1>
        <p className="text-xs text-[#8e89a3]">
          Facturas A/B, permutas con ingreso a stock, notas de crédito y recibos
        </p>
      </div>

      {/* Control segmentado */}
      <div className="grid grid-cols-2 bg-[#140e22] p-1 rounded-xl border border-white/10">
        <button
          type="button"
          onClick={() => setPestanaActiva('nueva')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'nueva'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          Nueva Venta
        </button>

        <button
          type="button"
          onClick={() => setPestanaActiva('historial')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'historial'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          Comprobantes ({datosVentas.comprobantes.length})
        </button>
      </div>

      {/* Vista activa */}
      {pestanaActiva === 'nueva' ? (
        <FormularioNuevaVenta
          equiposDisponibles={datosVentas.equiposDisponibles}
          clientes={datosVentas.clientes}
          alVentaRegistrada={(comprobanteVisual) => {
            cargarDatos();
            setComprobanteActivo(comprobanteVisual);
            setPestanaActiva('historial');
          }}
        />
      ) : (
        <ListaComprobantesVenta
          comprobantes={datosVentas.comprobantes}
          clientes={datosVentas.clientes}
          alVerComprobante={(comp) => setComprobanteActivo(comp)}
          alActualizarDatos={cargarDatos}
        />
      )}

      {/* Modal imprimible para Factura, Nota de Crédito o Recibo */}
      <ModalComprobante
        comprobante={comprobanteActivo}
        alCerrar={() => setComprobanteActivo(null)}
      />
    </div>
  );
};