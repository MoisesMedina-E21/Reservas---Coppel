import clienteAxios from './clienteAxios';

export const apiReservas = {
  crear: async (datos) => {
    const respuesta = await clienteAxios.post('/reservas', datos);
    return respuesta.data;
  },
  consultarPorToken: async (token) => {
    const respuesta = await clienteAxios.get(`/reservas/estado/${token}`);
    return respuesta.data;
  },
  obtenerDisponibilidad: async (filtros) => {
    const respuesta = await clienteAxios.get('/reservas/disponibilidad', { params: filtros });
    return respuesta.data;
  },
  obtenerTodas: async (filtros = {}) => {
    const respuesta = await clienteAxios.get('/reservas', { params: filtros });
    return respuesta.data;
  },
  responder: async (datos) => {
    const respuesta = await clienteAxios.post('/reservas/responder', datos);
    return respuesta.data;
  },
  modificar: async (datos) => {
    const respuesta = await clienteAxios.put('/reservas', datos);
    return respuesta.data;
  },
};
