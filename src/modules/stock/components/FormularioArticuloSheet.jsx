/**
 * ============================================================================
 * ARCHIVO: src/modules/stock/components/FormularioArticuloSheet.jsx
 * DESCRIPCIÓN: Panel para dar de alta o editar un equipo manualmente. Lo
 * esencial (modelo, IMEI, costo y precio) está a la vista; las cuentas
 * contables quedan en una sección opcional.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { PanelDeslizable } from '../../shared/components/PanelDeslizable';
import { obtenerFechaHoy } from '../../shared/services/baseDatosLocalService';
import { alertaTema } from '../../shared/utils/alertas';
import {
  guardarArticuloManual,
  obtenerPlanCuentas
} from '../services/stockService';

const formularioVacio = () => ({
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

export const FormularioArticuloSheet = ({
  abierto,
  alCerrar,
  equipoEditar,
  alGuardarExito
}) => {
  const cuentas = obtenerPlanCuentas();
  const cuentasCosto = cuentas.filter((c) => c.tipo === 'CMV');
  const cuentasIngreso = cuentas.filter((c) => c.tipo === 'Ingreso');

  const [formulario, setFormulario] = useState(formularioVacio);

  // Precarga los datos al editar, o limpia el formulario en un alta nueva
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
      setFormulario(formularioVacio());
    }
  }, [equipoEditar, abierto]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    try {
      guardarArticuloManual({
        ...formulario,
        codigo: formulario.codigo.trim() || 'CEL-GEN'
      });
      alertaTema({
        title: equipoEditar ? 'Equipo actualizado' : 'Equipo cargado al stock',
        icon: 'success',
        timer: 1300,
        showConfirmButton: false
      });
      alGuardarExito();
      alCerrar();
    } catch (error) {
      alertaTema({
        title: 'Revisá los datos',
        text: error.message,
        icon: 'error'
      });
    }
  };

  return (
    <PanelDeslizable
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={equipoEditar ? 'Editar equipo' : 'Nuevo equipo'}
      subtitulo="El IMEI identifica a cada unidad y no se puede repetir"
    >
      <form onSubmit={manejarEnvio} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="etiqueta">Modelo</label>
            <input
              type="text"
              name="modelo"
              value={formulario.modelo}
              onChange={manejarCambio}
              placeholder="Ej: iPhone 14 128GB Midnight"
              required
              className="campo"
            />
          </div>

          <div>
            <label className="etiqueta">IMEI o número de serie</label>
            <input
              type="text"
              name="imei"
              value={formulario.imei}
              onChange={manejarCambio}
              placeholder="15 dígitos"
              required
              className="campo font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="etiqueta">Costo de compra ($)</label>
            <input
              type="number"
              name="costoCompra"
              value={formulario.costoCompra}
              onChange={manejarCambio}
              min="0"
              required
              className="campo"
            />
          </div>

          <div>
            <label className="etiqueta">Precio de venta ($)</label>
            <input
              type="number"
              name="precioVenta"
              value={formulario.precioVenta}
              onChange={manejarCambio}
              min="0"
              required
              className="campo"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="etiqueta">Marca</label>
            <select
              name="marca"
              value={formulario.marca}
              onChange={manejarCambio}
              className="campo"
            >
              <option value="Apple">Apple</option>
              <option value="Samsung">Samsung</option>
              <option value="Motorola">Motorola</option>
              <option value="Xiaomi">Xiaomi</option>
              <option value="Otras">Otras / Accesorios</option>
            </select>
          </div>

          <div>
            <label className="etiqueta">Estado</label>
            <select
              name="estado"
              value={formulario.estado}
              onChange={manejarCambio}
              className="campo"
            >
              <option value="Disponible">Disponible para la venta</option>
              <option value="En Taller">En taller</option>
            </select>
          </div>
        </div>

        {/* Datos secundarios, ocultos hasta que hagan falta */}
        <details className="tarjeta p-4 group">
          <summary className="cursor-pointer text-sm font-medium text-suave group-open:text-texto">
            Más opciones
          </summary>

          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="etiqueta">Código de artículo (opcional)</label>
                <input
                  type="text"
                  name="codigo"
                  value={formulario.codigo}
                  onChange={manejarCambio}
                  placeholder="Ej: CEL-IP14-128"
                  className="campo"
                />
              </div>

              <div>
                <label className="etiqueta">Fecha de ingreso</label>
                <input
                  type="date"
                  name="fechaIngreso"
                  value={formulario.fechaIngreso}
                  onChange={manejarCambio}
                  required
                  className="campo"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="etiqueta">Cuenta contable del costo</label>
                <select
                  name="ctaCmv"
                  value={formulario.ctaCmv}
                  onChange={manejarCambio}
                  className="campo"
                >
                  {cuentasCosto.map((c) => (
                    <option key={c.codigo} value={c.codigo}>
                      {c.codigo} · {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="etiqueta">Cuenta contable de la venta</label>
                <select
                  name="ctaVenta"
                  value={formulario.ctaVenta}
                  onChange={manejarCambio}
                  className="campo"
                >
                  {cuentasIngreso.map((c) => (
                    <option key={c.codigo} value={c.codigo}>
                      {c.codigo} · {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </details>

        <button type="submit" className="btn btn-primario w-full py-3">
          {equipoEditar ? 'Guardar cambios' : 'Cargar al stock'}
        </button>
      </form>
    </PanelDeslizable>
  );
};
