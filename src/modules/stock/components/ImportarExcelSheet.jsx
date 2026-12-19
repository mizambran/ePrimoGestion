/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/ImportarExcelSheet.jsx
 * DESCRIPCIÓN: Importador masivo desde Excel (.xlsx, .xls, .csv) con:
 * 1) Manual rápido en pantalla explicando reglas de actualización vs alta.
 * 2) Botón "Descargar Plantilla" que exporta todos los artículos del ABM
 *    precargados en un archivo Excel real para editar y volver a subir.
 * 3) Vista previa editable celda por celda antes de confirmar el guardado.
 * ============================================================================
 */

import { useState } from 'react';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import {
  Download,
  Upload,
  Info,
  CheckCircle2,
  Trash2,
  RefreshCw,
  PlusSquare
} from 'lucide-react';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { importarArticulosMasivo } from '../services/stockService';

export const ImportarExcelSheet = ({
  abierto,
  alCerrar,
  articulosActuales,
  alImportarExito
}) => {
  const [filasPreview, setFilasPreview] = useState([]);
  const [nombreArchivo, setNombreArchivo] = useState('');

  // Exporta un Excel real con todos los artículos actuales del ABM para editar precios/datos
  const descargarPlantillaConDatos = () => {
    const filasExportar = articulosActuales.map((art) => ({
      Codigo: art.codigo || '',
      Modelo: art.modelo || '',
      Marca: art.marca || '',
      IMEI: art.imei || '',
      CostoCompra: Number(art.costoCompra || 0),
      PrecioVenta: Number(art.precioVenta || 0),
      Estado: art.estado || 'Disponible'
    }));

    const hoja = XLSX.utils.json_to_sheet(filasExportar);
    // Ajuste de ancho de columnas para que se lea cómodo en Excel
    hoja['!cols'] = [
      { wch: 16 },
      { wch: 32 },
      { wch: 14 },
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
      { wch: 14 }
    ];

    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, 'Articulos_ABM');
    XLSX.writeFile(libro, 'Plantilla_Articulos_EPRIMO.xlsx');
  };

  // Lee el archivo Excel subido por el usuario y arma la tabla editable
  const manejarArchivoSubido = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setNombreArchivo(archivo.name);
    const lector = new FileReader();

    lector.onload = (evento) => {
      const datos = new Uint8Array(evento.target.result);
      const libro = XLSX.read(datos, { type: 'array' });
      const primeraHoja = libro.Sheets[libro.SheetNames[0]];
      const filasJson = XLSX.utils.sheet_to_json(primeraHoja);

      const mapeadas = filasJson
        .map((fila, index) => {
          const imei = String(fila.IMEI || fila.imei || '').trim();
          const existeEnAbm = articulosActuales.some((a) => a.imei === imei);
          return {
            idTemporal: index + '_' + Date.now(),
            codigo: String(fila.Codigo || fila.codigo || 'CEL-IMP').trim(),
            modelo: String(fila.Modelo || fila.modelo || 'Sin modelo').trim(),
            marca: String(fila.Marca || fila.marca || 'Otras').trim(),
            imei,
            costoCompra: Number(fila.CostoCompra || fila.costoCompra || 0),
            precioVenta: Number(fila.PrecioVenta || fila.precioVenta || 0),
            estado: String(fila.Estado || fila.estado || 'Disponible').trim(),
            esActualizacion: existeEnAbm
          };
        })
        .filter((f) => f.imei !== '');

      setFilasPreview(mapeadas);
    };

    lector.readAsArrayBuffer(archivo);
  };

  // Permite editar cualquier celda directamente en la previsualización antes de grabar
  const editarCeldaPreview = (idTemporal, campo, valor) => {
    setFilasPreview((prev) =>
      prev.map((fila) => {
        if (fila.idTemporal !== idTemporal) return fila;
        const actualizada = { ...fila, [campo]: valor };
        if (campo === 'imei') {
          actualizada.esActualizacion = articulosActuales.some(
            (a) => a.imei === String(valor).trim()
          );
        }
        return actualizada;
      })
    );
  };

  // Quita una fila de la previsualización si el usuario decide no importarla
  const quitarFilaPreview = (idTemporal) => {
    setFilasPreview((prev) => prev.filter((f) => f.idTemporal !== idTemporal));
  };

  // Graba definitivamente las filas confirmadas en el ABM
  const confirmarGuardadoMasivo = () => {
    if (filasPreview.length === 0) return;

    const resultado = importarArticulosMasivo(filasPreview);
    Swal.fire({
      title: 'Importación completada',
      text: `Se actualizaron ${resultado.actualizados} equipos y se crearon ${resultado.creados} unidades nuevas.`,
      icon: 'success',
      confirmButtonColor: '#8b5cf6',
      background: '#140e22',
      color: '#f4f4f6'
    });

    setFilasPreview([]);
    setNombreArchivo('');
    alImportarExito();
    alCerrar();
  };

  return (
    <PanelDeslizable
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Importación y Actualización Masiva (Excel)"
      subtitulo="Actualizá precios de tu stock actual o sumá nuevos equipos por IMEI"
      anchoMaximo="max-w-4xl"
    >
      <div className="space-y-4">
        {/* MANUAL EN PANTALLA */}
        <div className="bg-[#1c1430]/80 border border-[#8b5cf6]/30 rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#8b5cf6] text-sm">
            <Info className="w-4 h-4 shrink-0" />
            <span>Guía rápida de uso</span>
          </div>

          <ol className="list-decimal list-inside space-y-1 text-[#d4d2de]">
            <li>
              Hacé clic en <strong>Descargar Plantilla</strong> para bajar un Excel con todos los artículos actuales del ABM ya cargados.
            </li>
            <li>
              Editá en Excel las columnas <code className="text-[#34d399]">CostoCompra</code>, <code className="text-[#34d399]">PrecioVenta</code>, <code className="text-[#34d399]">Modelo</code> o <code className="text-[#34d399]">Estado</code>. Si agregás filas nuevas con un <strong>IMEI nuevo</strong>, se darán de alta automáticamente.
            </li>
            <li>
              Subí el archivo modificado: vas a poder <strong>revisar y corregir cualquier celda</strong> en la vista previa antes de grabar en la base.
            </li>
          </ol>

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
            <span className="text-[11px] text-[#8e89a3]">
              Columnas obligatorias: <strong>IMEI, CostoCompra, PrecioVenta</strong>
            </span>
            <button
              type="button"
              onClick={descargarPlantillaConDatos}
              className="inline-flex items-center gap-1.5 bg-[#8b5cf6]/20 hover:bg-[#8b5cf6]/30 text-[#8b5cf6] border border-[#8b5cf6]/40 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar Plantilla ({articulosActuales.length} artículos)</span>
            </button>
          </div>
        </div>

        {/* SELECTOR DE ARCHIVO EXCEL */}
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-[#8b5cf6] rounded-2xl p-5 bg-[#140e22] cursor-pointer transition">
          <Upload className="w-6 h-6 text-[#8b5cf6] mb-1.5" />
          <span className="text-sm font-semibold text-[#f4f4f6]">
            {nombreArchivo ? nombreArchivo : 'Seleccionar archivo .xlsx, .xls o .csv'}
          </span>
          <span className="text-xs text-[#8e89a3] mt-0.5">
            Se abrirá la tabla editable para confirmar antes de guardar
          </span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={manejarArchivoSubido}
            className="hidden"
          />
        </label>

        {/* VISTA PREVIA EDITABLE */}
        {filasPreview.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#f4f4f6]">
                Vista previa editable ({filasPreview.length} filas detectadas)
              </span>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1 text-amber-400">
                  <RefreshCw className="w-3 h-3" /> Actualiza existente
                </span>
                <span className="inline-flex items-center gap-1 text-[#34d399]">
                  <PlusSquare className="w-3 h-3" /> Alta nueva
                </span>
              </div>
            </div>

            <div className="overflow-x-auto border border-white/10 rounded-xl max-h-72">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1c1430] text-[#8e89a3] sticky top-0">
                  <tr>
                    <th className="p-2.5">Acción</th>
                    <th className="p-2.5">IMEI</th>
                    <th className="p-2.5">Modelo</th>
                    <th className="p-2.5">Costo ($)</th>
                    <th className="p-2.5">Venta ($)</th>
                    <th className="p-2.5">Estado</th>
                    <th className="p-2.5 text-center">Quitar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 bg-[#140e22]">
                  {filasPreview.map((fila) => (
                    <tr key={fila.idTemporal}>
                      <td className="p-2">
                        {fila.esActualizacion ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-400 text-[10px] font-semibold">
                            Actualiza
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-[#34d399]/15 text-[#34d399] text-[10px] font-semibold">
                            Nuevo
                          </span>
                        )}
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={fila.imei}
                          onChange={(e) =>
                            editarCeldaPreview(fila.idTemporal, 'imei', e.target.value)
                          }
                          className="w-36 bg-[#0c0814] border border-white/10 rounded px-2 py-1 font-mono text-white"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={fila.modelo}
                          onChange={(e) =>
                            editarCeldaPreview(fila.idTemporal, 'modelo', e.target.value)
                          }
                          className="w-44 bg-[#0c0814] border border-white/10 rounded px-2 py-1 text-white"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={fila.costoCompra}
                          onChange={(e) =>
                            editarCeldaPreview(
                              fila.idTemporal,
                              'costoCompra',
                              Number(e.target.value)
                            )
                          }
                          className="w-28 bg-[#0c0814] border border-white/10 rounded px-2 py-1 text-white"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={fila.precioVenta}
                          onChange={(e) =>
                            editarCeldaPreview(
                              fila.idTemporal,
                              'precioVenta',
                              Number(e.target.value)
                            )
                          }
                          className="w-28 bg-[#0c0814] border border-white/10 rounded px-2 py-1 text-[#34d399] font-semibold"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={fila.estado}
                          onChange={(e) =>
                            editarCeldaPreview(fila.idTemporal, 'estado', e.target.value)
                          }
                          className="bg-[#0c0814] border border-white/10 rounded px-2 py-1 text-white"
                        >
                          <option value="Disponible">Disponible</option>
                          <option value="En Taller">En Taller</option>
                        </select>
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => quitarFilaPreview(fila.idTemporal)}
                          className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={confirmarGuardadoMasivo}
              className="w-full flex items-center justify-center gap-2 bg-[#34d399] hover:bg-emerald-500 text-[#0c0814] font-bold py-3 rounded-xl text-sm transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirmar y Grabar {filasPreview.length} Registros</span>
            </button>
          </div>
        )}
      </div>
    </PanelDeslizable>
  );
};