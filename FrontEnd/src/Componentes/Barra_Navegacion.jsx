import { LogOut, Search } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAutenticacion } from '../Contexto/Autenticacion_Contexto';
import Boton from './Boton';

const titulos = {
  '/admin': 'Panel administrativo',
  '/admin/reservas': 'Gestion de reservas',
  '/admin/usuarios': 'Gestion de usuarios',
  '/admin/espacios': 'Gestion de espacios',
  '/admin/historial': 'Historial de cambios',
  '/jefe': 'Panel de jefatura',
  '/jefe/historial': 'Historial del area',
};

const BarraNavegacion = () => {
  const { usuario, cerrarSesion } = useAutenticacion();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const salir = () => {
    cerrarSesion();
    navigate('/');
  };

  return (
    <header className="barra-superior">
      <div>
        <p className="sobretitulo">{usuario?.rol || 'Sistema'}</p>
        <h1>{titulos[pathname] || 'Reservas Coppel'}</h1>
      </div>
      <div className="acciones-barra-superior">
        <div className="etiqueta-usuario" aria-hidden="true">
          <Search size={16} />
          <span>{usuario?.nombre || 'Usuario'}</span>
        </div>
        <Boton variante="fantasma" icono={<LogOut size={16} />} onClick={salir}>
          Salir
        </Boton>
      </div>
    </header>
  );
};

export default BarraNavegacion;
