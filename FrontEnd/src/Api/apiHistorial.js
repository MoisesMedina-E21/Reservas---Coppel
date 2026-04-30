import clienteAxios from './clienteAxios';

export const apiHistorial = {
  obtenerTodos: async (filtros = {}) => {
    const respuesta = await clienteAxios.get('/historial', { params: filtros });
    return respuesta.data;
  },
};
