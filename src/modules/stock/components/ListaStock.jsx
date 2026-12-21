/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/ListaStock.jsx
 * DESCRIPCIÓN: Lista de equipos con buscador y filtros por estado. Cada fila
 * muestra lo esencial (modelo, IMEI, estado, precio y margen). Al tocarla se
 * abre la ficha del equipo con el detalle y las acciones.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';

const PASO = 20;

const colorEstado = (estado) => {
  if (estado === 'Disponible') return 'text-marca';
  if (estado === 'En Taller') return 'text-alerta';
  return 'text-suave';
};

export const ListaStock = ({ articulos, alAbrirEquipo }) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Disponible');
  const [visibles, setVisibles] = useState(PASO);

  // Cantidades para mostrar en cada filtro
  const conteos = useMemo(
    () => ({
      Disponible: articulos.filter((a) => a.estado === 'Disponible').length,
      'En Taller': articulos.filter((a) => a.estado === 'En Taller').length,
      PERMUTAS: articulos.filter((a) => a.origen === 'Permuta Cliente').length,
      Vendido: articulos.filter((a) => a.estado === 'Vendido').length,
      TODOS: articulos.length
    }),
    [articulos]
  );

  const filtros = [
    { id: 'Disponible', etiqueta: `Disponibles (${conteos.Disponible})` },
    { id: 'En Taller', etiqueta: `En taller (${conteos['En Taller']})` },
    { id: 'PERMUTAS', etiqueta: `Permutas (${conteos.PERMUTAS})` },
    { id: 'Vendido', etiqueta: `Vendidos (${conteos.Vendido})` },
    { id: 'TODOS', etiqueta: `Todos (${conteos.TODOS})` }
  ];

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

  const cambiarFiltro = (nuevo) => {
    setFiltroEstado(nuevo);
    setVisibles(PASO);
  };

  const cambiarBusqueda = (texto) => {
    setBusqueda(texto);
    setVisibles(PASO);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="size-4 text-suave absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => cambiarBusqueda(e.target.value)}
          placeholder="Buscar por modelo, IMEI, marca o código"
          className="campo pl-10"
        />
      </div>

      <Segmentado opciones={filtros} valor={filtroEstado} alCambiar={cambiarFiltro} />

      {articulos.length === 0 ? (
        <div className="tarjeta p-8 text-center text-sm text-suave">
          Todavía no hay equipos cargados. Tocá el botón + para cargar el primero.
        </div>
      ) : articulosFiltrados.length === 0 ? (
        <div className="tarjeta p-8 text-center text-sm text-suave">
          No hay equipos con esos filtros. Probá con otra búsqueda o con la opción
          &quot;Todos&quot;.
        </div>
      ) : (
        <div className="tarjeta divide-y divide-linea overflow-hidden">
          {articulosFiltrados.slice(0, visibles).map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => alAbrirEquipo(art.id)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
            >
              <div className="min-w-0">
                <div className="font-medium text-texto truncate">{art.modelo}</div>
                <div className="text-sm text-suave truncate">
                  <span className={colorEstado(art.estado)}>{art.estado}</span>
                  {art.origen === 'Permuta Cliente' && ' · Permuta'}
                  {' · '}IMEI {art.imei}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="text-right">
                  <div className="font-semibold text-texto">
                    {formatearMoneda(art.precioReferencia)}
                  </div>
                  <div
                    className={`text-sm ${
                      art.margenNeto >= 0 ? 'text-positivo' : 'text-negativo'
                    }`}
                  >
                    Margen {formatearMoneda(art.margenNeto)}
                  </div>
                </div>
                <ChevronRight className="size-4 text-suave" />
              </div>
            </button>
          ))}
        </div>
      )}

      {articulosFiltrados.length > visibles && (
        <button
          type="button"
          onClick={() => setVisibles((n) => n + PASO)}
          className="btn btn-suave w-full"
        >
          Ver más ({articulosFiltrados.length - visibles} restantes)
        </button>
      )}
    </div>
  );
};
