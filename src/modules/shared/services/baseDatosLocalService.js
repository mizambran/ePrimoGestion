/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/services/baseDatosLocalService.js
 * DESCRIPCIÓN: Capa de persistencia temporal sobre localStorage que carga
 * automáticamente datosPrueba.js. Permite desarrollar y validar toda la UI
 * sin base de datos y luego migrar a Express/MongoDB tocando solo los services.
 * ============================================================================
 */

import {
  planCuentasInicial,
  clientesIniciales,
  proveedoresIniciales,
  articulosIniciales,
  gastosIniciales,
  ventasIniciales,
  comprasIniciales,
  ordenesPagoIniciales
} from '../../../data/datosPrueba';

const CLAVE_STORAGE = 'eprimo_gestion_pmv_v1';

// Arma la estructura completa inicial a partir de datosPrueba.js
const crearEstadoInicial = () => ({
  planCuentas: JSON.parse(JSON.stringify(planCuentasInicial)),
  clientes: JSON.parse(JSON.stringify(clientesIniciales)),
  proveedores: JSON.parse(JSON.stringify(proveedoresIniciales)),
  articulos: JSON.parse(JSON.stringify(articulosIniciales)),
  gastos: JSON.parse(JSON.stringify(gastosIniciales)),
  ventas: JSON.parse(JSON.stringify(ventasIniciales)),
  compras: JSON.parse(JSON.stringify(comprasIniciales)),
  ordenesPago: JSON.parse(JSON.stringify(ordenesPagoIniciales))
});

// Obtiene toda la base local (si no existe, la inicializa con datosPrueba.js)
export const obtenerBaseLocal = () => {
  try {
    const guardado = localStorage.getItem(CLAVE_STORAGE);
    if (!guardado) {
      const inicial = crearEstadoInicial();
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(inicial));
      return inicial;
    }
    return JSON.parse(guardado);
  } catch (error) {
    console.error('Error leyendo base local:', error);
    return crearEstadoInicial();
  }
};

// Guarda cambios en localStorage y dispara un evento para refrescar vistas si hace falta
export const guardarBaseLocal = (nuevaBase) => {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(nuevaBase));
  window.dispatchEvent(new Event('eprimo-db-actualizada'));
};

// Restaura los datos originales de datosPrueba.js
export const reiniciarBaseDemo = () => {
  const inicial = crearEstadoInicial();
  guardarBaseLocal(inicial);
  return inicial;
};

// Formateador estándar de moneda argentina ($ 1.250.000)
export const formatearMoneda = (valor) => {
  return '$ ' + Math.round(Number(valor || 0)).toLocaleString('es-AR');
};

// Devuelve la fecha actual en formato YYYY-MM-DD (tomando la fecha de referencia o del sistema)
export const obtenerFechaHoy = () => {
  return new Date().toISOString().split('T')[0];
};

// Genera el siguiente número correlativo de comprobante (ej: 0001-00000135)
export const generarNumeroComprobante = (lista, tipoComprobante) => {
  const filtrados = lista.filter((item) => item.tipoComprobante === tipoComprobante);
  const siguiente = filtrados.length + 101;
  return `0001-${String(siguiente).padStart(8, '0')}`;
};