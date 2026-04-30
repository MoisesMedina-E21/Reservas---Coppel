import clienteAxios from './clienteAxios';

export const apiTiposEspacio = {
  obtenerTodos: async () => {
    const respuesta = await clienteAxios.get('/tipos-espacio');
    return respuesta.data;
  },
};
