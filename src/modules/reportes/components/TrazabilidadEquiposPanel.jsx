/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/TrazabilidadEquiposPanel.jsx
 * DESCRIPCIÓN: Lista de equipos con su ganancia. Al tocar uno se despliega la
 * trazabilidad completa por IMEI: ingreso, costo, gastos de taller, venta y
 * ganancia.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';

const FILTROS = [
  { id: 'TODOS', etiqueta: 'Todos' },
  { id: 'VENDIDOS', etiqueta: 'Vendidos' },
  { id: 'STOCK', etiqueta: 'En stock' }
];

const PASO = 15;

const colorEstado = (equipo) => {
  if (equipo.vendido) return 'text-positivo';
  if (equipo.estado === 'En Taller') return 'text-alerta';
  return 'text-suave';
};

const Dato = ({ etiqueta, valor }) => (
  <div className="flex justify-between gap-3 text-sm">
    <span className="text-suave">{etiqueta}</span>
    <span className="text-texto text-right">{valor}</span>
  </div>
);

export const TrazabilidadEquiposPanel = ({ trazabilidadEquipos }) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('TODOS');
  const [abiertoId, setAbiertoId] = useState(null);
  const [visibles, setVisibles] = useState(PASO);

  // Resumen de lo que hay hoy en stock (disponible + en taller)
  const resumenStock = useMemo(() => {
    const activos = trazabilidadEquipos.filter((t) => !t.vendido);
    return {
      cantidad: activos.length,
      costo: activos.reduce((acum, t) => acum + t.costoTotalReal, 0),
      venta: activos.reduce((acum, t) => acum + t.precioVenta, 0)
    };
  }, [trazabilidadEquipos]);

  const listaFiltrada = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return trazabilidadEquipos.filter((item) => {
      if (filtro === 'VENDIDOS' && !item.vendido) return false;
      if (filtro === 'STOCK' && item.vendido) return false;

      return (
        !q ||
        item.modelo.toLowerCase().includes(q) ||
        item.imei.toLowerCase().includes(q) ||
        (item.clienteNombre && item.clienteNombre.toLowerCase().includes(q)) ||
        (item.origenDetalle && item.origenDetalle.toLowerCase().includes(q))
      );
    });
  }, [trazabilidadEquipos, busqueda, filtro]);

  const cambiarFiltro = (nuevo) => {
    setFiltro(nuevo);
    setVisibles(PASO);
  };

  const cambiarBusqueda = (texto) => {
    setBusqueda(texto);
    setVisibles(PASO);
  };

  return (
    <div className="space-y-4">
      {/* Stock actual en una línea */}
      <div className="tarjeta p-4">
        <div className="text-sm text-suave">
          En stock hoy: {resumenStock.cantidad} equipos
        </div>
        <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-base">
          <span className="text-texto">
            <span className="text-suave text-sm">Costo </span>
            {formatearMoneda(resumenStock.costo)}
          </span>
          <span className="text-texto">
            <span className="text-suave text-sm">Venta estimada </span>
            {formatearMoneda(resumenStock.venta)}
          </span>
        </div>
      </div>

      <div className="relative">
        <Search className="size-4 text-suave absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => cambiarBusqueda(e.target.value)}
          placeholder="Buscar por modelo, IMEI, cliente o proveedor"
          className="campo pl-10"
        />
      </div>

      <Segmentado opciones={FILTROS} valor={filtro} alCambiar={cambiarFiltro} />

      {listaFiltrada.length === 0 ? (
        <div className="tarjeta p-6 text-center text-sm text-suave">
          No hay equipos que coincidan. Probá con otro IMEI o modelo.
        </div>
      ) : (
        <div className="tarjeta divide-y divide-linea overflow-hidden">
          {listaFiltrada.slice(0, visibles).map((eq) => {
            const abierto = abiertoId === eq.id;
            return (
              <div key={eq.id}>
                <button
                  type="button"
                  onClick={() => setAbiertoId(abierto ? null : eq.id)}
                  aria-expanded={abierto}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-texto truncate">{eq.modelo}</div>
                    <div className="text-sm text-suave truncate">
                      <span className={colorEstado(eq)}>{eq.estado}</span>
                      {' · '}IMEI {eq.imei}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div
                        className={`font-semibold ${
                          eq.gananciaNeta >= 0 ? 'text-positivo' : 'text-negativo'
                        }`}
                      >
                        {formatearMoneda(eq.gananciaNeta)}
                      </div>
                      <div className="text-sm text-suave">
                        {eq.vendido ? 'Ganancia' : 'Proyectada'} · {eq.margenPorcentaje}%
                      </div>
                    </div>
                    <ChevronDown
                      className={`size-4 text-suave transition-transform ${
                        abierto ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {abierto && (
                  <div className="px-4 pb-4 space-y-2">
                    <Dato
                      etiqueta="Ingreso"
                      valor={`${eq.fechaIngreso} · ${eq.origenDetalle}`}
                    />
                    <Dato
                      etiqueta="Costo de compra"
                      valor={formatearMoneda(eq.costoCompra)}
                    />
                    <Dato
                      etiqueta="Gastos de taller"
                      valor={formatearMoneda(eq.gastosTaller)}
                    />
                    <Dato
                      etiqueta="Costo total"
                      valor={formatearMoneda(eq.costoTotalReal)}
                    />
                    <Dato
                      etiqueta={eq.vendido ? 'Vendido' : 'Precio de lista'}
                      valor={
                        eq.vendido
                          ? `${eq.fechaVenta} · ${eq.clienteNombre} · ${formatearMoneda(
                              eq.precioVenta
                            )}`
                          : formatearMoneda(eq.precioVenta)
                      }
                    />
                    <Dato etiqueta="Tiempo en ciclo" valor={`${eq.diasEnStock} días`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {listaFiltrada.length > visibles && (
        <button
          type="button"
          onClick={() => setVisibles((n) => n + PASO)}
          className="btn btn-suave w-full"
        >
          Ver más ({listaFiltrada.length - visibles} restantes)
        </button>
      )}
    </div>
  );
};
