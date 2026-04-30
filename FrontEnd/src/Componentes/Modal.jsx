import { X } from 'lucide-react';

const Modal = ({
  abierto, titulo, descripcion, children: contenido, pie, alCerrar,
}) => {
  if (!abierto) return null;

  return (
    <div className="fondo-modal" role="presentation">
      <section className="panel-modal" role="dialog" aria-modal="true" aria-label={titulo}>
        <header className="encabezado-modal">
          <div>
            <h2>{titulo}</h2>
            {descripcion ? <p>{descripcion}</p> : null}
          </div>
          <button className="boton-icono" type="button" onClick={alCerrar} aria-label="Cerrar">
            <X size={18} />
          </button>
        </header>
        <div className="cuerpo-modal">{contenido}</div>
        {pie ? <footer className="pie-modal">{pie}</footer> : null}
      </section>
    </div>
  );
};

export default Modal;
