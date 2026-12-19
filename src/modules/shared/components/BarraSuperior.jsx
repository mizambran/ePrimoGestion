/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/BarraSuperior.jsx
 * DESCRIPCIÓN: Barra de navegación superior fija. Muestra el logo, el usuario
 * en sesión (desde UsuarioContext) y un botón para reiniciar la base local
 * de prueba en cualquier momento.
 * ============================================================================
 */

import { useContext } from 'react';
import { RotateCcw, UserCheck } from 'lucide-react';
import Swal from 'sweetalert2';
import { UsuarioContext } from '../../../context/UsuarioContext';
import { reiniciarBaseDemo } from '../services/baseDatosLocalService';

export const BarraSuperior = () => {
  // Consumimos el contexto de usuario que ya creaste en src/context
  const contextoUsuario = useContext(UsuarioContext);
  const nombreUsuario = contextoUsuario?.usuario?.nombre || 'Admin E-PRIMO';

  // Confirma y restaura todos los datos iniciales de datosPrueba.js
  const manejarReinicioDemo = async () => {
    const confirmacion = await Swal.fire({
      title: '¿Reiniciar datos de prueba?',
      text: 'Se restaurarán los 40+ registros originales de ventas, compras, stock y cuentas.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#8b5cf6',
      cancelButtonColor: '#272038',
      confirmButtonText: 'Sí, reiniciar',
      cancelButtonText: 'Cancelar',
      background: '#140e22',
      color: '#f4f4f6'
    });

    if (confirmacion.isConfirmed) {
      reiniciarBaseDemo();
      Swal.fire({
        title: 'Base restaurada',
        text: 'Datos iniciales cargados nuevamente.',
        icon: 'success',
        timer: 1400,
        showConfirmButton: false,
        background: '#140e22',
        color: '#f4f4f6'
      });
    }
  };

  return (
    <header className="no-print fixed top-0 left-0 right-0 h-14 bg-[#0c0814]/85 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between z-40">
      {/* Marca / Logo minimalista */}
      <div className="flex items-center gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#8b5cf6] shadow-[0_0_10px_#8b5cf6]" />
        <span className="font-extrabold text-sm tracking-[0.18em] text-[#f4f4f6]">
          E-PRIMO
        </span>
        <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-full bg-[#8b5cf6]/15 text-[#8b5cf6] font-semibold">
          PMV Gestión
        </span>
      </div>

      {/* Usuario activo + Botón reiniciar demo */}
      <div className="flex items-center gap-2.5">
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#8e89a3] bg-[#140e22] px-2.5 py-1 rounded-lg border border-white/10">
          <UserCheck className="w-3.5 h-3.5 text-[#34d399]" />
          <span>{nombreUsuario}</span>
        </div>

        <button
          type="button"
          onClick={manejarReinicioDemo}
          title="Restaurar datos de prueba"
          className="flex items-center gap-1.5 text-xs font-medium text-[#f4f4f6] bg-[#1c1430] hover:bg-[#261c40] border border-white/10 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#8b5cf6]" />
          <span>Reiniciar</span>
        </button>
      </div>
    </header>
  );
};