/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/utils/alertas.js
 * DESCRIPCIÓN: Envoltorio de SweetAlert2 que toma los colores del tema activo
 * (claro u oscuro). Se usa en lugar de Swal.fire con colores escritos a mano.
 * ============================================================================
 */

import Swal from 'sweetalert2';

const leerVariable = (nombre) =>
  getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();

export const alertaTema = (opciones) =>
  Swal.fire({
    background: leerVariable('--tarjeta'),
    color: leerVariable('--texto'),
    confirmButtonColor: leerVariable('--marca'),
    cancelButtonColor: leerVariable('--suave'),
    ...opciones
  });
