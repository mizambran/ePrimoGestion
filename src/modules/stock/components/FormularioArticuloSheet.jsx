/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/FormularioArticuloSheet.jsx
 * DESCRIPCIÓN: Formulario dentro de PanelDeslizable para dar de alta o editar
 * un artículo/dispositivo manualmente en el ABM de Stock.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { obtenerFechaHoy } from '../../shared/services/baseDatosLocalService';
import {
  guardarArticuloManual,
  obtenerPlanCuentas
} from '../services/stockService';

export const FormularioArticuloSheet = ({
  abierto,
  alCerrar,
  equipoEditar,
  alGuardarExito
}) => {
  const cuentas = obtenerPlanCuentas();

  const [formulario, setFormulario] = useState({
    id: '',
    codigo: '',
    marca: 'Apple',
    modelo: '',
    imei: '',
    fechaIngreso: obtenerFechaHoy(),
    estado: 'Disponible',
    costoCompra: '',
    precioVenta: '',
    ctaCmv: '5.1.01',
    ctaVenta: '4.1.01'
  });

  // Precarga los datos si estamos editando, o limpia si es un alta nueva
  useEffect(() => {
    if (equipoEditar) {
      setFormulario({
        id: equipoEditar.id,
        codigo: equipoEditar.codigo || '',
        marca: equipoEditar.marca || 'Apple',
        modelo: equipoEditar.modelo || '',
        imei: equipoEditar.imei || '',
        fechaIngreso: equipoEditar.fechaIngreso || obtenerFechaHoy(),
        estado: equipoEditar.estado || 'Disponible',
        costoCompra: equipoEditar.costoCompra || '',
        precioVenta: equipoEditar.precioVenta || '',
        ctaCmv: equipoEditar.ctaCmv || '5.1.01',
        ctaVenta: equipoEditar.ctaVenta || '4.1.01'
      });
    } else {
      setFormulario({
        id: '',
        codigo: '',
        marca: 'Apple',
        modelo: '',
        imei: '',
        fechaIngreso: obtenerFechaHoy(),
        estado: 'Disponible',
        costoCompra: '',
        precioVenta: '',
        ctaCmv: '5.1.01',
        ctaVenta: '4.1.01'
      });
    }
  }, [equipoEditar, abierto]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    try {
      guardarArticuloManual(formulario);
      Swal.fire({
        title: equipoEditar ? 'Equipo actualizado' : 'Equipo ingresado al stock',
        icon: 'success',
        timer: 1300,
        showConfirmButton: false,
        background: '#140e22',
        color: '#f4f4f6'
      });
      alGuardarExito();
      alCerrar();
    } catch (error) {
      Swal.fire({
        title: 'Error de validación',
        text: error.message,
        icon: 'error',
        confirmButtonColor: '#8b5cf6',
        background: '#140e22',
        color: '#f4f4f6'
      });
    }
  };

  return (
    <PanelDeslizable
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={equipoEditar ? 'Editar Artículo / Equipo' : 'Nuevo Artículo en Stock'}
      subtitulo="Completá los datos de identificación (IMEI) y precios de referencia"
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Código Artículo</label>
            <input
              type="text"
              name="codigo"
              value={formulario.codigo}
              onChange={manejarCambio}
              placeholder="Ej: CEL-IP14-128"
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Marca</label>
            <select
              name="marca"
              value={formulario.marca}
              onChange={manejarCambio}
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              <option value="Apple">Apple</option>
              <option value="Samsung">Samsung</option>
              <option value="Motorola">Motorola</option>
              <option value="Xiaomi">Xiaomi</option>
              <option value="Otras">Otras / Accesorios</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Modelo / Descripción</label>
            <input
              type="text"
              name="modelo"
              value={formulario.modelo}
              onChange={manejarCambio}
              placeholder="Ej: iPhone 14 128GB Midnight"
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">IMEI / N° Serie</label>
            <input
              type="text"
              name="imei"
              value={formulario.imei}
              onChange={manejarCambio}
              placeholder="15 dígitos del equipo"
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white font-mono outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Fecha Ingreso</label>
            <input
              type="date"
              name="fechaIngreso"
              value={formulario.fechaIngreso}
              onChange={manejarCambio}
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Estado Inicial</label>
            <select
              name="estado"
              value={formulario.estado}
              onChange={manejarCambio}
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              <option value="Disponible">Disponible para la venta</option>
              <option value="En Taller">En Taller (Reacondicionamiento)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Costo de Compra ($)</label>
            <input
              type="number"
              name="costoCompra"
              value={formulario.costoCompra}
              onChange={manejarCambio}
              min="0"
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Precio Venta Sugerido ($)</label>
            <input
              type="number"
              name="precioVenta"
              value={formulario.precioVenta}
              onChange={manejarCambio}
              min="0"
              required
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Cuenta Costo (CMV)</label>
            <select
              name="ctaCmv"
              value={formulario.ctaCmv}
              onChange={manejarCambio}
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              {cuentas.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.codigo} · {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#8e89a3] mb-1">Cuenta Ingreso Venta</label>
            <select
              name="ctaVenta"
              value={formulario.ctaVenta}
              onChange={manejarCambio}
              className="w-full bg-[#140e22] border border-white/10 focus:border-[#8b5cf6] rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
            >
              {cuentas.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.codigo} · {c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer mt-2"
        >
          {equipoEditar ? 'Guardar Cambios' : 'Registrar en Stock'}
        </button>
      </form>
    </PanelDeslizable>
  );
};