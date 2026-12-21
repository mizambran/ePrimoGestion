/**
 * ============================================================================
 * ARCHIVO: src/modules/shared/hooks/useTema.js
 * DESCRIPCIÓN: Maneja el tema visual (oscuro por defecto / claro) y guarda la
 * preferencia en localStorage. Más adelante se podrá guardar en el perfil del
 * usuario en la base de datos sin cambiar los componentes que lo usan.
 * ============================================================================
 */

import { useState, useEffect } from 'react';

const CLAVE_TEMA = 'eprimo_tema';

const leerTemaGuardado = () => {
  try {
    return localStorage.getItem(CLAVE_TEMA) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

export const useTema = () => {
  const [tema, setTema] = useState(leerTemaGuardado);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tema);
    try {
      localStorage.setItem(CLAVE_TEMA, tema);
    } catch {
      // Si el navegador bloquea localStorage, el tema igual funciona en la sesión actual
    }
  }, [tema]);

  const alternarTema = () => setTema((t) => (t === 'dark' ? 'light' : 'dark'));

  return { tema, alternarTema };
};