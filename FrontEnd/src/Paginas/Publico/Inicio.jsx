import { ArrowRight, Building2, CalendarPlus, CheckCircle2, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiEspacios } from '../../Api/apiEspacios';
import Alerta from '../../Componentes/Alerta';
import EncabezadoSeccion from '../../Componentes/EncabezadoSeccion';
import TarjetaMetrica from '../../Componentes/TarjetaMetrica';
import { obtenerMensajeError } from '../../Utils/helpers';

const Inicio = () => {
  const [espacios, setEspacios] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setEspacios(await apiEspacios.obtenerTodos({ estado: 'DISPONIBLE' }));
      } catch (err) {
        setError(obtenerMensajeError(err, 'No se pudo cargar la informacion de espacios'));
      }
    };

    cargarDatos();
  }, []);

  const espaciosDisponibles = useMemo(() => (
    espacios.filter((espacio) => espacio.estado === 'DISPONIBLE' || espacio.estado === 'ACTIVO')
  ), [espacios]);

  return (
    <div className="rejilla-inicio rejilla-inicio-unica">
      <section className="panel-portada">
        <EncabezadoSeccion sobretitulo="Reservas corporativas" titulo="Coppel Reservas">
          <p>
            Agenda salas, auditorios y espacios colaborativos con informacion real de la base de datos.
          </p>
        </EncabezadoSeccion>

        <Alerta tipo="advertencia">{error}</Alerta>

        <div className="acciones-portada">
          <Link className="boton boton-primario" to="/registro">
            <CalendarPlus size={18} />
            <span>Nueva reserva</span>
            <ArrowRight size={16} />
          </Link>
          <Link className="boton boton-secundario" to="/acciones">
            <Search size={18} />
            <span>Consultar token</span>
          </Link>
        </div>

        <div className="fila-metricas">
          <TarjetaMetrica icono={<Building2 size={18} />} etiqueta="Espacios" valor={espacios.length} />
          <TarjetaMetrica icono={<CheckCircle2 size={18} />} etiqueta="Disponibles" valor={espaciosDisponibles.length} />
        </div>
      </section>
    </div>
  );
};

export default Inicio;
