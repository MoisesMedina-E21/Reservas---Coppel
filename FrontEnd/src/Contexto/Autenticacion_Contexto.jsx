import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CLAVE_ALMACENAMIENTO_SESION = 'coppel_reservas_session';

export const AutenticacionContext = createContext(null);

const normalizarRol = (rol) => String(rol || 'USR').trim().toUpperCase();

const normalizarSesion = (datosSesion) => {
  if (!datosSesion) return null;

  const usuarioOrigen = datosSesion.usuario || datosSesion.user || datosSesion;
  const token = datosSesion.token || datosSesion.accessToken || null;

  if (!token || !usuarioOrigen) return null;

  return {
    token,
    usuario: {
      id: usuarioOrigen.id ?? usuarioOrigen.id_usuario ?? usuarioOrigen.id_Usuario ?? null,
      nombre: usuarioOrigen.nombre || 'Usuario',
      rol: normalizarRol(usuarioOrigen.rol),
      area: usuarioOrigen.area ?? usuarioOrigen.id_area ?? usuarioOrigen.id_Area ?? null,
      nombre_area: usuarioOrigen.nombre_area || usuarioOrigen.nombre_Area || '',
    },
  };
};

const cargarSesion = () => {
  try {
    const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO_SESION);
    const sesion = normalizarSesion(guardado ? JSON.parse(guardado) : null);

    if (sesion?.token?.startsWith('demo-')) {
      localStorage.removeItem(CLAVE_ALMACENAMIENTO_SESION);
      localStorage.removeItem('token');
      return null;
    }

    if (!sesion) {
      localStorage.removeItem(CLAVE_ALMACENAMIENTO_SESION);
      localStorage.removeItem('token');
    }

    return sesion;
  } catch {
    localStorage.removeItem(CLAVE_ALMACENAMIENTO_SESION);
    localStorage.removeItem('token');
    return null;
  }
};

export const ProveedorAutenticacion = ({ children: contenido }) => {
  const [sesion, setSesion] = useState(cargarSesion);

  const iniciarSesion = useCallback((datosSesion) => {
    const nuevaSesion = normalizarSesion(datosSesion);
    setSesion(nuevaSesion);

    if (nuevaSesion) {
      localStorage.setItem(CLAVE_ALMACENAMIENTO_SESION, JSON.stringify(nuevaSesion));
      localStorage.setItem('token', nuevaSesion.token);
    } else {
      localStorage.removeItem(CLAVE_ALMACENAMIENTO_SESION);
      localStorage.removeItem('token');
    }

    return nuevaSesion;
  }, []);

  const cerrarSesion = useCallback(() => {
    setSesion(null);
    localStorage.removeItem(CLAVE_ALMACENAMIENTO_SESION);
    localStorage.removeItem('token');
  }, []);

  const valorContexto = useMemo(
    () => ({
      usuario: sesion?.usuario || null,
      token: sesion?.token || null,
      estaAutenticado: Boolean(sesion?.usuario),
      iniciarSesion,
      cerrarSesion,
    }),
    [cerrarSesion, iniciarSesion, sesion],
  );

  return (
    <AutenticacionContext.Provider value={valorContexto}>
      {contenido}
    </AutenticacionContext.Provider>
  );
};

export const useAutenticacion = () => useContext(AutenticacionContext);
