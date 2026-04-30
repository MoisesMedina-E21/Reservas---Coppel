import { Check, Clock3, ListChecks, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiReservas } from '../../Api/apiReservas';
import AccionesTabla from '../../Componentes/AccionesTabla';
import Alerta from '../../Componentes/Alerta';
import Boton from '../../Componentes/Boton';
import EncabezadoPanel from '../../Componentes/EncabezadoPanel';
import Panel from '../../Componentes/Panel';
import Segmentado from '../../Componentes/Segmentado';
import Tabla from '../../Componentes/Tabla';
import TarjetaEstadistica from '../../Componentes/TarjetaEstadistica';
import { useAutenticacion } from '../../Contexto/Autenticacion_Contexto';
import { estadoReservaClase, formatearFecha, formatearHora, obtenerMensajeError, ordenarReservas,} from '../../Utils/helpers';

const PanelJefe = () => {
  const { usuario } = useAutenticacion();
  const [reservas, setReservas] = useState([]);
  const [pestana, setPestana] = useState('PENDIENTE');
  const [cargando, setCargando] = useState(true);
  const [accionCargando, setAccionCargando] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        setReservas(await apiReservas.obtenerTodas());
        setError('');
      } catch (err) {
        setReservas([]);
        setError(obtenerMensajeError(err, 'No se pudieron cargar las reservas del area desde la base de datos'));
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, [usuario?.area]);

  const reservasFiltradas = useMemo(() => (
    ordenarReservas(reservas.filter((reserva) => (
      pestana === 'PENDIENTE'
        ? reserva.estado === 'PENDIENTE'
        : reserva.estado !== 'PENDIENTE'
    )))
  ), [reservas, pestana]);

  const responder = async (folio, estado) => {
    setError('');
    setAccionCargando(`${folio}-${estado}`);

    try {
      await apiReservas.responder({ folio, estado });
    } catch (err) {
      setError(obtenerMensajeError(err, 'Cambio aplicado solo en la vista local'));
    } finally {
      setReservas((previo) => previo.map((reserva) => (
        reserva.folio === folio ? { ...reserva, estado } : reserva
      )));
      setAccionCargando('');
    }
  };

  const pendientes = reservas.filter((reserva) => reserva.estado === 'PENDIENTE').length;
  const cerradas = reservas.length - pendientes;

  return (
    <div className="pila-panel">
      <section className="rejilla-metricas compacta">
        <TarjetaEstadistica estatica icono={<Clock3 size={22} />} etiqueta="Pendientes" valor={pendientes} />
        <TarjetaEstadistica estatica icono={<ListChecks size={22} />} etiqueta="Revisadas" valor={cerradas} />
      </section>

      <Panel pagina>
        <EncabezadoPanel
          sobretitulo={usuario?.nombre_area || `Area ${usuario?.area || ''}`}
          titulo="Reservas del area"
          accion={(
            <Segmentado
              valor={pestana}
              onChange={setPestana}
              opciones={[
                { valor: 'PENDIENTE', etiqueta: 'Pendientes' },
                { valor: 'REVISADAS', etiqueta: 'Revisadas' },
              ]}
            />
          )}
        />

        <Alerta tipo="advertencia">{error}</Alerta>

        <Tabla
          cargando={cargando}
          datos={reservasFiltradas}
          llaveFila="folio"
          columnas={[
            { titulo: 'Folio', llave: 'folio' },
            { titulo: 'Solicitante', llave: 'nombre_solicito' },
            { titulo: 'Espacio', llave: 'nombre_espacio' },
            { titulo: 'Fecha', renderizar: (registro) => formatearFecha(registro.fecha_reserva) },
            { titulo: 'Hora', renderizar: (registro) => `${formatearHora(registro.hora_inicio)} - ${formatearHora(registro.hora_final)}` },
            { titulo: 'Estado', renderizar: (registro) => <span className={estadoReservaClase(registro.estado)}>{registro.estado}</span> },
            {
              titulo: 'Acciones',
              alinear: 'derecha',
              renderizar: (registro) => (
                registro.estado === 'PENDIENTE' ? (
                  <AccionesTabla>
                    <Boton
                      tamano="chico"
                      variante="exito"
                      icono={<Check size={15} />}
                      cargando={accionCargando === `${registro.folio}-ACEPTADA`}
                      onClick={() => responder(registro.folio, 'ACEPTADA')}
                    >
                      Aceptar
                    </Boton>
                    <Boton
                      tamano="chico"
                      variante="peligro"
                      icono={<X size={15} />}
                      cargando={accionCargando === `${registro.folio}-RECHAZADA`}
                      onClick={() => responder(registro.folio, 'RECHAZADA')}
                    >
                      Rechazar
                    </Boton>
                  </AccionesTabla>
                ) : <span className="texto-secundario">Sin acciones</span>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  );
};

export default PanelJefe;
