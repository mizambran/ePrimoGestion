/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/PanelDeslizable.jsx
 * DESCRIPCIÓN: Modal deslizable (Bottom Sheet en móvil / Modal centrado en PC).
 * Se reutiliza en Stock, Compras, Ventas y Clientes para mantener una UI limpia.
 * ============================================================================
 */

import { useEffect } from 'react';
import { X } from 'lucide-react';

export const PanelDeslizable = ({
  abierto,
  alCerrar,
  titulo,
  subtitulo,
  children,
  anchoMaximo = 'max-w-2xl'
}) => {
  // Permite cerrar el panel presionando la tecla Escape
  useEffect(() => {
    const manejarTecla = (e) => {
      if (e.key === 'Escape' && abierto) {
        alCerrar();
      }
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [abierto, alCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="no-print fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn"
      onClick={(e) => {
        // Cierra si se hace clic fuera de la tarjeta
        if (e.target === e.currentTarget) alCerrar();
      }}
    >
      <div
        className={`bg-[#120c1f] border border-white/10 w-full ${anchoMaximo} max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl`}
      >
        {/* Indicador visual táctil en móviles */}
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3 sm:hidden" />

        {/* Cabecera del panel */}
        <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-white/10">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#f4f4f6]">
              {titulo}
            </h3>
            {subtitulo && (
              <p className="text-xs text-[#8e89a3] mt-0.5">{subtitulo}</p>
            )}
          </div>

          <button
            type="button"
            onClick={alCerrar}
            className="p-1.5 rounded-lg bg-[#1c1430] text-[#8e89a3] hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido con scroll interno */}
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};