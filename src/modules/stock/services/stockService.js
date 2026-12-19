/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/services/stockService.js
 * DESCRIPCIÓN: Servicio del módulo Stock. Maneja el CRUD de artículos/equipos,
 * el registro de gastos de taller por IMEI, la importación/actualización masiva
 * desde Excel y la trazabilidad completa de cada unidad.
 * ============================================================================
 */

import {
  obtenerBaseLocal,
  guardarBaseLocal,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';

// Calcula el total de gastos de taller/reacondicionamiento acumulados de un equipo
export const calcularGastosArticulo = (articuloId, listaGastos) => {
  return listaGastos
    .filter((g) => g.articuloId === articuloId)
    .reduce((acum, g) => acum + Number(g.monto || 0), 0);
};

// Obtiene todos los artículos enriquecidos con sus gastos acumulados y margen estimado
export const obtenerArticulosConMetricas = () => {
  const db = obtenerBaseLocal();
  return db.articulos.map((art) => {
    const gastosAcumulados = calcularGastosArticulo(art.id, db.gastos);
    const costoTotal = Number(art.costoCompra || 0) + gastosAcumulados;
    const ventaAsociada = db.ventas.find((v) => v.articuloId === art.id);
    const precioReferencia =
      art.estado === 'Vendido' && ventaAsociada
        ? Number(ventaAsociada.precioBase)
        : Number(art.precioVenta || 0);
    const margenNeto = precioReferencia - costoTotal;

    return {
      ...art,
      gastosAcumulados,
      costoTotal,
      precioReferencia,
      margenNeto
    };
  });
};

// Obtiene el plan de cuentas para los selects de alta de equipo y gastos
export const obtenerPlanCuentas = () => {
  const db = obtenerBaseLocal();
  return db.planCuentas;
};

// Crea o actualiza un artículo/dispositivo cargado manualmente
export const guardarArticuloManual = (datosArticulo) => {
  const db = obtenerBaseLocal();

  // Validar que el IMEI no esté duplicado en otra unidad
  const imeiLimpio = String(datosArticulo.imei || '').trim();
  const duplicado = db.articulos.find(
    (a) => a.imei === imeiLimpio && a.id !== datosArticulo.id
  );
  if (duplicado) {
    throw new Error(`Ya existe un equipo registrado con el IMEI ${imeiLimpio}`);
  }

  if (datosArticulo.id) {
    // Edición de equipo existente
    db.articulos = db.articulos.map((art) =>
      art.id === datosArticulo.id
        ? {
            ...art,
            ...datosArticulo,
            imei: imeiLimpio,
            costoCompra: Number(datosArticulo.costoCompra),
            precioVenta: Number(datosArticulo.precioVenta)
          }
        : art
    );
  } else {
    // Alta nueva manual
    const nuevoArticulo = {
      id: 'A' + Date.now(),
      codigo: datosArticulo.codigo?.trim() || 'CEL-GEN',
      modelo: datosArticulo.modelo.trim(),
      marca: datosArticulo.marca?.trim() || 'Otras',
      imei: imeiLimpio,
      origen: 'Carga Manual',
      origenDetalle: 'Alta directa en inventario',
      fechaIngreso: datosArticulo.fechaIngreso || obtenerFechaHoy(),
      costoCompra: Number(datosArticulo.costoCompra),
      precioVenta: Number(datosArticulo.precioVenta),
      estado: datosArticulo.estado || 'Disponible',
      ctaCmv: datosArticulo.ctaCmv || '5.1.01',
      ctaVenta: datosArticulo.ctaVenta || '4.1.01'
    };
    db.articulos.unshift(nuevoArticulo);
  }

  guardarBaseLocal(db);
  return db.articulos;
};

// Procesa las filas confirmadas desde el importador de Excel (actualiza por IMEI o crea nuevos)
export const importarArticulosMasivo = (filasConfirmadas) => {
  const db = obtenerBaseLocal();
  let actualizados = 0;
  let creados = 0;

  filasConfirmadas.forEach((fila) => {
    const imeiLimpio = String(fila.imei || '').trim();
    if (!imeiLimpio) return;

    const indiceExistente = db.articulos.findIndex((a) => a.imei === imeiLimpio);

    if (indiceExistente !== -1) {
      // Si el IMEI ya existe en el ABM, actualiza sus precios y datos editados
      db.articulos[indiceExistente] = {
        ...db.articulos[indiceExistente],
        codigo: fila.codigo || db.articulos[indiceExistente].codigo,
        modelo: fila.modelo || db.articulos[indiceExistente].modelo,
        marca: fila.marca || db.articulos[indiceExistente].marca,
        costoCompra: Number(fila.costoCompra),
        precioVenta: Number(fila.precioVenta),
        estado: fila.estado || db.articulos[indiceExistente].estado
      };
      actualizados++;
    } else {
      // Si el IMEI no existe, da de alta la unidad en el stock
      db.articulos.unshift({
        id: 'A' + Date.now() + Math.random().toString(36).slice(2, 6),
        codigo: fila.codigo || 'CEL-IMP',
        modelo: fila.modelo || 'Equipo Importado',
        marca: fila.marca || 'Sin Marca',
        imei: imeiLimpio,
        origen: 'Importación Excel',
        origenDetalle: 'Carga masiva desde planilla',
        fechaIngreso: obtenerFechaHoy(),
        costoCompra: Number(fila.costoCompra || 0),
        precioVenta: Number(fila.precioVenta || 0),
        estado: fila.estado || 'Disponible',
        ctaCmv: '5.1.01',
        ctaVenta: '4.1.01'
      });
      creados++;
    }
  });

  guardarBaseLocal(db);
  return { actualizados, creados };
};

// Registra un gasto asociado a un dispositivo (repuesto/taller) o gasto general
export const registrarGastoDispositivo = (datosGasto) => {
  const db = obtenerBaseLocal();
  const equipoAsociado = datosGasto.articuloId
    ? db.articulos.find((a) => a.id === datosGasto.articuloId)
    : null;

  const nuevoGasto = {
    id: 'G' + Date.now(),
    articuloId: equipoAsociado ? equipoAsociado.id : null,
    imei: equipoAsociado ? equipoAsociado.imei : null,
    concepto: datosGasto.concepto.trim(),
    fecha: datosGasto.fecha || obtenerFechaHoy(),
    monto: Number(datosGasto.monto),
    cuentaCodigo: datosGasto.cuentaCodigo || '5.2.01'
  };

  db.gastos.unshift(nuevoGasto);
  guardarBaseLocal(db);
  return nuevoGasto;
};

// Arma el historial completo de trazabilidad de un equipo por su ID
export const obtenerTrazabilidadEquipo = (articuloId) => {
  const db = obtenerBaseLocal();
  const equipo = db.articulos.find((a) => a.id === articuloId);
  if (!equipo) return null;

  const gastosEquipo = db.gastos.filter((g) => g.articuloId === articuloId);
  const ventaEquipo = db.ventas.find(
    (v) => v.articuloId === articuloId && v.tipoComprobante !== 'Nota de Crédito B'
  );
  const clienteComprador = ventaEquipo
    ? db.clientes.find((c) => c.id === ventaEquipo.clienteId)
    : null;

  const totalGastos = gastosEquipo.reduce((a, g) => a + Number(g.monto), 0);
  const costoTotal = Number(equipo.costoCompra) + totalGastos;
  const ingresoVenta = ventaEquipo
    ? Number(ventaEquipo.precioBase)
    : Number(equipo.precioVenta);
  const gananciaNeta = ingresoVenta - costoTotal;

  // Cálculo de días en ciclo (desde ingreso hasta fecha de venta o fecha actual)
  const fechaFin = ventaEquipo ? ventaEquipo.fecha : obtenerFechaHoy();
  const diffMs = new Date(fechaFin) - new Date(equipo.fechaIngreso);
  const diasEnCiclo = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));

  return {
    equipo,
    gastosEquipo,
    ventaEquipo,
    clienteComprador,
    totalGastos,
    costoTotal,
    ingresoVenta,
    gananciaNeta,
    diasEnCiclo
  };
};