import clienteAxios from './clienteAxios';

export const apiAreas = {
  obtenerTodas: async () => {
    const respuesta = await clienteAxios.get('/areas');
    return respuesta.data;
  },
};
