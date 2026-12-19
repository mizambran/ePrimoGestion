/**
 * ============================================================================
 * ARCHIVO: src/modules/clientes/services/clientesService.js
 * DESCRIPCIÓN: Servicio del módulo Clientes y Cuentas Corrientes. Gestiona:
 * - Listado enriquecido de clientes (total comprado, cantidad de operaciones,
 *   saldo pendiente en cuenta corriente y última compra).
 * - Seguimiento de ventas financiadas en Cuenta Corriente (5 o 10 semanas).
 * - Agenda cronológica de cuotas próximas a vencer o vencidas.
 * - Cobro de cuotas con actualización de estado y emisión automática de Recibo.
 * ============================================================================
 */

import {
  obtenerBaseLocal,
  guardarBaseLocal,
  obtenerFechaHoy,
  generarNumeroComprobante
} from '../../shared/services/baseDatosLocalService';
import { construirVistaComprobante } from '../../ventas/services/ventasService';

// Obtiene clientes enriquecidos, cuentas corrientes activas y agenda de vencimientos
export const obtenerDatosModuloClientes = () => {
  const db = obtenerBaseLocal();
  const hoy = obtenerFechaHoy();

  // 1. Calculamos métricas comerciales y saldo deudor de cada cliente
  const clientesEnriquecidos = db.clientes.map((cli) => {
    const movimientosCliente = db.ventas.filter((v) => v.clienteId === cli.id);

    // Facturas emitidas (excluye Recibos para no duplicar facturación)
    const facturasCliente = movimientosCliente.filter((v) =>
      v.tipoComprobante.startsWith('Factura')
    );
    const notasCreditoCliente = movimientosCliente.filter((v) =>
      v.tipoComprobante.startsWith('Nota de Crédito')
    );

    const totalFacturado = facturasCliente.reduce(
      (acum, f) => acum + Number(f.totalComprobante || 0),
      0
    );
    const totalNc = notasCreditoCliente.reduce(
      (acum, nc) => acum + Number(nc.totalComprobante || 0), // ya es negativo
      0
    );

    // Deuda actual sumando cuotas impagas de todas sus ventas en CC
    let deudaPendiente = 0;
    facturasCliente.forEach((f) => {
      (f.cuotas || []).forEach((c) => {
        if (!c.pagada) deudaPendiente += Number(c.monto || 0);
      });
    });

    const ultimaFecha =
      facturasCliente.length > 0
        ? facturasCliente
            .map((f) => f.fecha)
            .sort()
            .reverse()[0]
        : cli.fechaAlta;

    return {
      ...cli,
      cantidadCompras: facturasCliente.length,
      totalComprado: Math.max(0, totalFacturado + totalNc),
      deudaPendiente,
      ultimaCompra: ultimaFecha
    };
  });

  // 2. Ventas con financiación en Cuenta Corriente
  const cuentasCorrientes = db.ventas
    .filter((v) => Array.isArray(v.cuotas) && v.cuotas.length > 0)
    .map((v) => {
      const cliente = db.clientes.find((c) => c.id === v.clienteId);
      const articulo = v.articuloId
        ? db.articulos.find((a) => a.id === v.articuloId)
        : null;

      const saldoPendiente = v.cuotas
        .filter((c) => !c.pagada)
        .reduce((acum, c) => acum + Number(c.monto || 0), 0);

      const cuotasPagadas = v.cuotas.filter((c) => c.pagada).length;

      return {
        ...v,
        clienteNombre: cliente?.nombre || 'Cliente',
        clienteTelefono: cliente?.telefono || '-',
        clienteZona: cliente?.zona || '-',
        equipoModelo: articulo ? articulo.modelo : v.conceptoLibre || 'Venta',
        saldoPendiente,
        cuotasPagadas,
        totalCuotas: v.cuotas.length
      };
    });

  // 3. Agenda plana de todas las cuotas impagas ordenadas por vencimiento
  const agendaVencimientos = [];
  cuentasCorrientes.forEach((cc) => {
    cc.cuotas.forEach((cuota) => {
      if (!cuota.pagada) {
        agendaVencimientos.push({
          ventaId: cc.id,
          numeroFactura: cc.numero,
          clienteId: cc.clienteId,
          clienteNombre: cc.clienteNombre,
          clienteTelefono: cc.clienteTelefono,
          equipoModelo: cc.equipoModelo,
          nroCuota: cuota.nro,
          totalCuotas: cc.totalCuotas,
          vencimiento: cuota.vencimiento,
          monto: Number(cuota.monto || 0),
          estaVencida: cuota.vencimiento < hoy
        });
      }
    });
  });

  agendaVencimientos.sort((a, b) => a.vencimiento.localeCompare(b.vencimiento));

  return {
    clientes: clientesEnriquecidos,
    cuentasCorrientes,
    agendaVencimientos
  };
};

