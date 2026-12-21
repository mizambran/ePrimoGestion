/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/BotonesAccionRapida.jsx
 * DESCRIPCIÓN: Botón flotante (+) con todas las acciones de carga agrupadas
 * por tema. Es el único lugar donde se ofrecen "cosas para cargar", así las
 * pantallas de cada módulo quedan limpias.
 * ============================================================================
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  ChevronRight,
  ShoppingCart,
  Wallet,
  FilePlus2,
  Banknote,
  Smartphone,
  FileSpreadsheet,
  Wrench,
  Receipt
} from 'lucide-react';
import { PanelDeslizable } from './PanelDeslizable';
import { GastoDispositivoSheet } from '../../stock/components/GastoDispositivoSheet';

export const BotonesAccionRapida = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [gastoNegocioAbierto, setGastoNegocioAbierto] = useState(false);
  const navegar = useNavigate();

  // Navega a la pantalla correspondiente indicando qué panel abrir
  const ir = (ruta, accionInicial) => {
    setMenuAbierto(false);
    navegar(ruta, { state: { accionInicial, timestamp: Date.now() } });
  };

  const GRUPOS = [
    {
      titulo: 'Vender y cobrar',
      acciones: [
        {
          titulo: 'Nueva venta',
          detalle: 'Factura, permuta o cuenta corriente',
          icono: ShoppingCart,
          ejecutar: () => ir('/ventas', 'nueva-venta')
        },
        {
          titulo: 'Recibo de cobro',
          detalle: 'Dinero que entra a cuenta de un cliente',
          icono: Wallet,
          ejecutar: () => ir('/ventas', 'nuevo-recibo')
        }
      ]
    },
    {
      titulo: 'Comprar y pagar',
      acciones: [
        {
          titulo: 'Factura de compra',
          detalle: 'Ingresa equipos al stock con su costo',
          icono: FilePlus2,
          ejecutar: () => ir('/compras', 'nueva-compra')
        },
        {
          titulo: 'Orden de pago',
          detalle: 'Pagar facturas o dejar un anticipo',
          icono: Banknote,
          ejecutar: () => ir('/compras', 'nueva-op')
        }
      ]
    },
    {
      titulo: 'Stock',
      acciones: [
        {
          titulo: 'Alta de equipo',
          detalle: 'Cargar un equipo con su IMEI',
          icono: Smartphone,
          ejecutar: () => ir('/stock', 'nuevo-equipo')
        },
        {
          titulo: 'Importar desde Excel',
          detalle: 'Cargar o actualizar varios equipos',
          icono: FileSpreadsheet,
          ejecutar: () => ir('/stock', 'importar-excel')
        }
      ]
    },
    {
      titulo: 'Gastos',
      acciones: [
        {
          titulo: 'Gasto del negocio',
          detalle: 'Alquiler, publicidad, fletes, servicios',
          icono: Receipt,
          ejecutar: () => {
            setMenuAbierto(false);
            setGastoNegocioAbierto(true);
          }
        },
        {
          titulo: 'Gasto de un equipo',
          detalle: 'Repuestos y mano de obra por IMEI',
          icono: Wrench,
          ejecutar: () => ir('/stock', 'nuevo-gasto')
        }
      ]
    }
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setMenuAbierto(true)}
        title="Cargar algo nuevo"
        aria-label="Cargar algo nuevo"
        className="no-print fixed bottom-20 right-5 size-14 rounded-full bg-marca text-sobre-marca flex items-center justify-center shadow-lg transition active:scale-95 hover:opacity-90 z-40 cursor-pointer"
      >
        <Plus className="size-7" />
      </button>

      <PanelDeslizable
        abierto={menuAbierto}
        alCerrar={() => setMenuAbierto(false)}
        titulo="¿Qué querés cargar?"
        anchoMaximo="max-w-lg"
      >
        <div className="space-y-5">
          {GRUPOS.map((grupo) => (
            <div key={grupo.titulo}>
              <div className="text-sm font-medium text-suave mb-2">
                {grupo.titulo}
              </div>

              <div className="tarjeta divide-y divide-linea overflow-hidden">
                {grupo.acciones.map((item) => {
                  const Icono = item.icono;
                  return (
                    <button
                      key={item.titulo}
                      type="button"
                      onClick={item.ejecutar}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-campo transition text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <Icono className="size-5 text-marca shrink-0" />
                        <div>
                          <div className="text-base font-medium text-texto">
                            {item.titulo}
                          </div>
                          <div className="text-sm text-suave">{item.detalle}</div>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-suave shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </PanelDeslizable>

      {/* Gasto del negocio: se carga desde cualquier pantalla, sin navegar */}
      <GastoDispositivoSheet
        abierto={gastoNegocioAbierto}
        alCerrar={() => setGastoNegocioAbierto(false)}
        modo="general"
      />
    </>
  );
};
