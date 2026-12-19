/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/BotonesAccionRapida.jsx
 * DESCRIPCIÓN: Botón flotante (FAB) ubicado sobre la barra inferior.
 * Despliega un menú rápido para iniciar operaciones frecuentes (Venta,
 * Compra, Alta de equipo, Importar Excel, Gasto de taller u Orden de Pago).
 * ============================================================================
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  ChevronRight,
  ShoppingCart,
  FilePlus2,
  Smartphone,
  FileSpreadsheet,
  Wrench,
  Banknote
} from 'lucide-react';
import { PanelDeslizable } from './PanelDeslizable';

export const BotonesAccionRapida = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navegar = useNavigate();

  // Navega a la ruta correspondiente pasando el modal/acción inicial por state
  const ejecutarAccesoDirecto = (ruta, accionInicial = null) => {
    setMenuAbierto(false);
    navegar(ruta, { state: { accionInicial, timestamp: Date.now() } });
  };

  const ACCIONES = [
    {
      titulo: 'Nueva Venta / Factura',
      detalle: 'Registrar venta, permuta o cuenta corriente',
      icono: ShoppingCart,
      color: 'text-[#34d399]',
      accion: () => ejecutarAccesoDirecto('/ventas', 'nueva-venta')
    },
    {
      titulo: 'Cargar Factura de Compra',
      detalle: 'Ingreso de stock con neto, IVA e ítems libres',
      icono: FilePlus2,
      color: 'text-[#8b5cf6]',
      accion: () => ejecutarAccesoDirecto('/compras', 'nueva-compra')
    },
    {
      titulo: 'Emitir Orden de Pago',
      detalle: 'Cancelar facturas de proveedor o cargar anticipo',
      icono: Banknote,
      color: 'text-[#fbbf24]',
      accion: () => ejecutarAccesoDirecto('/compras', 'nueva-op')
    },
    {
      titulo: 'Alta Manual de Equipo',
      detalle: 'Ingresar unidad con IMEI al stock o taller',
      icono: Smartphone,
      color: 'text-sky-400',
      accion: () => ejecutarAccesoDirecto('/stock', 'nuevo-equipo')
    },
    {
      titulo: 'Cargar Gasto a Dispositivo',
      detalle: 'Repuestos, módulo, batería o mano de obra por IMEI',
      icono: Wrench,
      color: 'text-rose-400',
      accion: () => ejecutarAccesoDirecto('/stock', 'nuevo-gasto')
    },
    {
      titulo: 'Importar Artículos por Excel',
      detalle: 'Carga masiva con vista previa editable',
      icono: FileSpreadsheet,
      color: 'text-emerald-400',
      accion: () => ejecutarAccesoDirecto('/stock', 'importar-excel')
    }
  ];

  return (
    <>
      {/* Botón Flotante (+) */}
      <button
        type="button"
        onClick={() => setMenuAbierto(true)}
        title="Acciones rápidas"
        className="no-print fixed bottom-20 right-5 w-13 h-13 rounded-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white flex items-center justify-center shadow-[0_8px_24px_rgba(139,92,246,0.45)] transition transform active:scale-95 z-40 cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Panel deslizable con accesos directos */}
      <PanelDeslizable
        abierto={menuAbierto}
        alCerrar={() => setMenuAbierto(false)}
        titulo="Acciones Rápidas"
        subtitulo="Seleccioná la operación que querés cargar"
        anchoMaximo="max-w-lg"
      >
        <div className="bg-[#140e22] rounded-2xl border border-white/10 divide-y divide-white/10 overflow-hidden">
          {ACCIONES.map((item, idx) => {
            const Icono = item.icono;
            return (
              <button
                key={idx}
                type="button"
                onClick={item.accion}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#1c1430] transition text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1c1430] border border-white/10 flex items-center justify-center shrink-0">
                    <Icono className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#f4f4f6]">
                      {item.titulo}
                    </div>
                    <div className="text-xs text-[#8e89a3]">{item.detalle}</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8e89a3] shrink-0" />
              </button>
            );
          })}
        </div>
      </PanelDeslizable>
    </>
  );
};