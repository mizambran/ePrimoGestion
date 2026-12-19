/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/services/reportesService.js
 * DESCRIPCIÓN: Servicio de Inteligencia Comercial y Contable (Dashboard).
 * Calcula:
 * - KPIs ejecutivos y Ticket Promedio del Día.
 * - Estado de Resultados (Ventas Netas - CMV - Gastos Estructura = Resultado Neto).
 * - Trazabilidad unitaria por IMEI (Ingreso -> Costo -> Taller -> Venta -> Ganancia).
 * - Ranking de Rotación de Artículos (Mayor/Menor rotación, límite 10/20/50).
 * - Segmentación de Clientes (Edad, Zona, Frecuencia de recompra en días).
 * - Consolidado filtrable de Deudas de Clientes y Deudas a Proveedores.
 * ============================================================================
 */

import {
  obtenerBaseLocal,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { calcularGastosArticulo } from '../../stock/services/stockService';

// Calcula diferencia en días entre dos fechas YYYY-MM-DD
const calcularDiasEntreFechas = (fechaInicio, fechaFin) => {
  if (!fechaInicio || !fechaFin) return 0;
  const f1 = new Date(fechaInicio + 'T00:00:00');
  const f2 = new Date(fechaFin + 'T00:00:00');
  const diffMs = f2.getTime() - f1.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
};

// Genera todos los indicadores y reportes del Dashboard Gerencial
export const obtenerDatosDashboard = ({ fechaDesde = '', fechaHasta = '' } = {}) => {
  const db = obtenerBaseLocal();
  const hoy = obtenerFechaHoy();

  const dentroDeRango = (fecha) => {
    if (fechaDesde && fecha < fechaDesde) return false;
    if (fechaHasta && fecha > fechaHasta) return false;
    return true;
  };

  // ==========================================================================
  // 1. TRAZABILIDAD UNITARIA POR EQUIPO (INGRESO -> COSTO -> GASTO -> VENTA -> GANANCIA)
  // ==========================================================================
  const trazabilidadEquipos = db.articulos.map((art) => {
    const gastosTaller = calcularGastosArticulo(art.id, db.gastos);
    const costoTotalReal = Number(art.costoCompra || 0) + gastosTaller;

    // Buscamos la factura activa en la que se vendió este equipo (no anulada por NC)
    const facturaVenta = db.ventas.find(
      (v) =>
        v.articuloId === art.id &&
        v.tipoComprobante.startsWith('Factura') &&
        v.estado !== 'Anulada por NC'
    );

    const cliente = facturaVenta
      ? db.clientes.find((c) => c.id === facturaVenta.clienteId)
      : null;

    const precioVentaEfectivo = facturaVenta
      ? Number(facturaVenta.precioBase || 0)
      : Number(art.precioVenta || 0);

    const gananciaNeta = precioVentaEfectivo - costoTotalReal;
    const margenPorcentaje =
      precioVentaEfectivo > 0
        ? Math.round((gananciaNeta / precioVentaEfectivo) * 100)
        : 0;

    const diasEnStock = calcularDiasEntreFechas(
      art.fechaIngreso,
      facturaVenta ? facturaVenta.fecha : hoy
    );

    return {
      id: art.id,
      codigo: art.codigo,
      modelo: art.modelo,
      marca: art.marca,
      imei: art.imei,
      estado: art.estado,
      fechaIngreso: art.fechaIngreso,
      origen: art.origen,
      origenDetalle: art.origenDetalle,
      costoCompra: Number(art.costoCompra || 0),
      gastosTaller,
      costoTotalReal,
      vendido: Boolean(facturaVenta),
      fechaVenta: facturaVenta?.fecha || null,
      numeroFactura: facturaVenta?.numero || null,
      clienteNombre: cliente?.nombre || null,
      precioVenta: precioVentaEfectivo,
      gananciaNeta,
      margenPorcentaje,
      diasEnStock
    };
  });

  // ==========================================================================
  // 2. ESTADO DE RESULTADOS (EERR) Y TICKET PROMEDIO DEL DÍA
  // ==========================================================================
  const facturasPeriodo = db.ventas.filter(
    (v) => v.tipoComprobante.startsWith('Factura') && dentroDeRango(v.fecha)
  );
  const ncPeriodo = db.ventas.filter(
    (v) => v.tipoComprobante.startsWith('Nota de Crédito') && dentroDeRango(v.fecha)
  );

  const ingresosBrutos = facturasPeriodo.reduce(
    (acum, f) => acum + Number(f.totalComprobante || 0),
    0
  );
  const devolucionesNc = ncPeriodo.reduce(
    (acum, nc) => acum + Math.abs(Number(nc.totalComprobante || 0)),
    0
  );
  const ventasNetas = ingresosBrutos - devolucionesNc;

  // CMV de los equipos efectivamente vendidos en el período (excluyendo anuladas)
  const facturasActivasPeriodo = facturasPeriodo.filter(
    (f) => f.estado !== 'Anulada por NC'
  );

  const cmvTotal = facturasActivasPeriodo.reduce((acum, f) => {
    if (!f.articuloId) return acum;
    const itemTrazado = trazabilidadEquipos.find((t) => t.id === f.articuloId);
    return acum + (itemTrazado ? itemTrazado.costoTotalReal : 0);
  }, 0);

  const utilidadBruta = ventasNetas - cmvTotal;
  const margenBrutoPct =
    ventasNetas > 0 ? ((utilidadBruta / ventasNetas) * 100).toFixed(1) : '0.0';

  // Gastos de estructura (gastos generales donde articuloId === null)
  const gastosEstructura = db.gastos.filter(
    (g) => !g.articuloId && dentroDeRango(g.fecha)
  );

  // Agrupamos gastos operativos por cuenta del Plan de Cuentas
  const mapaGastosCuenta = {};
  gastosEstructura.forEach((g) => {
    const cod = g.cuentaCodigo || '5.2.99';
    if (!mapaGastosCuenta[cod]) {
      const ctaInfo = db.planCuentas.find((c) => c.codigo === cod);
      mapaGastosCuenta[cod] = {
        codigo: cod,
        nombre: ctaInfo ? ctaInfo.nombre : 'Gastos Generales',
        total: 0
      };
    }
    mapaGastosCuenta[cod].total += Number(g.monto || 0);
  });

  const desgloseGastos = Object.values(mapaGastosCuenta).sort(
    (a, b) => b.total - a.total
  );
  const totalGastosOperativos = desgloseGastos.reduce(
    (acum, g) => acum + g.total,
    0
  );

  const resultadoNeto = utilidadBruta - totalGastosOperativos;
  const margenNetoPct =
    ventasNetas > 0 ? ((resultadoNeto / ventasNetas) * 100).toFixed(1) : '0.0';

  // Ticket promedio del día actual y ticket promedio general del período
  const facturasHoy = db.ventas.filter(
    (v) =>
      v.tipoComprobante.startsWith('Factura') &&
      v.estado !== 'Anulada por NC' &&
      v.fecha === hoy
  );
  const totalVendidoHoy = facturasHoy.reduce(
    (acum, f) => acum + Number(f.totalComprobante || 0),
    0
  );
  const ticketPromedioDia =
    facturasHoy.length > 0 ? Math.round(totalVendidoHoy / facturasHoy.length) : 0;

  const ticketPromedioGeneral =
    facturasActivasPeriodo.length > 0
      ? Math.round(
          facturasActivasPeriodo.reduce(
            (acum, f) => acum + Number(f.totalComprobante || 0),
            0
          ) / facturasActivasPeriodo.length
        )
      : 0;

  // ==========================================================================
  // 3. RANKING DE ROTACIÓN DE ARTÍCULOS (AGRUPADO POR MODELO BASE)
  // ==========================================================================
  const mapaModelos = {};
  trazabilidadEquipos.forEach((eq) => {
    const nombreNormalizado = eq.modelo.replace(/\s*\(Permuta\)\s*/i, '').trim();
    if (!mapaModelos[nombreNormalizado]) {
      mapaModelos[nombreNormalizado] = {
        modelo: nombreNormalizado,
        marca: eq.marca,
        ingresados: 0,
        vendidos: 0,
        enStock: 0,
        facturacion: 0,
        gananciaAcumulada: 0,
        sumaDias: 0
      };
    }
    const grupo = mapaModelos[nombreNormalizado];
    grupo.ingresados += 1;
    grupo.sumaDias += eq.diasEnStock;

    if (eq.vendido) {
      grupo.vendidos += 1;
      grupo.facturacion += eq.precioVenta;
      grupo.gananciaAcumulada += eq.gananciaNeta;
    } else {
      grupo.enStock += 1;
    }
  });

  const rankingRotacionBase = Object.values(mapaModelos).map((m) => ({
    ...m,
    tasaRotacionPct:
      m.ingresados > 0 ? Math.round((m.vendidos / m.ingresados) * 100) : 0,
    diasPromedio: m.ingresados > 0 ? Math.round(m.sumaDias / m.ingresados) : 0
  }));

  // ==========================================================================
  // 4. SEGMENTACIÓN DE CLIENTES (EDAD, ZONA Y FRECUENCIA DE RECOMPRA EN DÍAS)
  // ==========================================================================
  const rangosEdad = [
    { rango: '18 a 25 años', min: 18, max: 25, clientes: 0, facturado: 0 },
    { rango: '26 a 35 años', min: 26, max: 35, clientes: 0, facturado: 0 },
    { rango: '36 a 45 años', min: 36, max: 45, clientes: 0, facturado: 0 },
    { rango: '46+ años', min: 46, max: 120, clientes: 0, facturado: 0 }
  ];

  const mapaZonas = {};
  const clientesRecompra = [];
  let sumaIntervalosRecompra = 0;
  let cantidadIntervalos = 0;

  db.clientes.forEach((cli) => {
    const comprasCli = db.ventas
      .filter(
        (v) =>
          v.clienteId === cli.id &&
          v.tipoComprobante.startsWith('Factura') &&
          v.estado !== 'Anulada por NC'
      )
      .sort((a, b) => a.fecha.localeCompare(b.fecha));

    const totalCliente = comprasCli.reduce(
      (acum, c) => acum + Number(c.totalComprobante || 0),
      0
    );

    // Rango etario
    const edadNum = Number(cli.edad || 30);
    const bloqueEdad = rangosEdad.find(
      (r) => edadNum >= r.min && edadNum <= r.max
    );
    if (bloqueEdad) {
      bloqueEdad.clientes += 1;
      bloqueEdad.facturado += totalCliente;
    }

    // Zona geográfica
    const zona = cli.zona || 'Sin especificar';
    if (!mapaZonas[zona]) {
      mapaZonas[zona] = { zona, clientes: 0, operaciones: 0, facturado: 0 };
    }
    mapaZonas[zona].clientes += 1;
    mapaZonas[zona].operaciones += comprasCli.length;
    mapaZonas[zona].facturado += totalCliente;

    // Frecuencia de recompra en días (si compró 2 o más veces)
    if (comprasCli.length >= 2) {
      let diasEntreCompras = 0;
      for (let i = 1; i < comprasCli.length; i++) {
        diasEntreCompras += calcularDiasEntreFechas(
          comprasCli[i - 1].fecha,
          comprasCli[i].fecha
        );
      }
      const promedioDiasCliente = Math.round(
        diasEntreCompras / (comprasCli.length - 1)
      );
      sumaIntervalosRecompra += promedioDiasCliente;
      cantidadIntervalos += 1;

      clientesRecompra.push({
        id: cli.id,
        nombre: cli.nombre,
        zona,
        cantidadCompras: comprasCli.length,
        frecuenciaDias: promedioDiasCliente,
        totalFacturado: totalCliente
      });
    }
  });

  const segmentacionZonas = Object.values(mapaZonas).sort(
    (a, b) => b.facturado - a.facturado
  );
  const frecuenciaRecompraGlobalDias =
    cantidadIntervalos > 0
      ? Math.round(sumaIntervalosRecompra / cantidadIntervalos)
      : null;

  // ==========================================================================
  // 5. PANELES DE DEUDA DE CLIENTES Y DEUDA CON PROVEEDORES
  // ==========================================================================
  const deudasClientes = db.clientes
    .map((cli) => {
      const ventasCc = db.ventas.filter(
        (v) => v.clienteId === cli.id && Array.isArray(v.cuotas) && v.cuotas.length > 0
      );
      let saldoPendiente = 0;
      let saldoVencido = 0;
      let cuotasRestantes = 0;

      ventasCc.forEach((v) => {
        v.cuotas.forEach((c) => {
          if (!c.pagada) {
            saldoPendiente += Number(c.monto || 0);
            cuotasRestantes += 1;
            if (c.vencimiento < hoy) {
              saldoVencido += Number(c.monto || 0);
            }
          }
        });
      });

      return {
        id: cli.id,
        nombre: cli.nombre,
        telefono: cli.telefono,
        zona: cli.zona,
        saldoPendiente,
        saldoVencido,
        cuotasRestantes
      };
    })
    .filter((c) => c.saldoPendiente > 0)
    .sort((a, b) => b.saldoPendiente - a.saldoPendiente);

  const deudasProveedores = db.proveedores
    .map((prov) => {
      const facturasProv = db.compras.filter((c) => c.proveedorId === prov.id);
      const deudaBruta = facturasProv.reduce(
        (acum, f) => acum + Number(f.saldoPendiente || 0),
        0
      );
      const anticipoFavor = Number(prov.saldoAnticipo || 0);
      return {
        id: prov.id,
        razonSocial: prov.razonSocial,
        cuit: prov.cuit,
        zona: prov.zona,
        deudaBruta,
        anticipoFavor,
        saldoNetoPagar: Math.max(0, deudaBruta - anticipoFavor)
      };
    })
    .filter((p) => p.deudaBruta > 0 || p.anticipoFavor > 0)
    .sort((a, b) => b.deudaBruta - a.deudaBruta);

  // Valorización actual del inventario (Disponible + En Taller)
  const stockActivo = trazabilidadEquipos.filter((t) => !t.vendido);
  const capitalInmovilizadoCosto = stockActivo.reduce(
    (acum, s) => acum + s.costoTotalReal,
    0
  );
  const potencialVentaStock = stockActivo.reduce(
    (acum, s) => acum + s.precioVenta,
    0
  );

  return {
    kpis: {
      ventasNetas,
      resultadoNeto,
      margenNetoPct,
      ticketPromedioDia,
      cantidadVentasDia: facturasHoy.length,
      ticketPromedioGeneral,
      capitalInmovilizadoCosto,
      potencialVentaStock,
      cantidadEquiposStock: stockActivo.length,
      totalPorCobrarClientes: deudasClientes.reduce(
        (a, c) => a + c.saldoPendiente,
        0
      ),
      totalDeudaProveedores: deudasProveedores.reduce(
        (a, p) => a + p.deudaBruta,
        0
      )
    },
    eerr: {
      ingresosBrutos,
      devolucionesNc,
      ventasNetas,
      cmvTotal,
      utilidadBruta,
      margenBrutoPct,
      desgloseGastos,
      totalGastosOperativos,
      resultadoNeto,
      margenNetoPct
    },
    trazabilidadEquipos,
    rankingRotacionBase,
    segmentacion: {
      rangosEdad,
      segmentacionZonas,
      clientesRecompra: clientesRecompra.sort(
        (a, b) => a.frecuenciaDias - b.frecuenciaDias
      ),
      frecuenciaRecompraGlobalDias
    },
    deudasClientes,
    deudasProveedores
  };
};