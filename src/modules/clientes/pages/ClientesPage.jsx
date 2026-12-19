/**
 * ============================================================================
 * ARCHIVO: src/modules/clientes/pages/ClientesPage.jsx
 * DESCRIPCIÓN: Página principal del módulo Clientes y Cuentas Corrientes.
 * Solo gestiona la interfaz visual entre Deudas CC, Agenda de Vencimientos
 * y Directorio de Clientes.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { obtenerDatosModuloClientes } from '../services/clientesService';
import { CuentaCorrienteClientes } from '../components/CuentaCorrienteClientes';
import { DirectorioClientes } from '../components/DirectorioClientes';
import { ModalComprobante } from '../../shared/components/ModalComprobante';

export const ClientesPage = () => {
  const [pestanaActiva, setPestanaActiva] = useState('deudas'); // 'deudas' | 'agenda' | 'directorio'
  const [comprobanteRecibo, setComprobanteRecibo] = useState(null);

  const [datosClientes, setDatosClientes] = useState({
    clientes: [],
    cuentasCorrientes: [],
    agendaVencimientos: []
  });

  const cargarDatos = () => {
    setDatosClientes(obtenerDatosModuloClientes());
  };

  useEffect(() => {
    cargarDatos();
    window.addEventListener('eprimo-db-actualizada', cargarDatos);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarDatos);
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#f4f4f6]">
          Clientes y Cobranzas
        </h1>
        <p className="text-xs text-[#8e89a3]">
          Seguimiento de cuentas corrientes semanales, vencimientos y directorio
        </p>
      </div>

      {/* Control segmentado */}
      <div className="grid grid-cols-3 bg-[#140e22] p-1 rounded-xl border border-white/10">
        <button
          type="button"
          onClick={() => setPestanaActiva('deudas')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'deudas'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          Deudas CC
        </button>

        <button
          type="button"
          onClick={() => setPestanaActiva('agenda')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'agenda'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          Vencimientos ({datosClientes.agendaVencimientos.length})
        </button>

        <button
          type="button"
          onClick={() => setPestanaActiva('directorio')}
          className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
            pestanaActiva === 'directorio'
              ? 'bg-[#1c1430] text-[#f4f4f6] shadow'
              : 'text-[#8e89a3] hover:text-white'
          }`}
        >
          Directorio ({datosClientes.clientes.length})
        </button>
      </div>

      {/* Vista activa */}
      {pestanaActiva === 'directorio' ? (
        <DirectorioClientes
          clientes={datosClientes.clientes}
          alActualizarDatos={cargarDatos}
        />
      ) : (
        <CuentaCorrienteClientes
          cuentasCorrientes={datosClientes.cuentasCorrientes}
          agendaVencimientos={datosClientes.agendaVencimientos}
          modoVista={pestanaActiva}
          alCuotaCobrada={(reciboVisual) => {
            cargarDatos();
            setComprobanteRecibo(reciboVisual);
          }}
        />
      )}

      {/* Visor imprimible del Recibo generado al cobrar una cuota */}
      <ModalComprobante
        comprobante={comprobanteRecibo}
        alCerrar={() => setComprobanteRecibo(null)}
      />
    </div>
  );
};