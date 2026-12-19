/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/services/comprasService.js
 * DESCRIPCIÓN: Servicio del módulo Compras y Proveedores. Gestiona:
 * - Carga de Facturas de Compra con cálculo de IVA (21%, 10.5%, 27%, 0%).
 * - Alta automática en Stock cuando la línea corresponde a un equipo con IMEI.
 * - Registro automático en Gastos cuando la línea es un gasto de estructura
 *   (ej: Luz 27%, Alquiler, Internet) para que impacte en el EERR.
 * - Cuenta Corriente de Proveedores (deudas pendientes y anticipos a favor).
 * - Emisión de Órdenes de Pago (cancelación total/parcial de facturas, uso
 *   de anticipos previos o generación de OP sobre anticipo).
 * ============================================================================
 */

import {
  obtenerBaseLocal,
  guardarBaseLocal,
  obtenerFechaHoy,
  generarNumeroComprobante
} from '../../shared/services/baseDatosLocalService';

// Obtiene proveedores con su deuda calculada, facturas de compra y órdenes de pago
export const obtenerDatosModuloCompras = () => {
  const db = obtenerBaseLocal();

  // Calculamos la deuda pendiente real de cada proveedor sumando sus facturas impagas
  const proveedoresEnriquecidos = db.proveedores.map((prov) => {
    const facturasProv = db.compras.filter((c) => c.proveedorId === prov.id);
    const deudaPendiente = facturasProv.reduce(
      (acum, f) => acum + Number(f.saldoPendiente || 0),
      0
    );
    const totalComprado = facturasProv.reduce(
      (acum, f) => acum + Number(f.totalFactura || 0),
      0
    );

    return {
      ...prov,
      deudaPendiente,
      totalComprado,
      saldoNeto: deudaPendiente - Number(prov.saldoAnticipo || 0)
    };
  });

  // Enriquecemos las facturas de compra con la razón social del proveedor
  const comprasEnriquecidas = db.compras.map((fc) => {
    const prov = db.proveedores.find((p) => p.id === fc.proveedorId);
    return {
      ...fc,
      proveedorNombre: prov?.razonSocial || 'Proveedor General',
      proveedorCuit: prov?.cuit || '-'
    };
  });

  // Enriquecemos las Órdenes de Pago con la razón social del proveedor
  const opsEnriquecidas = db.ordenesPago.map((op) => {
    const prov = db.proveedores.find((p) => p.id === op.proveedorId);
    return {
      ...op,
      proveedorNombre: prov?.razonSocial || 'Proveedor General',
      proveedorCuit: prov?.cuit || '-'
    };
  });

  return {
    proveedores: proveedoresEnriquecidos,
    compras: comprasEnriquecidas,
    ordenesPago: opsEnriquecidas,
    planCuentas: db.planCuentas
  };
};

// Arma el formato visual para imprimir/ver una Factura de Compra en ModalComprobante
export const construirVistaFacturaCompra = (factura, dbActual = null) => {
  const db = dbActual || obtenerBaseLocal();
  const prov = db.proveedores.find((p) => p.id === factura.proveedorId);

  const lineas = (factura.items || []).map((item) => ({
    descripcion: item.descripcion,
    detalle: `${item.codigo ? `Cód: ${item.codigo} · ` : ''}${
      item.imei ? `IMEI: ${item.imei} · ` : ''
    }Neto: $${Number(item.precioNeto).toLocaleString('es-AR')} + IVA ${
      item.alicuotaIva
    }%`,
    importe: Number(item.totalLinea)
  }));

  return {
    tipoComprobante: `Compra · ${factura.tipoComprobante}`,
    numero: factura.numero,
    fecha: factura.fecha,
    rolContraparte: 'Proveedor',
    nombreContraparte: prov?.razonSocial || 'Proveedor',
    documentoContraparte: prov?.cuit || '-',
    medioPago: factura.estado === 'Pagada' ? 'Contado / Cancelada' : 'Cuenta Corriente',
    lineas,
    subtotal: Number(factura.totalNeto),
    descuentoPermuta: 0,
    total: Number(factura.totalFactura)
  };
};

