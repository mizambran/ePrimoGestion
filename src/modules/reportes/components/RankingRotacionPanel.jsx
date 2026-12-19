/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/RankingRotacionPanel.jsx
 * DESCRIPCIÓN: Ranking de artículos por rotación comercial.
 * Incluye selector de criterio ("Mayor rotación" vs "Menor rotación") y
 * selector de cantidad a mostrar (10, 20 o 50 artículos).
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

export const RankingRotacionPanel = ({ rankingRotacionBase }) => {
  const [criterio, setCriterio] = useState('MAYOR'); // 'MAYOR' | 'MENOR'
  const [limite, setLimite] = useState(10); // 10 | 20 | 50

  const rankingOrdenado = useMemo(() => {
    const copia = [...rankingRotacionBase];
    copia.sort((a, b) => {
      if (criterio === 'MAYOR') {
        // Prioriza mayor cantidad vendida, luego mayor tasa de rotación y menor días en stock
        if (b.vendidos !== a.vendidos) return b.vendidos - a.vendidos;
        if (b.tasaRotacionPct !== a.tasaRotacionPct)
          return b.tasaRotacionPct - a.tasaRotacionPct;
        return a.diasPromedio - b.diasPromedio;
      } else {
        // Prioriza menor cantidad vendida y mayor cantidad de días inmovilizado
        if (a.vendidos !== b.vendidos) return a.vendidos - b.vendidos;
        return b.diasPromedio - a.diasPromedio;
      }
    });

    return copia.slice(0, limite);
  }, [rankingRotacionBase, criterio, limite]);

  return (
    <div className="space-y-4">
      {/* Controles de criterio (Mayor / Menor rotación) y límite (10 / 20 / 50) */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-[#8b5cf6]" />
          <select
            value={criterio}
            onChange={(e) => setCriterio(e.target.value)}
            className="bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
          >
            <option value="MAYOR">Mayor rotación (Más vendidos)</option>
            <option value="MENOR">Menor rotación (Más inmovilizados)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8e89a3]">Mostrar Top:</span>
          {[10, 20, 50].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setLimite(num)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                limite === num
                  ? 'bg-[#8b5cf6] text-white'
                  : 'bg-[#1c1430] text-[#8e89a3] hover:text-white'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* Listado del Ranking */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
        {rankingOrdenado.map((item, idx) => (
          <div
            key={item.modelo}
            className="p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#1c1430] border border-white/10 flex items-center justify-center text-xs font-extrabold text-[#8b5cf6] shrink-0">
                #{idx + 1}
              </div>

              <div>
                <div className="text-sm font-bold text-[#f4f4f6]">
                  {item.modelo}
                </div>
                <div className="text-xs text-[#8e89a3]">
                  Vendidos: <strong className="text-[#f4f4f6]">{item.vendidos}</strong>{' '}
                  de {item.ingresados} ({item.tasaRotacionPct}%) · En stock:{' '}
                  <strong className="text-amber-400">{item.enStock}</strong>
                </div>
                <div className="text-[11px] text-[#8e89a3] mt-0.5">
                  Tiempo promedio en ciclo: <strong>{item.diasPromedio} días</strong>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] text-[#8e89a3]">Ganancia Gen.</div>
              <div className="text-sm font-extrabold text-[#34d399]">
                {formatearMoneda(item.gananciaAcumulada)}
              </div>
              <div className="text-[11px] text-[#8e89a3]">
                Fact: {formatearMoneda(item.facturacion)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};