/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/components/Segmentado.jsx
 * DESCRIPCIÓN: Control segmentado reutilizable (pestañas y filtros rápidos).
 * Reemplaza a las "píldoras" de colores: una sola barra, la opción activa
 * se resalta y el resto queda en gris.
 * Uso: <Segmentado opciones={[{ id: 'a', etiqueta: 'Uno' }]} valor={x} alCambiar={setX} />
 * ============================================================================
 */

export const Segmentado = ({ opciones, valor, alCambiar, className = '' }) => (
  <div
    role="tablist"
    className={`flex gap-1 p-1 bg-campo border border-linea rounded-xl overflow-x-auto ${className}`}
  >
    {opciones.map((opcion) => {
      const activa = valor === opcion.id;
      return (
        <button
          key={opcion.id}
          type="button"
          role="tab"
          aria-selected={activa}
          onClick={() => alCambiar(opcion.id)}
          className={`flex-1 whitespace-nowrap px-3 py-2 rounded-lg text-sm font-medium border transition cursor-pointer ${
            activa
              ? 'bg-tarjeta text-texto border-linea shadow-sm'
              : 'text-suave border-transparent hover:text-texto'
          }`}
        >
          {opcion.etiqueta}
        </button>
      );
    })}
  </div>
);
