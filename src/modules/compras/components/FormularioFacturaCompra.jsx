/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/components/FormularioFacturaCompra.jsx
 * DESCRIPCIÓN: Carga de facturas de compra. Cada línea puede ser:
 *   1) Equipo con IMEI: entra solo al stock (una unidad por línea).
 *   2) Gasto del negocio (luz, alquiler, servicios): se imputa al Estado de
 *      Resultados.
 *   3) Ítem sin código (descuento, bonificación, flete): se carga con precio
 *      negativo si resta.
 * Calcula en vivo el neto, el IVA (21%, 10,5%, 27% o 0%) y el total de cada
 * línea y de la factura.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { registrarFacturaCompra } from '../services/comprasService';

const TIPOS_LINEA = [
  { id: 'equipo', etiqueta: 'Equipo (entra al stock)' },
  { id: 'gasto', etiqueta: 'Gasto del negocio (luz, alquiler, servicios)' },
  { id: 'libre', etiqueta: 'Otro ítem (descuento, flete)' }
];

const crearLineaVacia = (tipoLinea = 'equipo') => ({
  idTemporal: Date.now() + Math.random(),
  tipoLinea,
  codigo: '',
  marca: 'Apple',
  descripcion: '',
  imei: '',
  cantidad: 1,
  precioNeto: '',
  alicuotaIva: tipoLinea === 'gasto' ? 27 : 21,
  precioVentaSugerido: '',
  cuentaCodigo: '5.2.04'
});

