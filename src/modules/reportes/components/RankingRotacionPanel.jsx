/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/RankingRotacionPanel.jsx
 * DESCRIPCIÓN: Ranking de artículos por rotación. Se elige si ver los que más
 * se venden o los que más tiempo quedan parados, y cuántos mostrar (10, 20
 * o 50).
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';

const LIMITES = [
  { id: 10, etiqueta: '10' },
  { id: 20, etiqueta: '20' },
  { id: 50, etiqueta: '50' }
];

export const RankingRotacionPanel = ({ rankingRotacionBase }) => {
  const [criterio, setCriterio] = useState('MAYOR'); // 'MAYOR' | 'MENOR'
  const [limite, setLimite] = useState(10);

  const rankingOrdenado = useMemo(() => {
    const copia = [...rankingRotacionBase];
    copia.sort((a, b) => {
      if (criterio === 'MAYOR') {
        // Más vendidos primero; si empatan, mayor tasa de rotación y menos días en stock
        if (b.vendidos !== a.vendidos) return b.vendidos - a.vendidos;
        if (b.tasaRotacionPct !== a.tasaRotacionPct)
          return b.tasaRotacionPct - a.tasaRotacionPct;
        return a.diasPromedio - b.diasPromedio;
      }
      // Menos vendidos primero; si empatan, los que más días llevan parados
      if (a.vendidos !== b.vendidos) return a.vendidos - b.vendidos;
      return b.diasPromedio - a.diasPromedio;
    });

    return copia.slice(0, limite);
  }, [rankingRotacionBase, criterio, limite]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={criterio}
          onChange={(e) => setCriterio(e.target.value)}
          aria-label="Criterio del ranking"
          className="campo w-auto"
        >
          <option value="MAYOR">Los que más rotan</option>
          <option value="MENOR">Los que menos rotan</option>
        </select>

        <div className="flex items-center gap-2">
          <span className="text-sm text-suave">Mostrar</span>
          <Segmentado opciones={LIMITES} valor={limite} alCambiar={setLimite} />
        </div>
      </div>

      {rankingOrdenado.length === 0 ? (
        <div className="tarjeta p-6 text-center text-sm text-suave">
          Todavía no hay artículos para armar el ranking.
        </div>
      ) : (
        <div className="tarjeta divide-y divide-linea overflow-hidden">
          {rankingOrdenado.map((item, idx) => (
            <div key={item.modelo} className="p-4 flex items-center gap-3">
              <span className="w-6 text-sm text-suave shrink-0">{idx + 1}</span>

              <div className="min-w-0 flex-1">
                <div className="font-medium text-texto truncate">{item.modelo}</div>
                <div className="text-sm text-suave">
                  Vendidos {item.vendidos} de {item.ingresados} · En stock{' '}
                  {item.enStock} · {item.diasPromedio} días promedio
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-semibold text-texto">
                  {formatearMoneda(item.gananciaAcumulada)}
                </div>
                <div className="text-sm text-suave">ganancia</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
