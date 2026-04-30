import { Navigate, Route, Routes } from 'react-router-dom';
import PlantillaAdmin from '../Plantillas/Plantilla_Admin';
import PlantillaJefe from '../Plantillas/Plantilla_Jefe';
import PlantillaPublica from '../Plantillas/Plantilla_Publica';
import GestionEspacios from '../Paginas/Admin/Gestion_Espacios';
import GestionUsuarios from '../Paginas/Admin/Gestion_Usuarios';
import PanelAdmin from '../Paginas/Admin/Panel_Admin';
import HistorialAdmin from '../Paginas/Admin/Historial_Admin';
import ReservasAdmin from '../Paginas/Admin/Reservas_Admin';
import PanelJefe from '../Paginas/Jefes/Panel_Jefe';
import HistorialJefe from '../Paginas/Jefes/Historial';
import InicioSesion from '../Paginas/Inicio_Sesion';
import ConsultaToken from '../Paginas/Publico/Consulta_Token';
import Inicio from '../Paginas/Publico/Inicio';
import RegistroReserva from '../Paginas/Publico/Registro_Reserva';
import RutaProtegida from './Ruta_Protegida';

const RutasApp = () => (
  <Routes>
    <Route element={<PlantillaPublica />}>
      <Route path="/" element={<Inicio />} />
      <Route path="/acciones" element={<ConsultaToken />} />
      <Route path="/registro" element={<RegistroReserva />} />
    </Route>

    <Route path="/login" element={<InicioSesion />} />

    <Route element={<RutaProtegida roles={['ADMIN']} />}>
      <Route path="/admin" element={<PlantillaAdmin />}>
        <Route index element={<PanelAdmin />} />
        <Route path="reservas" element={<ReservasAdmin />} />
        <Route path="usuarios" element={<GestionUsuarios />} />
        <Route path="espacios" element={<GestionEspacios />} />
        <Route path="historial" element={<HistorialAdmin />} />
      </Route>
    </Route>

    <Route element={<RutaProtegida roles={['JEFE']} />}>
      <Route path="/jefe" element={<PlantillaJefe />}>
        <Route index element={<PanelJefe />} />
        <Route path="historial" element={<HistorialJefe />} />
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default RutasApp;
