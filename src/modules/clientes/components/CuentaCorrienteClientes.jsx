/**
 * ============================================================================
 * ARCHIVO: src/modules/clientes/components/CuentaCorrienteClientes.jsx
 * DESCRIPCIÓN: Seguimiento de Cuentas Corrientes de Clientes y Agenda de
 * Vencimientos semanales. Al presionar "Cobrar", solicita el medio de pago,
 * actualiza el saldo de la deuda y abre el Recibo listo para imprimir.
 * ============================================================================
 */

import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Phone,
  Search
} from 'lucide-react';
import { formatearMoneda } from '../../shared/services/baseDatosLocalService';
import { cobrarCuotaCuentaCorriente } from '../services/clientesService';

export const CuentaCorrienteClientes = ({
  cuentasCorrientes,
  agendaVencimientos,
  modoVista, // 'deudas' | 'agenda'
  alCuotaCobrada
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [soloConSaldo, setSoloConSaldo] = useState(true);

  // KPIs globales de cobranzas
  const resumenCobranzas = useMemo(() => {
    const totalPorCobrar = agendaVencimientos.reduce(
      (acum, c) => acum + c.monto,
      0
    );
    const totalVencido = agendaVencimientos
      .filter((c) => c.estaVencida)
      .reduce((acum, c) => acum + c.monto, 0);

    return {
      totalPorCobrar,
      totalVencido,
      cantidadVencidas: agendaVencimientos.filter((c) => c.estaVencida).length
    };
  }, [agendaVencimientos]);

  // Filtro de operaciones en CC
  const ccFiltradas = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return cuentasCorrientes.filter((cc) => {
      if (soloConSaldo && cc.saldoPendiente <= 0) return false;
      return (
        !q ||
        cc.clienteNombre.toLowerCase().includes(q) ||
        cc.equipoModelo.toLowerCase().includes(q) ||
        cc.numero.toLowerCase().includes(q)
      );
    });
  }, [cuentasCorrientes, busqueda, soloConSaldo]);

  // Filtro de agenda cronológica
  const agendaFiltrada = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    return agendaVencimientos.filter(
      (item) =>
        !q ||
        item.clienteNombre.toLowerCase().includes(q) ||
        item.equipoModelo.toLowerCase().includes(q)
    );
  }, [agendaVencimientos, busqueda]);

  // Dispara confirmación con selección de medio de pago y genera el Recibo
  const manejarCobroCuota = async ({
    ventaId,
    nroCuota,
    clienteNombre,
    monto
  }) => {
    const { value: medioPagoSeleccionado, isConfirmed } = await Swal.fire({
      title: `Cobrar Cuota #${nroCuota}`,
      html: `<p style="font-size:13px;color:#8e89a3;margin-bottom:10px;">
              Cliente: <strong style="color:#f4f4f6;">${clienteNombre}</strong><br/>
              Importe: <strong style="color:#34d399;">${formatearMoneda(monto)}</strong>
             </p>`,
      input: 'select',
      inputOptions: {
        Transferencia: 'Transferencia Bancaria',
        Efectivo: 'Efectivo',
        'Tarjeta Débito': 'Tarjeta de Débito',
        Cheque: 'Cheque'
      },
      inputValue: 'Transferencia',
      showCancelButton: true,
      confirmButtonColor: '#8b5cf6',
      cancelButtonColor: '#272038',
      confirmButtonText: 'Confirmar y Emitir Recibo',
      cancelButtonText: 'Cancelar',
      background: '#140e22',
      color: '#f4f4f6'
    });

    if (!isConfirmed) return;

    try {
      const resultado = cobrarCuotaCuentaCorriente({
        ventaId,
        nroCuota,
        medioPago: medioPagoSeleccionado
      });
      alCuotaCobrada(resultado.comprobanteVisual);
    } catch (error) {
      Swal.fire({
        title: 'Error al registrar cobro',
        text: error.message,
        icon: 'error',
        background: '#140e22',
        color: '#f4f4f6'
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* KPIs superiores de Cuentas Corrientes */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-[#8e89a3]">Total a Cobrar (CC)</div>
          <div className="text-lg sm:text-xl font-extrabold text-amber-400 mt-1">
            {formatearMoneda(resumenCobranzas.totalPorCobrar)}
          </div>
        </div>

        <div className="bg-[#140e22] border border-white/10 rounded-2xl p-4">
          <div className="text-xs text-[#8e89a3]">
            Cuotas Vencidas ({resumenCobranzas.cantidadVencidas})
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-rose-400 mt-1">
            {formatearMoneda(resumenCobranzas.totalVencido)}
          </div>
        </div>
      </div>

      {/* Buscador */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#8e89a3] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar cliente, equipo o comprobante..."
          className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#8e89a3] outline-none"
        />
      </div>

      {/* MODO 1: CUENTAS CORRIENTES AGRUPADAS POR OPERACIÓN */}
      {modoVista === 'deudas' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <label className="inline-flex items-center gap-2 text-xs text-[#8e89a3] cursor-pointer">
              <input
                type="checkbox"
                checked={soloConSaldo}
                onChange={(e) => setSoloConSaldo(e.target.checked)}
                className="accent-[#8b5cf6]"
              />
              <span>Mostrar solo planes con saldo pendiente</span>
            </label>
          </div>

          {ccFiltradas.length === 0 ? (
            <div className="bg-[#140e22] border border-white/10 rounded-2xl p-8 text-center text-xs text-[#8e89a3]">
              No hay planes de cuenta corriente con los filtros seleccionados.
            </div>
          ) : (
            ccFiltradas.map((cc) => (
              <div
                key={cc.id}
                className="bg-[#140e22] border border-white/10 rounded-2xl overflow-hidden"
              >
                {/* Cabecera del plan del cliente */}
                <div className="p-4 border-b border-white/10 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#f4f4f6]">
                      {cc.clienteNombre}
                    </div>
                    <div className="text-xs text-[#8e89a3]">
                      {cc.equipoModelo} · {cc.numero}
                    </div>
                    <div className="text-[11px] text-[#8e89a3] mt-0.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {cc.clienteTelefono}
                      </span>
                      <span>·</span>
                      <span>
                        Cuotas pagas: {cc.cuotasPagadas}/{cc.totalCuotas}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] text-[#8e89a3]">Saldo Deudor</div>
                    <div
                      className={`text-base font-extrabold ${
                        cc.saldoPendiente > 0 ? 'text-amber-400' : 'text-[#34d399]'
                      }`}
                    >
                      {formatearMoneda(cc.saldoPendiente)}
                    </div>
                  </div>
                </div>

                {/* Desglose de cuotas semanales */}
                <div className="divide-y divide-white/10 bg-[#0c0814]/40">
                  {cc.cuotas.map((c) => (
                    <div
                      key={c.nro}
                      className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#f4f4f6]">
                          Cuota #{c.nro}
                        </span>
                        <span className="text-[#8e89a3]">· Vto: {c.vencimiento}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <strong className="text-[#f4f4f6]">
                          {formatearMoneda(c.monto)}
                        </strong>

                        {c.pagada ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#34d399]/15 text-[#34d399] text-[11px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            Paga
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              manejarCobroCuota({
                                ventaId: cc.id,
                                nroCuota: c.nro,
                                clienteNombre: cc.clienteNombre,
                                monto: c.monto
                              })
                            }
                            className="px-3 py-1 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold text-[11px] transition cursor-pointer"
                          >
                            Cobrar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* MODO 2: AGENDA CRONOLÓGICA DE VENCIMIENTOS */}
      {modoVista === 'agenda' && (
        <div className="bg-[#140e22] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
          {agendaFiltrada.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8e89a3]">
              No hay cuotas pendientes de cobro. ¡Todo al día!
            </div>
          ) : (
            agendaFiltrada.map((item, idx) => (
              <div
                key={`${item.ventaId}-${item.nroCuota}-${idx}`}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#f4f4f6]">
                      {item.clienteNombre}
                    </span>
                    {item.estaVencida ? (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 font-bold">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Vencida
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-400 font-semibold">
                        <Clock className="w-2.5 h-2.5" />
                        Próxima
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-[#8e89a3]">
                    Cuota #{item.nroCuota}/{item.totalCuotas} · Vence:{' '}
                    <strong className="text-[#f4f4f6]">{item.vencimiento}</strong>
                  </div>
                  <div className="text-[11px] text-[#8e89a3]">
                    {item.equipoModelo} · Tel: {item.clienteTelefono}
                  </div>
                </div>

                <div className="text-right space-y-1.5 shrink-0">
                  <div className="text-sm font-extrabold text-[#f4f4f6]">
                    {formatearMoneda(item.monto)}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      manejarCobroCuota({
                        ventaId: item.ventaId,
                        nroCuota: item.nroCuota,
                        clienteNombre: item.clienteNombre,
                        monto: item.monto
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold text-xs transition cursor-pointer"
                  >
                    Cobrar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};