/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/BarraNavegacionInferior.jsx
 * DESCRIPCIÓN: Barra de navegación inferior fija (estilo app móvil).
 * Conecta las 5 vistas principales del PMV mediante NavLink.
 * ============================================================================
 */

import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Smartphone,
  PlusCircle,
  ShoppingBag,
  Users
} from 'lucide-react';

// Definición de las 5 rutas principales del sistema
const RUTAS_MENU = [
  { ruta: '/', etiqueta: 'Dashboard', icono: BarChart3 },
  { ruta: '/stock', etiqueta: 'Stock', icono: Smartphone },
  { ruta: '/ventas', etiqueta: 'Vender', icono: PlusCircle },
  { ruta: '/compras', etiqueta: 'Compras', icono: ShoppingBag },
  { ruta: '/clientes', etiqueta: 'Clientes', icono: Users }
];

export const BarraNavegacionInferior = () => {
  return (
    <nav className="no-print fixed bottom-0 left-0 right-0 h-16 bg-[#0c0814]/95 backdrop-blur-md border-t border-white/10 flex justify-around items-center z-40 px-1">
      {RUTAS_MENU.map(({ ruta, etiqueta, icono: Icono }) => (
        <NavLink
          key={ruta}
          to={ruta}
          end={ruta === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 py-1.5 px-3 rounded-xl text-[11px] font-medium transition ${
              isActive
                ? 'text-[#f4f4f6] bg-[#1c1430]/80'
                : 'text-[#8e89a3] hover:text-[#f4f4f6]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icono
                className={`w-5 h-5 transition ${
                  isActive ? 'text-[#8b5cf6]' : 'text-[#8e89a3]'
                }`}
              />
              <span>{etiqueta}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};