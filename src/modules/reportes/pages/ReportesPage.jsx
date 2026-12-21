/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/pages/ReportesPage.jsx
 * DESCRIPCIÓN: Resumen del negocio (ruta "/"). Arriba, los números que
 * importan: ventas, ganancia, lo que hay que cobrar y lo que hay que pagar.
 * Abajo, una sola vista a la vez (resultados, equipos, rotación, clientes
 * o deudas) para que la pantalla quede limpia.
 * ============================================================================
 */

import { useState, useEffect, useMemo } from 'react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';
import { obtenerDatosDashboard } from '../services/reportesService';
import { EstadoResultadosCard } from '../components/EstadoResultadosCard';
import { TrazabilidadEquiposPanel } from '../components/TrazabilidadEquiposPanel';
import { RankingRotacionPanel } from '../components/RankingRotacionPanel';
import { SegmentacionClientesPanel } from '../components/SegmentacionClientesPanel';
import { PanelDeudasCruzadas } from '../components/PanelDeudasCruzadas';

const PERIODOS = [
  { id: 'todo', etiqueta: 'Todo el período' },
  { id: 'mes', etiqueta: 'Este mes' },
  { id: 'mes-pasado', etiqueta: 'Mes pasado' },
  { id: '30d', etiqueta: 'Últimos 30 días' },
  { id: 'custom', etiqueta: 'Elegir fechas' }
];

const VISTAS = [
  { id: 'resultados', etiqueta: 'Resultados' },
  { id: 'equipos', etiqueta: 'Equipos' },
  { id: 'rotacion', etiqueta: 'Rotación' },
  { id: 'clientes', etiqueta: 'Clientes' },
  { id: 'deudas', etiqueta: 'Deudas' }
];

const aTexto = (fecha) => fecha.toISOString().split('T')[0];

// Convierte el período elegido en un rango de fechas (YYYY-MM-DD)
const calcularRango = (periodo, hoy) => {
  const [anio, mes, dia] = hoy.split('-').map(Number);
  if (periodo === 'mes') {
    return { desde: aTexto(new Date(Date.UTC(anio, mes - 1, 1))), hasta: '' };
  }
  if (periodo === 'mes-pasado') {
    return {
      desde: aTexto(new Date(Date.UTC(anio, mes - 2, 1))),
      hasta: aTexto(new Date(Date.UTC(anio, mes - 1, 0)))
    };
  }
  if (periodo === '30d') {
    return { desde: aTexto(new Date(Date.UTC(anio, mes - 1, dia - 30))), hasta: '' };
  }
  return { desde: '', hasta: '' };
};

export const ReportesPage = () => {
  const [vista, setVista] = useState('resultados');
  const [tipoDeuda, setTipoDeuda] = useState('clientes'); // 'clientes' | 'proveedores'
  const [periodo, setPeriodo] = useState('todo');
  const [desdeElegido, setDesdeElegido] = useState('');
  const [hastaElegido, setHastaElegido] = useState('');
  const [tickActualizacion, setTickActualizacion] = useState(0);

  useEffect(() => {
    const refrescar = () => setTickActualizacion((n) => n + 1);
    window.addEventListener('eprimo-db-actualizada', refrescar);
    return () => window.removeEventListener('eprimo-db-actualizada', refrescar);
  }, []);

  const { fechaDesde, fechaHasta } = useMemo(() => {
    if (periodo === 'custom') {
      return { fechaDesde: desdeElegido, fechaHasta: hastaElegido };
    }
    const rango = calcularRango(periodo, obtenerFechaHoy());
    return { fechaDesde: rango.desde, fechaHasta: rango.hasta };
  }, [periodo, desdeElegido, hastaElegido]);

  const dashboard = useMemo(
    () => obtenerDatosDashboard({ fechaDesde, fechaHasta }),
    [fechaDesde, fechaHasta, tickActualizacion]
  );

  const { kpis } = dashboard;
  const gananciaPositiva = kpis.resultadoNeto >= 0;

  const irADeudas = (tipo) => {
    setTipoDeuda(tipo);
    setVista('deudas');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      {/* Título y período */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-texto">Resumen</h1>

        <select
          value={periodo}
          onChange={(e) => setPeriodo(e.target.value)}
          aria-label="Período"
          className="campo w-auto"
        >
          {PERIODOS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.etiqueta}
            </option>
          ))}
        </select>
      </div>

      {periodo === 'custom' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="etiqueta">Desde</label>
            <input
              type="date"
              value={desdeElegido}
              onChange={(e) => setDesdeElegido(e.target.value)}
              className="campo"
            />
          </div>
          <div>
            <label className="etiqueta">Hasta</label>
            <input
              type="date"
              value={hastaElegido}
              onChange={(e) => setHastaElegido(e.target.value)}
              className="campo"
            />
          </div>
        </div>
      )}

      {/* Los dos números principales */}
      <div className="grid grid-cols-2 gap-3">
        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Ventas netas</div>
          <div className="text-2xl font-semibold text-texto mt-1">
            {formatearMoneda(kpis.ventasNetas)}
          </div>
          <div className="text-sm text-suave mt-1">
            Ticket de hoy: {formatearMoneda(kpis.ticketPromedioDia)}
          </div>
        </div>

        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Ganancia neta</div>
          <div
            className={`text-2xl font-semibold mt-1 ${
              gananciaPositiva ? 'text-positivo' : 'text-negativo'
            }`}
          >
            {formatearMoneda(kpis.resultadoNeto)}
          </div>
          <div className="text-sm text-suave mt-1">
            {kpis.margenNetoPct}% de las ventas
          </div>
        </div>
      </div>

      {/* Cobrar y pagar: tocando cada tarjeta se abre el detalle */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => irADeudas('clientes')}
          className="tarjeta p-4 text-left hover:border-suave transition cursor-pointer"
        >
          <div className="text-sm text-suave">Por cobrar</div>
          <div className="text-xl font-semibold text-texto mt-1">
            {formatearMoneda(kpis.totalPorCobrarClientes)}
          </div>
          <div className="text-sm text-suave mt-1">Clientes</div>
        </button>

        <button
          type="button"
          onClick={() => irADeudas('proveedores')}
          className="tarjeta p-4 text-left hover:border-suave transition cursor-pointer"
        >
          <div className="text-sm text-suave">Por pagar</div>
          <div className="text-xl font-semibold text-texto mt-1">
            {formatearMoneda(kpis.totalDeudaProveedores)}
          </div>
          <div className="text-sm text-suave mt-1">Proveedores</div>
        </button>
      </div>

      <Segmentado opciones={VISTAS} valor={vista} alCambiar={setVista} />

      {vista === 'resultados' && <EstadoResultadosCard eerr={dashboard.eerr} />}

      {vista === 'equipos' && (
        <TrazabilidadEquiposPanel
          trazabilidadEquipos={dashboard.trazabilidadEquipos}
        />
      )}

      {vista === 'rotacion' && (
        <RankingRotacionPanel rankingRotacionBase={dashboard.rankingRotacionBase} />
      )}

      {vista === 'clientes' && (
        <SegmentacionClientesPanel
          kpis={dashboard.kpis}
          segmentacion={dashboard.segmentacion}
        />
      )}

      {vista === 'deudas' && (
        <PanelDeudasCruzadas
          tipo={tipoDeuda}
          alCambiarTipo={setTipoDeuda}
          deudasClientes={dashboard.deudasClientes}
          deudasProveedores={dashboard.deudasProveedores}
        />
      )}
    </div>
  );
};
