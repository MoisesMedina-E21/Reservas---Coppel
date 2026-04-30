import { RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiReservas } from '../../Api/apiReservas';
import Alerta from '../../Componentes/Alerta';
import Boton from '../../Componentes/Boton';
import EncabezadoSeccion from '../../Componentes/EncabezadoSeccion';
import Input from '../../Componentes/Input';
import { estadoReservaClase, formatearFecha, formatearHora, obtenerMensajeError } from '../../Utils/helpers';

const ConsultaToken = () => {
  const [token, setToken] = useState('');
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const consultarToken = async (evento) => {
    evento.preventDefault();
    const folio = token.trim().toUpperCase();
    setError('');
    setResultado(null);

    if (!folio) {
      setError('Ingresa un token de reserva');
      return;
    }

    try {
      setCargando(true);
      const datos = await apiReservas.consultarPorToken(folio);
      setResultado(datos);
    } catch (err) {
      setError(obtenerMensajeError(err, 'No encontramos una reserva con ese token'));
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="pagina-estrecha">
      <EncabezadoSeccion sobretitulo="Seguimiento" titulo="Consulta de reserva" />

      <form className="tarjeta-token" onSubmit={consultarToken}>
        <Input
          etiqueta="Token"
          name="token"
          value={token}
          onChange={(evento) => setToken(evento.target.value.toUpperCase())}
          placeholder="FOLIO"
          icono={<Search size={17} />}
        />
        <Alerta>{error}</Alerta>
        <Boton type="submit" icono={<Search size={17} />} cargando={cargando} anchoCompleto>
          Buscar estado
        </Boton>
      </form>

      {resultado ? (
        <article className="tarjeta-resultado">
          <div className="encabezado-resultado">
            <span className={estadoReservaClase(resultado.estado)}>{resultado.estado}</span>
            <strong>{resultado.folio || resultado.token}</strong>
          </div>
          <dl className="rejilla-detalle">
            <div>
              <dt>Solicitante</dt>
              <dd>{resultado.nombre_Solicito || resultado.nombre_solicito}</dd>
            </div>
            <div>
              <dt>Fecha</dt>
              <dd>{formatearFecha(resultado.fecha_Reserva || resultado.fecha_reserva)}</dd>
            </div>
            <div>
              <dt>Horario</dt>
              <dd>{formatearHora(resultado.hora_Inicio || resultado.hora_inicio)} - {formatearHora(resultado.hora_Final || resultado.hora_final)}</dd>
            </div>
          </dl>
          <p className="texto-secundario">{resultado.motivo_estado || 'Reserva localizada en la base de datos.'}</p>
          <Boton variante="fantasma" icono={<RotateCcw size={16} />} onClick={() => setResultado(null)}>
            Nueva consulta
          </Boton>
        </article>
      ) : null}

      <div className="acciones-centradas">
        <Link className="boton boton-secundario" to="/registro">
          Nueva reserva
        </Link>
      </div>
    </section>
  );
};

export default ConsultaToken;
