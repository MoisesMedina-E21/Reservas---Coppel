import { CalendarPlus, LogIn, Search } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const PlantillaPublica = () => (
  <div className="contenedor-publico">
    <header className="encabezado-publico">
      <NavLink to="/" className="marca-publica" aria-label="Inicio">
        <img className="logo-marca" src="/logo-coppel.svg" alt="" aria-hidden="true" />
        <span>Coppel Reservas</span>
      </NavLink>
      <nav className="navegacion-publica" aria-label="Navegacion publica">
        <NavLink to="/registro">
          <CalendarPlus size={16} />
          <span>Reservar</span>
        </NavLink>
        <NavLink to="/acciones">
          <Search size={16} />
          <span>Consultar</span>
        </NavLink>
        <NavLink to="/login">
          <LogIn size={16} />
          <span>Acceso</span>
        </NavLink>
      </nav>
    </header>
    <main className="contenido-publico">
      <Outlet />
    </main>
  </div>
);

export default PlantillaPublica;
