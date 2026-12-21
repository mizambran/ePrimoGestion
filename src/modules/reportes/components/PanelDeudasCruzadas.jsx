/**
 * ============================================================================
 * ARCHIVO: src/modules/reportes/components/PanelDeudasCruzadas.jsx
 * DESCRIPCIÓN: Deudas en una sola lista a la vez:
 * - Clientes: lo que hay que cobrar (con filtro de cuotas vencidas).
 * - Proveedores: lo que hay que pagar y los anticipos a favor.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';

const TIPOS = [
  { id: 'clientes', etiqueta: 'Clientes' },
  { id: 'proveedores', etiqueta: 'Proveedores' }
];

export const PanelDeudasCruzadas = ({
  tipo,
  alCambiarTipo,
  deudasClientes,
  deudasProveedores
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [soloVencidos, setSoloVencidos] = useState(false);

  const clientesFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return deudasClientes.filter((c) => {
      if (soloVencidos && c.saldoVencido <= 0) return false;
      return (
        !q || c.nombre.toLowerCase().includes(q) || c.zona.toLowerCase().includes(q)
      );
    });
  }, [deudasClientes, busqueda, soloVencidos]);

  const proveedoresFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return deudasProveedores.filter(
      (p) =>
        !q ||
        p.razonSocial.toLowerCase().includes(q) ||
        p.cuit.includes(q) ||
        p.zona.toLowerCase().includes(q)
    );
  }, [deudasProveedores, busqueda]);

  const esClientes = tipo === 'clientes';

  // Totales de lo que se está viendo
  const totalMostrado = esClientes
    ? clientesFiltrados.reduce((acum, c) => acum + c.saldoPendiente, 0)
    : proveedoresFiltrados.reduce((acum, p) => acum + p.deudaBruta, 0);
  const totalVencido = clientesFiltrados.reduce((acum, c) => acum + c.saldoVencido, 0);
  const totalAnticipos = proveedoresFiltrados.reduce(
    (acum, p) => acum + p.anticipoFavor,
    0
  );

  const cambiarTipo = (nuevo) => {
    setBusqueda('');
    setSoloVencidos(false);
    alCambiarTipo(nuevo);
  };

  return (
    <div className="space-y-4">
      <Segmentado opciones={TIPOS} valor={tipo} alCambiar={cambiarTipo} />

      {/* Total de la lista */}
      <div className="tarjeta p-4">
        <div className="text-sm text-suave">
          {esClientes ? 'Total por cobrar' : 'Total por pagar'}
        </div>
        <div className="text-2xl font-semibold text-texto mt-1">
          {formatearMoneda(totalMostrado)}
        </div>
        {esClientes && totalVencido > 0 && (
          <div className="text-sm text-negativo mt-1">
            Vencido: {formatearMoneda(totalVencido)}
          </div>
        )}
        {!esClientes && totalAnticipos > 0 && (
          <div className="text-sm text-positivo mt-1">
            Anticipos a favor: {formatearMoneda(totalAnticipos)}
          </div>
        )}
      </div>

      <div className="relative">
        <Search className="size-4 text-suave absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder={
            esClientes
              ? 'Buscar cliente o zona'
              : 'Buscar proveedor, CUIT o zona'
          }
          className="campo pl-10"
        />
      </div>

      {esClientes && (
        <label className="inline-flex items-center gap-2 text-sm text-suave cursor-pointer">
          <input
            type="checkbox"
            checked={soloVencidos}
            onChange={(e) => setSoloVencidos(e.target.checked)}
            className="size-4 accent-marca"
          />
          <span>Mostrar solo clientes con cuotas vencidas</span>
        </label>
      )}

      {/* Lista */}
      {esClientes ? (
        <div className="tarjeta divide-y divide-linea overflow-hidden">
          {clientesFiltrados.length === 0 ? (
            <div className="p-6 text-center text-sm text-suave">
              No hay clientes con deuda para mostrar.
            </div>
          ) : (
            clientesFiltrados.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-texto">{c.nombre}</div>
                  <div className="text-sm text-suave">
                    {c.zona} · {c.cuotasRestantes} cuota(s) pendiente(s)
                  </div>
                  {c.saldoVencido > 0 && (
                    <div className="text-sm text-negativo mt-0.5">
                      Vencido: {formatearMoneda(c.saldoVencido)}
                    </div>
                  )}
                </div>
                <div className="font-semibold text-texto shrink-0">
                  {formatearMoneda(c.saldoPendiente)}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="tarjeta divide-y divide-linea overflow-hidden">
          {proveedoresFiltrados.length === 0 ? (
            <div className="p-6 text-center text-sm text-suave">
              No hay deudas con proveedores para mostrar.
            </div>
          ) : (
            proveedoresFiltrados.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-texto">{p.razonSocial}</div>
                  <div className="text-sm text-suave">
                    CUIT {p.cuit} · {p.zona}
                  </div>
                  {p.anticipoFavor > 0 && (
                    <div className="text-sm text-positivo mt-0.5">
                      Anticipo a favor: {formatearMoneda(p.anticipoFavor)}
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="font-semibold text-texto">
                    {formatearMoneda(p.deudaBruta)}
                  </div>
                  {p.anticipoFavor > 0 && (
                    <div className="text-sm text-suave">
                      Neto: {formatearMoneda(p.saldoNetoPagar)}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
