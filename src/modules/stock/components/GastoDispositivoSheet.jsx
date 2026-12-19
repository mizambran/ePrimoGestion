/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/GastoDispositivoSheet.jsx
 * DESCRIPCIÓN: Modal deslizable para cargar gastos de reacondicionamiento
 * (repuestos, batería, módulo, servicio técnico) vinculados a un IMEI, o
 * gastos operativos generales imputados al Plan de Cuentas.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { obtenerFechaHoy } from '../../shared/services/baseDatosLocalService';
import {
  registrarGastoDispositivo,
  obtenerPlanCuentas
} from '../services/stockService';

export const GastoDispositivoSheet = ({
  abierto,
  alCerrar,
  articulos,
  articuloPreseleccionadoId,
  alGuardarExito
}) => {
  const cuentas = obtenerPlanCuentas();

  const [formulario, setFormulario] = useState({
    articuloId: '',
    concepto: '',
    monto: '',
    cuentaCodigo: '5.2.01',
    fecha: obtenerFechaHoy()
  });

  useEffect(() => {
    setFormulario({
      articuloId: articuloPreseleccionadoId || '',
      concepto: '',
      monto: '',
      cuentaCodigo: articuloPreseleccionadoId ? '5.2.01' : '5.2.02',
      fecha: obtenerFechaHoy()
    });
  }, [articuloPreseleccionadoId, abierto]);

  const manejarEnvio = (e) => {
    e.preventDefault();
    registrarGastoDispositivo(formulario);
    Swal.fire({
      title: 'Gasto registrado',
      text: formulario.articuloId
        ? 'El costo se sumó a la trazabilidad del dispositivo.'
        : 'Gasto operativo cargado en resultados.',
      icon: 'success',
      timer: 1400,
      showConfirmButton: false,
      background: '#140e22',
      color: '#f4f4f6'
    });
    alGuardarExito();
    alCerrar();
  };

  return (
    <PanelDeslizable
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Registrar Gasto / Repuesto"
      subtitulo="Asociá el costo a un celular por IMEI o cargalo como gasto general"
      anchoMaximo="max-w-lg"
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">
            Dispositivo (dejar vacío para gasto general del local)
          </label>
          <select
            value={formulario.articuloId}
            onChange={(e) =>
              setFormulario({ ...formulario, articuloId: e.target.value })
            }
            className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          >
            <option value="">-- Gasto General (Sin equipo asociado) --</option>
            {articulos
              .filter((a) => a.estado !== 'Vendido')
              .map((art) => (
                <option key={art.id} value={art.id}>
                  {art.modelo} · IMEI {art.imei} ({art.estado})
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">
            Concepto del Gasto
          </label>
          <input
            type="text"
            value={formulario.concepto}
            onChange={(e) =>
              setFormulario({ ...formulario, concepto: e.target.value })
            }
            placeholder="Ej: Cambio módulo OLED + sellado, Batería, Publicidad..."
            required
            className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Monto ($)</label>
            <input
              type="number"
              min="1"
              value={formulario.monto}
              onChange={(e) =>
                setFormulario({ ...formulario, monto: e.target.value })
              }
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Fecha</label>
            <input
              type="date"
              value={formulario.fecha}
              onChange={(e) =>
                setFormulario({ ...formulario, fecha: e.target.value })
              }
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">
            Cuenta Contable Imputada
          </label>
          <select
            value={formulario.cuentaCodigo}
            onChange={(e) =>
              setFormulario({ ...formulario, cuentaCodigo: e.target.value })
            }
            className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          >
            {cuentas.map((c) => (
              <option key={c.codigo} value={c.codigo}>
                {c.codigo} · {c.nombre}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
        >
          Guardar Gasto
        </button>
      </form>
    </PanelDeslizable>
  );
};