/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/PanelDeslizable.jsx
 * DESCRIPCIÓN: Modal deslizable (panel inferior en móvil / modal centrado en
 * PC). Se reutiliza en todos los módulos para mantener las pantallas limpias:
 * la lista queda a la vista y los formularios se abren acá.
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
  // Cierra con la tecla Escape
  useEffect(() => {
    const manejarTecla = (e) => {
      if (e.key === 'Escape' && abierto) alCerrar();
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [abierto, alCerrar]);

  // Evita que la pantalla de fondo se mueva mientras el panel está abierto
  useEffect(() => {
    if (!abierto) return undefined;
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflowPrevio;
    };
  }, [abierto]);

  if (!abierto) return null;

  return (
    <div
      className="no-print fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) alCerrar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={`bg-tarjeta border border-linea w-full ${anchoMaximo} max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl animate-subir`}
      >
        {/* Indicador táctil en móviles */}
        <div className="w-10 h-1 bg-linea rounded-full mx-auto mt-3 sm:hidden" />

        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-linea">
          <div>
            <h3 className="text-lg font-semibold text-texto">{titulo}</h3>
            {subtitulo && <p className="text-sm text-suave mt-0.5">{subtitulo}</p>}
          </div>

          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar"
            className="size-8 shrink-0 rounded-lg flex items-center justify-center text-suave hover:text-texto hover:bg-campo transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
