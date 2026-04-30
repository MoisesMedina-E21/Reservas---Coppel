import { History, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiHistorial } from '../../Api/apiHistorial';
import Alerta from '../../Componentes/Alerta';
import EncabezadoPanel from '../../Componentes/EncabezadoPanel';
import Input from '../../Componentes/Input';
import Panel from '../../Componentes/Panel';
import Tabla from '../../Componentes/Tabla';
import { useAutenticacion } from '../../Contexto/Autenticacion_Contexto';
import { filtrarTexto, formatearFecha, obtenerMensajeError } from '../../Utils/helpers';

const HistorialJefe = () => {
  const { usuario } = useAutenticacion();
  const [historial, setHistorial] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargar = async () => {
      try {
        setCargando(true);
        setHistorial(await apiHistorial.obtenerTodos());
        setError('');
      } catch (err) {
        setHistorial([]);
        setError(obtenerMensajeError(err, 'No se pudo cargar el historial del area desde la base de datos'));
      } finally {
        setCargando(false);
      }
    };

    cargar();
  }, [usuario?.area]);

  const filtrado = useMemo(() => filtrarTexto(
    historial,
    busqueda,
    ['folio', 'usuario_realizo', 'accion_realizada', 'nombre_area'],
  ), [busqueda, historial]);

  return (
    <Panel pagina>
      <EncabezadoPanel sobretitulo={usuario?.nombre_area || 'Area'} titulo="Historial" icono={<History size={22} />} />

      <div className="barra-herramientas">
        <Input
          etiqueta="Buscar"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          icono={<Search size={16} />}
        />
      </div>

      <Alerta>{error}</Alerta>

      <Tabla
        cargando={cargando}
        datos={filtrado}
        llaveFila="id_historial"
        columnas={[
          { titulo: 'Folio', llave: 'folio' },
          { titulo: 'Usuario', llave: 'usuario_realizo' },
          { titulo: 'Accion', llave: 'accion_realizada' },
          { titulo: 'Cambio', renderizar: (registro) => `${registro.estado_previo || '-'} -> ${registro.estado_nuevo || '-'}` },
          { titulo: 'Fecha reserva', renderizar: (registro) => formatearFecha(registro.fecha_reserva) },
          { titulo: 'Fecha cambio', renderizar: (registro) => String(registro.fecha_cambio || '').slice(0, 16) },
        ]}
      />
    </Panel>
  );
};

export default HistorialJefe;
