/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/components/FormularioNuevaVenta.jsx
 * DESCRIPCIÓN: Venta en 3 pasos, una cosa por pantalla:
 *   1) Cliente (existente o alta rápida, sin salir de la venta).
 *   2) Venta (equipo del stock u otro concepto, precio y permuta). Si se
 *      recibe un celular en permuta, entra solo al stock en estado "En Taller".
 *   3) Cobro (forma de pago, comprobante y resumen con el margen).
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';
import { registrarNuevaVenta } from '../services/ventasService';

// Recargo según la cantidad de cuotas con tarjeta de crédito
const RECARGOS_TARJETA = {
  1: 0,
  3: 0.15,
  6: 0.28,
  12: 0.45,
  18: 0.65
};

const PASOS = ['Cliente', 'Venta', 'Cobro'];

const OPCIONES_CLIENTE = [
  { id: 'existente', etiqueta: 'Cliente existente' },
  { id: 'nuevo', etiqueta: 'Cliente nuevo' }
];

const OPCIONES_PRODUCTO = [
  { id: 'equipo', etiqueta: 'Equipo del stock' },
  { id: 'libre', etiqueta: 'Accesorio u otro' }
];

const Linea = ({ etiqueta, valor, clase = 'text-texto' }) => (
  <div className="flex justify-between gap-3 text-sm">
    <span className="text-suave">{etiqueta}</span>
    <span className={clase}>{valor}</span>
  </div>
);

