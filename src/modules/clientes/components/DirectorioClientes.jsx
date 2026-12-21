/**
 * ============================================================================
 * ARCHIVO: src/modules/clientes/components/DirectorioClientes.jsx
 * DESCRIPCIÓN: Directorio de clientes (se dan de alta al facturar). Permite
 * buscar y filtrar por zona; al tocar un cliente se abre su ficha, donde se
 * pueden ajustar sus datos y ver su historial de comprobantes.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { alertaTema } from '../../shared/utils/alertas';
import {
  obtenerHistorialCliente,
  actualizarDatosContactoCliente
} from '../services/clientesService';

const PASO = 20;

export const DirectorioClientes = ({ clientes, alActualizarDatos }) => {
  const [busqueda, setBusqueda] = useState('');
  const [zonaFiltro, setZonaFiltro] = useState('TODAS');
  const [visibles, setVisibles] = useState(PASO);
  const [ficha, setFicha] = useState(null);
  const [formContacto, setFormContacto] = useState({
    dniCuit: '',
    telefono: '',
    edad: 30,
    zona: ''
  });

  const zonas = useMemo(
    () => Array.from(new Set(clientes.map((c) => c.zona).filter(Boolean))).sort(),
    [clientes]
  );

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

  const abrirFicha = (cliente) => {
    const historial = obtenerHistorialCliente(cliente.id);
    if (!historial) return;
    setFicha({ ...historial, resumen: cliente });
    setFormContacto({
      dniCuit: historial.cliente.dniCuit || '',
      telefono: historial.cliente.telefono || '',
      edad: historial.cliente.edad || 30,
      zona: historial.cliente.zona || ''
    });
  };

  const guardarContacto = (e) => {
    e.preventDefault();
    if (!ficha) return;

    actualizarDatosContactoCliente(ficha.cliente.id, formContacto);
    alertaTema({
      title: 'Datos actualizados',
      icon: 'success',
      timer: 1200,
      showConfirmButton: false
    });
    alActualizarDatos();
    setFicha(null);
  };

  const cambiarCampo = (campo, valor) => {
    setFormContacto((prev) => ({ ...prev, [campo]: valor }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="size-4 text-suave absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setVisibles(PASO);
            }}
            placeholder="Buscar por nombre, DNI o teléfono"
            className="campo pl-10"
          />
        </div>

        <select
          value={zonaFiltro}
          onChange={(e) => {
            setZonaFiltro(e.target.value);
            setVisibles(PASO);
          }}
          aria-label="Zona"
          className="campo"
        >
          <option value="TODAS">Todas las zonas</option>
          {zonas.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>
      </div>

      {clientesFiltrados.length === 0 ? (
        <div className="tarjeta p-8 text-center text-sm text-suave">
          No hay clientes con esos filtros. Los clientes nuevos se cargan al hacer
          una venta.
        </div>
      ) : (
        <div className="tarjeta divide-y divide-linea overflow-hidden">
          {clientesFiltrados.slice(0, visibles).map((cli) => (
            <button
              key={cli.id}
              type="button"
              onClick={() => abrirFicha(cli)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
            >
              <div className="min-w-0">
                <div className="font-medium text-texto truncate">{cli.nombre}</div>
                <div className="text-sm text-suave truncate">
                  {cli.zona} · {cli.cantidadCompras} compra(s)
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="text-right">
                  <div className="font-semibold text-texto">
                    {formatearMoneda(cli.totalComprado)}
                  </div>
                  {cli.deudaPendiente > 0 && (
                    <div className="text-sm text-alerta">
                      Debe {formatearMoneda(cli.deudaPendiente)}
                    </div>
                  )}
                </div>
                <ChevronRight className="size-4 text-suave" />
              </div>
            </button>
          ))}
        </div>
      )}

      {clientesFiltrados.length > visibles && (
        <button
          type="button"
          onClick={() => setVisibles((n) => n + PASO)}
          className="btn btn-suave w-full"
        >
          Ver más ({clientesFiltrados.length - visibles} restantes)
        </button>
      )}

      {/* FICHA DEL CLIENTE */}
      <PanelDeslizable
        abierto={Boolean(ficha)}
        alCerrar={() => setFicha(null)}
        titulo={ficha ? ficha.cliente.nombre : ''}
        subtitulo={
          ficha
            ? `Compró ${formatearMoneda(ficha.resumen.totalComprado)} · Debe ${formatearMoneda(
                ficha.resumen.deudaPendiente
              )}`
            : ''
        }
        anchoMaximo="max-w-xl"
      >
        {ficha && (
          <div className="space-y-5">
            <form onSubmit={guardarContacto} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta">DNI o CUIT</label>
                  <input
                    type="text"
                    value={formContacto.dniCuit}
                    onChange={(e) => cambiarCampo('dniCuit', e.target.value)}
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta">Teléfono</label>
                  <input
                    type="text"
                    value={formContacto.telefono}
                    onChange={(e) => cambiarCampo('telefono', e.target.value)}
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta">Edad</label>
                  <input
                    type="number"
                    min="16"
                    max="99"
                    value={formContacto.edad}
                    onChange={(e) => cambiarCampo('edad', e.target.value)}
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta">Zona o localidad</label>
                  <input
                    type="text"
                    list="zonas-directorio"
                    value={formContacto.zona}
                    onChange={(e) => cambiarCampo('zona', e.target.value)}
                    className="campo"
                  />
                  <datalist id="zonas-directorio">
                    {zonas.map((z) => (
                      <option key={z} value={z} />
                    ))}
                  </datalist>
                </div>
              </div>

              <button type="submit" className="btn btn-suave w-full">
                Guardar cambios
              </button>
            </form>

            <div>
              <div className="text-sm font-medium text-suave mb-2">
                Historial de comprobantes ({ficha.movimientos.length})
              </div>

              {ficha.movimientos.length === 0 ? (
                <div className="text-sm text-suave">
                  Todavía no tiene comprobantes.
                </div>
              ) : (
                <div className="tarjeta divide-y divide-linea overflow-hidden">
                  {ficha.movimientos.map((mov) => (
                    <div
                      key={mov.id}
                      className="p-3.5 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="text-texto">
                          {mov.tipoComprobante} {mov.numero}
                        </div>
                        <div className="text-suave truncate">
                          {mov.detalleEquipo} · {mov.fecha}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div
                          className={`font-semibold ${
                            mov.totalNetoCobrar < 0 ? 'text-negativo' : 'text-texto'
                          }`}
                        >
                          {formatearMoneda(mov.totalNetoCobrar)}
                        </div>
                        <div className="text-suave">{mov.medioPago}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </PanelDeslizable>
    </div>
  );
};
