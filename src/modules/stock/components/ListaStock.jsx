/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/ListaStock.jsx
 * DESCRIPCIÓN: Lista interactiva de stock y dispositivos. Incluye buscador en
 * tiempo real (modelo, IMEI, código), filtros rápidos por estado y acciones
 * directas para ver trazabilidad, sumar gasto de taller o editar unidad.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import {
  Search,
  History,
  Wrench,
  Pencil,
  Smartphone,
  ArrowLeftRight
} from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

const FILTROS_ESTADO = [
  { id: 'TODOS', etiqueta: 'Todos' },
  { id: 'Disponible', etiqueta: 'Disponibles' },
  { id: 'En Taller', etiqueta: 'En Taller' },
  { id: 'PERMUTAS', etiqueta: 'Permutas' },
  { id: 'Vendido', etiqueta: 'Vendidos' }
];

export const ListaStock = ({
  articulos,
  alVerTrazabilidad,
  alAgregarGasto,
  alEditarEquipo
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('TODOS');

  // Filtra los artículos según texto ingresado y estado seleccionado
  const articulosFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim();

    return articulos.filter((art) => {
      const coincideTexto =
        !q ||
        art.modelo.toLowerCase().includes(q) ||
        art.imei.toLowerCase().includes(q) ||
        (art.codigo && art.codigo.toLowerCase().includes(q)) ||
        (art.marca && art.marca.toLowerCase().includes(q));

      if (!coincideTexto) return false;

      if (filtroEstado === 'TODOS') return true;
      if (filtroEstado === 'PERMUTAS') return art.origen === 'Permuta Cliente';
      return art.estado === filtroEstado;
    });
  }, [articulos, busqueda, filtroEstado]);

  // Devuelve clases de color según el estado del dispositivo
  const obtenerEstiloEstado = (estado) => {
    switch (estado) {
      case 'Disponible':
        return 'bg-[#8b5cf6]/15 text-[#8b5cf6]';
      case 'En Taller':
        return 'bg-amber-400/15 text-amber-400';
      case 'Vendido':
        return 'bg-[#34d399]/15 text-[#34d399]';
      default:
        return 'bg-white/10 text-[#8e89a3]';
    }
  };

  return (
    <div className="space-y-4">
      {/* Buscador por modelo, marca, código o IMEI */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#8e89a3] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por modelo, IMEI, marca o código..."
          className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl pl-10 pr-4 py-3 text-sm text-[#f4f4f6] placeholder-[#8e89a3] outline-none transition"
        />
      </div>

      {/* Píldoras de filtro rápido */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTROS_ESTADO.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltroEstado(f.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              filtroEstado === f.id
                ? 'bg-[#8b5cf6] text-white'
                : 'bg-[#140e22] text-[#8e89a3] border border-white/10 hover:text-white'
            }`}
          >
            {f.etiqueta}
          </button>
        ))}
      </div>

      {/* Contador de resultados */}
      <div className="text-xs text-[#8e89a3]">
        Mostrando <strong className="text-[#f4f4f6]">{articulosFiltrados.length}</strong> unidades
      </div>

      {/* Listado de tarjetas */}
      <div className="bg-[#140e22] rounded-2xl border border-white/10 divide-y divide-white/10 overflow-hidden">
        {articulosFiltrados.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8e89a3]">
            No se encontraron dispositivos con los filtros aplicados.
          </div>
        ) : (
          articulosFiltrados.map((art) => (
            <div key={art.id} className="p-4 space-y-3 hover:bg-[#1c1430]/40 transition">
              {/* Fila superior: Modelo, IMEI, Origen y Estado */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Smartphone className="w-4 h-4 text-[#8b5cf6] shrink-0" />
                    <span className="text-sm font-bold text-[#f4f4f6]">
                      {art.modelo}
                    </span>
                    {art.origen === 'Permuta Cliente' && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 font-semibold">
                        <ArrowLeftRight className="w-2.5 h-2.5" />
                        Permuta
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-[#8e89a3] font-mono">
                    IMEI: {art.imei} · Cód: {art.codigo}
                  </div>
                  <div className="text-[11px] text-[#8e89a3]">
                    Ingreso: {art.fechaIngreso} · {art.origenDetalle}
                  </div>
                </div>

                <span
                  className={`text-[11px] px-2.5 py-1 rounded-full font-semibold shrink-0 ${obtenerEstiloEstado(
                    art.estado
                  )}`}
                >
                  {art.estado}
                </span>
              </div>

              {/* Fila intermedia: Desglose financiero unitario */}
              <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/10 text-xs">
                <div>
                  <span className="text-[#8e89a3] block text-[11px]">
                    Costo Total {art.gastosAcumulados > 0 ? '(+Taller)' : ''}
                  </span>
                  <strong className="text-[#f4f4f6]">
                    {formatearMoneda(art.costoTotal)}
                  </strong>
                </div>

                <div>
                  <span className="text-[#8e89a3] block text-[11px]">
                    {art.estado === 'Vendido' ? 'Vendido en' : 'Precio Venta'}
                  </span>
                  <strong className="text-[#f4f4f6]">
                    {formatearMoneda(art.precioReferencia)}
                  </strong>
                </div>

                <div className="text-right">
                  <span className="text-[#8e89a3] block text-[11px]">
                    Margen Neto
                  </span>
                  <strong
                    className={
                      art.margenNeto >= 0 ? 'text-[#34d399]' : 'text-rose-400'
                    }
                  >
                    {formatearMoneda(art.margenNeto)}
                  </strong>
                </div>
              </div>

              {/* Fila inferior: Botones de acción */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => alVerTrazabilidad(art.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1c1430] hover:bg-[#271d42] border border-white/10 text-xs font-medium text-[#f4f4f6] transition cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 text-[#8b5cf6]" />
                  <span>Trazabilidad</span>
                </button>

                {art.estado !== 'Vendido' && (
                  <>
                    <button
                      type="button"
                      onClick={() => alAgregarGasto(art.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1c1430] hover:bg-[#271d42] border border-white/10 text-xs font-medium text-amber-400 transition cursor-pointer"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>+ Gasto</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => alEditarEquipo(art)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1c1430] hover:bg-[#271d42] border border-white/10 text-xs font-medium text-[#8e89a3] hover:text-white transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};