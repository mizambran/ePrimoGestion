/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/LayoutPrincipal.jsx
 * DESCRIPCIÓN: Contenedor principal responsive (Shell) de EPrimo Gestión.
 * Renderiza la barra superior, el contenido dinámico de cada módulo mediante
 * <Outlet />, los botones flotantes de acción rápida y la navegación inferior.
 * ============================================================================
 */

import { Outlet } from 'react-router-dom';
import { BarraSuperior } from './BarraSuperior';
import { BarraNavegacionInferior } from './BarraNavegacionInferior';
import { BotonesAccionRapida } from './BotonesAccionRapida';

export const LayoutPrincipal = () => {
  return (
    <div className="min-h-screen bg-[#0c0814] text-[#f4f4f6] flex flex-col">
      {/* Barra superior con identidad del sistema */}
      <BarraSuperior />

      {/* Contenido dinámico de la ruta activa */}
      <main className="flex-1 pt-4 pb-24">
        <Outlet />
      </main>

      {/* Botón flotante (+) de accesos rápidos */}
      <BotonesAccionRapida />

      {/* Navegación inferior mobile-first */}
      <BarraNavegacionInferior />
    </div>
  );
};