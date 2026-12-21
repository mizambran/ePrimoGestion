/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/pages/StockPage.jsx
 * DESCRIPCIÓN: Pantalla de Stock. Muestra solamente la lista de equipos. Para
 * cargar algo (equipo nuevo, Excel o gasto) se usa el botón (+); al tocar un
 * equipo se abre su ficha con la trazabilidad y las acciones.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { obtenerArticulosConMetricas } from '../services/stockService';
import { ListaStock } from '../components/ListaStock';
import { FormularioArticuloSheet } from '../components/FormularioArticuloSheet';
import { ImportarExcelSheet } from '../components/ImportarExcelSheet';
import { GastoDispositivoSheet } from '../components/GastoDispositivoSheet';
import { TrazabilidadSheet } from '../components/TrazabilidadSheet';

export const StockPage = () => {
  const location = useLocation();
  const [articulos, setArticulos] = useState([]);

  const [sheetArticuloAbierto, setSheetArticuloAbierto] = useState(false);
  const [equipoEnEdicion, setEquipoEnEdicion] = useState(null);
  const [sheetExcelAbierto, setSheetExcelAbierto] = useState(false);
  const [sheetGastoAbierto, setSheetGastoAbierto] = useState(false);
  const [equipoParaGastoId, setEquipoParaGastoId] = useState('');
  const [fichaEquipoId, setFichaEquipoId] = useState(null);

  const cargarStock = () => {
    setArticulos(obtenerArticulosConMetricas());
  };

  useEffect(() => {
    cargarStock();
    window.addEventListener('eprimo-db-actualizada', cargarStock);
    return () => window.removeEventListener('eprimo-db-actualizada', cargarStock);
  }, []);

  // Acciones que llegan desde el botón flotante (+)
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

  // Desde la ficha: pasar a cargar un gasto del equipo
  const cargarGastoDesdeFicha = (id) => {
    setFichaEquipoId(null);
    setEquipoParaGastoId(id);
    setSheetGastoAbierto(true);
  };

  // Desde la ficha: pasar a editar el equipo
  const editarDesdeFicha = (equipo) => {
    setFichaEquipoId(null);
    setEquipoEnEdicion(equipo);
    setSheetArticuloAbierto(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 space-y-5">
      <h1 className="text-2xl font-semibold text-texto">Stock</h1>

      <ListaStock articulos={articulos} alAbrirEquipo={setFichaEquipoId} />

      <TrazabilidadSheet
        abierto={Boolean(fichaEquipoId)}
        alCerrar={() => setFichaEquipoId(null)}
        articuloId={fichaEquipoId}
        alAgregarGasto={cargarGastoDesdeFicha}
        alEditar={editarDesdeFicha}
      />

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
        modo="equipo"
        articulos={articulos}
        articuloPreseleccionadoId={equipoParaGastoId}
        alGuardarExito={cargarStock}
      />
    </div>
  );
};
