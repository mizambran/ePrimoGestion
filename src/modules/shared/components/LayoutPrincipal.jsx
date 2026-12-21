/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/LayoutPrincipal.jsx
 * DESCRIPCIÓN: Contenedor principal responsive de E-PrimoGestion. Renderiza la
 * barra superior, el contenido de cada módulo (<Outlet />), el botón flotante
 * (+) y la navegación inferior.
 * ============================================================================
 */

import { Outlet } from 'react-router-dom';
import { BarraSuperior } from './BarraSuperior';
import { BarraNavegacionInferior } from './BarraNavegacionInferior';
import { BotonesAccionRapida } from './BotonesAccionRapida';

export const LayoutPrincipal = () => {
  return (
    <div className="min-h-screen bg-fondo text-texto flex flex-col">
      <BarraSuperior />

      <main className="flex-1 pt-4">
        <Outlet />
      </main>

      <BotonesAccionRapida />
      <BarraNavegacionInferior />
    </div>
  );
};
