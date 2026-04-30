import { CalendarDays, Check, Edit3, Filter, Save, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiAreas } from '../../Api/apiAreas';
import { apiEspacios } from '../../Api/apiEspacios';
import { apiReservas } from '../../Api/apiReservas';
import AccionesTabla from '../../Componentes/AccionesTabla';
import Alerta from '../../Componentes/Alerta';
import Boton from '../../Componentes/Boton';
import EncabezadoPanel from '../../Componentes/EncabezadoPanel';
import Input from '../../Componentes/Input';
import Modal from '../../Componentes/Modal';
import Panel from '../../Componentes/Panel';
import Select from '../../Componentes/Select';
import SelectorHorario from '../../Componentes/SelectorHorario';
import Tabla from '../../Componentes/Tabla';
import { crearBloquesRango, estadoReservaClase, filtrarTexto, formatearFecha, formatearHora, obtenerMensajeError, normalizarBloquesDisponibles,
  obtenerHorasFinalesDisponibles, obtenerHorasInicioDisponibles, ordenarReservas, puedeUsarRango, unirBloquesDisponibles,
} from '../../Utils/helpers';

const estadosFiltro = ['PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'VENCIDA'];
const estadosEditables = ['PENDIENTE', 'ACEPTADA', 'RECHAZADA'];

const formularioInicial = {
  folio: '', nombre_solicito: '', id_area: '', id_espacio: '', fecha_reserva: '', hora_inicio: '', hora_final: '', estado: 'PENDIENTE', descripcion: '',
};

const ReservasAdmin = () => {
  const [reservas, setReservas] = useState([]);
  const [areas, setAreas] = useState([]);
  const [espacios, setEspacios] = useState([]);
  const [filtros, setFiltros] = useState({ estado: '', texto: '' });
  const [cargando, setCargando] = useState(true);
  const [accionCargando, setAccionCargando] = useState('');
  const [error, setError] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [bloquesDisponibles, setBloquesDisponibles] = useState([]);
  const [cargandoHoras, setCargandoHoras] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');

  useEffect(() => {
    const cargarReservas = async () => {
      try {
        setCargando(true);
        const [datosReservas, datosAreas, datosEspacios] = await Promise.all([
          apiReservas.obtenerTodas(),
          apiAreas.obtenerTodas(),
          apiEspacios.obtenerTodos(),
        ]);
        setReservas(datosReservas);
        setAreas(datosAreas);
        setEspacios(datosEspacios);
        setError('');
      } catch (err) {
        setReservas([]);
        setAreas([]);
        setEspacios([]);
        setError(obtenerMensajeError(err, 'No se pudieron cargar las reservas desde la base de datos'));
      } finally {
        setCargando(false);
      }
    };

    cargarReservas();
  }, []);

  useEffect(() => {
    const cargarDisponibilidad = async () => {
      if (!modalAbierto || !formulario.id_espacio || !formulario.fecha_reserva) {
        setBloquesDisponibles([]);
        return;
      }

      try {
        setCargandoHoras(true);
        const datos = await apiReservas.obtenerDisponibilidad({
          id_espacio: formulario.id_espacio,
          fecha: formulario.fecha_reserva,
        });
        let bloques = normalizarBloquesDisponibles(datos);

        const mismoEspacio = String(editando?.id_espacio) === String(formulario.id_espacio);
        const mismaFecha = editando?.fecha_reserva === formulario.fecha_reserva;
        if (mismoEspacio && mismaFecha) {
          bloques = unirBloquesDisponibles(
            bloques,
            crearBloquesRango(editando.hora_inicio, editando.hora_final),
          );
        }

        setBloquesDisponibles(bloques);
        setErrorFormulario('');
      } catch (err) {
        setBloquesDisponibles([]);
        setErrorFormulario(obtenerMensajeError(err, 'No se pudo consultar disponibilidad para editar'));
      } finally {
        setCargandoHoras(false);
      }
    };

    cargarDisponibilidad();
  }, [editando, formulario.fecha_reserva, formulario.id_espacio, modalAbierto]);

  const reservasFiltradas = useMemo(() => {
    const porEstado = !filtros.estado
      ? reservas
      : reservas.filter((reserva) => reserva.estado === filtros.estado);

    return ordenarReservas(filtrarTexto(
      porEstado,
      filtros.texto,
      ['folio', 'nombre_solicito', 'nombre_espacio', 'nombre_area'],
    ));
  }, [filtros, reservas]);

  const actualizarForm = (campo, valor) => {
    setErrorFormulario('');
    setFormulario((previo) => ({
      ...previo,
      [campo]: valor,
      ...(campo === 'id_espacio' || campo === 'fecha_reserva' ? { hora_inicio: '', hora_final: '' } : {}),
      ...(campo === 'hora_inicio' ? { hora_final: '' } : {}),
    }));
  };

  const abrirEdicion = (reserva) => {
    setEditando(reserva);
    setFormulario({
      folio: reserva.folio,
      nombre_solicito: reserva.nombre_solicito || '',
      id_area: reserva.id_area || '',
      id_espacio: reserva.id_espacio || '',
      fecha_reserva: reserva.fecha_reserva || '',
      hora_inicio: formatearHora(reserva.hora_inicio),
      hora_final: formatearHora(reserva.hora_final),
      estado: reserva.estado || 'PENDIENTE',
      descripcion: reserva.descripcion || '',
    });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
    setFormulario(formularioInicial);
    setBloquesDisponibles([]);
    setErrorFormulario('');
  };

  const responder = async (folio, estado) => {
    setError('');
    setAccionCargando(`${folio}-${estado}`);

    try {
      await apiReservas.responder({ folio, estado });
      setReservas((previo) => previo.map((reserva) => (
        reserva.folio === folio ? { ...reserva, estado } : reserva
      )));
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo actualizar el estado en la base de datos'));
    } finally {
      setAccionCargando('');
    }
  };

  const guardarEdicion = async (evento) => {
    evento.preventDefault();
    setErrorFormulario('');

    if (!formulario.nombre_solicito.trim() || !formulario.id_area || !formulario.id_espacio || !formulario.fecha_reserva) {
      setErrorFormulario('Solicitante, area, espacio y fecha son obligatorios');
      return;
    }

    if (!formulario.hora_inicio || !formulario.hora_final) {
      setErrorFormulario('Selecciona hora de inicio y hora de terminacion');
      return;
    }

    if (!puedeUsarRango(bloquesDisponibles, formulario.hora_inicio, formulario.hora_final)) {
      setErrorFormulario('El rango seleccionado no esta disponible');
      return;
    }

    const area = areas.find((registro) => String(registro.id_Area) === String(formulario.id_area));
    const espacio = espacios.find((registro) => String(registro.id_Espacio) === String(formulario.id_espacio));

    try {
      setGuardando(true);
      await apiReservas.modificar({
        folio: formulario.folio,
        nombre_solicito: formulario.nombre_solicito,
        id_area: Number(formulario.id_area),
        id_espacio: Number(formulario.id_espacio),
        fecha_reserva: formulario.fecha_reserva,
        hora_inicio: `${formulario.hora_inicio}:00`,
        hora_final: `${formulario.hora_final}:00`,
        estado: formulario.estado,
        descripcion: formulario.descripcion,
      });

      setReservas((previo) => previo.map((reserva) => (
        reserva.folio === formulario.folio
          ? {
            ...reserva,
            nombre_solicito: formulario.nombre_solicito,
            id_area: Number(formulario.id_area),
            nombre_area: area?.nombre_Area || reserva.nombre_area,
            id_espacio: Number(formulario.id_espacio),
            nombre_espacio: espacio?.nombre_Espacio || reserva.nombre_espacio,
            id_tipo_espacio: espacio?.id_Tipo_Espacio || reserva.id_tipo_espacio,
            titulo_tipo_espacio: espacio?.titulo_Tipo_Espacio || reserva.titulo_tipo_espacio,
            fecha_reserva: formulario.fecha_reserva,
            hora_inicio: `${formulario.hora_inicio}:00`,
            hora_final: `${formulario.hora_final}:00`,
            estado: formulario.estado,
            descripcion: formulario.descripcion,
          }
          : reserva
      )));

      cerrarModal();
    } catch (err) {
      setErrorFormulario(obtenerMensajeError(err, 'No se pudo editar la reserva en la base de datos'));
    } finally {
      setGuardando(false);
    }
  };

  const horasInicio = obtenerHorasInicioDisponibles(bloquesDisponibles);
  const horasFinal = obtenerHorasFinalesDisponibles(bloquesDisponibles, formulario.hora_inicio);

  return (
    <Panel pagina>
      <EncabezadoPanel sobretitulo="Administracion" titulo="Reservas" />

      <div className="barra-herramientas">
        <Input
          etiqueta="Buscar"
          value={filtros.texto}
          onChange={(evento) => setFiltros((previo) => ({ ...previo, texto: evento.target.value }))}
          icono={<Search size={16} />}
        />
        <Select
          etiqueta="Estado"
          value={filtros.estado}
          onChange={(evento) => setFiltros((previo) => ({ ...previo, estado: evento.target.value }))}
          opciones={estadosFiltro}
          marcador="Todas"
        />
        <div className="icono-herramientas">
          <Filter size={18} />
        </div>
      </div>

      <Alerta tipo="advertencia">{error}</Alerta>

      <Tabla
        cargando={cargando}
        datos={reservasFiltradas}
        llaveFila="folio"
        columnas={[
          { titulo: 'Folio', llave: 'folio' },
          { titulo: 'Solicitante', llave: 'nombre_solicito' },
          { titulo: 'Area', llave: 'nombre_area' },
          { titulo: 'Espacio', llave: 'nombre_espacio' },
          { titulo: 'Fecha', renderizar: (registro) => formatearFecha(registro.fecha_reserva) },
          { titulo: 'Hora', renderizar: (registro) => `${formatearHora(registro.hora_inicio)} - ${formatearHora(registro.hora_final)}` },
          { titulo: 'Estado', renderizar: (registro) => <span className={estadoReservaClase(registro.estado)}>{registro.estado}</span> },
          {
            titulo: 'Acciones',
            alinear: 'derecha',
            renderizar: (registro) => (
              <AccionesTabla>
                {registro.estado !== 'VENCIDA' ? (
                  <Boton tamano="chico" variante="secundario" icono={<Edit3 size={15} />} onClick={() => abrirEdicion(registro)}>
                    Editar
                  </Boton>
                ) : null}
                {registro.estado === 'PENDIENTE' ? (
                  <>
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
                  </>
                ) : null}
                {registro.estado === 'VENCIDA' ? <span className="texto-secundario">Sin acciones</span> : null}
              </AccionesTabla>
            ),
          },
        ]}
      />

      <Modal
        abierto={modalAbierto}
        titulo="Editar reserva"
        descripcion={formulario.folio ? `Folio ${formulario.folio}` : ''}
        alCerrar={cerrarModal}
      >
        <form className="formulario-vertical" onSubmit={guardarEdicion}>
          <Input
            etiqueta="Solicitante"
            value={formulario.nombre_solicito}
            onChange={(evento) => actualizarForm('nombre_solicito', evento.target.value)}
            required
          />
          <Select
            etiqueta="Area"
            value={formulario.id_area}
            onChange={(evento) => actualizarForm('id_area', evento.target.value)}
            opciones={areas}
            obtenerValor={(area) => area.id_Area}
            obtenerEtiqueta={(area) => area.nombre_Area}
            required
          />
          <Select
            etiqueta="Espacio"
            value={formulario.id_espacio}
            onChange={(evento) => actualizarForm('id_espacio', evento.target.value)}
            opciones={espacios.filter((espacio) => espacio.estado !== 'MANTENIMIENTO' && espacio.estado !== 'BAJA')}
            obtenerValor={(espacio) => espacio.id_Espacio}
            obtenerEtiqueta={(espacio) => `${espacio.nombre_Espacio} (${espacio.capacidad})`}
            required
          />
          <Input
            etiqueta="Fecha"
            type="date"
            value={formulario.fecha_reserva}
            onChange={(evento) => actualizarForm('fecha_reserva', evento.target.value)}
            icono={<CalendarDays size={17} />}
            required
          />
          <Select
            etiqueta="Estado"
            value={formulario.estado}
            onChange={(evento) => actualizarForm('estado', evento.target.value)}
            opciones={estadosEditables}
            required
          />

          <SelectorHorario
            cargando={cargandoHoras}
            horasInicio={horasInicio}
            horasFinal={horasFinal}
            horaInicio={formulario.hora_inicio}
            horaFinal={formulario.hora_final}
            mensajeSinInicio={!cargandoHoras && horasInicio.length === 0 ? 'No hay horarios disponibles.' : ''}
            mensajeSinFinal={!formulario.hora_inicio ? 'Selecciona primero una hora de inicio.' : ''}
            onSeleccionarInicio={(bloque) => actualizarForm('hora_inicio', bloque)}
            onSeleccionarFinal={(bloque) => actualizarForm('hora_final', bloque)}
          />

          <label className="campo" htmlFor="descripcion-reserva">
            <span className="etiqueta-campo">Descripcion</span>
            <textarea
              id="descripcion-reserva"
              rows="3"
              value={formulario.descripcion}
              onChange={(evento) => actualizarForm('descripcion', evento.target.value)}
            />
          </label>

          <Alerta>{errorFormulario}</Alerta>

          <Boton type="submit" icono={<Save size={16} />} cargando={guardando} anchoCompleto>
            Guardar cambios
          </Boton>
        </form>
      </Modal>
    </Panel>
  );
};

export default ReservasAdmin;
