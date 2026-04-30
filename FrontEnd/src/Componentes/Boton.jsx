import { LoaderCircle } from 'lucide-react';

const Boton = ({
  children: contenido,
  variante = 'primario',
  tamano = 'mediano',
  icono,
  anchoCompleto = false,
  cargando = false,
  clase = '',
  type: tipo = 'button',
  ...propiedades
}) => (
  <button
    type={tipo}
    className={`boton boton-${variante} boton-${tamano} ${anchoCompleto ? 'boton-completo' : ''} ${clase}`}
    {...propiedades}
    disabled={cargando || propiedades.disabled}
  >
    {cargando ? <LoaderCircle size={16} className="girar" aria-hidden="true" /> : icono}
    <span>{contenido}</span>
  </button>
);

export default Boton;