export const FormularioNuevaVenta = ({
  equiposDisponibles,
  clientes,
  alVentaRegistrada
}) => {
  const [paso, setPaso] = useState(1);
  const [error, setError] = useState('');

  // Paso 1: cliente
  const [clienteModo, setClienteModo] = useState('existente');
  const [clienteId, setClienteId] = useState(clientes[0]?.id || '');
  const [nuevoCliente, setNuevoCliente] = useState({
    nombre: '',
    dniCuit: '',
    telefono: '',
    edad: 28,
    zona: 'San Miguel Centro'
  });

  // Paso 2: venta
  const [productoModo, setProductoModo] = useState('equipo');
  const [articuloId, setArticuloId] = useState(equiposDisponibles[0]?.id || '');
  const [conceptoLibre, setConceptoLibre] = useState('');
  const [precioBase, setPrecioBase] = useState(equiposDisponibles[0]?.precioVenta || 0);
  const [tienePermuta, setTienePermuta] = useState(false);
  const [permuta, setPermuta] = useState({
    marca: 'Apple',
    modelo: '',
    imei: '',
    valorToma: '',
    precioReventa: ''
  });

  // Paso 3: cobro
  const [tipoComprobante, setTipoComprobante] = useState('Factura B');
  const [fecha, setFecha] = useState(obtenerFechaHoy());
  const [medioPago, setMedioPago] = useState('Transferencia');
  const [cuotasTarjeta, setCuotasTarjeta] = useState(3);
  const [entregaInicial, setEntregaInicial] = useState(0);
  const [semanas, setSemanas] = useState(5);

  const esClienteNuevo = clienteModo === 'nuevo';
  const esVentaLibre = productoModo === 'libre';

  const zonasConocidas = useMemo(
    () => Array.from(new Set(clientes.map((c) => c.zona).filter(Boolean))),
    [clientes]
  );

  const equipoSeleccionado = useMemo(
    () => equiposDisponibles.find((e) => e.id === articuloId),
    [equiposDisponibles, articuloId]
  );

  const clienteElegido = clientes.find((c) => c.id === clienteId);

  const cambiarEquipo = (nuevoId) => {
    setArticuloId(nuevoId);
    const encontrado = equiposDisponibles.find((e) => e.id === nuevoId);
    setPrecioBase(encontrado ? encontrado.precioVenta : 0);
  };

  // Cálculos en vivo: recargo, permuta, total y cuota semanal
  const calculos = useMemo(() => {
    const base = Number(precioBase || 0);
    const coeficiente =
      medioPago === 'Tarjeta Crédito' ? RECARGOS_TARJETA[cuotasTarjeta] || 0 : 0;
    const interes = Math.round(base * coeficiente);
    const totalComprobante = base + interes;
    const descuentoPermuta = tienePermuta ? Number(permuta.valorToma || 0) : 0;
    const totalNetoCobrar = Math.max(0, totalComprobante - descuentoPermuta);

    const saldoCC = Math.max(0, totalNetoCobrar - Number(entregaInicial || 0));
    const valorCuotaSemanal = Math.round(saldoCC / Number(semanas || 5));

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

  // Devuelve un mensaje si el paso actual está incompleto
  const validarPaso = (numeroPaso) => {
    if (numeroPaso === 1) {
      if (esClienteNuevo && !nuevoCliente.nombre.trim()) {
        return 'Escribí el nombre del cliente nuevo.';
      }
      if (!esClienteNuevo && !clienteId) {
        return 'Elegí un cliente.';
      }
    }

    if (numeroPaso === 2) {
      if (!esVentaLibre && !articuloId) {
        return 'Elegí un equipo del stock o pasá a "Accesorio u otro".';
      }
      if (esVentaLibre && !conceptoLibre.trim()) {
        return 'Escribí qué se vende.';
      }
      if (Number(precioBase) <= 0) {
        return 'El precio tiene que ser mayor a cero.';
      }
      if (tienePermuta) {
        if (!permuta.modelo.trim() || !permuta.imei.trim()) {
          return 'Completá el modelo y el IMEI del celular recibido.';
        }
        if (Number(permuta.valorToma) <= 0) {
          return 'Indicá el valor de toma del celular recibido.';
        }
      }
    }

    if (numeroPaso === 3 && medioPago === 'Cuenta Corriente') {
      if (!esClienteNuevo && clienteElegido?.nombre === 'Consumidor Final') {
        return 'A Consumidor Final no se le puede vender en cuenta corriente. Volvé al paso 1 y elegí o cargá un cliente.';
      }
      if (Number(entregaInicial) > calculos.totalNetoCobrar) {
        return 'La entrega inicial no puede ser mayor al total a cobrar.';
      }
    }

    return '';
  };

  const avanzar = () => {
    const mensaje = validarPaso(paso);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    setError('');
    setPaso((p) => p + 1);
  };

  const retroceder = () => {
    setError('');
    setPaso((p) => p - 1);
  };

  const confirmarVenta = () => {
    const mensaje = validarPaso(3);
    if (mensaje) {
      setError(mensaje);
      return;
    }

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
        interes: calculos.interes,
        tienePermuta,
        permuta,
        medioPago,
        cuotasTarjeta,
        entregaInicial,
        semanas
      });
      alVentaRegistrada(resultado.comprobanteVisual);
    } catch (errorVenta) {
      setError(errorVenta.message);
    }
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    if (paso < 3) avanzar();
    else confirmarVenta();
  };

  return (
    <form onSubmit={manejarEnvio} className="space-y-5">
      {/* Indicador de pasos */}
      <div className="space-y-2">
        <div className="flex gap-1.5">
          {PASOS.map((nombre, i) => (
            <div
              key={nombre}
              className={`h-1.5 flex-1 rounded-full ${
                i + 1 <= paso ? 'bg-marca' : 'bg-campo'
              }`}
            />
          ))}
        </div>
        <div className="text-sm text-suave">
          Paso {paso} de {PASOS.length} ·{' '}
          <span className="text-texto font-medium">{PASOS[paso - 1]}</span>
        </div>
      </div>

      {/* PASO 1: CLIENTE */}
      {paso === 1 && (
        <div className="space-y-4">
          <Segmentado
            opciones={OPCIONES_CLIENTE}
            valor={clienteModo}
            alCambiar={setClienteModo}
          />

          {!esClienteNuevo ? (
            <div>
              <label className="etiqueta">Cliente</label>
              <select
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                className="campo"
              >
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} · DNI/CUIT {c.dniCuit}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="etiqueta">Nombre y apellido o razón social</label>
                <input
                  type="text"
                  value={nuevoCliente.nombre}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, nombre: e.target.value })
                  }
                  placeholder="Ej: Mariano Acosta"
                  className="campo"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta">DNI o CUIT</label>
                  <input
                    type="text"
                    value={nuevoCliente.dniCuit}
                    onChange={(e) =>
                      setNuevoCliente({ ...nuevoCliente, dniCuit: e.target.value })
                    }
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta">Teléfono</label>
                  <input
                    type="text"
                    value={nuevoCliente.telefono}
                    onChange={(e) =>
                      setNuevoCliente({ ...nuevoCliente, telefono: e.target.value })
                    }
                    placeholder="381..."
                    className="campo"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta">Edad</label>
                  <input
                    type="number"
                    min="16"
                    max="99"
                    value={nuevoCliente.edad}
                    onChange={(e) =>
                      setNuevoCliente({ ...nuevoCliente, edad: e.target.value })
                    }
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta">Zona o localidad</label>
                  <input
                    type="text"
                    list="zonas-conocidas"
                    value={nuevoCliente.zona}
                    onChange={(e) =>
                      setNuevoCliente({ ...nuevoCliente, zona: e.target.value })
                    }
                    className="campo"
                  />
                  <datalist id="zonas-conocidas">
                    {zonasConocidas.map((z) => (
                      <option key={z} value={z} />
                    ))}
                  </datalist>
                </div>
              </div>

              <p className="text-sm text-suave">
                El cliente queda guardado al confirmar la venta.
              </p>
            </div>
          )}
        </div>
      )}

      {/* PASO 2: VENTA */}
      {paso === 2 && (
        <div className="space-y-4">
          <Segmentado
            opciones={OPCIONES_PRODUCTO}
            valor={productoModo}
            alCambiar={setProductoModo}
          />

          {!esVentaLibre ? (
            <div>
              <label className="etiqueta">
                Equipo disponible ({equiposDisponibles.length})
              </label>
              <select
                value={articuloId}
                onChange={(e) => cambiarEquipo(e.target.value)}
                className="campo"
              >
                {equiposDisponibles.length === 0 ? (
                  <option value="">No hay equipos disponibles</option>
                ) : (
                  equiposDisponibles.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.modelo} · IMEI {eq.imei} · {formatearMoneda(eq.precioVenta)}
                    </option>
                  ))
                )}
              </select>
            </div>
          ) : (
            <div>
              <label className="etiqueta">Qué se vende</label>
              <input
                type="text"
                value={conceptoLibre}
                onChange={(e) => setConceptoLibre(e.target.value)}
                placeholder="Ej: Cargador 20W y funda"
                className="campo"
              />
            </div>
          )}

          <div>
            <label className="etiqueta">Precio ($)</label>
            <input
              type="number"
              min="0"
              value={precioBase}
              onChange={(e) => setPrecioBase(e.target.value)}
              className="campo text-base font-semibold"
            />
          </div>

          {/* Permuta */}
          <label className="tarjeta p-3.5 flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={tienePermuta}
              onChange={(e) => setTienePermuta(e.target.checked)}
              className="size-4 accent-marca"
            />
            <span className="text-sm text-texto">
              Recibo un celular como parte de pago (permuta)
            </span>
          </label>

          {tienePermuta && (
            <div className="tarjeta p-4 space-y-3">
              <p className="text-sm text-suave">
                El celular recibido entra solo al stock, en estado &quot;En taller&quot;,
                para revisarlo antes de venderlo.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="etiqueta">Marca</label>
                  <select
                    value={permuta.marca}
                    onChange={(e) => setPermuta({ ...permuta, marca: e.target.value })}
                    className="campo"
                  >
                    <option value="Apple">Apple</option>
                    <option value="Samsung">Samsung</option>
                    <option value="Motorola">Motorola</option>
                    <option value="Xiaomi">Xiaomi</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="etiqueta">Modelo recibido</label>
                  <input
                    type="text"
                    value={permuta.modelo}
                    onChange={(e) => setPermuta({ ...permuta, modelo: e.target.value })}
                    placeholder="Ej: iPhone 12 128GB Blue"
                    className="campo"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="etiqueta">IMEI</label>
                  <input
                    type="text"
                    value={permuta.imei}
                    onChange={(e) => setPermuta({ ...permuta, imei: e.target.value })}
                    placeholder="15 dígitos"
                    className="campo font-mono"
                  />
                </div>
                <div>
                  <label className="etiqueta">Valor de toma ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={permuta.valorToma}
                    onChange={(e) =>
                      setPermuta({ ...permuta, valorToma: e.target.value })
                    }
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta">Reventa estimada ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={permuta.precioReventa}
                    onChange={(e) =>
                      setPermuta({ ...permuta, precioReventa: e.target.value })
                    }
                    placeholder="Opcional"
                    className="campo"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PASO 3: COBRO */}
      {paso === 3 && (
        <div className="space-y-4">
          <div>
            <label className="etiqueta">Forma de cobro</label>
            <select
              value={medioPago}
              onChange={(e) => setMedioPago(e.target.value)}
              className="campo"
            >
              <option value="Efectivo">Efectivo</option>
              <option value="Transferencia">Transferencia</option>
              <option value="Tarjeta Débito">Tarjeta de débito</option>
              <option value="Tarjeta Crédito">Tarjeta de crédito</option>
              <option value="Cheque">Cheque</option>
              <option value="Cuenta Corriente">Cuenta corriente (entrega y cuotas)</option>
            </select>
          </div>

          {medioPago === 'Tarjeta Crédito' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="etiqueta">Cuotas</label>
                <select
                  value={cuotasTarjeta}
                  onChange={(e) => setCuotasTarjeta(Number(e.target.value))}
                  className="campo"
                >
                  <option value={1}>1 cuota (sin recargo)</option>
                  <option value={3}>3 cuotas (+15%)</option>
                  <option value={6}>6 cuotas (+28%)</option>
                  <option value={12}>12 cuotas (+45%)</option>
                  <option value={18}>18 cuotas (+65%)</option>
                </select>
              </div>
              <div>
                <label className="etiqueta">Recargo</label>
                <input
                  type="text"
                  readOnly
                  value={formatearMoneda(calculos.interes)}
                  className="campo"
                />
              </div>
            </div>
          )}

          {medioPago === 'Cuenta Corriente' && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta">Entrega inicial ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={entregaInicial}
                    onChange={(e) => setEntregaInicial(e.target.value)}
                    className="campo"
                  />
                </div>
                <div>
                  <label className="etiqueta">Plazo</label>
                  <select
                    value={semanas}
                    onChange={(e) => setSemanas(Number(e.target.value))}
                    className="campo"
                  >
                    <option value={5}>5 semanas</option>
                    <option value={10}>10 semanas</option>
                  </select>
                </div>
              </div>
              <p className="text-sm text-marca">
                Se financian {formatearMoneda(calculos.saldoCC)} en {semanas} cuotas
                semanales de {formatearMoneda(calculos.valorCuotaSemanal)}.
              </p>
            </div>
          )}

          <div>
            <label className="etiqueta">Comprobante</label>
            <select
              value={tipoComprobante}
              onChange={(e) => setTipoComprobante(e.target.value)}
              className="campo"
            >
              <option value="Factura B">Factura B (consumidor final)</option>
              <option value="Factura A">Factura A (responsable inscripto)</option>
            </select>
          </div>

          <details className="group">
            <summary className="cursor-pointer text-sm font-medium text-suave group-open:text-texto">
              Cambiar la fecha de la venta
            </summary>
            <div className="mt-3">
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="campo"
              />
            </div>
          </details>

          {/* Resumen */}
          <div className="tarjeta p-4 space-y-2">
            <Linea
              etiqueta="Cliente"
              valor={
                esClienteNuevo
                  ? nuevoCliente.nombre || 'Cliente nuevo'
                  : clienteElegido?.nombre || '-'
              }
            />
            <Linea
              etiqueta="Venta"
              valor={
                esVentaLibre
                  ? conceptoLibre || '-'
                  : equipoSeleccionado?.modelo || '-'
              }
            />
            <Linea etiqueta="Precio" valor={formatearMoneda(precioBase)} />
            {calculos.interes > 0 && (
              <Linea etiqueta="Recargo de tarjeta" valor={formatearMoneda(calculos.interes)} />
            )}
            {calculos.descuentoPermuta > 0 && (
              <Linea
                etiqueta="Celular recibido en permuta"
                valor={`- ${formatearMoneda(calculos.descuentoPermuta)}`}
                clase="text-alerta"
              />
            )}

            <div className="flex justify-between items-baseline pt-2 border-t border-linea">
              <span className="font-semibold text-texto">Total a cobrar</span>
              <span className="text-xl font-semibold text-positivo">
                {formatearMoneda(calculos.totalNetoCobrar)}
              </span>
            </div>

            {!esVentaLibre && equipoSeleccionado && (
              <Linea
                etiqueta="Margen estimado (costo y taller incluidos)"
                valor={formatearMoneda(calculos.margenNeto)}
                clase={calculos.margenNeto >= 0 ? 'text-positivo' : 'text-negativo'}
              />
            )}
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-negativo">
          {error}
        </p>
      )}

      {/* Navegación entre pasos */}
      <div className="flex gap-3">
        {paso > 1 && (
          <button type="button" onClick={retroceder} className="btn btn-suave">
            <ArrowLeft className="size-4" />
            <span>Atrás</span>
          </button>
        )}

        <button type="submit" className="btn btn-primario flex-1 py-3">
          {paso < 3 ? 'Siguiente' : `Confirmar y generar ${tipoComprobante}`}
        </button>
      </div>
    </form>
  );
};
