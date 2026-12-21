/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/ImportarExcelSheet.jsx
 * DESCRIPCIÓN: Carga y actualización masiva de equipos desde Excel
 * (.xlsx, .xls o .csv):
 * 1) Se descarga una plantilla con todos los equipos actuales.
 * 2) Se edita en Excel (precios, estado, o filas nuevas con IMEI nuevo).
 * 3) Se sube el archivo y se revisa en una vista previa editable antes de
 *    grabar.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Download, Upload, Trash2 } from 'lucide-react';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { alertaTema } from '../../shared/utils/alertas';
import { importarArticulosMasivo } from '../services/stockService';

const celda =
  'bg-campo border border-linea rounded-lg px-2 py-1.5 text-sm text-texto outline-none focus:border-marca';

export const ImportarExcelSheet = ({
  abierto,
  alCerrar,
  articulosActuales,
  alImportarExito
}) => {
  const [filasPreview, setFilasPreview] = useState([]);
  const [nombreArchivo, setNombreArchivo] = useState('');

  const resumen = useMemo(
    () => ({
      actualizan: filasPreview.filter((f) => f.esActualizacion).length,
      nuevos: filasPreview.filter((f) => !f.esActualizacion).length
    }),
    [filasPreview]
  );

  // Exporta un Excel con todos los equipos actuales para editar precios y datos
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

  // Lee el archivo subido y arma la tabla editable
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
    // Permite volver a elegir el mismo archivo después de corregirlo
    e.target.value = '';
  };

  // Edita una celda de la vista previa antes de grabar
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

  const quitarFilaPreview = (idTemporal) => {
    setFilasPreview((prev) => prev.filter((f) => f.idTemporal !== idTemporal));
  };

  // Graba las filas confirmadas en el stock
  const confirmarGuardadoMasivo = () => {
    if (filasPreview.length === 0) return;

    const resultado = importarArticulosMasivo(filasPreview);
    alertaTema({
      title: 'Importación completa',
      text: `Se actualizaron ${resultado.actualizados} equipos y se cargaron ${resultado.creados} nuevos.`,
      icon: 'success'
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
      titulo="Importar desde Excel"
      subtitulo="Actualizá precios o sumá equipos nuevos por IMEI"
      anchoMaximo="max-w-4xl"
    >
      <div className="space-y-4">
        {/* Guía corta */}
        <div className="tarjeta p-4 space-y-3">
          <ol className="list-decimal list-inside space-y-1 text-sm text-texto">
            <li>Descargá la plantilla con tus equipos actuales.</li>
            <li>
              Editá precios, modelo o estado. Para sumar equipos, agregá filas con un
              IMEI nuevo.
            </li>
            <li>Subí el archivo y revisá los cambios antes de grabar.</li>
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-suave">
              Columnas obligatorias: IMEI, CostoCompra y PrecioVenta
            </span>
            <button
              type="button"
              onClick={descargarPlantillaConDatos}
              className="btn btn-suave py-2"
            >
              <Download className="size-4" />
              <span>Descargar plantilla ({articulosActuales.length})</span>
            </button>
          </div>
        </div>

        {/* Selector de archivo */}
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-linea hover:border-marca rounded-2xl p-6 cursor-pointer transition text-center">
          <Upload className="size-6 text-marca mb-2" />
          <span className="font-medium text-texto">
            {nombreArchivo || 'Elegir archivo .xlsx, .xls o .csv'}
          </span>
          <span className="text-sm text-suave mt-0.5">
            Antes de guardar vas a ver una vista previa
          </span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={manejarArchivoSubido}
            className="hidden"
          />
        </label>

        {/* Vista previa editable */}
        {filasPreview.length > 0 && (
          <div className="space-y-3">
            <div className="text-sm text-suave">
              {filasPreview.length} filas: se actualizan{' '}
              <strong className="text-alerta">{resumen.actualizan}</strong> equipos y
              se cargan <strong className="text-positivo">{resumen.nuevos}</strong>{' '}
              nuevos. Podés corregir cualquier celda.
            </div>

            <div className="overflow-x-auto border border-linea rounded-xl max-h-80">
              <table className="w-full text-left text-sm">
                <thead className="bg-campo text-suave sticky top-0">
                  <tr>
                    <th className="p-2.5 font-medium">Qué pasa</th>
                    <th className="p-2.5 font-medium">IMEI</th>
                    <th className="p-2.5 font-medium">Modelo</th>
                    <th className="p-2.5 font-medium">Costo ($)</th>
                    <th className="p-2.5 font-medium">Venta ($)</th>
                    <th className="p-2.5 font-medium">Estado</th>
                    <th className="p-2.5 font-medium text-center">Quitar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linea">
                  {filasPreview.map((fila) => (
                    <tr key={fila.idTemporal}>
                      <td className="p-2 whitespace-nowrap">
                        <span
                          className={
                            fila.esActualizacion ? 'text-alerta' : 'text-positivo'
                          }
                        >
                          {fila.esActualizacion ? 'Se actualiza' : 'Nuevo'}
                        </span>
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={fila.imei}
                          onChange={(e) =>
                            editarCeldaPreview(fila.idTemporal, 'imei', e.target.value)
                          }
                          className={`${celda} w-40 font-mono`}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={fila.modelo}
                          onChange={(e) =>
                            editarCeldaPreview(fila.idTemporal, 'modelo', e.target.value)
                          }
                          className={`${celda} w-48`}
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
                          className={`${celda} w-28`}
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
                          className={`${celda} w-28`}
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={fila.estado}
                          onChange={(e) =>
                            editarCeldaPreview(fila.idTemporal, 'estado', e.target.value)
                          }
                          className={celda}
                        >
                          <option value="Disponible">Disponible</option>
                          <option value="En Taller">En Taller</option>
                        </select>
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => quitarFilaPreview(fila.idTemporal)}
                          aria-label="Quitar fila"
                          className="p-1.5 rounded-lg text-suave hover:text-negativo hover:bg-campo transition cursor-pointer"
                        >
                          <Trash2 className="size-4" />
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
              className="btn btn-primario w-full py-3"
            >
              Confirmar y guardar {filasPreview.length} registros
            </button>
          </div>
        )}
      </div>
    </PanelDeslizable>
  );
};
