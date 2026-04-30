import clienteAxios from './clienteAxios';

export const apiUsuarios = {
  obtenerTodos: async (filtros = {}) => {
    const respuesta = await clienteAxios.get('/usuarios', { params: filtros });
    return respuesta.data;
  },
  crear: async (datos) => {
    const respuesta = await clienteAxios.post('/usuarios', datos);
    return respuesta.data;
  },
  modificar: async (datos) => {
    const respuesta = await clienteAxios.put('/usuarios', datos);
    return respuesta.data;
  },
};
