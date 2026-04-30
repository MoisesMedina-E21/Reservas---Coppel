import { Building2, CalendarClock, CheckCircle2, Clock3, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiEspacios } from '../../Api/apiEspacios';
import { apiReservas } from '../../Api/apiReservas';
import { apiUsuarios } from '../../Api/apiUsuarios';
import Alerta from '../../Componentes/Alerta';
import EncabezadoPanel from '../../Componentes/EncabezadoPanel';
import Panel from '../../Componentes/Panel';
import Tabla from '../../Componentes/Tabla';
import TarjetaEstadistica from '../../Componentes/TarjetaEstadistica';
import { estadoReservaClase, formatearFecha, formatearHora, obtenerMensajeError, ordenarReservas } from '../../Utils/helpers';

const PanelAdmin = () => {
  const navegar = useNavigate();
  const [reservas, setReservas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [espacios, setEspacios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        const [datosReservas, datosUsuarios, datosEspacios] = await Promise.all([
          apiReservas.obtenerTodas(),
          apiUsuarios.obtenerTodos(),
          apiEspacios.obtenerTodos(),
        ]);
        setReservas(datosReservas);
        setUsuarios(datosUsuarios);
        setEspacios(datosEspacios);
        setError('');
      } catch (err) {
        setReservas([]);
        setUsuarios([]);
        setEspacios([]);
        setError(obtenerMensajeError(err, 'No se pudo cargar la informacion administrativa desde la base de datos'));
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, []);

  const metricas = useMemo(() => ([
    {
      etiqueta: 'Pendientes',
      valor: reservas.filter((reserva) => reserva.estado === 'PENDIENTE').length,
      Icono: Clock3,
      ruta: '/admin/reservas',
    },
    {
      etiqueta: 'Aceptadas',
      valor: reservas.filter((reserva) => reserva.estado === 'ACEPTADA').length,
      Icono: CheckCircle2,
      ruta: '/admin/reservas',
    },
    {
      etiqueta: 'Usuarios',
      valor: usuarios.length,
      Icono: Users,
      ruta: '/admin/usuarios',
    },
    {
      etiqueta: 'Espacios',
      valor: espacios.length,
      Icono: Building2,
      ruta: '/admin/espacios',
    },
  ]), [espacios.length, reservas, usuarios.length]);

  const proximas = ordenarReservas(reservas)
    .filter((reserva) => reserva.estado !== 'VENCIDA')
    .slice(0, 5);

  return (
    <div className="pila-panel">
      <Alerta>{error}</Alerta>

      <section className="rejilla-metricas">
        {metricas.map((metrica) => {
          const { Icono } = metrica;
          return (
            <TarjetaEstadistica
              key={metrica.etiqueta}
              icono={<Icono size={22} aria-hidden="true" />}
              etiqueta={metrica.etiqueta}
              valor={metrica.valor}
              onClick={() => navegar(metrica.ruta)}
            />
          );
        })}
      </section>

      <section className="rejilla-contenido dos-columnas">
        <Panel as="article">
          <EncabezadoPanel sobretitulo="Agenda" titulo="Proximas reservas" icono={<CalendarClock size={22} />} />
          <Tabla
            cargando={cargando}
            datos={proximas}
            llaveFila="folio"
            columnas={[
              { titulo: 'Folio', llave: 'folio' },
              { titulo: 'Espacio', llave: 'nombre_espacio' },
              { titulo: 'Fecha', renderizar: (registro) => formatearFecha(registro.fecha_reserva) },
              { titulo: 'Hora', renderizar: (registro) => `${formatearHora(registro.hora_inicio)} - ${formatearHora(registro.hora_final)}` },
              { titulo: 'Estado', renderizar: (registro) => <span className={estadoReservaClase(registro.estado)}>{registro.estado}</span> },
            ]}
          />
        </Panel>

        <Panel as="article">
          <EncabezadoPanel sobretitulo="Espacios" titulo="Estado de espacios" icono={<Building2 size={22} />} />
          <Tabla
            cargando={cargando}
            datos={espacios.slice(0, 6)}
            llaveFila="id_Espacio"
            columnas={[
              { titulo: 'Espacio', llave: 'nombre_Espacio' },
              { titulo: 'Tipo', llave: 'titulo_Tipo_Espacio' },
              { titulo: 'Estado', renderizar: (registro) => <span className={`insignia ${registro.estado === 'DISPONIBLE' || registro.estado === 'ACTIVO' ? 'insignia-exito' : 'insignia-advertencia'}`}>{registro.estado}</span> },
            ]}
          />
        </Panel>
      </section>
    </div>
  );
};

export default PanelAdmin;
