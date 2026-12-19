/**
 * ============================================================================
 * ARCHIVO: src/modules/clientes/components/DirectorioClientes.jsx
 * DESCRIPCIÓN: Directorio de clientes registrados (dados de alta desde
 * facturación). Permite buscar, filtrar por zona, inspeccionar el historial
 * de comprobantes de cada cliente y ajustar datos de contacto/zona/edad.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import {
  Search,
  MapPin,
  Phone,
  FileText,
  Save
} from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import {
  obtenerHistorialCliente,
  actualizarDatosContactoCliente
} from '../services/clientesService';

export const DirectorioClientes = ({ clientes, alActualizarDatos }) => {
  const [busqueda, setBusqueda] = useState('');
  const [zonaFiltro, setZonaFiltro] = useState('TODAS');
  const [fichaCliente, setFichaCliente] = useState(null);
  const [formContacto, setFormContacto] = useState({
    dniCuit: '',
    telefono: '',
    edad: 30,
    zona: ''
  });

  // Lista única de zonas registradas para el filtro
  const zonasDisponibles = useMemo(() => {
    const setZonas = new Set(clientes.map((c) => c.zona).filter(Boolean));
    return ['TODAS', ...Array.from(setZonas)];
  }, [clientes]);

  // Clientes filtrados por búsqueda y zona
  const clientesFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return clientes.filter((c) => {
      if (zonaFiltro !== 'TODAS' && c.zona !== zonaFiltro) return false;
      return (
        !q ||
        c.nombre.toLowerCase().includes(q) ||
        c.dniCuit.toLowerCase().includes(q) ||
        c.telefono.toLowerCase().includes(q) ||
        c.zona.toLowerCase().includes(q)
      );
    });
  }, [clientes, busqueda, zonaFiltro]);

  // Abre la ficha del cliente con su historial de operaciones
  const abrirFichaCliente = (clienteId) => {
    const detalle = obtenerHistorialCliente(clienteId);
    if (!detalle) return;
    setFichaCliente(detalle);
    setFormContacto({
      dniCuit: detalle.cliente.dniCuit || '',
      telefono: detalle.cliente.telefono || '',
      edad: detalle.cliente.edad || 30,
      zona: detalle.cliente.zona || ''
    });
  };

  // Guarda ajustes rápidos de teléfono/zona/edad
  const manejarGuardarContacto = (e) => {
    e.preventDefault();
    if (!fichaCliente) return;

    actualizarDatosContactoCliente(fichaCliente.cliente.id, formContacto);
    Swal.fire({
      title: 'Datos actualizados',
      icon: 'success',
      timer: 1200,
      showConfirmButton: false,
      background: '#140e22',
      color: '#f4f4f6'
    });
    alActualizarDatos();
    setFichaCliente(null);
  };

  return (
    <div className="space-y-4">
      {/* Buscador y filtro de Zona */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-[#8e89a3] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar cliente por nombre, DNI/CUIT o teléfono..."
            className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#8e89a3] outline-none"
          />
        </div>

        <select
          value={zonaFiltro}
          onChange={(e) => setZonaFiltro(e.target.value)}
          className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
        >
          {zonasDisponibles.map((z) => (
            <option key={z} value={z}>
              {z === 'TODAS' ? 'Todas las zonas' : z}
            </option>
          ))}
        </select>
      </div>

      <div className="text-xs text-[#8e89a3]">
        Mostrando <strong className="text-[#f4f4f6]">{clientesFiltrados.length}</strong> clientes registrados
      </div>

      {/* Listado de Clientes */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
        {clientesFiltrados.map((cli) => (
          <div
            key={cli.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#1c1430]/40 transition"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[#f4f4f6]">
                  {cli.nombre}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#8b5cf6]/15 text-[#8b5cf6] font-semibold">
                  <MapPin className="w-2.5 h-2.5" />
                  {cli.zona}
                </span>
                <span className="text-[11px] text-[#8e89a3]">
                  · {cli.edad} años
                </span>
              </div>

              <div className="text-xs text-[#8e89a3] flex items-center gap-3 flex-wrap">
                <span>DNI/CUIT: {cli.dniCuit}</span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {cli.telefono}
                </span>
              </div>

              <div className="text-xs flex items-center gap-3 pt-0.5">
                <span className="text-[#8e89a3]">
                  Compras ({cli.cantidadCompras}):{' '}
                  <strong className="text-[#34d399]">
                    {formatearMoneda(cli.totalComprado)}
                  </strong>
                </span>

                {cli.deudaPendiente > 0 && (
                  <span className="text-[#8e89a3]">
                    Deuda CC:{' '}
                    <strong className="text-amber-400">
                      {formatearMoneda(cli.deudaPendiente)}
                    </strong>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => abrirFichaCliente(cli.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#1c1430] hover:bg-[#271d42] border border-white/10 text-xs font-semibold text-[#f4f4f6] transition cursor-pointer shrink-0"
            >
              <FileText className="w-3.5 h-3.5 text-[#8b5cf6]" />
              <span>Ficha e Historial</span>
            </button>
          </div>
        ))}
      </div>

      {/* PANEL DESLIZABLE: FICHA E HISTORIAL DEL CLIENTE */}
      <PanelDeslizable
        abierto={Boolean(fichaCliente)}
        alCerrar={() => setFichaCliente(null)}
        titulo={fichaCliente ? fichaCliente.cliente.nombre : 'Ficha de Cliente'}
        subtitulo="Datos de contacto para segmentación e historial de comprobantes"
        anchoMaximo="max-w-xl"
      >
        {fichaCliente && (
          <div className="space-y-5">
            {/* Edición rápida de datos de contacto/segmentación */}
            <form
              onSubmit={manejarGuardarContacto}
              className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
                Datos de Contacto y Segmentación
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-[#8e89a3] mb-1">
                    DNI / CUIT
                  </label>
                  <input
                    type="text"
                    value={formContacto.dniCuit}
                    onChange={(e) =>
                      setFormContacto({ ...formContacto, dniCuit: e.target.value })
                    }
                    className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#8e89a3] mb-1">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={formContacto.telefono}
                    onChange={(e) =>
                      setFormContacto({ ...formContacto, telefono: e.target.value })
                    }
                    className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-[#8e89a3] mb-1">
                    Edad
                  </label>
                  <input
                    type="number"
                    min="16"
                    max="99"
                    value={formContacto.edad}
                    onChange={(e) =>
                      setFormContacto({ ...formContacto, edad: e.target.value })
                    }
                    className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#8e89a3] mb-1">
                    Zona / Localidad
                  </label>
                  <input
                    type="text"
                    value={formContacto.zona}
                    onChange={(e) =>
                      setFormContacto({ ...formContacto, zona: e.target.value })
                    }
                    className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar Cambios</span>
              </button>
            </form>

            {/* Historial de operaciones del cliente */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
                Historial de Comprobantes ({fichaCliente.movimientos.length})
              </div>

              <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
                {fichaCliente.movimientos.length === 0 ? (
                  <div className="p-4 text-xs text-[#8e89a3]">
                    Sin comprobantes registrados todavía.
                  </div>
                ) : (
                  fichaCliente.movimientos.map((mov) => (
                    <div
                      key={mov.id}
                      className="p-3.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#f4f4f6]">
                          {mov.tipoComprobante} {mov.numero}
                        </div>
                        <div className="text-[#8e89a3]">
                          {mov.detalleEquipo} · {mov.fecha}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-bold ${
                            mov.totalNetoCobrar < 0
                              ? 'text-rose-400'
                              : 'text-[#34d399]'
                          }`}
                        >
                          {formatearMoneda(mov.totalNetoCobrar)}
                        </div>
                        <div className="text-[11px] text-[#8e89a3]">
                          {mov.medioPago}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </PanelDeslizable>
    </div>
  );
};