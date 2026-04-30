import axios from 'axios';

const clienteAxios = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

clienteAxios.interceptors.request.use((configuracion) => {
  const token = localStorage.getItem('token');
  if (token) {
    configuracion.headers.Authorization = `Bearer ${token}`;
  }
  return configuracion;
});

export default clienteAxios;
