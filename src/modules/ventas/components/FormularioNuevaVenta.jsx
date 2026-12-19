/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/components/FormularioNuevaVenta.jsx
 * DESCRIPCIÓN: Formulario de facturación y ventas. Incluye:
 * - Selección de Factura A o Factura B.
 * - Alta rápida de cliente nuevo sin salir de la pantalla de venta.
 * - Toma de celular usado en Permuta (entra automáticamente a Stock).
 * - Cálculo en vivo de intereses de tarjeta, cuotas semanales CC y margen neto.
 * ============================================================================
 */

import { useState, useEffect, useMemo } from 'react';
import Swal from 'sweetalert2';
import {
  UserPlus,
  Users,
  ArrowLeftRight,
  CheckCircle2,
  Smartphone
} from 'lucide-react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { registrarNuevaVenta } from '../services/ventasService';

// Coeficientes de recargo según cantidad de cuotas con Tarjeta de Crédito
const RECARGOS_TARJETA = {
  1: 0,
  3: 0.15,
  6: 0.28,
  12: 0.45,
  18: 0.65
};

export const FormularioNuevaVenta = ({
  equiposDisponibles,
  clientes,
  alVentaRegistrada
}) => {
  const [tipoComprobante, setTipoComprobante] = useState('Factura B');
  const [fecha, setFecha] = useState(obtenerFechaHoy());

  // Estado del Cliente (Existente vs Alta Rápida al Facturar)
  const [esClienteNuevo, setEsClienteNuevo] = useState(false);
  const [clienteId, setClienteId] = useState(clientes[0]?.id || 'C01');
  const [nuevoCliente, setNuevoCliente] = useState({
    nombre: '',
    dniCuit: '',
    telefono: '',
    edad: 28,
    zona: 'San Miguel Centro'
  });

  // Estado del Producto (Equipo en Stock vs Concepto Libre)
  const [esVentaLibre, setEsVentaLibre] = useState(false);
  const [articuloId, setArticuloId] = useState('');
  const [conceptoLibre, setConceptoLibre] = useState('');
  const [precioBase, setPrecioBase] = useState(0);

  // Estado de Permuta (Toma de equipo usado como parte de pago)
  const [tienePermuta, setTienePermuta] = useState(false);
  const [permuta, setPermuta] = useState({
    marca: 'Apple',
    modelo: '',
    imei: '',
    valorToma: '',
    precioReventa: ''
  });

  // Estado de Forma de Pago
  const [medioPago, setMedioPago] = useState('Transferencia');
  const [cuotasTarjeta, setCuotasTarjeta] = useState(3);
  const [entregaInicial, setEntregaInicial] = useState(0);
  const [semanas, setSemanas] = useState(5);

  // Selecciona automáticamente el primer equipo disponible al cargar
  useEffect(() => {
    if (!esVentaLibre && equiposDisponibles.length > 0 && !articuloId) {
      const primero = equiposDisponibles[0];
      setArticuloId(primero.id);
      setPrecioBase(primero.precioVenta);
    }
  }, [equiposDisponibles, esVentaLibre, articuloId]);

  const equipoSeleccionado = useMemo(
    () => equiposDisponibles.find((e) => e.id === articuloId),
    [equiposDisponibles, articuloId]
  );

  // Actualiza el precio sugerido cuando cambia el equipo elegido
  const manejarCambioEquipo = (nuevoId) => {
    setArticuloId(nuevoId);
    const encontrado = equiposDisponibles.find((e) => e.id === nuevoId);
    setPrecioBase(encontrado ? encontrado.precioVenta : 0);
  };

  // Cálculos financieros en tiempo real
  const resumenCalculos = useMemo(() => {
    const base = Number(precioBase || 0);
    const coef =
      medioPago === 'Tarjeta Crédito' ? RECARGOS_TARJETA[cuotasTarjeta] || 0 : 0;
    const interes = Math.round(base * coef);
    const totalComprobante = base + interes;
    const descuentoPermuta = tienePermuta ? Number(permuta.valorToma || 0) : 0;
    const totalNetoCobrar = Math.max(0, totalComprobante - descuentoPermuta);

    // Cálculo de cuota semanal si es Cuenta Corriente
    const saldoCC = Math.max(0, totalNetoCobrar - Number(entregaInicial || 0));
    const valorCuotaSemanal = Math.round(saldoCC / Number(semanas || 5));

    // Margen neto real del equipo vendido
    const costoEquipo = equipoSeleccionado ? equipoSeleccionado.costoTotalReal : 0;
    const margenNeto = totalComprobante - costoEquipo;

    return {
      interes,
      totalComprobante,
      descuentoPermuta,
      totalNetoCobrar,
      saldoCC,
      valorCuotaSemanal,
      margenNeto
    };
  }, [
    precioBase,
    medioPago,
    cuotasTarjeta,
    tienePermuta,
    permuta.valorToma,
    entregaInicial,
    semanas,
    equipoSeleccionado
  ]);

  const manejarConfirmarVenta = (e) => {
    e.preventDefault();
    try {
      const resultado = registrarNuevaVenta({
        tipoComprobante,
        fecha,
        esClienteNuevo,
        clienteId,
        nuevoCliente,
        esVentaLibre,
        articuloId,
        conceptoLibre,
        precioBase,
        interes: resumenCalculos.interes,
        tienePermuta,
        permuta,
        medioPago,
        cuotasTarjeta,
        entregaInicial,
        semanas
      });

      // Reseteamos campos temporales y abrimos el comprobante generado
      setTienePermuta(false);
      setPermuta({
        marca: 'Apple',
        modelo: '',
        imei: '',
        valorToma: '',
        precioReventa: ''
      });
      setEsClienteNuevo(false);
      setArticuloId('');

      alVentaRegistrada(resultado.comprobanteVisual);
    } catch (error) {
      Swal.fire({
        title: 'Revisá los datos de la venta',
        text: error.message,
        icon: 'warning',
        confirmButtonColor: '#8b5cf6',
        background: '#140e22',
        color: '#f4f4f6'
      });
    }
  };

  return (
    <form onSubmit={manejarConfirmarVenta} className="space-y-4">
      {/* BLOQUE 1: TIPO DE COMPROBANTE Y FECHA */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">
              Comprobante a Emitir
            </label>
            <select
              value={tipoComprobante}
              onChange={(e) => setTipoComprobante(e.target.value)}
              className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3 py-2.5 text-sm font-semibold text-white outline-none"
            >
              <option value="Factura B">Factura B (Cons. Final)</option>
              <option value="Factura A">Factura A (Resp. Inscripto)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
              className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
      </div>

      {/* BLOQUE 2: SELECCIÓN O ALTA RÁPIDA DE CLIENTE */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
            Datos del Cliente
          </span>

          <button
            type="button"
            onClick={() => setEsClienteNuevo(!esClienteNuevo)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8b5cf6] hover:text-violet-300 bg-[#8b5cf6]/15 px-2.5 py-1 rounded-lg transition cursor-pointer"
          >
            {esClienteNuevo ? (
              <>
                <Users className="w-3.5 h-3.5" />
                <span>Elegir existente</span>
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Cliente nuevo</span>
              </>
            )}
          </button>
        </div>

        {!esClienteNuevo ? (
          <select
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          >
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} · DNI/CUIT {c.dniCuit} ({c.zona})
              </option>
            ))}
          </select>
        ) : (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Nombre y Apellido / Razón Social *
                </label>
                <input
                  type="text"
                  value={nuevoCliente.nombre}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, nombre: e.target.value })
                  }
                  placeholder="Ej: Mariano Acosta"
                  required={esClienteNuevo}
                  className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  DNI / CUIT
                </label>
                <input
                  type="text"
                  value={nuevoCliente.dniCuit}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, dniCuit: e.target.value })
                  }
                  placeholder="Ej: 36444555"
                  className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Teléfono
                </label>
                <input
                  type="text"
                  value={nuevoCliente.telefono}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, telefono: e.target.value })
                  }
                  placeholder="381..."
                  className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Edad
                </label>
                <input
                  type="number"
                  min="16"
                  max="99"
                  value={nuevoCliente.edad}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, edad: e.target.value })
                  }
                  className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Zona / Localidad
                </label>
                <input
                  type="text"
                  value={nuevoCliente.zona}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, zona: e.target.value })
                  }
                  placeholder="Yerba Buena..."
                  className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BLOQUE 3: EQUIPO A VENDER O CONCEPTO LIBRE */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
            Detalle de Venta
          </span>

          <button
            type="button"
            onClick={() => setEsVentaLibre(!esVentaLibre)}
            className="text-xs text-[#8e89a3] hover:text-white underline cursor-pointer"
          >
            {esVentaLibre ? 'Seleccionar equipo por IMEI' : 'Cargar accesorio / concepto libre'}
          </button>
        </div>

        {!esVentaLibre ? (
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">
              Equipo Disponible en Stock ({equiposDisponibles.length})
            </label>
            <select
              value={articuloId}
              onChange={(e) => manejarCambioEquipo(e.target.value)}
              required={!esVentaLibre}
              className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              {equiposDisponibles.length === 0 ? (
                <option value="">Sin equipos disponibles en stock</option>
              ) : (
                equiposDisponibles.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.modelo} · IMEI {eq.imei} ({formatearMoneda(eq.precioVenta)})
                  </option>
                ))
              )}
            </select>
          </div>
        ) : (
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">
              Descripción del Artículo / Servicio
            </label>
            <input
              type="text"
              value={conceptoLibre}
              onChange={(e) => setConceptoLibre(e.target.value)}
              placeholder="Ej: Cargador 20W + Funda MagSafe"
              required={esVentaLibre}
              className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">
            Precio Base de Venta ($)
          </label>
          <input
            type="number"
            min="0"
            value={precioBase}
            onChange={(e) => setPrecioBase(e.target.value)}
            required
            className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#f4f4f6] outline-none"
          />
        </div>
      </div>

      {/* BLOQUE 4: PERMUTA (TOMA DE CELULAR USADO COMO PARTE DE PAGO) */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-sky-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#f4f4f6]">
              ¿Recibe Celular en Permuta?
            </span>
          </div>

          <input
            type="checkbox"
            checked={tienePermuta}
            onChange={(e) => setTienePermuta(e.target.checked)}
            className="w-4 h-4 accent-[#8b5cf6] cursor-pointer"
          />
        </div>

        {tienePermuta && (
          <div className="space-y-3 pt-2 border-t border-white/10">
            <p className="text-[11px] text-sky-400 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>
                El equipo usado ingresará automáticamente al Stock en estado <strong>En Taller</strong>.
              </span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">Marca</label>
                <select
                  value={permuta.marca}
                  onChange={(e) =>
                    setPermuta({ ...permuta, marca: e.target.value })
                  }
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="Apple">Apple</option>
                  <option value="Samsung">Samsung</option>
                  <option value="Motorola">Motorola</option>
                  <option value="Xiaomi">Xiaomi</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Modelo Recibido *
                </label>
                <input
                  type="text"
                  value={permuta.modelo}
                  onChange={(e) =>
                    setPermuta({ ...permuta, modelo: e.target.value })
                  }
                  placeholder="Ej: iPhone 12 128GB Blue"
                  required={tienePermuta}
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  IMEI Usado *
                </label>
                <input
                  type="text"
                  value={permuta.imei}
                  onChange={(e) =>
                    setPermuta({ ...permuta, imei: e.target.value })
                  }
                  placeholder="15 dígitos"
                  required={tienePermuta}
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Valor de Toma ($) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={permuta.valorToma}
                  onChange={(e) =>
                    setPermuta({ ...permuta, valorToma: e.target.value })
                  }
                  placeholder="Descuenta del cobro"
                  required={tienePermuta}
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Precio Reventa Est. ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={permuta.precioReventa}
                  onChange={(e) =>
                    setPermuta({ ...permuta, precioReventa: e.target.value })
                  }
                  placeholder="Sugerido +45%"
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BLOQUE 5: MEDIO DE PAGO Y FINANCIACIÓN */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
          Forma de Cobro
        </label>

        <select
          value={medioPago}
          onChange={(e) => setMedioPago(e.target.value)}
          className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
        >
          <option value="Efectivo">Efectivo</option>
          <option value="Transferencia">Transferencia Bancaria</option>
          <option value="Tarjeta Débito">Tarjeta de Débito</option>
          <option value="Tarjeta Crédito">Tarjeta de Crédito (1 a 18 cuotas)</option>
          <option value="Cheque">Cheque</option>
          <option value="Cuenta Corriente">Cuenta Corriente (Entrega + Cuotas Semanales)</option>
        </select>

        {medioPago === 'Tarjeta Crédito' && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs text-[#8e89a3] mb-1">Plan de Cuotas</label>
              <select
                value={cuotasTarjeta}
                onChange={(e) => setCuotasTarjeta(Number(e.target.value))}
                className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none"
              >
                <option value={1}>1 cuota (0%)</option>
                <option value={3}>3 cuotas (+15%)</option>
                <option value={6}>6 cuotas (+28%)</option>
                <option value={12}>12 cuotas (+45%)</option>
                <option value={18}>18 cuotas (+65%)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#8e89a3] mb-1">Recargo Financiero</label>
              <input
                type="text"
                readOnly
                value={formatearMoneda(resumenCalculos.interes)}
                className="w-full bg-[#0c0814] border border-white/10 rounded-xl px-3 py-2 text-sm text-amber-400 font-semibold"
              />
            </div>
          </div>
        )}

        {medioPago === 'Cuenta Corriente' && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#8e89a3] mb-1">
                  Entrega Inicial ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={entregaInicial}
                  onChange={(e) => setEntregaInicial(e.target.value)}
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#8e89a3] mb-1">
                  Plazo Semanal
                </label>
                <select
                  value={semanas}
                  onChange={(e) => setSemanas(Number(e.target.value))}
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none"
                >
                  <option value={5}>5 semanas</option>
                  <option value={10}>10 semanas</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-[#8b5cf6] font-medium">
              Saldo a financiar: {formatearMoneda(resumenCalculos.saldoCC)} en {semanas} cuotas semanales de{' '}
              <strong>{formatearMoneda(resumenCalculos.valorCuotaSemanal)}</strong>
            </p>
          </div>
        )}
      </div>

      {/* BLOQUE 6: RESUMEN TOTAL Y BOTÓN CONFIRMAR */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
        {resumenCalculos.descuentoPermuta > 0 && (
          <div className="px-4 py-2.5 flex justify-between text-xs">
            <span className="text-sky-400">Descuento por equipo en permuta</span>
            <span className="font-semibold text-sky-400">
              - {formatearMoneda(resumenCalculos.descuentoPermuta)}
            </span>
          </div>
        )}

        <div className="px-4 py-3 flex justify-between items-center">
          <span className="text-xs text-[#8e89a3]">Total Neto a Cobrar</span>
          <span className="text-xl font-extrabold text-[#34d399]">
            {formatearMoneda(resumenCalculos.totalNetoCobrar)}
          </span>
        </div>

        {!esVentaLibre && equipoSeleccionado && (
          <div className="px-4 py-2.5 flex justify-between items-center text-xs bg-[#1c1430]/50">
            <span className="text-[#8e89a3]">Margen Neto Estimado (descontando costo + taller)</span>
            <strong
              className={
                resumenCalculos.margenNeto >= 0 ? 'text-[#34d399]' : 'text-rose-400'
              }
            >
              {formatearMoneda(resumenCalculos.margenNeto)}
            </strong>
          </div>
        )}
      </div>

      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold py-3.5 rounded-2xl text-sm shadow-lg transition cursor-pointer"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>Confirmar Venta y Generar {tipoComprobante}</span>
      </button>
    </form>
  );
};