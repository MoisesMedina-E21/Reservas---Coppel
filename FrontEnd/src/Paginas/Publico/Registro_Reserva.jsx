import { CalendarDays, CheckCircle2, Clock3, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiAreas } from '../../Api/apiAreas';
import { apiEspacios } from '../../Api/apiEspacios';
import { apiReservas } from '../../Api/apiReservas';
import { apiTiposEspacio } from '../../Api/apiTiposEspacio';
import Alerta from '../../Componentes/Alerta';
import Boton from '../../Componentes/Boton';
import Cargador from '../../Componentes/Cargador';
import EncabezadoSeccion from '../../Componentes/EncabezadoSeccion';
import Input from '../../Componentes/Input';
import Select from '../../Componentes/Select';
import SelectorHorario from '../../Componentes/SelectorHorario';
import { esFinSemana, obtenerMensajeError, obtenerRangoFechas, normalizarBloquesDisponibles, obtenerHorasFinalesDisponibles,
obtenerHorasInicioDisponibles, puedeUsarRango, } from '../../Utils/helpers';

const estadoInicial = { nombre_solicito: '', id_area: '', id_tipo_espacio: '', id_espacio: '', fecha_reserva: '', hora_inicio: '', hora_final: '', descripcion: '', };

const RegistroReserva = () => {
  const [formulario, setFormulario] = useState(estadoInicial);
  const [areas, setAreas] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [espacios, setEspacios] = useState([]);
  const [bloquesDisponibles, setBloquesDisponibles] = useState([]);
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [cargandoHoras, setCargandoHoras] = useState(false);
  const [cargandoEnvio, setCargandoEnvio] = useState(false);
  const [error, setError] = useState('');
  const [errorCatalogo, setErrorCatalogo] = useState('');
  const [resultado, setResultado] = useState(null);
  const rango = obtenerRangoFechas();

  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        setCargandoCatalogos(true);
        const [datosAreas, datosTipos, datosEspacios] = await Promise.all([
          apiAreas.obtenerTodas(),
          apiTiposEspacio.obtenerTodos(),
          apiEspacios.obtenerTodos({ estado: 'DISPONIBLE' }),
        ]);
        setAreas(datosAreas);
        setTipos(datosTipos);
        setEspacios(datosEspacios);
        setErrorCatalogo('');
      } catch (err) {
        setErrorCatalogo(obtenerMensajeError(err, 'No se pudieron cargar los catalogos desde la base de datos'));
        setAreas([]);
        setTipos([]);
        setEspacios([]);
      } finally {
        setCargandoCatalogos(false);
      }
    };

    cargarCatalogos();
  }, []);

  useEffect(() => {
    const cargarDisponibilidad = async () => {
      if (!formulario.id_espacio || !formulario.fecha_reserva) {
        setBloquesDisponibles([]);
        return;
      }

      try {
        setCargandoHoras(true);
        const datos = await apiReservas.obtenerDisponibilidad({
          id_espacio: formulario.id_espacio,
          fecha: formulario.fecha_reserva,
        });
        setBloquesDisponibles(normalizarBloquesDisponibles(datos));
        setError('');
      } catch (err) {
        setBloquesDisponibles([]);
        setError(obtenerMensajeError(err, 'No se pudo consultar la disponibilidad en la base de datos'));
      } finally {
        setCargandoHoras(false);
      }
    };

    cargarDisponibilidad();
  }, [formulario.fecha_reserva, formulario.id_espacio]);

  const espaciosFiltrados = useMemo(() => (
    formulario.id_tipo_espacio
      ? espacios.filter((espacio) => (
        String(espacio.id_Tipo_Espacio) === String(formulario.id_tipo_espacio)
      && espacio.estado !== 'MANTENIMIENTO'
      && espacio.estado !== 'BAJA'
      ))
      : []
  ), [espacios, formulario.id_tipo_espacio]);

  const actualizarCampo = (campo, valor) => {
    setResultado(null);
    setError('');
    setFormulario((previo) => ({
      ...previo,
      [campo]: valor,
      ...(campo === 'id_tipo_espacio' ? { id_espacio: '', hora_inicio: '', hora_final: '' } : {}),
      ...(campo === 'id_espacio' || campo === 'fecha_reserva' ? { hora_inicio: '', hora_final: '' } : {}),
      ...(campo === 'hora_inicio' ? { hora_final: '' } : {}),
    }));
  };

  const enviarReserva = async (evento) => {
    evento.preventDefault();
    setError('');
    setResultado(null);

    if (esFinSemana(formulario.fecha_reserva)) {
      setError('Solo se pueden reservar fechas de lunes a viernes');
      return;
    }

    if (!formulario.id_tipo_espacio) {
      setError('Primero selecciona un tipo de espacio');
      return;
    }

    if (!formulario.id_espacio) {
      setError('Selecciona un espacio disponible para el tipo elegido');
      return;
    }

    if (!formulario.hora_inicio || !formulario.hora_final) {
      setError('Selecciona hora de inicio y hora de terminacion');
      return;
    }

    if (!puedeUsarRango(bloquesDisponibles, formulario.hora_inicio, formulario.hora_final)) {
      setError('El rango seleccionado ya no esta disponible');
      return;
    }

    const datosReserva = {
      ...formulario,
      id_area: Number(formulario.id_area),
      id_espacio: Number(formulario.id_espacio),
      hora_final: `${formulario.hora_final}:00`,
      hora_inicio: `${formulario.hora_inicio}:00`,
    };

    try {
      setCargandoEnvio(true);
      const datos = await apiReservas.crear(datosReserva);
      setResultado({ folio: datos.folio || datos.token });
      setFormulario(estadoInicial);
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo crear la reserva en la base de datos'));
    } finally {
      setCargandoEnvio(false);
    }
  };

  if (cargandoCatalogos) {
    return <Cargador texto="Preparando formulario" />;
  }

  const horasInicio = obtenerHorasInicioDisponibles(bloquesDisponibles);
  const horasFinal = obtenerHorasFinalesDisponibles(bloquesDisponibles, formulario.hora_inicio);

  return (
    <section className="pagina-reserva">
      <EncabezadoSeccion sobretitulo="Nueva solicitud" titulo="Reserva de espacio" />

      <Alerta>{errorCatalogo}</Alerta>

      <form className="tarjeta-reserva" onSubmit={enviarReserva}>
        <div className="rejilla-formulario">
          <Select
            etiqueta="Tipo de espacio"
            name="id_tipo_espacio"
            value={formulario.id_tipo_espacio}
            onChange={(evento) => actualizarCampo('id_tipo_espacio', evento.target.value)}
            opciones={tipos}
            obtenerValor={(tipo) => tipo.id_Tipo_Espacio}
            obtenerEtiqueta={(tipo) => tipo.titulo_Tipo_Espacio}
            required
          />
          <Select
            etiqueta="Espacio"
            name="id_espacio"
            value={formulario.id_espacio}
            onChange={(evento) => actualizarCampo('id_espacio', evento.target.value)}
            opciones={espaciosFiltrados}
            obtenerValor={(espacio) => espacio.id_Espacio}
            obtenerEtiqueta={(espacio) => `${espacio.nombre_Espacio} (${espacio.capacidad})`}
            marcador={formulario.id_tipo_espacio ? 'Selecciona un espacio' : 'Primero elige tipo'}
            disabled={!formulario.id_tipo_espacio}
            required
          />
          <Input
            etiqueta="Nombre completo"
            name="nombre_solicito"
            value={formulario.nombre_solicito}
            onChange={(evento) => actualizarCampo('nombre_solicito', evento.target.value)}
            required
          />
          <Select
            etiqueta="Area"
            name="id_area"
            value={formulario.id_area}
            onChange={(evento) => actualizarCampo('id_area', evento.target.value)}
            opciones={areas}
            obtenerValor={(area) => area.id_Area}
            obtenerEtiqueta={(area) => area.nombre_Area}
            required
          />
          <Input
            etiqueta="Fecha"
            name="fecha_reserva"
            type="date"
            min={rango.min}
            max={rango.max}
            value={formulario.fecha_reserva}
            onChange={(evento) => actualizarCampo('fecha_reserva', evento.target.value)}
            icono={<CalendarDays size={17} />}
            required
          />
          <label className="campo campo-completo" htmlFor="descripcion">
            <span className="etiqueta-campo">Descripcion</span>
            <textarea
              id="descripcion"
              name="descripcion"
              rows="3"
              value={formulario.descripcion}
              onChange={(evento) => actualizarCampo('descripcion', evento.target.value)}
              placeholder="Motivo de uso"
            />
          </label>
        </div>

        <SelectorHorario
          icono={<Clock3 size={18} />}
          cargando={cargandoHoras}
          horasInicio={horasInicio}
          horasFinal={horasFinal}
          horaInicio={formulario.hora_inicio}
          horaFinal={formulario.hora_final}
          etiquetaInicio="Hora de inicio"
          etiquetaFinal="Hora de terminacion"
          mensajeSinInicio={formulario.id_espacio && formulario.fecha_reserva && !cargandoHoras && horasInicio.length === 0 ? 'No hay horarios disponibles para esa fecha.' : ''}
          mensajeSinFinal={
            !formulario.hora_inicio
              ? 'Selecciona primero una hora de inicio.'
              : formulario.hora_inicio && horasFinal.length === 0
                ? 'No hay terminaciones disponibles.'
                : ''
          }
          onSeleccionarInicio={(bloque) => actualizarCampo('hora_inicio', bloque)}
          onSeleccionarFinal={(bloque) => actualizarCampo('hora_final', bloque)}
        />

        <Alerta tipo={resultado ? 'advertencia' : 'peligro'}>{error}</Alerta>

        {resultado ? (
          <div className="token-exitoso">
            <CheckCircle2 size={20} />
            <span>Token generado</span>
            <strong>{resultado.folio}</strong>
          </div>
        ) : null}

        <Boton type="submit" icono={<Send size={17} />} cargando={cargandoEnvio} anchoCompleto>
          Confirmar reserva
        </Boton>
      </form>
    </section>
  );
};

export default RegistroReserva;
