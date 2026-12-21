/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/BarraNavegacionInferior.jsx
 * DESCRIPCIÓN: Barra de navegación inferior fija (estilo app móvil) con las
 * 5 secciones principales. La sección activa se resalta con el color de marca.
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

const RUTAS_MENU = [
  { ruta: '/', etiqueta: 'Resumen', icono: BarChart3 },
  { ruta: '/stock', etiqueta: 'Stock', icono: Smartphone },
  { ruta: '/ventas', etiqueta: 'Vender', icono: PlusCircle },
  { ruta: '/compras', etiqueta: 'Compras', icono: ShoppingBag },
  { ruta: '/clientes', etiqueta: 'Clientes', icono: Users }
];

export const BarraNavegacionInferior = () => {
  return (
    <nav className="no-print fixed bottom-0 left-0 right-0 h-16 bg-fondo/95 backdrop-blur border-t border-linea flex justify-around items-center z-40 px-1">
      {RUTAS_MENU.map(({ ruta, etiqueta, icono: Icono }) => (
        <NavLink
          key={ruta}
          to={ruta}
          end={ruta === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 py-1.5 px-3 min-w-16 text-xs font-medium transition ${
              isActive ? 'text-marca' : 'text-suave hover:text-texto'
            }`
          }
        >
          <Icono className="size-5" />
          <span>{etiqueta}</span>
        </NavLink>
      ))}
    </nav>
  );
};