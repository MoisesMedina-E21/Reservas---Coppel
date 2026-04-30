import clienteAxios from './clienteAxios';

export const iniciarSesionApi = async (credenciales) => {
  const respuesta = await clienteAxios.post('/auth/login', {
    nombre: credenciales.nombre,
    contrasena: credenciales.contrasena || credenciales.password,
  });

  return respuesta.data;
};
