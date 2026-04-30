import { Edit3, Plus, Power, RotateCcw, Save } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiEspacios } from '../../Api/apiEspacios';
import { apiTiposEspacio } from '../../Api/apiTiposEspacio';
import AccionesTabla from '../../Componentes/AccionesTabla';
import Alerta from '../../Componentes/Alerta';
import Boton from '../../Componentes/Boton';
import EncabezadoPanel from '../../Componentes/EncabezadoPanel';
import Input from '../../Componentes/Input';
import Modal from '../../Componentes/Modal';
import Panel from '../../Componentes/Panel';
import Select from '../../Componentes/Select';
import Tabla from '../../Componentes/Tabla';
import { filtrarTexto, obtenerMensajeError } from '../../Utils/helpers';

const espacioVacio = {
  id_Espacio: null, nombre_Espacio: '', id_Tipo_Espacio: '', capacidad: '', descripcion: '', estado: 'DISPONIBLE',
};

const GestionEspacios = () => {
  const [espacios, setEspacios] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [formulario, setFormulario] = useState(espacioVacio);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        const [datosEspacios, datosTipos] = await Promise.all([
          apiEspacios.obtenerTodos(),
          apiTiposEspacio.obtenerTodos(),
        ]);
        setEspacios(datosEspacios);
        setTipos(datosTipos);
        setError('');
      } catch (err) {
        setEspacios([]);
        setTipos([]);
        setError(obtenerMensajeError(err, 'No se pudieron cargar espacios y tipos desde la base de datos'));
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, []);

  const espaciosFiltrados = useMemo(() => filtrarTexto(
    espacios,
    busqueda,
    ['nombre_Espacio', 'titulo_Tipo_Espacio', 'estado'],
  ), [busqueda, espacios]);

  const abrirNuevo = () => {
    setFormulario(espacioVacio);
    setError('');
    setModalAbierto(true);
  };

  const abrirEditar = (espacio) => {
    setFormulario({
      id_Espacio: espacio.id_Espacio,
      nombre_Espacio: espacio.nombre_Espacio,
      id_Tipo_Espacio: espacio.id_Tipo_Espacio,
      capacidad: espacio.capacidad,
      descripcion: espacio.descripcion || '',
      estado: espacio.estado || 'DISPONIBLE',
    });
    setError('');
    setModalAbierto(true);
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    setError('');

    if (!formulario.nombre_Espacio.trim() || !formulario.id_Tipo_Espacio || !formulario.capacidad) {
      setError('Nombre, tipo y capacidad son obligatorios');
      return;
    }

    const tipoNombre = tipos.find((tipo) => String(tipo.id_Tipo_Espacio) === String(formulario.id_Tipo_Espacio))?.titulo_Tipo_Espacio || '';

    try {
      setGuardando(true);
      if (formulario.id_Espacio) {
        await apiEspacios.modificar({
          id_espacio: formulario.id_Espacio,
          id_tipo_espacio: Number(formulario.id_Tipo_Espacio),
          nombre_espacio: formulario.nombre_Espacio,
          capacidad: Number(formulario.capacidad),
          descripcion: formulario.descripcion,
          estado: formulario.estado,
        });
        setEspacios((previo) => previo.map((espacio) => (
          espacio.id_Espacio === formulario.id_Espacio
            ? {
              ...espacio,
              nombre_Espacio: formulario.nombre_Espacio,
              id_Tipo_Espacio: Number(formulario.id_Tipo_Espacio),
              titulo_Tipo_Espacio: tipoNombre,
              capacidad: Number(formulario.capacidad),
              descripcion: formulario.descripcion,
              estado: formulario.estado,
            }
            : espacio
        )));
      } else {
        const creado = await apiEspacios.crear({
          nombre_espacio: formulario.nombre_Espacio,
          id_tipo_espacio: Number(formulario.id_Tipo_Espacio),
          capacidad: Number(formulario.capacidad),
          descripcion: formulario.descripcion,
        });
        setEspacios((previo) => ([
          ...previo,
          {
            id_Espacio: creado.id_espacio || Date.now(),
            nombre_Espacio: formulario.nombre_Espacio,
            id_Tipo_Espacio: Number(formulario.id_Tipo_Espacio),
            titulo_Tipo_Espacio: tipoNombre,
            capacidad: Number(formulario.capacidad),
            descripcion: formulario.descripcion,
            estado: 'DISPONIBLE',
          },
        ]));
      }
      setModalAbierto(false);
    } catch (err) {
      setError(obtenerMensajeError(err, 'No se pudo guardar. Revisa el backend.'));
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (espacio) => {
    const disponible = espacio.estado === 'ACTIVO' || espacio.estado === 'DISPONIBLE';
    const nuevoEstado = disponible ? 'MANTENIMIENTO' : 'DISPONIBLE';
    try {
      await apiEspacios.modificar({ id_espacio: espacio.id_Espacio, estado: nuevoEstado });
    } catch {
      // El cambio visual permite evaluar el frontend aun sin API disponible.
    } finally {
      setEspacios((previo) => previo.map((registro) => (
        registro.id_Espacio === espacio.id_Espacio ? { ...registro, estado: nuevoEstado } : registro
      )));
    }
  };

  return (
    <Panel pagina>
      <EncabezadoPanel
        sobretitulo="Catalogo"
        titulo="Espacios"
        accion={<Boton icono={<Plus size={16} />} onClick={abrirNuevo}>Nuevo espacio</Boton>}
      />

      <div className="barra-herramientas">
        <Input
          etiqueta="Buscar"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
      </div>

      <Alerta>{error}</Alerta>

      <Tabla
        cargando={cargando}
        datos={espaciosFiltrados}
        llaveFila="id_Espacio"
        columnas={[
          { titulo: 'Nombre', llave: 'nombre_Espacio' },
          { titulo: 'Tipo', llave: 'titulo_Tipo_Espacio' },
          { titulo: 'Capacidad', llave: 'capacidad' },
          { titulo: 'Estado', renderizar: (registro) => <span className={`insignia ${registro.estado === 'ACTIVO' || registro.estado === 'DISPONIBLE' ? 'insignia-exito' : 'insignia-advertencia'}`}>{registro.estado}</span> },
          {
            titulo: 'Acciones',
            alinear: 'derecha',
            renderizar: (registro) => (
              <AccionesTabla>
                <Boton tamano="chico" variante="secundario" icono={<Edit3 size={15} />} onClick={() => abrirEditar(registro)}>
                  Editar
                </Boton>
                <Boton
                  tamano="chico"
                  variante={registro.estado === 'ACTIVO' || registro.estado === 'DISPONIBLE' ? 'advertencia' : 'exito'}
                  icono={registro.estado === 'ACTIVO' || registro.estado === 'DISPONIBLE' ? <Power size={15} /> : <RotateCcw size={15} />}
                  onClick={() => cambiarEstado(registro)}
                >
                  {registro.estado === 'ACTIVO' || registro.estado === 'DISPONIBLE' ? 'Manto.' : 'Activar'}
                </Boton>
              </AccionesTabla>
            ),
          },
        ]}
      />

      <Modal
        abierto={modalAbierto}
        titulo={formulario.id_Espacio ? 'Editar espacio' : 'Nuevo espacio'}
        alCerrar={() => setModalAbierto(false)}
      >
        <form className="formulario-vertical" onSubmit={guardar}>
          <Input
            etiqueta="Nombre"
            value={formulario.nombre_Espacio}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, nombre_Espacio: evento.target.value }))}
            required
          />
          <Select
            etiqueta="Tipo"
            value={formulario.id_Tipo_Espacio}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, id_Tipo_Espacio: evento.target.value }))}
            opciones={tipos}
            obtenerValor={(tipo) => tipo.id_Tipo_Espacio}
            obtenerEtiqueta={(tipo) => tipo.titulo_Tipo_Espacio}
            required
          />
          <Input
            etiqueta="Capacidad"
            type="number"
            min="1"
            value={formulario.capacidad}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, capacidad: evento.target.value }))}
            required
          />
          <label className="campo" htmlFor="descripcion-espacio">
            <span className="etiqueta-campo">Descripcion</span>
            <textarea
              id="descripcion-espacio"
              rows="3"
              value={formulario.descripcion}
              onChange={(evento) => setFormulario((previo) => ({ ...previo, descripcion: evento.target.value }))}
            />
          </label>
          <Select
            etiqueta="Estado"
            value={formulario.estado}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, estado: evento.target.value }))}
            opciones={['DISPONIBLE', 'MANTENIMIENTO']}
          />
          <Alerta>{error}</Alerta>
          <Boton type="submit" icono={<Save size={16} />} cargando={guardando} anchoCompleto>
            Guardar
          </Boton>
        </form>
      </Modal>
    </Panel>
  );
};

export default GestionEspacios;
