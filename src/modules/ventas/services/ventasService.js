/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/services/ventasService.js
 * DESCRIPCIÓN: Servicio del módulo Ventas. Gestiona:
 * - Emisión de Facturas A y B.
 * - Alta automática de clientes nuevos al momento de facturar.
 * - Toma de equipos en Permuta (descuenta del cobro y crea el artículo en Stock).
 * - Cálculo de recargos por Tarjeta de Crédito y cuotas semanales en Cta. Cte.
 * - Emisión de Notas de Crédito (con devolución opcional al stock) y Recibos.
 * ============================================================================
 */

import {
  obtenerBaseLocal,
  guardarBaseLocal,
  obtenerFechaHoy,
  generarNumeroComprobante
} from '../../shared/services/baseDatosLocalService';
import { calcularGastosArticulo } from '../../stock/services/stockService';

// Obtiene equipos disponibles, clientes y listado enriquecido de comprobantes
export const obtenerDatosModuloVentas = () => {
  const db = obtenerBaseLocal();

  // Equipos disponibles para la venta con su costo total real (compra + taller)
  const equiposDisponibles = db.articulos
    .filter((art) => art.estado === 'Disponible')
    .map((art) => {
      const gastosTaller = calcularGastosArticulo(art.id, db.gastos);
      return {
        ...art,
        gastosTaller,
        costoTotalReal: Number(art.costoCompra) + gastosTaller
      };
    });

  // Enriquecemos cada comprobante con los datos del cliente y del equipo
  const comprobantes = db.ventas.map((v) => {
    const cliente = db.clientes.find((c) => c.id === v.clienteId);
    const articulo = v.articuloId
      ? db.articulos.find((a) => a.id === v.articuloId)
      : null;

    return {
      ...v,
      clienteNombre: cliente?.nombre || 'Consumidor Final',
      clienteDni: cliente?.dniCuit || '-',
      equipoModelo: articulo ? articulo.modelo : v.conceptoLibre || 'Venta General',
      equipoImei: articulo?.imei || null
    };
  });

  return {
    equiposDisponibles,
    clientes: db.clientes,
    comprobantes
  };
};

// Convierte cualquier registro de venta/NC/recibo al formato que espera ModalComprobante
export const construirVistaComprobante = (registroVenta, dbActual = null) => {
  const db = dbActual || obtenerBaseLocal();
  const cliente = db.clientes.find((c) => c.id === registroVenta.clienteId);
  const articulo = registroVenta.articuloId
    ? db.articulos.find((a) => a.id === registroVenta.articuloId)
    : null;

  const lineas = [];

  // Línea principal del equipo o concepto
  lineas.push({
    descripcion: articulo
      ? `${articulo.modelo}`
      : registroVenta.conceptoLibre || 'Operación Comercial',
    detalle: articulo
      ? `IMEI: ${articulo.imei} · Código: ${articulo.codigo}`
      : registroVenta.comprobanteAsociado
      ? `Ref. Comprobante ${registroVenta.comprobanteAsociado}`
      : 'Detalle general',
    importe: Number(registroVenta.precioBase)
  });

  // Si hubo recargo financiero por tarjeta en cuotas, se detalla en línea aparte
  if (Number(registroVenta.interes) > 0) {
    lineas.push({
      descripcion: 'Costo financiero / Cuotas tarjeta',
      detalle: registroVenta.medioPago,
      importe: Number(registroVenta.interes)
    });
  }

  return {
    tipoComprobante: registroVenta.tipoComprobante,
    numero: registroVenta.numero,
    fecha: registroVenta.fecha,
    rolContraparte: 'Cliente',
    nombreContraparte: cliente?.nombre || 'Consumidor Final',
    documentoContraparte: cliente?.dniCuit || '-',
    medioPago: registroVenta.medioPago,
    comprobanteAsociado: registroVenta.comprobanteAsociado || null,
    lineas,
    subtotal: Number(registroVenta.totalComprobante),
    descuentoPermuta: registroVenta.permuta
      ? Number(registroVenta.permuta.valorToma)
      : 0,
    total: Number(registroVenta.totalNetoCobrar)
  };
};

