/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/GastoDispositivoSheet.jsx
 * DESCRIPCIÓN: Panel para cargar gastos. Tiene dos modos:
 * - modo "equipo": repuestos, batería, módulo o mano de obra de un celular
 *   puntual (se suma a su costo y a su trazabilidad por IMEI).
 * - modo "general": gastos del negocio (alquiler, publicidad, fletes,
 *   servicios...) que impactan en el Estado de Resultados.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { obtenerFechaHoy } from '../../shared/services/baseDatosLocalService';
import { alertaTema } from '../../shared/utils/alertas';
import {
  registrarGastoDispositivo,
  obtenerPlanCuentas
} from '../services/stockService';

export const GastoDispositivoSheet = ({
  abierto,
  alCerrar,
  modo = 'equipo', // 'equipo' | 'general'
  articulos = [],
  articuloPreseleccionadoId = '',
  alGuardarExito = () => {}
}) => {
  const esGeneral = modo === 'general';

  // Solo se ofrecen cuentas de gasto (no cuentas de ventas o costo de mercadería)
  const cuentasGasto = obtenerPlanCuentas().filter((c) => c.tipo === 'Gasto');
  const cuentaInicial = esGeneral ? '5.2.04' : '5.2.01';

  const [formulario, setFormulario] = useState({
    articuloId: '',
    concepto: '',
    monto: '',
    cuentaCodigo: cuentaInicial,
    fecha: obtenerFechaHoy()
  });

  useEffect(() => {
    setFormulario({
      articuloId: esGeneral ? '' : articuloPreseleccionadoId || '',
      concepto: '',
      monto: '',
      cuentaCodigo: cuentaInicial,
      fecha: obtenerFechaHoy()
    });
  }, [articuloPreseleccionadoId, abierto, esGeneral, cuentaInicial]);

  const manejarEnvio = (e) => {
    e.preventDefault();
    registrarGastoDispositivo(formulario);
    alertaTema({
      title: 'Gasto guardado',
      text: esGeneral
        ? 'Ya figura en el Estado de Resultados.'
        : 'Se sumó al costo y a la trazabilidad del equipo.',
      icon: 'success',
      timer: 1400,
      showConfirmButton: false
    });
    alGuardarExito();
    alCerrar();
  };

  return (
    <PanelDeslizable
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={esGeneral ? 'Gasto del negocio' : 'Gasto de un equipo'}
      subtitulo={
        esGeneral
          ? 'Alquiler, publicidad, fletes, servicios...'
          : 'Repuestos, batería, módulo o mano de obra'
      }
      anchoMaximo="max-w-lg"
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        {!esGeneral && (
          <div>
            <label className="etiqueta">Equipo</label>
            <select
              value={formulario.articuloId}
              onChange={(e) =>
                setFormulario({ ...formulario, articuloId: e.target.value })
              }
              required
              className="campo"
            >
              <option value="">Elegí un equipo</option>
              {articulos
                .filter((a) => a.estado !== 'Vendido')
                .map((art) => (
                  <option key={art.id} value={art.id}>
                    {art.modelo} · IMEI {art.imei} ({art.estado})
                  </option>
                ))}
            </select>
          </div>
        )}

        <div>
          <label className="etiqueta">Concepto</label>
          <input
            type="text"
            value={formulario.concepto}
            onChange={(e) =>
              setFormulario({ ...formulario, concepto: e.target.value })
            }
            placeholder={
              esGeneral
                ? 'Ej: Alquiler del local, campaña de Instagram'
                : 'Ej: Cambio de módulo y sellado'
            }
            required
            className="campo"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="etiqueta">Monto ($)</label>
            <input
              type="number"
              min="1"
              value={formulario.monto}
              onChange={(e) =>
                setFormulario({ ...formulario, monto: e.target.value })
              }
              required
              className="campo"
            />
          </div>

          <div>
            <label className="etiqueta">Fecha</label>
            <input
              type="date"
              value={formulario.fecha}
              onChange={(e) =>
                setFormulario({ ...formulario, fecha: e.target.value })
              }
              required
              className="campo"
            />
          </div>
        </div>

        <div>
          <label className="etiqueta">Categoría</label>
          <select
            value={formulario.cuentaCodigo}
            onChange={(e) =>
              setFormulario({ ...formulario, cuentaCodigo: e.target.value })
            }
            className="campo"
          >
            {cuentasGasto.map((c) => (
              <option key={c.codigo} value={c.codigo}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn btn-primario w-full py-3">
          Guardar gasto
        </button>
      </form>
    </PanelDeslizable>
  );
};
