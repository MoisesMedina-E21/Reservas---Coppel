import clienteAxios from './clienteAxios';

export const apiEspacios = {
  obtenerTodos: async (filtros = {}) => {
    const respuesta = await clienteAxios.get('/espacios', { params: filtros });
    return respuesta.data;
  },
  crear: async (datos) => {
    const respuesta = await clienteAxios.post('/espacios', datos);
    return respuesta.data;
  },
  modificar: async (datos) => {
    const respuesta = await clienteAxios.put('/espacios', datos);
    return respuesta.data;
  },
};