export const FormularioFacturaCompra = ({
  proveedores,
  planCuentas,
  alFacturaGuardada
}) => {
  const cuentasGasto = planCuentas.filter((c) => c.tipo === 'Gasto');

  const [proveedorId, setProveedorId] = useState(proveedores[0]?.id || '');
  const [tipoComprobante, setTipoComprobante] = useState('Factura A');
  const [numero, setNumero] = useState('');
  const [fecha, setFecha] = useState(obtenerFechaHoy());
  const [condicionPago, setCondicionPago] = useState('Cuenta Corriente');
  const [items, setItems] = useState(() => [crearLineaVacia('equipo')]);
  const [error, setError] = useState('');

  const agregarLinea = (tipoLinea) => {
    setItems((prev) => [...prev, crearLineaVacia(tipoLinea)]);
  };

  const quitarLinea = (idTemporal) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((item) => item.idTemporal !== idTemporal));
  };

  const actualizarLinea = (idTemporal, campo, valor) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.idTemporal !== idTemporal) return item;
        const actualizado = { ...item, [campo]: valor };

        // Al cambiar el tipo de línea se sugiere la alícuota habitual
        if (campo === 'tipoLinea') {
          actualizado.alicuotaIva = valor === 'gasto' ? 27 : 21;
          if (valor !== 'equipo') {
            actualizado.codigo = '';
            actualizado.imei = '';
          }
        }
        return actualizado;
      })
    );
  };

  // Neto, IVA y total de cada línea y de la factura
  const calculos = useMemo(() => {
    let totalNeto = 0;
    let totalIva = 0;
    let totalGeneral = 0;

    const lineasCalculadas = items.map((item) => {
      // Un equipo con IMEI es una sola unidad por línea
      const cantidad = item.tipoLinea === 'equipo' ? 1 : Number(item.cantidad || 1);
      const netoUnitario = Number(item.precioNeto || 0);
      const alicuota = Number(item.alicuotaIva ?? 21);

      const subtotalNeto = netoUnitario * cantidad;
      const montoIva = Math.round(subtotalNeto * (alicuota / 100));
      const totalLinea = subtotalNeto + montoIva;

      totalNeto += subtotalNeto;
      totalIva += montoIva;
      totalGeneral += totalLinea;

      return { ...item, cantidad, subtotalNeto, montoIva, totalLinea };
    });

    return { lineasCalculadas, totalNeto, totalIva, totalGeneral };
  }, [items]);

  const manejarEnvio = (e) => {
    e.preventDefault();
    setError('');
    try {
      const resultado = registrarFacturaCompra({
        proveedorId,
        tipoComprobante,
        numero,
        fecha,
        condicionPago,
        items: calculos.lineasCalculadas
      });
      alFacturaGuardada(resultado.comprobanteVisual);
    } catch (errorCompra) {
      setError(errorCompra.message);
    }
  };

  return (
    <form onSubmit={manejarEnvio} className="space-y-5">
      {/* Cabecera */}
      <div className="space-y-3">
        <div>
          <label className="etiqueta">Proveedor</label>
          <select
            value={proveedorId}
            onChange={(e) => setProveedorId(e.target.value)}
            className="campo"
          >
            {proveedores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.razonSocial} · CUIT {p.cuit}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="etiqueta">Comprobante</label>
            <select
              value={tipoComprobante}
              onChange={(e) => setTipoComprobante(e.target.value)}
              className="campo"
            >
              <option value="Factura A">Factura A</option>
              <option value="Factura C">Factura C</option>
              <option value="Ticket / Servicio">Ticket o servicio</option>
            </select>
          </div>

          <div>
            <label className="etiqueta">Número</label>
            <input
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="0001-00001234"
              required
              className="campo font-mono"
            />
          </div>

          <div>
            <label className="etiqueta">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
              className="campo"
            />
          </div>

          <div>
            <label className="etiqueta">Pago</label>
            <select
              value={condicionPago}
              onChange={(e) => setCondicionPago(e.target.value)}
              className="campo"
            >
              <option value="Cuenta Corriente">A pagar después</option>
              <option value="Contado">Ya pagada (contado)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Líneas de la factura */}
      <div className="space-y-3">
        <div className="text-sm font-medium text-suave">
          Detalle ({items.length} {items.length === 1 ? 'línea' : 'líneas'})
        </div>

        {calculos.lineasCalculadas.map((item, indice) => (
          <div key={item.idTemporal} className="tarjeta p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm text-suave">{indice + 1}.</span>
                <select
                  value={item.tipoLinea}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'tipoLinea', e.target.value)
                  }
                  aria-label="Tipo de línea"
                  className="campo w-auto py-1.5"
                >
                  {TIPOS_LINEA.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.etiqueta}
                    </option>
                  ))}
                </select>
              </div>

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => quitarLinea(item.idTemporal)}
                  aria-label="Quitar línea"
                  className="p-2 rounded-lg text-suave hover:text-negativo hover:bg-campo transition cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>

            {/* Datos propios del equipo */}
            {item.tipoLinea === 'equipo' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="etiqueta">IMEI de la unidad</label>
                  <input
                    type="text"
                    value={item.imei}
                    onChange={(e) =>
                      actualizarLinea(item.idTemporal, 'imei', e.target.value)
                    }
                    placeholder="15 dígitos"
                    required
                    className="campo font-mono"
                  />
                </div>

                <div>
                  <label className="etiqueta">Marca</label>
                  <select
                    value={item.marca}
                    onChange={(e) =>
                      actualizarLinea(item.idTemporal, 'marca', e.target.value)
                    }
                    className="campo"
                  >
                    <option value="Apple">Apple</option>
                    <option value="Samsung">Samsung</option>
                    <option value="Motorola">Motorola</option>
                    <option value="Xiaomi">Xiaomi</option>
                    <option value="Otras">Otras</option>
                  </select>
                </div>
              </div>
            )}

            {/* Categoría del gasto */}
            {item.tipoLinea === 'gasto' && (
              <div>
                <label className="etiqueta">Categoría del gasto</label>
                <select
                  value={item.cuentaCodigo}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'cuentaCodigo', e.target.value)
                  }
                  className="campo"
                >
                  {cuentasGasto.map((c) => (
                    <option key={c.codigo} value={c.codigo}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="etiqueta">
                {item.tipoLinea === 'equipo' ? 'Modelo' : 'Descripción'}
              </label>
              <input
                type="text"
                value={item.descripcion}
                onChange={(e) =>
                  actualizarLinea(item.idTemporal, 'descripcion', e.target.value)
                }
                placeholder={
                  item.tipoLinea === 'gasto'
                    ? 'Ej: Luz diciembre'
                    : item.tipoLinea === 'libre'
                    ? 'Ej: Descuento por pago, flete'
                    : 'Ej: iPhone 14 128GB Midnight'
                }
                required
                className="campo"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {item.tipoLinea !== 'equipo' && (
                <div>
                  <label className="etiqueta">Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    value={item.cantidad}
                    onChange={(e) =>
                      actualizarLinea(item.idTemporal, 'cantidad', e.target.value)
                    }
                    required
                    className="campo"
                  />
                </div>
              )}

              <div className={item.tipoLinea === 'equipo' ? 'sm:col-span-2' : ''}>
                <label className="etiqueta">Precio neto ($)</label>
                <input
                  type="number"
                  step="any"
                  value={item.precioNeto}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'precioNeto', e.target.value)
                  }
                  placeholder={item.tipoLinea === 'libre' ? 'Negativo si resta' : ''}
                  required
                  className="campo"
                />
              </div>

              <div>
                <label className="etiqueta">IVA</label>
                <select
                  value={item.alicuotaIva}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'alicuotaIva', Number(e.target.value))
                  }
                  className="campo"
                >
                  <option value={21}>21%</option>
                  <option value={10.5}>10,5%</option>
                  <option value={27}>27%</option>
                  <option value={0}>0% (exento)</option>
                </select>
              </div>

              {item.tipoLinea === 'equipo' && (
                <div>
                  <label className="etiqueta">Venta sugerida ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={item.precioVentaSugerido}
                    onChange={(e) =>
                      actualizarLinea(
                        item.idTemporal,
                        'precioVentaSugerido',
                        e.target.value
                      )
                    }
                    placeholder="Auto +45%"
                    className="campo"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-between items-baseline pt-2 border-t border-linea text-sm">
              <span className="text-suave">
                IVA {item.alicuotaIva}%: {formatearMoneda(item.montoIva)}
              </span>
              <span
                className={`font-semibold ${
                  item.totalLinea < 0 ? 'text-negativo' : 'text-texto'
                }`}
              >
                Total de la línea: {formatearMoneda(item.totalLinea)}
              </span>
            </div>
          </div>
        ))}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => agregarLinea('equipo')}
            className="btn btn-suave py-2"
          >
            <Plus className="size-4" />
            <span>Equipo</span>
          </button>
          <button
            type="button"
            onClick={() => agregarLinea('gasto')}
            className="btn btn-suave py-2"
          >
            <Plus className="size-4" />
            <span>Gasto</span>
          </button>
          <button
            type="button"
            onClick={() => agregarLinea('libre')}
            className="btn btn-suave py-2"
          >
            <Plus className="size-4" />
            <span>Descuento o flete</span>
          </button>
        </div>
      </div>

      {/* Totales */}
      <div className="tarjeta p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-suave">Neto</span>
          <span className="text-texto">{formatearMoneda(calculos.totalNeto)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-suave">IVA</span>
          <span className="text-texto">{formatearMoneda(calculos.totalIva)}</span>
        </div>
        <div className="flex justify-between items-baseline pt-2 border-t border-linea">
          <span className="font-semibold text-texto">Total de la factura</span>
          <span className="text-xl font-semibold text-texto">
            {formatearMoneda(calculos.totalGeneral)}
          </span>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-negativo">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-primario w-full py-3">
        Registrar factura de compra
      </button>
    </form>
  );
};
