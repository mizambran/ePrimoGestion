/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/EstadoResultadosCard.jsx
 * DESCRIPCIÓN: Componente visual del Estado de Resultados (EERR).
 * Muestra ingresos netos, costo de mercadería vendida (compra + taller),
 * utilidad bruta, gastos operativos agrupados por cuenta contable y
 * resultado neto final del período seleccionado.
 * ============================================================================
 */

import { formatearMoneda } from '../../shared/services/baseDatosLocalService';

export const EstadoResultadosCard = ({ eerr }) => {
  const esPositivo = eerr.resultadoNeto >= 0;

  return (
    <div className="bg-[#140e22] border border-white/10 rounded-2xl overflow-hidden">
      <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#f4f4f6]">
            Estado de Resultados (EERR)
          </h2>
          <p className="text-[11px] text-[#8e89a3]">
            Devengado s/ ventas netas, CMV real (compra + taller) y gastos operativos
          </p>
        </div>

        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            esPositivo
              ? 'bg-[#34d399]/15 text-[#34d399]'
              : 'bg-rose-500/15 text-rose-400'
          }`}
        >
          Margen Neto: {eerr.margenNetoPct}%
        </span>
      </div>

      <div className="divide-y divide-white/10 text-xs">
        {/* Ingresos */}
        <div className="px-4 py-3 flex justify-between items-center">
          <span className="text-[#8e89a3]">(+) Ventas Brutas Facturadas</span>
          <span className="font-semibold text-[#f4f4f6]">
            {formatearMoneda(eerr.ingresosBrutos)}
          </span>
        </div>

        {eerr.devolucionesNc > 0 && (
          <div className="px-4 py-2.5 flex justify-between items-center bg-[#1c1430]/30">
            <span className="text-[#8e89a3]">(-) Notas de Crédito / Devoluciones</span>
            <span className="font-semibold text-rose-400">
              - {formatearMoneda(eerr.devolucionesNc)}
            </span>
          </div>
        )}

        <div className="px-4 py-3 flex justify-between items-center bg-[#1c1430]/60 font-bold">
          <span className="text-[#f4f4f6]">(=) Ventas Netas</span>
          <span className="text-[#f4f4f6]">
            {formatearMoneda(eerr.ventasNetas)}
          </span>
        </div>

        {/* CMV */}
        <div className="px-4 py-3 flex justify-between items-center">
          <span className="text-[#8e89a3]">
            (-) Costo de Mercadería Vendida (CMV + Taller)
          </span>
          <span className="font-semibold text-amber-400">
            - {formatearMoneda(eerr.cmvTotal)}
          </span>
        </div>

        {/* Utilidad Bruta */}
        <div className="px-4 py-3.5 flex justify-between items-center bg-[#1c1430]/60">
          <div>
            <span className="font-bold text-[#f4f4f6]">(=) Utilidad Bruta</span>
            <span className="ml-2 text-[11px] text-[#8b5cf6] font-semibold">
              ({eerr.margenBrutoPct}% s/ ventas)
            </span>
          </div>
          <span className="text-sm font-extrabold text-[#34d399]">
            {formatearMoneda(eerr.utilidadBruta)}
          </span>
        </div>

        {/* Desglose de Gastos Operativos / Estructura */}
        <div className="px-4 py-3 space-y-2">
          <div className="flex justify-between items-center font-semibold text-[#8e89a3]">
            <span>(-) Gastos Operativos y de Estructura</span>
            <span className="text-rose-400">
              - {formatearMoneda(eerr.totalGastosOperativos)}
            </span>
          </div>

          {eerr.desgloseGastos.length === 0 ? (
            <div className="text-[11px] text-[#8e89a3] pl-3">
              Sin gastos generales imputados en el período.
            </div>
          ) : (
            <div className="space-y-1.5 pl-3 border-l-2 border-white/10">
              {eerr.desgloseGastos.map((cta) => (
                <div
                  key={cta.codigo}
                  className="flex justify-between text-[11px] text-[#8e89a3]"
                >
                  <span>
                    {cta.codigo} · {cta.nombre}
                  </span>
                  <span className="text-[#f4f4f6]">
                    {formatearMoneda(cta.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Resultado Neto */}
        <div className="px-4 py-4 flex justify-between items-center bg-[#0c0814]">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#f4f4f6]">
            (=) Resultado Neto Final
          </span>
          <span
            className={`text-lg sm:text-xl font-extrabold ${
              esPositivo ? 'text-[#34d399]' : 'text-rose-400'
            }`}
          >
            {formatearMoneda(eerr.resultadoNeto)}
          </span>
        </div>
      </div>
    </div>
  );
};