// Arma el formato visual para imprimir/ver una Orden de Pago en ModalComprobante
export const construirVistaOrdenPago = (op, dbActual = null) => {
  const db = dbActual || obtenerBaseLocal();
  const prov = db.proveedores.find((p) => p.id === op.proveedorId);

  const lineas = [];
  if (op.tipo === 'Anticipo a Proveedor') {
    lineas.push({
      descripcion: 'Anticipo financiero a cuenta de futuras compras',
      detalle: op.observacion || 'Saldo a favor en Cta. Cte. Proveedor',
      importe: Number(op.montoTotal)
    });
  } else {
    (op.detalleCancelacion || []).forEach((det) => {
      lineas.push({
        descripcion: `Cancelación Comprobante ${det.numeroFactura}`,
        detalle: det.esCancelacionTotal ? 'Pago total de factura' : 'Pago parcial a cuenta',
        importe: Number(det.montoAplicado)
      });
    });

    // Fallback para las OP iniciales de datosPrueba.js
    if (lineas.length === 0) {
      lineas.push({
        descripcion: `Pago de comprobantes (${(op.facturasCanceladas || []).join(', ')})`,
        detalle: op.observacion || 'Cancelación Cta. Cte.',
        importe: Number(op.montoTotal)
      });
    }
  }

  return {
    tipoComprobante: 'Orden de Pago',
    numero: op.numero,
    fecha: op.fecha,
    rolContraparte: 'Proveedor',
    nombreContraparte: prov?.razonSocial || 'Proveedor',
    documentoContraparte: prov?.cuit || '-',
    medioPago: op.medioPago,
    lineas,
    total: Number(op.montoTotal)
  };
};

// Registra una Factura de Compra e impacta Stock (si hay equipos) y Gastos (si hay servicios/estructura)
export const registrarFacturaCompra = (datos) => {
  const db = obtenerBaseLocal();

  if (!datos.items || datos.items.length === 0) {
    throw new Error('Agregá al menos un ítem o concepto a la factura de compra.');
  }

  const proveedor = db.proveedores.find((p) => p.id === datos.proveedorId);
  if (!proveedor) {
    throw new Error('Seleccioná un proveedor válido.');
  }

  let totalNeto = 0;
  let totalIva = 0;
  let totalFactura = 0;
  const itemsProcesados = [];

  datos.items.forEach((item) => {
    const cantidad = Number(item.cantidad || 1);
    const precioNetoUnit = Number(item.precioNeto || 0);
    const alicuotaIva = Number(item.alicuotaIva ?? 21);

    const subtotalNetoLinea = precioNetoUnit * cantidad;
    const montoIvaLinea = Math.round(subtotalNetoLinea * (alicuotaIva / 100));
    const totalLinea = subtotalNetoLinea + montoIvaLinea;

    totalNeto += subtotalNetoLinea;
    totalIva += montoIvaLinea;
    totalFactura += totalLinea;

    itemsProcesados.push({
      tipoLinea: item.tipoLinea,
      codigo: item.codigo?.trim() || '',
      descripcion: item.descripcion.trim(),
      imei: item.imei?.trim() || '',
      cantidad,
      precioNeto: precioNetoUnit,
      alicuotaIva,
      montoIva: montoIvaLinea,
      totalLinea
    });

    // 1) Si es un Equipo con IMEI, lo damos de alta automáticamente en Stock
    if (item.tipoLinea === 'equipo' && item.imei?.trim()) {
      const imeiLimpio = item.imei.trim();
      const duplicado = db.articulos.some((a) => a.imei === imeiLimpio);
      if (duplicado) {
        throw new Error(`El IMEI ${imeiLimpio} ya se encuentra cargado en el Stock.`);
      }

      const costoUnitarioFinal = Math.round(totalLinea / cantidad);
      db.articulos.unshift({
        id: 'A' + Date.now() + Math.random().toString(36).slice(2, 5),
        codigo: item.codigo?.trim() || 'CEL-COMP',
        modelo: item.descripcion.trim(),
        marca: item.marca || 'Apple',
        imei: imeiLimpio,
        origen: 'Compra Proveedor',
        origenDetalle: `${proveedor.razonSocial} (${datos.numero})`,
        fechaIngreso: datos.fecha || obtenerFechaHoy(),
        costoCompra: costoUnitarioFinal,
        precioVenta:
          Number(item.precioVentaSugerido) || Math.round(costoUnitarioFinal * 1.45),
        estado: 'Disponible',
        ctaCmv: '5.1.01',
        ctaVenta: '4.1.01'
      });
    }

    // 2) Si es un Gasto de Estructura (ej: Luz IVA 27%, Alquiler, Internet), imputa al EERR
    if (item.tipoLinea === 'gasto') {
      db.gastos.unshift({
        id: 'G' + Date.now() + Math.random().toString(36).slice(2, 5),
        articuloId: null,
        imei: null,
        concepto: `${item.descripcion.trim()} (${proveedor.razonSocial} - ${datos.numero})`,
        fecha: datos.fecha || obtenerFechaHoy(),
        monto: Math.abs(subtotalNetoLinea), // En EERR imputa el neto deducible
        cuentaCodigo: item.cuentaCodigo || '5.2.04'
      });
    }
  });

  const esContado = datos.condicionPago === 'Contado';

  const nuevaFactura = {
    id: 'FC' + Date.now(),
    tipoComprobante: datos.tipoComprobante,
    numero: datos.numero.trim(),
    fecha: datos.fecha || obtenerFechaHoy(),
    proveedorId: proveedor.id,
    items: itemsProcesados,
    totalNeto,
    totalIva,
    totalFactura,
    saldoPendiente: esContado ? 0 : totalFactura,
    estado: esContado ? 'Pagada' : 'Pendiente'
  };

  db.compras.unshift(nuevaFactura);
  guardarBaseLocal(db);

  return {
    factura: nuevaFactura,
    comprobanteVisual: construirVistaFacturaCompra(nuevaFactura, db)
  };
};

