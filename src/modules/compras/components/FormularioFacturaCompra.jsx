/**
 * ============================================================================
 * ARCHIVO: src/modules/compras/components/FormularioFacturaCompra.jsx
 * DESCRIPCIÓN: Formulario de carga de Facturas de Compra.
 * - Soporta 3 tipos de línea:
 *   1) Equipo con IMEI (ingresa automáticamente al inventario Stock).
 *   2) Gasto de Estructura / Servicio (ej: Luz IVA 27%, Alquiler -> imputa a EERR).
 *   3) Ítem sin código (descuentos negativos, bonificaciones, fletes).
 * - Calcula en tiempo real Neto, Monto IVA por alícuota (21%, 10.5%, 27%, 0%)
 *   y Total por línea y general.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Smartphone,
  Zap,
  Tag
} from 'lucide-react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { registrarFacturaCompra } from '../services/comprasService';

const crearLineaVacia = (tipoLinea = 'equipo') => ({
  idTemporal: Date.now() + Math.random(),
  tipoLinea,
  codigo: tipoLinea === 'equipo' ? 'CEL-NEW' : '',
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
  const [proveedorId, setProveedorId] = useState(proveedores[0]?.id || 'P01');
  const [tipoComprobante, setTipoComprobante] = useState('Factura A');
  const [numero, setNumero] = useState('0001-00001250');
  const [fecha, setFecha] = useState(obtenerFechaHoy());
  const [condicionPago, setCondicionPago] = useState('Cuenta Corriente');

  const [items, setItems] = useState([crearLineaVacia('equipo')]);

  // Agrega una nueva línea según su naturaleza
  const agregarLinea = (tipoLinea) => {
    setItems((prev) => [...prev, crearLineaVacia(tipoLinea)]);
  };

  // Elimina una línea de la factura
  const quitarLinea = (idTemporal) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((item) => item.idTemporal !== idTemporal));
  };

  // Actualiza un campo puntual de una línea
  const actualizarLinea = (idTemporal, campo, valor) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.idTemporal !== idTemporal) return item;
        const actualizado = { ...item, [campo]: valor };

        // Si cambia el tipo de línea, sugerimos la alícuota habitual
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

  // Cálculos automáticos línea por línea y totales generales
  const calculos = useMemo(() => {
    let totalNeto = 0;
    let totalIva = 0;
    let totalGeneral = 0;

    const lineasCalculadas = items.map((item) => {
      const cant = Number(item.cantidad || 1);
      const netoUnit = Number(item.precioNeto || 0);
      const alic = Number(item.alicuotaIva ?? 21);

      const subtotalNeto = netoUnit * cant;
      const montoIva = Math.round(subtotalNeto * (alic / 100));
      const totalLinea = subtotalNeto + montoIva;

      totalNeto += subtotalNeto;
      totalIva += montoIva;
      totalGeneral += totalLinea;

      return {
        ...item,
        subtotalNeto,
        montoIva,
        totalLinea
      };
    });

    return {
      lineasCalculadas,
      totalNeto,
      totalIva,
      totalGeneral
    };
  }, [items]);

  const manejarGuardarFactura = (e) => {
    e.preventDefault();
    try {
      const resultado = registrarFacturaCompra({
        proveedorId,
        tipoComprobante,
        numero,
        fecha,
        condicionPago,
        items: calculos.lineasCalculadas
      });

      setItems([crearLineaVacia('equipo')]);
      alFacturaGuardada(resultado.comprobanteVisual);
    } catch (error) {
      Swal.fire({
        title: 'Revisá los datos de compra',
        text: error.message,
        icon: 'warning',
        confirmButtonColor: '#8b5cf6',
        background: '#140e22',
        color: '#f4f4f6'
      });
    }
  };

  return (
    <form onSubmit={manejarGuardarFactura} className="space-y-4">
      {/* CABECERA DEL COMPROBANTE DE COMPRA */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3">
        <div>
          <label className="block text-xs text-[#8e89a3] mb-1">Proveedor</label>
          <select
            value={proveedorId}
            onChange={(e) => setProveedorId(e.target.value)}
            className="w-full bg-[#1c1430] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
          >
            {proveedores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.razonSocial} · CUIT {p.cuit}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-[11px] text-[#8e89a3] mb-1">Tipo</label>
            <select
              value={tipoComprobante}
              onChange={(e) => setTipoComprobante(e.target.value)}
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
            >
              <option value="Factura A">Factura A</option>
              <option value="Factura C">Factura C</option>
              <option value="Ticket / Servicio">Ticket / Servicio</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[#8e89a3] mb-1">
              N° Comprobante *
            </label>
            <input
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="0001-00001234"
              required
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8e89a3] mb-1">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8e89a3] mb-1">Condición</label>
            <select
              value={condicionPago}
              onChange={(e) => setCondicionPago(e.target.value)}
              className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
            >
              <option value="Cuenta Corriente">Cuenta Corriente</option>
              <option value="Contado">Contado (Pagada)</option>
            </select>
          </div>
        </div>
      </div>

      {/* BOTONERA PARA AGREGAR DISTINTOS TIPOS DE ÍTEMS */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#8e89a3]">
          Detalle de Ítems ({items.length})
        </span>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => agregarLinea('equipo')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#8b5cf6]/20 hover:bg-[#8b5cf6]/30 text-[#8b5cf6] text-xs font-semibold transition cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>+ Equipo Stock</span>
          </button>

          <button
            type="button"
            onClick={() => agregarLinea('gasto')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-amber-400 text-xs font-semibold transition cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>+ Gasto Estructura (Luz/Serv)</span>
          </button>

          <button
            type="button"
            onClick={() => agregarLinea('libre')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[#f4f4f6] text-xs font-semibold transition cursor-pointer"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>+ Ítem s/Código (Dto/Flete)</span>
          </button>
        </div>
      </div>

      {/* LISTA DE LÍNEAS DE LA FACTURA */}
      <div className="space-y-3">
        {calculos.lineasCalculadas.map((item, idx) => (
          <div
            key={item.idTemporal}
            className="bg-[#140e22] border border-white/10 rounded-2xl p-4 space-y-3"
          >
            {/* Cabecera de la línea */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#8e89a3]">#{idx + 1}</span>
                <select
                  value={item.tipoLinea}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'tipoLinea', e.target.value)
                  }
                  className="bg-[#1c1430] border border-white/10 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#f4f4f6] outline-none"
                >
                  <option value="equipo">Equipo / Artículo (Ingresa a Stock)</option>
                  <option value="gasto">Gasto de Estructura (Luz, Alquiler, Serv.)</option>
                  <option value="libre">Ítem sin código (Descuento, Flete, Otro)</option>
                </select>
              </div>

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => quitarLinea(item.idTemporal)}
                  className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                  title="Eliminar línea"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Campos específicos si ingresa a Stock */}
            {item.tipoLinea === 'equipo' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-[#8e89a3] mb-1">
                    Código Artículo
                  </label>
                  <input
                    type="text"
                    value={item.codigo}
                    onChange={(e) =>
                      actualizarLinea(item.idTemporal, 'codigo', e.target.value)
                    }
                    placeholder="CEL-IP14-128"
                    className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#8e89a3] mb-1">Marca</label>
                  <select
                    value={item.marca}
                    onChange={(e) =>
                      actualizarLinea(item.idTemporal, 'marca', e.target.value)
                    }
                    className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                  >
                    <option value="Apple">Apple</option>
                    <option value="Samsung">Samsung</option>
                    <option value="Motorola">Motorola</option>
                    <option value="Xiaomi">Xiaomi</option>
                    <option value="Otras">Otras</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-[#8e89a3] mb-1">
                    IMEI Unidad *
                  </label>
                  <input
                    type="text"
                    value={item.imei}
                    onChange={(e) =>
                      actualizarLinea(item.idTemporal, 'imei', e.target.value)
                    }
                    placeholder="15 dígitos"
                    required={item.tipoLinea === 'equipo'}
                    className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none"
                  />
                </div>
              </div>
            )}

            {/* Campos específicos si es Gasto de Estructura */}
            {item.tipoLinea === 'gasto' && (
              <div>
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Cuenta Contable de Resultado
                </label>
                <select
                  value={item.cuentaCodigo}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'cuentaCodigo', e.target.value)
                  }
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  {planCuentas.map((c) => (
                    <option key={c.codigo} value={c.codigo}>
                      {c.codigo} · {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Descripción y valores numéricos (Neto + Alícuota IVA) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5">
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Descripción *
                </label>
                <input
                  type="text"
                  value={item.descripcion}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'descripcion', e.target.value)
                  }
                  placeholder={
                    item.tipoLinea === 'gasto'
                      ? 'Ej: Factura Luz EDET Período 12/2026'
                      : item.tipoLinea === 'libre'
                      ? 'Ej: Descuento por pago o Flete (usar - para restar)'
                      : 'Ej: iPhone 14 128GB Midnight'
                  }
                  required
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#8e89a3] mb-1">Cant.</label>
                <input
                  type="number"
                  min="1"
                  value={item.cantidad}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'cantidad', e.target.value)
                  }
                  required
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] text-[#8e89a3] mb-1">
                  Precio Neto ($) *
                </label>
                <input
                  type="number"
                  step="any"
                  value={item.precioNeto}
                  onChange={(e) =>
                    actualizarLinea(item.idTemporal, 'precioNeto', e.target.value)
                  }
                  placeholder="-15000 si es dto"
                  required
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#8e89a3] mb-1">IVA %</label>
                <select
                  value={item.alicuotaIva}
                  onChange={(e) =>
                    actualizarLinea(
                      item.idTemporal,
                      'alicuotaIva',
                      Number(e.target.value)
                    )
                  }
                  className="w-full bg-[#1c1430] border border-white/10 rounded-xl px-2 py-2 text-xs font-semibold text-amber-400 outline-none"
                >
                  <option value={21}>21%</option>
                  <option value={10.5}>10.5%</option>
                  <option value={27}>27% (Luz/Serv)</option>
                  <option value={0}>0% (Exento)</option>
                </select>
              </div>
            </div>

            {/* Precio venta sugerido si es equipo + cálculo automático de la línea */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
              {item.tipoLinea === 'equipo' ? (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#8e89a3]">Venta Sugerida ($):</span>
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
                    className="w-28 bg-[#0c0814] border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none"
                  />
                </div>
              ) : (
                <span className="text-[11px] text-[#8e89a3]">
                  IVA Línea ({item.alicuotaIva}%):{' '}
                  <strong className="text-amber-400">
                    {formatearMoneda(item.montoIva)}
                  </strong>
                </span>
              )}

              <div>
                <span className="text-[#8e89a3] mr-1.5">Total Línea:</span>
                <strong
                  className={`text-sm ${
                    item.totalLinea < 0 ? 'text-rose-400' : 'text-[#34d399]'
                  }`}
                >
                  {formatearMoneda(item.totalLinea)}
                </strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* RESUMEN FINAL DE TOTALES DE LA FACTURA */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
        <div className="px-4 py-2.5 flex justify-between text-xs">
          <span className="text-[#8e89a3]">Subtotal Neto Gravado / No Gravado</span>
          <span className="font-semibold text-[#f4f4f6]">
            {formatearMoneda(calculos.totalNeto)}
          </span>
        </div>

        <div className="px-4 py-2.5 flex justify-between text-xs">
          <span className="text-[#8e89a3]">Total IVA Crédito Fiscal</span>
          <span className="font-semibold text-amber-400">
            {formatearMoneda(calculos.totalIva)}
          </span>
        </div>

        <div className="px-4 py-3.5 flex justify-between items-center">
          <span className="text-xs font-bold uppercase text-[#8e89a3]">
            Total Comprobante Compra
          </span>
          <span className="text-xl font-extrabold text-[#34d399]">
            {formatearMoneda(calculos.totalGeneral)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-bold py-3.5 rounded-2xl text-sm shadow-lg transition cursor-pointer"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>Registrar Factura de Compra</span>
      </button>
    </form>
  );
};