// Marca una cuota como pagada, actualiza la factura si se saldó y emite el Recibo
export const cobrarCuotaCuentaCorriente = ({
  ventaId,
  nroCuota,
  medioPago = 'Transferencia'
}) => {
  const db = obtenerBaseLocal();
  const venta = db.ventas.find((v) => v.id === ventaId);
  if (!venta) {
    throw new Error('No se encontró la operación de cuenta corriente.');
  }

  const cuota = (venta.cuotas || []).find((c) => c.nro === Number(nroCuota));
  if (!cuota || cuota.pagada) {
    throw new Error('La cuota seleccionada ya fue cobrada anteriormente.');
  }

  const fechaCobro = obtenerFechaHoy();
  cuota.pagada = true;
  cuota.fechaPago = fechaCobro;
  cuota.medioPago = medioPago;

  // Verificamos si quedan cuotas pendientes; si no quedan, pasa a "Cobrada"
  const quedanPendientes = venta.cuotas.some((c) => !c.pagada);
  venta.estado = quedanPendientes ? 'Saldo Pendiente' : 'Cobrada';

  // Generamos automáticamente el Recibo oficial en el historial de comprobantes
  const articulo = venta.articuloId
    ? db.articulos.find((a) => a.id === venta.articuloId)
    : null;
  const numeroRecibo = generarNumeroComprobante(db.ventas, 'Recibo');

  const nuevoRecibo = {
    id: 'V' + Date.now(),
    tipoComprobante: 'Recibo',
    numero: numeroRecibo,
    fecha: fechaCobro,
    clienteId: venta.clienteId,
    articuloId: venta.articuloId || null,
    conceptoLibre: `Cobro Cuota #${cuota.nro}/${venta.cuotas.length} · ${
      articulo ? articulo.modelo : 'Plan Cta. Cte.'
    }`,
    comprobanteAsociado: venta.numero,
    precioBase: Number(cuota.monto),
    interes: 0,
    permuta: null,
    totalComprobante: Number(cuota.monto),
    totalNetoCobrar: Number(cuota.monto),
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

// Permite ajustar datos de contacto/zona/edad de un cliente existente desde su ficha
export const actualizarDatosContactoCliente = (clienteId, datosEditados) => {
  const db = obtenerBaseLocal();
  db.clientes = db.clientes.map((c) =>
    c.id === clienteId
      ? {
          ...c,
          dniCuit: datosEditados.dniCuit?.trim() || c.dniCuit,
          telefono: datosEditados.telefono?.trim() || c.telefono,
          edad: Number(datosEditados.edad || c.edad),
          zona: datosEditados.zona?.trim() || c.zona
        }
      : c
  );
  guardarBaseLocal(db);
};

// Obtiene todo el historial de facturas, recibos y notas de crédito de un cliente
export const obtenerHistorialCliente = (clienteId) => {
  const db = obtenerBaseLocal();
  const cliente = db.clientes.find((c) => c.id === clienteId);
  if (!cliente) return null;

  const movimientos = db.ventas
    .filter((v) => v.clienteId === clienteId)
    .map((v) => {
      const art = v.articuloId
        ? db.articulos.find((a) => a.id === v.articuloId)
        : null;
      return {
        ...v,
        detalleEquipo: art ? art.modelo : v.conceptoLibre || 'Operación'
      };
    });

  return {
    cliente,
    movimientos
  };
};