/**
 * ============================================================================
 * ARCHIVO: src/modules/clientes/pages/ClientesPage.jsx
 * DESCRIPCIÓN: Pantalla de Clientes y Cobranzas. Tres vistas: vencimientos
 * (las cuotas para cobrar, ordenadas por fecha), cuentas corrientes (cada
 * plan con sus cuotas) y directorio de clientes.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { obtenerDatosModuloClientes } from '../services/clientesService';
import { CuentaCorrienteClientes } from '../components/CuentaCorrienteClientes';
import { DirectorioClientes } from '../components/DirectorioClientes';
import { Segmentado } from '../../shared/components/Segmentado';
import { ModalComprobante } from '../../shared/components/ModalComprobante';

export const ClientesPage = () => {
  const [vista, setVista] = useState('vencimientos'); // 'vencimientos' | 'cuentas' | 'directorio'
  const [comprobanteRecibo, setComprobanteRecibo] = useState(null);
  const [datos, setDatos] = useState(() => obtenerDatosModuloClientes());

  const cargarDatos = () => {
    setDatos(obtenerDatosModuloClientes());
  };

  useEffect(() => {
    window.addEventListener('eprimo-db-actualizada', cargarDatos);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarDatos);
  }, []);

  const opciones = [
    { id: 'vencimientos', etiqueta: `Vencimientos (${datos.agendaVencimientos.length})` },
    { id: 'cuentas', etiqueta: 'Cuentas corrientes' },
    { id: 'directorio', etiqueta: `Directorio (${datos.clientes.length})` }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      <h1 className="text-2xl font-semibold text-texto">Clientes</h1>

      <Segmentado opciones={opciones} valor={vista} alCambiar={setVista} />

      {vista === 'directorio' ? (
        <DirectorioClientes
          clientes={datos.clientes}
          alActualizarDatos={cargarDatos}
        />
      ) : (
        <CuentaCorrienteClientes
          cuentasCorrientes={datos.cuentasCorrientes}
          agendaVencimientos={datos.agendaVencimientos}
          modoVista={vista === 'cuentas' ? 'deudas' : 'agenda'}
          alCuotaCobrada={(reciboVisual) => {
            cargarDatos();
            setComprobanteRecibo(reciboVisual);
          }}
        />
      )}

      {/* Recibo generado al cobrar una cuota */}
      <ModalComprobante
        comprobante={comprobanteRecibo}
        alCerrar={() => setComprobanteRecibo(null)}
      />
    </div>
  );
};
