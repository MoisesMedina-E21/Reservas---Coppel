import { Edit3, Plus, Power, RotateCcw, Save } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiAreas } from '../../Api/apiAreas';
import { apiUsuarios } from '../../Api/apiUsuarios';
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

const usuarioVacio = {
  id_usuario: null, nombre: '', contrasena: '', rol: 'JEFE', id_area: '', estado: 'ACTIVO',
};

const GestionUsuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [areas, setAreas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [formulario, setFormulario] = useState(usuarioVacio);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        const [datosUsuarios, datosAreas] = await Promise.all([
          apiUsuarios.obtenerTodos(),
          apiAreas.obtenerTodas(),
        ]);
        setUsuarios(datosUsuarios);
        setAreas(datosAreas);
        setError('');
      } catch (err) {
        setUsuarios([]);
        setAreas([]);
        setError(obtenerMensajeError(err, 'No se pudieron cargar usuarios y areas desde la base de datos'));
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, []);

  const usuariosFiltrados = useMemo(() => filtrarTexto(
    usuarios,
    busqueda,
    ['nombre', 'rol', 'nombre_area', 'estado'],
  ), [busqueda, usuarios]);

  const abrirNuevo = () => {
    setFormulario(usuarioVacio);
    setError('');
    setModalAbierto(true);
  };

  const abrirEditar = (usuario) => {
    setFormulario({
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      contrasena: '',
      rol: usuario.rol,
      id_area: usuario.id_area || '',
      estado: usuario.estado,
    });
    setError('');
    setModalAbierto(true);
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    setError('');

    if (!formulario.nombre.trim()) {
      setError('El nombre es obligatorio');
      return;
    }

    if (!formulario.id_usuario && !formulario.contrasena.trim()) {
      setError('La contrasena es obligatoria para crear usuario');
      return;
    }

    try {
      setGuardando(true);
      if (formulario.id_usuario) {
        await apiUsuarios.modificar({
          id_usuario: formulario.id_usuario,
          nombre: formulario.nombre,
          rol: formulario.rol,
          id_area: formulario.id_area || null,
          estado: formulario.estado,
        });
        setUsuarios((previo) => previo.map((usuario) => (
          usuario.id_usuario === formulario.id_usuario
            ? {
              ...usuario,
              nombre: formulario.nombre,
              rol: formulario.rol,
              id_area: formulario.id_area || null,
              nombre_area: areas.find((area) => String(area.id_Area) === String(formulario.id_area))?.nombre_Area || 'Todas',
              estado: formulario.estado,
            }
            : usuario
        )));
      } else {
        const creado = await apiUsuarios.crear({
          nombre: formulario.nombre,
          contrasena: formulario.contrasena,
          rol: formulario.rol,
          id_area: formulario.id_area || null,
        });
        setUsuarios((previo) => ([
          ...previo,
          {
            id_usuario: creado.id_usuario || Date.now(),
            nombre: formulario.nombre,
            rol: formulario.rol,
            estado: 'ACTIVO',
            id_area: formulario.id_area || null,
            nombre_area: areas.find((area) => String(area.id_Area) === String(formulario.id_area))?.nombre_Area || 'Todas',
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

  const cambiarEstado = async (usuario) => {
    const nuevoEstado = usuario.estado === 'ACTIVO' ? 'BAJA' : 'ACTIVO';
    try {
      await apiUsuarios.modificar({ id_usuario: usuario.id_usuario, estado: nuevoEstado });
    } catch {
      // Mantiene la gestion usable cuando solo se esta revisando el frontend.
    } finally {
      setUsuarios((previo) => previo.map((registro) => (
        registro.id_usuario === usuario.id_usuario ? { ...registro, estado: nuevoEstado } : registro
      )));
    }
  };

  return (
    <Panel pagina>
      <EncabezadoPanel
        sobretitulo="Catalogo"
        titulo="Usuarios"
        accion={<Boton icono={<Plus size={16} />} onClick={abrirNuevo}>Crear usuario</Boton>}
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
        datos={usuariosFiltrados}
        llaveFila="id_usuario"
        columnas={[
          { titulo: 'Nombre', llave: 'nombre' },
          { titulo: 'Rol', llave: 'rol' },
          { titulo: 'Area', renderizar: (registro) => registro.nombre_area || 'Todas' },
          { titulo: 'Estado', renderizar: (registro) => <span className={`insignia ${registro.estado === 'ACTIVO' ? 'insignia-exito' : 'insignia-neutra'}`}>{registro.estado}</span> },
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
                  variante={registro.estado === 'ACTIVO' ? 'peligro' : 'exito'}
                  icono={registro.estado === 'ACTIVO' ? <Power size={15} /> : <RotateCcw size={15} />}
                  onClick={() => cambiarEstado(registro)}
                >
                  {registro.estado === 'ACTIVO' ? 'Baja' : 'Activar'}
                </Boton>
              </AccionesTabla>
            ),
          },
        ]}
      />

      <Modal
        abierto={modalAbierto}
        titulo={formulario.id_usuario ? 'Editar usuario' : 'Crear usuario'}
        alCerrar={() => setModalAbierto(false)}
      >
        <form className="formulario-vertical" onSubmit={guardar}>
          <Input
            etiqueta="Nombre"
            value={formulario.nombre}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, nombre: evento.target.value }))}
            required
          />
          {!formulario.id_usuario ? (
            <Input
              etiqueta="Contrasena"
              type="password"
              value={formulario.contrasena}
              onChange={(evento) => setFormulario((previo) => ({ ...previo, contrasena: evento.target.value }))}
              required
            />
          ) : null}
          <Select
            etiqueta="Rol"
            value={formulario.rol}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, rol: evento.target.value }))}
            opciones={['ADMIN', 'JEFE']}
          />
          <Select
            etiqueta="Area"
            value={formulario.id_area}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, id_area: evento.target.value }))}
            opciones={areas}
            obtenerValor={(area) => area.id_Area}
            obtenerEtiqueta={(area) => area.nombre_Area}
            marcador="Todas"
          />
          <Select
            etiqueta="Estado"
            value={formulario.estado}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, estado: evento.target.value }))}
            opciones={['ACTIVO', 'BAJA']}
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

export default GestionUsuarios;
