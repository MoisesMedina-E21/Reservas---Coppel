import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAutenticacion } from '../Contexto/Autenticacion_Contexto';

const RutaProtegida = ({ roles = [] }) => {
  const { usuario } = useAutenticacion();
  const ubicacion = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: ubicacion }} />;
  }

  if (roles.length > 0 && !roles.includes(usuario.rol)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default RutaProtegida;
