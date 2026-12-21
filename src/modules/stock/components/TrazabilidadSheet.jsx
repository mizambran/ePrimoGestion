/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/TrazabilidadSheet.jsx
 * DESCRIPCIÓN: Ficha de un equipo. Muestra su historia completa por IMEI
 * (de quién vino, cuánto costó, gastos de taller, a quién y cuándo se vendió)
 * y, si todavía no se vendió, las acciones de agregar un gasto o editarlo.
 * ============================================================================
 */

import { Wrench, Pencil } from 'lucide-react';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { obtenerTrazabilidadEquipo } from '../services/stockService';

const Paso = ({ titulo, detalle, importe, claseImporte = 'text-texto' }) => (
  <div className="p-4 flex items-start justify-between gap-3">
    <div>
      <div className="font-medium text-texto">{titulo}</div>
      {detalle && <div className="text-sm text-suave mt-0.5">{detalle}</div>}
    </div>
    {importe && (
      <span className={`font-semibold whitespace-nowrap ${claseImporte}`}>
        {importe}
      </span>
    )}
  </div>
);

export const TrazabilidadSheet = ({
  abierto,
  alCerrar,
  articuloId,
  alAgregarGasto,
  alEditar
}) => {
  const traza = articuloId ? obtenerTrazabilidadEquipo(articuloId) : null;
  const sePuedeModificar = traza && traza.equipo.estado !== 'Vendido';

  return (
    <PanelDeslizable
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={traza ? traza.equipo.modelo : 'Equipo'}
      subtitulo={
        traza ? `IMEI ${traza.equipo.imei} · Código ${traza.equipo.codigo}` : ''
      }
      anchoMaximo="max-w-xl"
    >
      {!traza ? (
        <p className="text-sm text-suave">No se encontró el equipo seleccionado.</p>
      ) : (
        <div className="space-y-4">
          {/* Resumen */}
          <div className="grid grid-cols-2 gap-3">
            <div className="tarjeta p-4">
              <div className="text-sm text-suave">Tiempo en ciclo</div>
              <div className="text-xl font-semibold text-texto mt-1">
                {traza.diasEnCiclo} días
              </div>
            </div>

            <div className="tarjeta p-4">
              <div className="text-sm text-suave">
                {traza.ventaEquipo ? 'Ganancia real' : 'Ganancia proyectada'}
              </div>
              <div
                className={`text-xl font-semibold mt-1 ${
                  traza.gananciaNeta >= 0 ? 'text-positivo' : 'text-negativo'
                }`}
              >
                {formatearMoneda(traza.gananciaNeta)}
              </div>
            </div>
          </div>

          {/* Historia del equipo */}
          <div className="tarjeta divide-y divide-linea overflow-hidden">
            <Paso
              titulo={`Ingreso · ${traza.equipo.origen}`}
              detalle={`${traza.equipo.origenDetalle} · ${traza.equipo.fechaIngreso}`}
              importe={`- ${formatearMoneda(traza.equipo.costoCompra)}`}
            />

            {traza.gastosEquipo.map((g) => (
              <Paso
                key={g.id}
                titulo={g.concepto}
                detalle={g.fecha}
                importe={`- ${formatearMoneda(g.monto)}`}
              />
            ))}

            {traza.ventaEquipo ? (
              <Paso
                titulo={`Vendido · ${traza.ventaEquipo.tipoComprobante} ${traza.ventaEquipo.numero}`}
                detalle={`${traza.clienteComprador?.nombre || 'Consumidor Final'} · ${
                  traza.ventaEquipo.fecha
                } · ${traza.ventaEquipo.medioPago}`}
                importe={`+ ${formatearMoneda(traza.ventaEquipo.precioBase)}`}
                claseImporte="text-positivo"
              />
            ) : (
              <Paso
                titulo={`Estado actual: ${traza.equipo.estado}`}
                detalle={`Precio de lista ${formatearMoneda(traza.equipo.precioVenta)}`}
              />
            )}
          </div>

          {/* Acciones (solo si el equipo no se vendió) */}
          {sePuedeModificar && (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => alAgregarGasto(traza.equipo.id)}
                className="btn btn-suave"
              >
                <Wrench className="size-4" />
                <span>Agregar gasto</span>
              </button>

              <button
                type="button"
                onClick={() => alEditar(traza.equipo)}
                className="btn btn-suave"
              >
                <Pencil className="size-4" />
                <span>Editar</span>
              </button>
            </div>
          )}
        </div>
      )}
    </PanelDeslizable>
  );
};
