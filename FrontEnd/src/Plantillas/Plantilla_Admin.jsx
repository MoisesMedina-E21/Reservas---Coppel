import { Outlet } from 'react-router-dom';
import BarraNavegacion from '../Componentes/Barra_Navegacion';
import Sidebar from '../Componentes/Sidebar';

const PlantillaAdmin = () => (
  <div className="contenedor-app">
    <Sidebar rol="ADMIN" />
    <div className="contenido-app">
      <BarraNavegacion />
      <main className="area-trabajo">
        <Outlet />
      </main>
    </div>
  </div>
);

export default PlantillaAdmin;
