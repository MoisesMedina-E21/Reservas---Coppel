const EncabezadoSeccion = ({
  sobretitulo, titulo, children: contenido, nivel = 1, clase = '',
}) => {
  const Titulo = nivel === 2 ? 'h2' : 'h1';

  return (
    <div className={`encabezado-seccion ${clase}`}>
      {sobretitulo ? <p className="sobretitulo">{sobretitulo}</p> : null}
      <Titulo>{titulo}</Titulo>
      {contenido}
    </div>
  );
};

export default EncabezadoSeccion;
