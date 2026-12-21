/**
 * ============================================================================
 * ARCHIVO: src/modules/ventas/components/ListaComprobantesVenta.jsx
 * DESCRIPCIÓN: Historial de comprobantes emitidos (facturas, notas de crédito
 * y recibos) con buscador y filtros. Al tocar uno se abre su detalle con las
 * acciones: ver o imprimir y, en las facturas, emitir una nota de crédito
 * (con opción de reingresar el equipo al stock).
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search, ChevronRight, Printer, FileMinus2 } from 'lucide-react';
import {
  formatearMoneda,
  obtenerBaseLocal
} from '../../shared/services/baseDatosLocalService';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { Segmentado } from '../../shared/components/Segmentado';
import { alertaTema } from '../../shared/utils/alertas';
import {
  construirVistaComprobante,
  emitirNotaCredito
} from '../services/ventasService';

const FILTROS = [
  { id: 'TODOS', etiqueta: 'Todos' },
  { id: 'FACTURAS', etiqueta: 'Facturas' },
  { id: 'NC', etiqueta: 'Notas de crédito' },
  { id: 'RECIBOS', etiqueta: 'Recibos' },
  { id: 'PERMUTAS', etiqueta: 'Con permuta' }
];

const PASO = 20;

// Estados que vale la pena mostrar en la lista (los "normales" no se muestran)
const ESTADOS_DESTACADOS = {
  'Saldo Pendiente': 'text-alerta',
  'Anulada por NC': 'text-negativo'
};

const Dato = ({ etiqueta, valor }) => (
  <div className="flex justify-between gap-3 text-sm">
    <span className="text-suave">{etiqueta}</span>
    <span className="text-texto text-right">{valor}</span>
  </div>
);

export const ListaComprobantesVenta = ({
  comprobantes,
  alVerComprobante,
  alActualizarDatos
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('TODOS');
  const [visibles, setVisibles] = useState(PASO);

  const [detalle, setDetalle] = useState(null); // comprobante seleccionado
  const [facturaParaNc, setFacturaParaNc] = useState(null);
  const [ncForm, setNcForm] = useState({
    motivo: '',
    importe: 0,
    reingresarStock: true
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

  const cambiarFiltro = (nuevo) => {
    setFiltroTipo(nuevo);
    setVisibles(PASO);
  };

  const cambiarBusqueda = (texto) => {
    setBusqueda(texto);
    setVisibles(PASO);
  };

  const verEImprimir = (comp) => {
    setDetalle(null);
    alVerComprobante(construirVistaComprobante(comp, obtenerBaseLocal()));
  };

  const abrirNotaCredito = (factura) => {
    setDetalle(null);
    setFacturaParaNc(factura);
    setNcForm({
      motivo: `Devolución o anulación s/ ${factura.numero}`,
      importe: Number(factura.totalComprobante),
      reingresarStock: Boolean(factura.articuloId)
    });
  };

  const manejarCrearNotaCredito = (e) => {
    e.preventDefault();
    try {
      const resultado = emitirNotaCredito({
        ventaOriginalId: facturaParaNc.id,
        motivo: ncForm.motivo,
        importe: ncForm.importe,
        reingresarStock: ncForm.reingresarStock
      });
      setFacturaParaNc(null);
      alActualizarDatos();
      alVerComprobante(resultado.comprobanteVisual);
    } catch (error) {
      alertaTema({ title: 'No se pudo emitir', text: error.message, icon: 'error' });
    }
  };

  const esFactura = detalle?.tipoComprobante.startsWith('Factura');
  const puedeAnularse = esFactura && detalle?.estado !== 'Anulada por NC';

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="size-4 text-suave absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => cambiarBusqueda(e.target.value)}
          placeholder="Buscar por número, cliente o equipo"
          className="campo pl-10"
        />
      </div>

      <Segmentado opciones={FILTROS} valor={filtroTipo} alCambiar={cambiarFiltro} />

      {comprobantesFiltrados.length === 0 ? (
        <div className="tarjeta p-8 text-center text-sm text-suave">
          No hay comprobantes para mostrar. Probá con otra búsqueda o tocá &quot;Nueva
          venta&quot;.
        </div>
      ) : (
        <div className="tarjeta divide-y divide-linea overflow-hidden">
          {comprobantesFiltrados.slice(0, visibles).map((comp) => {
            const esNc = comp.tipoComprobante.startsWith('Nota de Crédito');
            const claseEstado = ESTADOS_DESTACADOS[comp.estado];

            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => setDetalle(comp)}
                className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-medium text-texto truncate">
                    {comp.clienteNombre}
                  </div>
                  <div className="text-sm text-suave truncate">
                    {comp.tipoComprobante} {comp.numero} · {comp.fecha}
                    {comp.permuta && ' · Permuta'}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <div
                      className={`font-semibold ${
                        esNc ? 'text-negativo' : 'text-texto'
                      }`}
                    >
                      {formatearMoneda(comp.totalNetoCobrar)}
                    </div>
                    {claseEstado && (
                      <div className={`text-sm ${claseEstado}`}>{comp.estado}</div>
                    )}
                  </div>
                  <ChevronRight className="size-4 text-suave" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {comprobantesFiltrados.length > visibles && (
        <button
          type="button"
          onClick={() => setVisibles((n) => n + PASO)}
          className="btn btn-suave w-full"
        >
          Ver más ({comprobantesFiltrados.length - visibles} restantes)
        </button>
      )}

      {/* DETALLE DEL COMPROBANTE */}
      <PanelDeslizable
        abierto={Boolean(detalle)}
        alCerrar={() => setDetalle(null)}
        titulo={detalle ? `${detalle.tipoComprobante} ${detalle.numero}` : ''}
        subtitulo={detalle ? detalle.clienteNombre : ''}
        anchoMaximo="max-w-lg"
      >
        {detalle && (
          <div className="space-y-4">
            <div className="tarjeta p-4 space-y-2">
              <Dato etiqueta="Fecha" valor={detalle.fecha} />
              <Dato etiqueta="Detalle" valor={detalle.equipoModelo} />
              <Dato etiqueta="Forma de pago" valor={detalle.medioPago} />
              {detalle.permuta && (
                <Dato
                  etiqueta="Permuta"
                  valor={`${detalle.permuta.modelo} (${formatearMoneda(
                    detalle.permuta.valorToma
                  )})`}
                />
              )}
              {Array.isArray(detalle.cuotas) && detalle.cuotas.length > 0 && (
                <Dato
                  etiqueta="Cuotas pagas"
                  valor={`${detalle.cuotas.filter((c) => c.pagada).length} de ${
                    detalle.cuotas.length
                  }`}
                />
              )}
              <Dato etiqueta="Estado" valor={detalle.estado} />

              <div className="flex justify-between items-baseline pt-2 border-t border-linea">
                <span className="font-semibold text-texto">Total</span>
                <span className="text-xl font-semibold text-texto">
                  {formatearMoneda(detalle.totalNetoCobrar)}
                </span>
              </div>
            </div>

            <div className={`grid gap-3 ${puedeAnularse ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <button
                type="button"
                onClick={() => verEImprimir(detalle)}
                className="btn btn-primario"
              >
                <Printer className="size-4" />
                <span>Ver e imprimir</span>
              </button>

              {puedeAnularse && (
                <button
                  type="button"
                  onClick={() => abrirNotaCredito(detalle)}
                  className="btn btn-suave"
                >
                  <FileMinus2 className="size-4" />
                  <span>Nota de crédito</span>
                </button>
              )}
            </div>
          </div>
        )}
      </PanelDeslizable>

      {/* NOTA DE CRÉDITO */}
      <PanelDeslizable
        abierto={Boolean(facturaParaNc)}
        alCerrar={() => setFacturaParaNc(null)}
        titulo="Nota de crédito"
        subtitulo={
          facturaParaNc
            ? `Sobre ${facturaParaNc.tipoComprobante} ${facturaParaNc.numero} · ${facturaParaNc.clienteNombre}`
            : ''
        }
        anchoMaximo="max-w-lg"
      >
        {facturaParaNc && (
          <form onSubmit={manejarCrearNotaCredito} className="space-y-4">
            <div>
              <label className="etiqueta">Motivo</label>
              <input
                type="text"
                value={ncForm.motivo}
                onChange={(e) => setNcForm({ ...ncForm, motivo: e.target.value })}
                required
                className="campo"
              />
            </div>

            <div>
              <label className="etiqueta">Importe a acreditar ($)</label>
              <input
                type="number"
                min="1"
                max={Number(facturaParaNc.totalComprobante)}
                value={ncForm.importe}
                onChange={(e) => setNcForm({ ...ncForm, importe: e.target.value })}
                required
                className="campo"
              />
            </div>

            {facturaParaNc.articuloId && (
              <label className="tarjeta p-3.5 flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ncForm.reingresarStock}
                  onChange={(e) =>
                    setNcForm({ ...ncForm, reingresarStock: e.target.checked })
                  }
                  className="size-4 accent-marca"
                />
                <span className="text-sm text-texto">
                  Devolver el equipo (IMEI {facturaParaNc.equipoImei}) al stock como
                  disponible
                </span>
              </label>
            )}

            <button type="submit" className="btn btn-primario w-full py-3">
              Emitir nota de crédito
            </button>
          </form>
        )}
      </PanelDeslizable>
    </div>
  );
};
