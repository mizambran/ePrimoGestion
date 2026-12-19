/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/components/ListaComprobantesVenta.jsx
 * DESCRIPCIÓN: Historial de comprobantes de venta emitidos. Permite:
 * - Filtrar por tipo (Facturas, Notas de Crédito, Recibos, Permutas).
 * - Abrir la vista imprimible de cualquier comprobante.
 * - Emitir una Nota de Crédito vinculada a una factura (con opción de
 *   reingresar el dispositivo al stock disponible).
 * - Emitir un Recibo manual de cobro.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import {
  Search,
  Printer,
  FileMinus2,
  Receipt,
  ArrowLeftRight
} from 'lucide-react';
import {
  formatearMoneda,
  obtenerBaseLocal
} from '../../shared/services/baseDatosLocalService';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import {
  construirVistaComprobante,
  emitirNotaCredito,
  emitirReciboManual
} from '../services/ventasService';

export const ListaComprobantesVenta = ({
  comprobantes,
  clientes,
  alVerComprobante,
  alActualizarDatos
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('TODOS');

  // Estados para modal de Nota de Crédito
  const [facturaParaNc, setFacturaParaNc] = useState(null);
  const [ncForm, setNcForm] = useState({
    motivo: '',
    importe: 0,
    reingresarStock: true
  });

  // Estados para modal de Recibo Manual
  const [sheetReciboAbierto, setSheetReciboAbierto] = useState(false);
  const [reciboForm, setReciboForm] = useState({
    clienteId: clientes[1]?.id || 'C02',
    importe: '',
    medioPago: 'Transferencia',
    concepto: 'Cobro a cuenta de saldo'
  });

  const comprobantesFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return comprobantes.filter((c) => {
      const coincideTexto =
        !q ||
        c.numero.toLowerCase().includes(q) ||
        c.clienteNombre.toLowerCase().includes(q) ||
        c.equipoModelo.toLowerCase().includes(q);

      if (!coincideTexto) return false;
      if (filtroTipo === 'TODOS') return true;
      if (filtroTipo === 'FACTURAS') return c.tipoComprobante.startsWith('Factura');
      if (filtroTipo === 'NC') return c.tipoComprobante.startsWith('Nota de Crédito');
      if (filtroTipo === 'RECIBOS') return c.tipoComprobante === 'Recibo';
      if (filtroTipo === 'PERMUTAS') return Boolean(c.permuta);
      return true;
    });
  }, [comprobantes, busqueda, filtroTipo]);

  const abrirModalNotaCredito = (factura) => {
    setFacturaParaNc(factura);
    setNcForm({
      motivo: `Devolución / Anulación s/ ${factura.numero}`,
      importe: Number(factura.totalComprobante),
      reingresarStock: Boolean(factura.articuloId)
    });
  };

  const manejarCrearNotaCredito = (e) => {
    e.preventDefault();
    try {
      const res = emitirNotaCredito({
        ventaOriginalId: facturaParaNc.id,
        motivo: ncForm.motivo,
        importe: ncForm.importe,
        reingresarStock: ncForm.reingresarStock
      });
      setFacturaParaNc(null);
      alActualizarDatos();
      alVerComprobante(res.comprobanteVisual);
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: error.message,
        icon: 'error',
        background: '#140e22',
        color: '#f4f4f6'
      });
    }
  };

  const manejarCrearRecibo = (e) => {
    e.preventDefault();
    const res = emitirReciboManual(reciboForm);
    setSheetReciboAbierto(false);
    setReciboForm({
      clienteId: clientes[1]?.id || 'C02',
      importe: '',
      medioPago: 'Transferencia',
      concepto: 'Cobro a cuenta de saldo'
    });
    alActualizarDatos();
    alVerComprobante(res.comprobanteVisual);
  };

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda y botón emitir recibo */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8e89a3] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por N° comprobante, cliente o equipo..."
            className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#8e89a3] outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setSheetReciboAbierto(true)}
          className="inline-flex items-center justify-center gap-1.5 bg-[#34d399]/15 hover:bg-[#34d399]/25 text-[#34d399] border border-[#34d399]/30 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
        >
          <Receipt className="w-4 h-4" />
          <span>+ Emitir Recibo</span>
        </button>
      </div>

      {/* Filtros por tipo de comprobante */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'TODOS', etiqueta: 'Todos' },
          { id: 'FACTURAS', etiqueta: 'Facturas' },
          { id: 'NC', etiqueta: 'Notas de Crédito' },
          { id: 'RECIBOS', etiqueta: 'Recibos' },
          { id: 'PERMUTAS', etiqueta: 'Con Permuta' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFiltroTipo(tab.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              filtroTipo === tab.id
                ? 'bg-[#8b5cf6] text-white'
                : 'bg-[#140e22] text-[#8e89a3] border border-white/10 hover:text-white'
            }`}
          >
            {tab.etiqueta}
          </button>
        ))}
      </div>

      {/* Listado de comprobantes */}
      <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
        {comprobantesFiltrados.map((comp) => {
          const esNc = comp.tipoComprobante.startsWith('Nota de Crédito');
          const esRecibo = comp.tipoComprobante === 'Recibo';

          return (
            <div key={comp.id} className="p-4 space-y-2.5 hover:bg-[#1c1430]/40 transition">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        esNc
                          ? 'bg-rose-500/15 text-rose-400'
                          : esRecibo
                          ? 'bg-emerald-500/15 text-[#34d399]'
                          : 'bg-[#8b5cf6]/15 text-[#8b5cf6]'
                      }`}
                    >
                      {comp.tipoComprobante}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#f4f4f6]">
                      {comp.numero}
                    </span>
                    {comp.permuta && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 font-semibold">
                        <ArrowLeftRight className="w-2.5 h-2.5" />
                        Permuta ({formatearMoneda(comp.permuta.valorToma)})
                      </span>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-[#f4f4f6] mt-1">
                    {comp.clienteNombre}
                  </div>
                  <div className="text-xs text-[#8e89a3]">
                    {comp.equipoModelo} · {comp.fecha} · {comp.medioPago}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`text-sm font-extrabold ${
                      esNc ? 'text-rose-400' : 'text-[#34d399]'
                    }`}
                  >
                    {formatearMoneda(comp.totalNetoCobrar)}
                  </div>
                  <span className="text-[11px] text-[#8e89a3]">{comp.estado}</span>
                </div>
              </div>

              {/* Acciones sobre el comprobante */}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    alVerComprobante(
                      construirVistaComprobante(comp, obtenerBaseLocal())
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1c1430] hover:bg-[#271d42] border border-white/10 text-xs font-medium text-[#f4f4f6] transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#8b5cf6]" />
                  <span>Ver / Imprimir</span>
                </button>

                {comp.tipoComprobante.startsWith('Factura') &&
                  comp.estado !== 'Anulada por NC' && (
                    <button
                      type="button"
                      onClick={() => abrirModalNotaCredito(comp)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1c1430] hover:bg-[#271d42] border border-white/10 text-xs font-medium text-rose-400 transition cursor-pointer"
                    >
                      <FileMinus2 className="w-3.5 h-3.5" />
                      <span>Nota Crédito</span>
                    </button>
                  )}
              </div>
            </div>
          );
        })}
      </div>

      {/* PANEL DESLIZABLE: EMITIR NOTA DE CRÉDITO */}
      <PanelDeslizable
        abierto={Boolean(facturaParaNc)}
        alCerrar={() => setFacturaParaNc(null)}
        titulo="Emitir Nota de Crédito"
        subtitulo={
          facturaParaNc
            ? `Asociada a ${facturaParaNc.tipoComprobante} ${facturaParaNc.numero} · ${facturaParaNc.clienteNombre}`
            : ''
        }
        anchoMaximo="max-w-lg"
      >
        {facturaParaNc && (
          <form onSubmit={manejarCrearNotaCredito} className="space-y-4">
            <div>
              <label className="block text-xs text-[#8e89a3] mb-1">
                Motivo de la Nota de Crédito
              </label>
              <input
                type="text"
                value={ncForm.motivo}
                onChange={(e) => setNcForm({ ...ncForm, motivo: e.target.value })}
                required
                className="w-full bg-[#140e22] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8e89a3] mb-1">
                Importe a Acreditar ($)
              </label>
              <input
                type="number"
                min="1"
                max={Number(facturaParaNc.totalComprobante)}
                value={ncForm.importe}
                onChange={(e) => setNcForm({ ...ncForm, importe: e.target.value })}
                required
                className="w-full bg-[#140e22] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>

            {facturaParaNc.articuloId && (
              <label className="flex items-center gap-2.5 bg-[#1c1430] p-3 rounded-xl border border-white/10 text-xs text-[#f4f4f6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ncForm.reingresarStock}
                  onChange={(e) =>
                    setNcForm({ ...ncForm, reingresarStock: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#8b5cf6]"
                />
                <span>
                  Reingresar el equipo (IMEI {facturaParaNc.equipoImei}) al Stock como{' '}
                  <strong>Disponible</strong>
                </span>
              </label>
            )}

            <button
              type="submit"
              className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer"
            >
              Generar Nota de Crédito
            </button>
          </form>
        )}
      </PanelDeslizable>

      {/* PANEL DESLIZABLE: EMITIR RECIBO MANUAL */}
      <PanelDeslizable
        abierto={sheetReciboAbierto}
        alCerrar={() => setSheetReciboAbierto(false)}
        titulo="Emitir Recibo de Cobro"
        subtitulo="Generá un comprobante oficial de ingreso de dinero"
        anchoMaximo="max-w-lg"
      >
        <form onSubmit={manejarCrearRecibo} className="space-y-4">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Cliente</label>
            <select
              value={reciboForm.clienteId}
              onChange={(e) =>
                setReciboForm({ ...reciboForm, clienteId: e.target.value })
              }
              className="w-full bg-[#140e22] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#8e89a3] mb-1">Importe ($)</label>
              <input
                type="number"
                min="1"
                value={reciboForm.importe}
                onChange={(e) =>
                  setReciboForm({ ...reciboForm, importe: e.target.value })
                }
                required
                className="w-full bg-[#140e22] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8e89a3] mb-1">Medio de Cobro</label>
              <select
                value={reciboForm.medioPago}
                onChange={(e) =>
                  setReciboForm({ ...reciboForm, medioPago: e.target.value })
                }
                className="w-full bg-[#140e22] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
              >
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Concepto</label>
            <input
              type="text"
              value={reciboForm.concepto}
              onChange={(e) =>
                setReciboForm({ ...reciboForm, concepto: e.target.value })
              }
              required
              className="w-full bg-[#140e22] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#34d399] hover:bg-emerald-500 text-[#0c0814] font-bold py-3 rounded-xl text-sm transition cursor-pointer"
          >
            Confirmar y Ver Recibo
          </button>
        </form>
      </PanelDeslizable>
    </div>
  );
};