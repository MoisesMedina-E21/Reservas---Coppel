import { Building2, ClipboardList, History, LayoutDashboard as IconoPanel, Users,} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAutenticacion } from '../Contexto/Autenticacion_Contexto';

const menuPorRol = {
  ADMIN: [
    { ruta: '/admin', etiqueta: 'Panel', Icono: IconoPanel, exacto: true },
    { ruta: '/admin/reservas', etiqueta: 'Reservas', Icono: ClipboardList },
    { ruta: '/admin/usuarios', etiqueta: 'Usuarios', Icono: Users },
    { ruta: '/admin/espacios', etiqueta: 'Espacios', Icono: Building2 },
    { ruta: '/admin/historial', etiqueta: 'Historial', Icono: History },
  ],
  JEFE: [
    { ruta: '/jefe', etiqueta: 'Reservas', Icono: ClipboardList, exacto: true },
    { ruta: '/jefe/historial', etiqueta: 'Historial', Icono: History },
  ],
};

const Sidebar = ({ rol: rolRecibido }) => {
  const { usuario } = useAutenticacion();
  const rolActual = rolRecibido || usuario?.rol || 'ADMIN';
  const opciones = menuPorRol[rolActual] || menuPorRol.ADMIN;

  return (
    <aside className="barra-lateral">
      <div className="bloque-marca">
        <img className="logo-marca" src="/logo-coppel.svg" alt="" aria-hidden="true" />
        <div>
          <strong>Coppel</strong>
          <span>Reservas</span>
        </div>
      </div>

      <nav className="navegacion-lateral" aria-label="Navegacion principal">
        {opciones.map((opcion) => {
          const { Icono } = opcion;
          return (
            <NavLink
              key={opcion.ruta}
              to={opcion.ruta}
              end={opcion.exacto}
              className={({ isActive }) => `enlace-lateral ${isActive ? 'esta-activo' : ''}`}
            >
              <Icono size={18} aria-hidden="true" />
              <span>{opcion.etiqueta}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
