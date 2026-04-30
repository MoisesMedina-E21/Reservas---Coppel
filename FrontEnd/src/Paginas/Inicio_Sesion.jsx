import { Lock, LogIn, UserRound } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { iniciarSesionApi } from '../Api/apiAutenticacion';
import Alerta from '../Componentes/Alerta';
import Boton from '../Componentes/Boton';
import EncabezadoSeccion from '../Componentes/EncabezadoSeccion';
import Input from '../Componentes/Input';
import { useAutenticacion } from '../Contexto/Autenticacion_Contexto';
import { obtenerMensajeError } from '../Utils/helpers';

const destinoPorRol = (rol) => (String(rol || '').trim().toUpperCase() === 'ADMIN' ? '/admin' : '/jefe');

const destinoPermitidoPorRol = (destino, rol) => {
  const rolNormalizado = String(rol || '').trim().toUpperCase();
  if (rolNormalizado === 'ADMIN') return destino.startsWith('/admin');
  if (rolNormalizado === 'JEFE') return destino.startsWith('/jefe');
  return false;
};

const InicioSesion = () => {
  const { iniciarSesion: guardarSesion, usuario, estaAutenticado } = useAutenticacion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [formulario, setFormulario] = useState({ nombre: '', contrasena: '' });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const redirigir = useCallback((usuarioDestino) => {
    if (!usuarioDestino) return;

    const destinoGuardado = ubicacion.state?.from?.pathname;
    const destino = destinoGuardado
      && destinoGuardado !== '/login'
      && destinoPermitidoPorRol(destinoGuardado, usuarioDestino.rol)
      ? destinoGuardado
      : destinoPorRol(usuarioDestino.rol);

    navegar(destino, { replace: true });
  }, [navegar, ubicacion.state]);

  useEffect(() => {
    if (estaAutenticado && usuario) {
      redirigir(usuario);
    }
  }, [estaAutenticado, redirigir, usuario]);

  const enviarInicioSesion = async (evento) => {
    evento.preventDefault();
    setError('');

    if (!formulario.nombre.trim() || !formulario.contrasena.trim()) {
      setError('Nombre y contrasena son obligatorios');
      return;
    }

    try {
      setCargando(true);
      const sesion = await iniciarSesionApi(formulario);
      const sesionGuardada = guardarSesion(sesion);

      if (!sesionGuardada?.usuario) {
        throw new Error('Respuesta de inicio de sesion invalida');
      }

      redirigir(sesionGuardada.usuario);
    } catch (err) {
      setError(obtenerMensajeError(err, 'Credenciales incorrectas'));
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="pagina-login">
      <section className="tarjeta-login">
        <Link className="marca-publica marca-login" to="/">
          <img className="logo-marca" src="/logo-coppel.svg" alt="" aria-hidden="true" />
          <span>Coppel Reservas</span>
        </Link>

        <EncabezadoSeccion sobretitulo="Acceso interno" titulo="Gestion de espacios" />

        <form className="formulario-vertical" onSubmit={enviarInicioSesion}>
          <Input
            etiqueta="Usuario"
            name="nombre"
            autoComplete="username"
            value={formulario.nombre}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, nombre: evento.target.value }))}
            icono={<UserRound size={17} />}
          />
          <Input
            etiqueta="Contrasena"
            name="contrasena"
            type="password"
            autoComplete="current-password"
            value={formulario.contrasena}
            onChange={(evento) => setFormulario((previo) => ({ ...previo, contrasena: evento.target.value }))}
            icono={<Lock size={17} />}
          />

          <Alerta>{error}</Alerta>

          <Boton type="submit" icono={<LogIn size={17} />} cargando={cargando} anchoCompleto>
            Entrar
          </Boton>
        </form>

        <p className="texto-secundario">
          Inicio de sesión para jefes y administradores.
        </p>
      </section>
    </main>
  );
};

export default InicioSesion;