// Emite una Orden de Pago (Cancelación de facturas seleccionadas o Pago sobre Anticipo)
export const registrarOrdenPago = (datos) => {
  const db = obtenerBaseLocal();
  const proveedor = db.proveedores.find((p) => p.id === datos.proveedorId);
  if (!proveedor) {
    throw new Error('Seleccioná un proveedor.');
  }

  const numeroOp = `OP-0001-${String(db.ordenesPago.length + 1).padStart(4, '0')}`;
  const fechaOp = datos.fecha || obtenerFechaHoy();

  // CASO A: ORDEN DE PAGO SOBRE ANTICIPO (deja saldo a favor en el proveedor)
  if (datos.tipoOp === 'Anticipo a Proveedor') {
    const montoAnticipo = Number(datos.montoAnticipo || 0);
    if (montoAnticipo <= 0) {
      throw new Error('Ingresá un monto mayor a cero para el anticipo.');
    }

    proveedor.saldoAnticipo = Number(proveedor.saldoAnticipo || 0) + montoAnticipo;

    const nuevaOpAnticipo = {
      id: 'OP' + Date.now(),
      numero: numeroOp,
      fecha: fechaOp,
      proveedorId: proveedor.id,
      tipo: 'Anticipo a Proveedor',
      facturasCanceladas: [],
      detalleCancelacion: [],
      medioPago: datos.medioPago,
      montoTotal: montoAnticipo,
      observacion: datos.observacion || 'Anticipo a cuenta de futuras compras'
    };

    db.ordenesPago.unshift(nuevaOpAnticipo);
    guardarBaseLocal(db);

    return {
      ordenPago: nuevaOpAnticipo,
      comprobanteVisual: construirVistaOrdenPago(nuevaOpAnticipo, db)
    };
  }

  // CASO B: CANCELACIÓN DE FACTURAS PENDIENTES
  const seleccionadas = (datos.facturasSeleccionadas || []).filter(
    (f) => Number(f.montoAplicar) > 0
  );

  if (seleccionadas.length === 0) {
    throw new Error('Seleccioná al menos una factura pendiente con importe a cancelar.');
  }

  const montoTotalOp = seleccionadas.reduce(
    (acum, item) => acum + Number(item.montoAplicar),
    0
  );

  // Si el medio de pago elegido es "Aplicación de Anticipo", validamos y descontamos saldo a favor
  if (datos.medioPago === 'Aplicación de Anticipo') {
    if (Number(proveedor.saldoAnticipo || 0) < montoTotalOp) {
      throw new Error(
        `El proveedor solo dispone de $${Number(proveedor.saldoAnticipo).toLocaleString(
          'es-AR'
        )} en anticipos.`
      );
    }
    proveedor.saldoAnticipo = Number(proveedor.saldoAnticipo) - montoTotalOp;
  }

  const facturasCanceladasIds = [];
  const detalleCancelacion = [];

  seleccionadas.forEach((sel) => {
    const factura = db.compras.find((c) => c.id === sel.facturaId);
    if (factura) {
      const aplicado = Math.min(Number(factura.saldoPendiente), Number(sel.montoAplicar));
      factura.saldoPendiente = Math.max(0, Number(factura.saldoPendiente) - aplicado);
      factura.estado = factura.saldoPendiente === 0 ? 'Pagada' : 'Parcial';

      facturasCanceladasIds.push(factura.id);
      detalleCancelacion.push({
        facturaId: factura.id,
        numeroFactura: factura.numero,
        montoAplicado: aplicado,
        esCancelacionTotal: factura.saldoPendiente === 0
      });
    }
  });

  const nuevaOp = {
    id: 'OP' + Date.now(),
    numero: numeroOp,
    fecha: fechaOp,
    proveedorId: proveedor.id,
    tipo: 'Cancelación Facturas',
    facturasCanceladas: facturasCanceladasIds,
    detalleCancelacion,
    medioPago: datos.medioPago,
    montoTotal: montoTotalOp,
    observacion: datos.observacion || 'Cancelación de comprobantes'
  };

  db.ordenesPago.unshift(nuevaOp);
  guardarBaseLocal(db);

  return {
    ordenPago: nuevaOp,
    comprobanteVisual: construirVistaOrdenPago(nuevaOp, db)
  };
};