/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/components/ReciboSheet.jsx
 * DESCRIPCIÓN: Panel para emitir un recibo de cobro manual (dinero que entra
 * a cuenta de un cliente). Los recibos de cuotas de cuenta corriente se
 * generan solos al cobrar la cuota desde Clientes.
 * ============================================================================
 */

import { useState } from 'react';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { alertaTema } from '../../shared/utils/alertas';
import { emitirReciboManual } from '../services/ventasService';

// El formulario vive adentro del panel: al cerrarlo se limpia solo
const FormularioRecibo = ({ clientes, alEmitido }) => {
  // Un recibo a "Consumidor Final" no tiene sentido, por eso se excluye
  const clientesConNombre = clientes.filter((c) => c.nombre !== 'Consumidor Final');

  const [formulario, setFormulario] = useState({
    clienteId: clientesConNombre[0]?.id || '',
    importe: '',
    medioPago: 'Transferencia',
    concepto: 'Cobro a cuenta de saldo'
  });

  const manejarEnvio = (e) => {
    e.preventDefault();
    try {
      const resultado = emitirReciboManual(formulario);
      alEmitido(resultado.comprobanteVisual);
    } catch (error) {
      alertaTema({ title: 'No se pudo emitir', text: error.message, icon: 'error' });
    }
  };

  return (
    <form onSubmit={manejarEnvio} className="space-y-4">
      <div>
        <label className="etiqueta">Cliente</label>
        <select
          value={formulario.clienteId}
          onChange={(e) => setFormulario({ ...formulario, clienteId: e.target.value })}
          required
          className="campo"
        >
          {clientesConNombre.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="etiqueta">Importe ($)</label>
          <input
            type="number"
            min="1"
            value={formulario.importe}
            onChange={(e) => setFormulario({ ...formulario, importe: e.target.value })}
            required
            className="campo"
          />
        </div>

        <div>
          <label className="etiqueta">Medio de cobro</label>
          <select
            value={formulario.medioPago}
            onChange={(e) => setFormulario({ ...formulario, medioPago: e.target.value })}
            className="campo"
          >
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia</option>
            <option value="Cheque">Cheque</option>
          </select>
        </div>
      </div>

      <div>
        <label className="etiqueta">Concepto</label>
        <input
          type="text"
          value={formulario.concepto}
          onChange={(e) => setFormulario({ ...formulario, concepto: e.target.value })}
          required
          className="campo"
        />
      </div>

      <button type="submit" className="btn btn-primario w-full py-3">
        Emitir recibo
      </button>
    </form>
  );
};

export const ReciboSheet = ({ abierto, alCerrar, clientes, alEmitido }) => (
  <PanelDeslizable
    abierto={abierto}
    alCerrar={alCerrar}
    titulo="Recibo de cobro"
    subtitulo="Dinero que entra a cuenta de un cliente"
    anchoMaximo="max-w-lg"
  >
    <FormularioRecibo clientes={clientes} alEmitido={alEmitido} />
  </PanelDeslizable>
);