// Registra una nueva Factura, crea el cliente si es nuevo y da de alta la permuta si existe
export const registrarNuevaVenta = (datos) => {
  const db = obtenerBaseLocal();

  // 1. Resolver Cliente (usar existente o dar de alta al facturar)
  let clienteIdFinal = datos.clienteId;
  let nombreClienteFinal = '';

  if (datos.esClienteNuevo) {
    if (!datos.nuevoCliente.nombre?.trim()) {
      throw new Error('Ingresá el nombre completo del cliente nuevo.');
    }
    const nuevoCliente = {
      id: 'C' + Date.now(),
      nombre: datos.nuevoCliente.nombre.trim(),
      dniCuit: datos.nuevoCliente.dniCuit?.trim() || '-',
      telefono: datos.nuevoCliente.telefono?.trim() || '-',
      edad: Number(datos.nuevoCliente.edad || 30),
      zona: datos.nuevoCliente.zona?.trim() || 'San Miguel Centro',
      fechaAlta: datos.fecha || obtenerFechaHoy()
    };
    db.clientes.push(nuevoCliente);
    clienteIdFinal = nuevoCliente.id;
    nombreClienteFinal = nuevoCliente.nombre;
  } else {
    const cliExistente = db.clientes.find((c) => c.id === clienteIdFinal);
    nombreClienteFinal = cliExistente?.nombre || 'Consumidor Final';
  }

  // 2. Validar equipo seleccionado (si no es venta libre)
  let equipoVendido = null;
  if (!datos.esVentaLibre) {
    equipoVendido = db.articulos.find((a) => a.id === datos.articuloId);
    if (!equipoVendido || equipoVendido.estado !== 'Disponible') {
      throw new Error('El equipo seleccionado ya no se encuentra disponible.');
    }
  }

  const numeroComprobante = generarNumeroComprobante(
    db.ventas,
    datos.tipoComprobante
  );
  const fechaOperacion = datos.fecha || obtenerFechaHoy();

  // 3. Procesar Permuta (si el cliente entrega un celular como parte de pago)
  let objetoPermuta = null;
  if (datos.tienePermuta) {
    const imeiPermuta = String(datos.permuta.imei || '').trim();
    if (!imeiPermuta || !datos.permuta.modelo?.trim()) {
      throw new Error('Completá el modelo y el IMEI del equipo recibido en permuta.');
    }

    const imeiRepetido = db.articulos.some((a) => a.imei === imeiPermuta);
    if (imeiRepetido) {
      throw new Error(`El IMEI ${imeiPermuta} de la permuta ya existe en el inventario.`);
    }

    const valorToma = Number(datos.permuta.valorToma || 0);
    const idArticuloPermuta = 'A' + Date.now() + 'P';

    // Alta automática en Stock en estado "En Taller" para revisión/reacondicionamiento
    const nuevoEquipoPermuta = {
      id: idArticuloPermuta,
      codigo: 'PERM-' + (datos.permuta.marca || 'CEL').toUpperCase().slice(0, 3),
      modelo: `${datos.permuta.modelo.trim()} (Permuta)`,
      marca: datos.permuta.marca || 'Apple',
      imei: imeiPermuta,
      origen: 'Permuta Cliente',
      origenDetalle: `Permuta de ${nombreClienteFinal} (${numeroComprobante})`,
      fechaIngreso: fechaOperacion,
      costoCompra: valorToma,
      precioVenta:
        Number(datos.permuta.precioReventa) || Math.round(valorToma * 1.45),
      estado: 'En Taller',
      ctaCmv: '5.1.01',
      ctaVenta: '4.1.01'
    };

    db.articulos.unshift(nuevoEquipoPermuta);

    objetoPermuta = {
      modelo: datos.permuta.modelo.trim(),
      imei: imeiPermuta,
      valorToma,
      articuloGeneradoId: idArticuloPermuta
    };
  }

  // 4. Cálculos de importes y cuotas de Cuenta Corriente
  const precioBase = Number(datos.precioBase || 0);
  const interes = Number(datos.interes || 0);
  const totalComprobante = precioBase + interes;
  const descuentoPermuta = objetoPermuta ? objetoPermuta.valorToma : 0;
  const totalNetoCobrar = Math.max(0, totalComprobante - descuentoPermuta);

  let cuotasGeneradas = [];
  let entregaInicial = totalNetoCobrar;
  let estadoVenta = 'Cobrada';

  if (datos.medioPago === 'Cuenta Corriente') {
    entregaInicial = Number(datos.entregaInicial || 0);
    const semanas = Number(datos.semanas || 5);
    const saldoFinanciar = Math.max(0, totalNetoCobrar - entregaInicial);
    const valorCuota = Math.round(saldoFinanciar / semanas);

    for (let i = 1; i <= semanas; i++) {
      const fechaVenc = new Date(fechaOperacion + 'T00:00:00');
      fechaVenc.setDate(fechaVenc.getDate() + i * 7);
      cuotasGeneradas.push({
        nro: i,
        vencimiento: fechaVenc.toISOString().split('T')[0],
        monto: valorCuota,
        pagada: false
      });
    }

    estadoVenta = saldoFinanciar > 0 ? 'Saldo Pendiente' : 'Cobrada';
  }

  // 5. Registrar el comprobante de venta y marcar el equipo como Vendido
  const nuevaVenta = {
    id: 'V' + Date.now(),
    tipoComprobante: datos.tipoComprobante,
    numero: numeroComprobante,
    fecha: fechaOperacion,
    clienteId: clienteIdFinal,
    articuloId: equipoVendido ? equipoVendido.id : null,
    conceptoLibre: datos.esVentaLibre ? datos.conceptoLibre : null,
    precioBase,
    interes,
    permuta: objetoPermuta,
    totalComprobante,
    totalNetoCobrar,
    medioPago:
      datos.medioPago === 'Tarjeta Crédito'
        ? `Tarjeta Crédito (${datos.cuotasTarjeta} cuotas)`
        : datos.medioPago,
    entregaInicial,
    cuotas: cuotasGeneradas,
    estado: estadoVenta
  };

  if (equipoVendido) {
    equipoVendido.estado = 'Vendido';
  }

  db.ventas.unshift(nuevaVenta);
  guardarBaseLocal(db);

  return {
    venta: nuevaVenta,
    comprobanteVisual: construirVistaComprobante(nuevaVenta, db)
  };
};

