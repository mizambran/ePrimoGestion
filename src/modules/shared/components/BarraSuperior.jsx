/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/BarraSuperior.jsx
 * DESCRIPCIÓN: Barra superior fija. Muestra la marca, el botón para cambiar
 * entre tema oscuro y claro, y el botón para restaurar los datos de prueba.
 * ============================================================================
 */

import { Moon, Sun, RotateCcw } from 'lucide-react';
import { reiniciarBaseDemo } from '../services/baseDatosLocalService';
import { alertaTema } from '../utils/alertas';
import { useTema } from '../hooks/useTema';

export const BarraSuperior = () => {
  const { tema, alternarTema } = useTema();

  // Confirma y restaura todos los datos iniciales de datosPrueba.js
  const manejarReinicioDemo = async () => {
    const confirmacion = await alertaTema({
      title: '¿Restaurar los datos de prueba?',
      text: 'Se pierden los cambios hechos y se vuelven a cargar los datos originales.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Restaurar',
      cancelButtonText: 'Cancelar'
    });

    if (confirmacion.isConfirmed) {
      reiniciarBaseDemo();
      alertaTema({
        title: 'Datos restaurados',
        icon: 'success',
        timer: 1200,
        showConfirmButton: false
      });
    }
  };

  const botonIcono =
    'size-9 rounded-lg flex items-center justify-center text-suave hover:text-texto hover:bg-campo transition cursor-pointer';

  return (
    <header className="no-print fixed top-0 left-0 right-0 h-14 bg-fondo/90 backdrop-blur border-b border-linea px-4 sm:px-6 flex items-center justify-between z-40">
      <div className="flex items-center gap-2.5">
        <span className="size-2.5 rounded-full bg-marca" />
        <span className="font-bold text-base tracking-wide text-texto">E-Primo</span>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={alternarTema}
          title={tema === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          aria-label="Cambiar tema"
          className={botonIcono}
        >
          {tema === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>

        <button
          type="button"
          onClick={manejarReinicioDemo}
          title="Restaurar datos de prueba"
          aria-label="Restaurar datos de prueba"
          className={botonIcono}
        >
          <RotateCcw className="size-[18px]" />
        </button>
      </div>
    </header>
  );
};