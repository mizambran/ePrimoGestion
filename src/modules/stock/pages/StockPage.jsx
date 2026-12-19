/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/pages/StockPage.jsx
 * DESCRIPCIÓN: Página principal del módulo Stock y ABM de Artículos.
 * Contiene únicamente la estructura visual (UI) y conecta los componentes
 * de listado, alta manual, gastos de taller, Excel y trazabilidad.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, FileSpreadsheet, Wrench } from 'lucide-react';
import { obtenerArticulosConMetricas } from '../services/stockService';
import { ListaStock } from '../components/ListaStock';
import { FormularioArticuloSheet } from '../components/FormularioArticuloSheet';
import { ImportarExcelSheet } from '../components/ImportarExcelSheet';
import { GastoDispositivoSheet } from '../components/GastoDispositivoSheet';
import { TrazabilidadSheet } from '../components/TrazabilidadSheet';

export const StockPage = () => {
  const location = useLocation();
  const [articulos, setArticulos] = useState([]);

  // Estados de apertura de los paneles deslizables
  const [sheetArticuloAbierto, setSheetArticuloAbierto] = useState(false);
  const [equipoEnEdicion, setEquipoEnEdicion] = useState(null);
  const [sheetExcelAbierto, setSheetExcelAbierto] = useState(false);
  const [sheetGastoAbierto, setSheetGastoAbierto] = useState(false);
  const [equipoParaGastoId, setEquipoParaGastoId] = useState('');
  const [trazaEquipoId, setTrazaEquipoId] = useState(null);

  const cargarStock = () => {
    setArticulos(obtenerArticulosConMetricas());
  };

  useEffect(() => {
    cargarStock();
    window.addEventListener('eprimo-db-actualizada', cargarStock);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarStock);
  }, []);

  // Escucha accesos directos enviados desde el botón flotante (+)
  useEffect(() => {
    const accion = location.state?.accionInicial;
    if (accion === 'nuevo-equipo') {
      setEquipoEnEdicion(null);
      setSheetArticuloAbierto(true);
    } else if (accion === 'importar-excel') {
      setSheetExcelAbierto(true);
    } else if (accion === 'nuevo-gasto') {
      setEquipoParaGastoId('');
      setSheetGastoAbierto(true);
    }
  }, [location.state]);

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      {/* Cabecera de la vista */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#f4f4f6]">
            Stock y Trazabilidad
          </h1>
          <p className="text-xs text-[#8e89a3]">
            ABM de artículos, control por IMEI y gastos de taller
          </p>
        </div>

        {/* Botonera superior */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSheetExcelAbierto(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1c1430] hover:bg-[#261c40] border border-white/10 text-xs font-semibold text-[#f4f4f6] transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#34d399]" />
            <span>Excel</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEquipoParaGastoId('');
              setSheetGastoAbierto(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1c1430] hover:bg-[#261c40] border border-white/10 text-xs font-semibold text-amber-400 transition cursor-pointer"
          >
            <Wrench className="w-4 h-4" />
            <span>+ Gasto</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEquipoEnEdicion(null);
              setSheetArticuloAbierto(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo</span>
          </button>
        </div>
      </div>

      {/* Listado principal con buscador y filtros */}
      <ListaStock
        articulos={articulos}
        alVerTrazabilidad={(id) => setTrazaEquipoId(id)}
        alAgregarGasto={(id) => {
          setEquipoParaGastoId(id);
          setSheetGastoAbierto(true);
        }}
        alEditarEquipo={(equipo) => {
          setEquipoEnEdicion(equipo);
          setSheetArticuloAbierto(true);
        }}
      />

      {/* Paneles deslizables (Modales) */}
      <FormularioArticuloSheet
        abierto={sheetArticuloAbierto}
        alCerrar={() => setSheetArticuloAbierto(false)}
        equipoEditar={equipoEnEdicion}
        alGuardarExito={cargarStock}
      />

      <ImportarExcelSheet
        abierto={sheetExcelAbierto}
        alCerrar={() => setSheetExcelAbierto(false)}
        articulosActuales={articulos}
        alImportarExito={cargarStock}
      />

      <GastoDispositivoSheet
        abierto={sheetGastoAbierto}
        alCerrar={() => setSheetGastoAbierto(false)}
        articulos={articulos}
        articuloPreseleccionadoId={equipoParaGastoId}
        alGuardarExito={cargarStock}
      />

      <TrazabilidadSheet
        abierto={Boolean(trazaEquipoId)}
        alCerrar={() => setTrazaEquipoId(null)}
        articuloId={trazaEquipoId}
      />
    </div>
  );
};