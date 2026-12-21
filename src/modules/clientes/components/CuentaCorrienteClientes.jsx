/**
 * ============================================================================
 * ARCHIVO: src/modules/clientes/components/CuentaCorrienteClientes.jsx
 * DESCRIPCIÓN: Cobranzas de clientes:
 * - Vencimientos: cuotas pendientes ordenadas por fecha.
 * - Cuentas corrientes: cada plan; al tocarlo se ven sus cuotas.
 * Al cobrar una cuota se pide el medio de pago, se actualiza la deuda y se
 * abre el recibo listo para imprimir.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import {
  formatearMoneda,
  obtenerFechaHoy
} from '../../shared/services/baseDatosLocalService';
import { Segmentado } from '../../shared/components/Segmentado';
import { alertaTema } from '../../shared/utils/alertas';
import { cobrarCuotaCuentaCorriente } from '../services/clientesService';

const PASO = 20;

export const CuentaCorrienteClientes = ({
  cuentasCorrientes,
  agendaVencimientos,
  modoVista, // 'deudas' | 'agenda'
  alCuotaCobrada
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [soloConSaldo, setSoloConSaldo] = useState(true);
  const [filtroAgenda, setFiltroAgenda] = useState('todas'); // 'todas' | 'vencidas'
  const [planAbiertoId, setPlanAbiertoId] = useState(null);
  const [visibles, setVisibles] = useState(PASO);

  const hoy = obtenerFechaHoy();

  const resumen = useMemo(() => {
    const vencidas = agendaVencimientos.filter((c) => c.estaVencida);
    return {
      totalPorCobrar: agendaVencimientos.reduce((acum, c) => acum + c.monto, 0),
      totalVencido: vencidas.reduce((acum, c) => acum + c.monto, 0),
      cantidadVencidas: vencidas.length
    };
  }, [agendaVencimientos]);

  const q = busqueda.toLowerCase().trim();

  const planesFiltrados = useMemo(
    () =>
      cuentasCorrientes.filter((cc) => {
        if (soloConSaldo && cc.saldoPendiente <= 0) return false;
        return (
          !q ||
          cc.clienteNombre.toLowerCase().includes(q) ||
          cc.equipoModelo.toLowerCase().includes(q) ||
          cc.numero.toLowerCase().includes(q)
        );
      }),
    [cuentasCorrientes, q, soloConSaldo]
  );

  const agendaFiltrada = useMemo(
    () =>
      agendaVencimientos.filter((item) => {
        if (filtroAgenda === 'vencidas' && !item.estaVencida) return false;
        return (
          !q ||
          item.clienteNombre.toLowerCase().includes(q) ||
          item.equipoModelo.toLowerCase().includes(q)
        );
      }),
    [agendaVencimientos, q, filtroAgenda]
  );

  // Pide el medio de pago, cobra la cuota y devuelve el recibo
  const cobrarCuota = async ({ ventaId, nroCuota, clienteNombre, monto }) => {
    const { value: medioPago, isConfirmed } = await alertaTema({
      title: `Cobrar cuota ${nroCuota}`,
      text: `${clienteNombre} · ${formatearMoneda(monto)}`,
      input: 'select',
      inputOptions: {
        Transferencia: 'Transferencia',
        Efectivo: 'Efectivo',
        'Tarjeta Débito': 'Tarjeta de débito',
        Cheque: 'Cheque'
      },
      inputValue: 'Transferencia',
      showCancelButton: true,
      confirmButtonText: 'Cobrar y emitir recibo',
      cancelButtonText: 'Cancelar'
    });

    if (!isConfirmed) return;

    try {
      const resultado = cobrarCuotaCuentaCorriente({ ventaId, nroCuota, medioPago });
      alCuotaCobrada(resultado.comprobanteVisual);
    } catch (error) {
      alertaTema({ title: 'No se pudo cobrar', text: error.message, icon: 'error' });
    }
  };

  const total = modoVista === 'deudas' ? planesFiltrados.length : agendaFiltrada.length;

  return (
    <div className="space-y-4">
      {/* Totales */}
      <div className="grid grid-cols-2 gap-3">
        <div className="tarjeta p-4">
          <div className="text-sm text-suave">Por cobrar</div>
          <div className="text-xl font-semibold text-texto mt-1">
            {formatearMoneda(resumen.totalPorCobrar)}
          </div>
        </div>

        <div className="tarjeta p-4">
          <div className="text-sm text-suave">
            Vencido ({resumen.cantidadVencidas} cuotas)
          </div>
          <div
            className={`text-xl font-semibold mt-1 ${
              resumen.totalVencido > 0 ? 'text-negativo' : 'text-texto'
            }`}
          >
            {formatearMoneda(resumen.totalVencido)}
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="size-4 text-suave absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setVisibles(PASO);
          }}
          placeholder="Buscar por cliente o equipo"
          className="campo pl-10"
        />
      </div>

      {/* VISTA: CUENTAS CORRIENTES */}
      {modoVista === 'deudas' && (
        <>
          <label className="inline-flex items-center gap-2 text-sm text-suave cursor-pointer">
            <input
              type="checkbox"
              checked={soloConSaldo}
              onChange={(e) => {
                setSoloConSaldo(e.target.checked);
                setVisibles(PASO);
              }}
              className="size-4 accent-marca"
            />
            <span>Mostrar solo planes con saldo pendiente</span>
          </label>

          {planesFiltrados.length === 0 ? (
            <div className="tarjeta p-8 text-center text-sm text-suave">
              No hay cuentas corrientes con esos filtros.
            </div>
          ) : (
            <div className="tarjeta divide-y divide-linea overflow-hidden">
              {planesFiltrados.slice(0, visibles).map((cc) => {
                const abierto = planAbiertoId === cc.id;

                return (
                  <div key={cc.id}>
                    <button
                      type="button"
                      onClick={() => setPlanAbiertoId(abierto ? null : cc.id)}
                      aria-expanded={abierto}
                      className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-campo transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-texto truncate">
                          {cc.clienteNombre}
                        </div>
                        <div className="text-sm text-suave truncate">
                          {cc.equipoModelo} · {cc.cuotasPagadas} de {cc.totalCuotas}{' '}
                          cuotas pagas
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <div className="font-semibold text-texto">
                            {formatearMoneda(cc.saldoPendiente)}
                          </div>
                          <div className="text-sm text-suave">saldo</div>
                        </div>
                        <ChevronDown
                          className={`size-4 text-suave transition-transform ${
                            abierto ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {abierto && (
                      <div className="px-4 pb-4 space-y-2">
                        <div className="text-sm text-suave">
                          Factura {cc.numero} · Tel. {cc.clienteTelefono}
                        </div>

                        {cc.cuotas.map((c) => {
                          const vencida = !c.pagada && c.vencimiento < hoy;

                          return (
                            <div
                              key={c.nro}
                              className="flex items-center justify-between gap-3 text-sm"
                            >
                              <span className={vencida ? 'text-negativo' : 'text-suave'}>
                                Cuota {c.nro} · {c.vencimiento}
                                {vencida && ' · Vencida'}
                              </span>

                              <div className="flex items-center gap-3">
                                <span className="font-medium text-texto">
                                  {formatearMoneda(c.monto)}
                                </span>
                                {c.pagada ? (
                                  <span className="w-20 text-center text-positivo">
                                    Pagada
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      cobrarCuota({
                                        ventaId: cc.id,
                                        nroCuota: c.nro,
                                        clienteNombre: cc.clienteNombre,
                                        monto: c.monto
                                      })
                                    }
                                    className="btn btn-primario w-20 px-2 py-1.5"
                                  >
                                    Cobrar
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* VISTA: VENCIMIENTOS */}
      {modoVista === 'agenda' && (
        <>
          <Segmentado
            opciones={[
              { id: 'todas', etiqueta: 'Todas' },
              { id: 'vencidas', etiqueta: `Vencidas (${resumen.cantidadVencidas})` }
            ]}
            valor={filtroAgenda}
            alCambiar={(valor) => {
              setFiltroAgenda(valor);
              setVisibles(PASO);
            }}
          />

          {agendaFiltrada.length === 0 ? (
            <div className="tarjeta p-8 text-center text-sm text-suave">
              No hay cuotas pendientes para mostrar.
            </div>
          ) : (
            <div className="tarjeta divide-y divide-linea overflow-hidden">
              {agendaFiltrada.slice(0, visibles).map((item) => (
                <div
                  key={`${item.ventaId}-${item.nroCuota}`}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-texto truncate">
                      {item.clienteNombre}
                    </div>
                    <div
                      className={`text-sm ${
                        item.estaVencida ? 'text-negativo' : 'text-suave'
                      }`}
                    >
                      {item.estaVencida ? 'Venció' : 'Vence'} {item.vencimiento} · Cuota{' '}
                      {item.nroCuota} de {item.totalCuotas}
                    </div>
                    <div className="text-sm text-suave truncate">
                      {item.equipoModelo} · Tel. {item.clienteTelefono}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-semibold text-texto">
                      {formatearMoneda(item.monto)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        cobrarCuota({
                          ventaId: item.ventaId,
                          nroCuota: item.nroCuota,
                          clienteNombre: item.clienteNombre,
                          monto: item.monto
                        })
                      }
                      className="btn btn-primario px-3 py-2"
                    >
                      Cobrar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {total > visibles && (
        <button
          type="button"
          onClick={() => setVisibles((n) => n + PASO)}
          className="btn btn-suave w-full"
        >
          Ver más ({total - visibles} restantes)
        </button>
      )}
    </div>
  );
};