// Genera una Nota de Crédito vinculada a una factura y opcionalmente reingresa el celular al stock
export const emitirNotaCredito = ({
  ventaOriginalId,
  motivo,
  importe,
  reingresarStock
}) => {
  const db = obtenerBaseLocal();
  const ventaOrig = db.ventas.find((v) => v.id === ventaOriginalId);
  if (!ventaOrig) {
    throw new Error('No se encontró la factura original seleccionada.');
  }

  const tipoNc =
    ventaOrig.tipoComprobante === 'Factura A'
      ? 'Nota de Crédito A'
      : 'Nota de Crédito B';
  const numeroNc = generarNumeroComprobante(db.ventas, tipoNc);
  const montoNegativo = -Math.abs(Number(importe));

  const nuevaNc = {
    id: 'V' + Date.now(),
    tipoComprobante: tipoNc,
    numero: numeroNc,
    fecha: obtenerFechaHoy(),
    clienteId: ventaOrig.clienteId,
    articuloId: reingresarStock ? ventaOrig.articuloId : null,
    conceptoLibre: motivo || `Anulación / Devolución s/ ${ventaOrig.numero}`,
    comprobanteAsociado: ventaOrig.numero,
    precioBase: montoNegativo,
    interes: 0,
    permuta: null,
    totalComprobante: montoNegativo,
    totalNetoCobrar: montoNegativo,
    medioPago: 'Nota de Crédito',
    cuotas: [],
    estado: 'Aplicada'
  };

  // Si corresponde devolución física del equipo, vuelve a estar Disponible en Stock
  if (reingresarStock && ventaOrig.articuloId) {
    const art = db.articulos.find((a) => a.id === ventaOrig.articuloId);
    if (art) {
      art.estado = 'Disponible';
    }
    ventaOrig.estado = 'Anulada por NC';
  }

  db.ventas.unshift(nuevaNc);
  guardarBaseLocal(db);

  return {
    notaCredito: nuevaNc,
    comprobanteVisual: construirVistaComprobante(nuevaNc, db)
  };
};

// Genera un Recibo de cobro manual o imputado a una venta
export const emitirReciboManual = ({
  clienteId,
  importe,
  medioPago,
  concepto
}) => {
  const db = obtenerBaseLocal();
  const numeroRecibo = generarNumeroComprobante(db.ventas, 'Recibo');

  const nuevoRecibo = {
    id: 'V' + Date.now(),
    tipoComprobante: 'Recibo',
    numero: numeroRecibo,
    fecha: obtenerFechaHoy(),
    clienteId,
    articuloId: null,
    conceptoLibre: concepto || 'Recibo de cobro a cuenta',
    precioBase: Number(importe),
    interes: 0,
    permuta: null,
    totalComprobante: Number(importe),
    totalNetoCobrar: Number(importe),
    medioPago,
    cuotas: [],
    estado: 'Emitido'
  };

  db.ventas.unshift(nuevoRecibo);
  guardarBaseLocal(db);

  return {
    recibo: nuevoRecibo,
    comprobanteVisual: construirVistaComprobante(nuevoRecibo, db)
  };
};