/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/EstadoResultadosCard.jsx
 * DESCRIPCIÓN: Estado de Resultados en lenguaje simple: ventas, costo de los
 * equipos vendidos (compra + taller), gastos del negocio y ganancia neta.
 * El detalle de gastos se despliega al tocarlo.
 * ============================================================================
 */

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

const Fila = ({ etiqueta, valor, nota, fuerte = false, resta = false }) => (
  <div
    className={`px-4 py-3 flex justify-between items-baseline gap-3 ${
      fuerte ? 'bg-campo' : ''
    }`}
  >
    <div>
      <span className={fuerte ? 'font-semibold text-texto' : 'text-suave'}>
        {etiqueta}
      </span>
      {nota && <span className="ml-2 text-sm text-suave">{nota}</span>}
    </div>
    <span className={fuerte ? 'font-semibold text-texto' : 'text-texto'}>
      {resta ? '- ' : ''}
      {formatearMoneda(valor)}
    </span>
  </div>
);

export const EstadoResultadosCard = ({ eerr }) => {
  const [verGastos, setVerGastos] = useState(false);
  const positivo = eerr.resultadoNeto >= 0;

  return (
    <div className="tarjeta overflow-hidden">
      <div className="divide-y divide-linea text-base">
        <Fila etiqueta="Ventas facturadas" valor={eerr.ingresosBrutos} />

        {eerr.devolucionesNc > 0 && (
          <Fila
            etiqueta="Notas de crédito y devoluciones"
            valor={eerr.devolucionesNc}
            resta
          />
        )}

        <Fila etiqueta="Ventas netas" valor={eerr.ventasNetas} fuerte />

        <Fila
          etiqueta="Costo de los equipos vendidos"
          nota="compra + taller"
          valor={eerr.cmvTotal}
          resta
        />

        <Fila
          etiqueta="Ganancia bruta"
          nota={`${eerr.margenBrutoPct}% de las ventas`}
          valor={eerr.utilidadBruta}
          fuerte
        />

        {/* Gastos del negocio: se despliegan al tocar */}
        <div>
          <button
            type="button"
            onClick={() => setVerGastos((v) => !v)}
            aria-expanded={verGastos}
            className="w-full px-4 py-3 flex justify-between items-center gap-3 hover:bg-campo transition cursor-pointer text-left"
          >
            <span className="flex items-center gap-1.5 text-suave">
              Gastos del negocio
              <ChevronDown
                className={`size-4 transition-transform ${
                  verGastos ? 'rotate-180' : ''
                }`}
              />
            </span>
            <span className="text-texto">
              - {formatearMoneda(eerr.totalGastosOperativos)}
            </span>
          </button>

          {verGastos && (
            <div className="px-4 pb-3 space-y-2">
              {eerr.desgloseGastos.length === 0 ? (
                <div className="text-sm text-suave">
                  No hay gastos cargados en este período. Podés cargarlos desde el
                  botón +.
                </div>
              ) : (
                eerr.desgloseGastos.map((cuenta) => (
                  <div
                    key={cuenta.codigo}
                    className="flex justify-between text-sm pl-3 border-l-2 border-linea"
                  >
                    <span className="text-suave">{cuenta.nombre}</span>
                    <span className="text-texto">
                      {formatearMoneda(cuenta.total)}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Resultado final */}
        <div className="px-4 py-4 flex justify-between items-baseline gap-3 bg-campo">
          <div>
            <span className="font-semibold text-texto">Ganancia neta</span>
            <span className="ml-2 text-sm text-suave">
              {eerr.margenNetoPct}% de las ventas
            </span>
          </div>
          <span
            className={`text-xl font-semibold ${
              positivo ? 'text-positivo' : 'text-negativo'
            }`}
          >
            {formatearMoneda(eerr.resultadoNeto)}
          </span>
        </div>
      </div>
    </div>
  );
};
