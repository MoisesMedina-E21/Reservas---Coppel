const EncabezadoPanel = ({
  sobretitulo, titulo, accion, icono, children: contenido, clase = '',
}) => (
  <div className={`encabezado-panel ${clase}`}>
    <div>
      {sobretitulo ? <p className="sobretitulo">{sobretitulo}</p> : null}
      <h2>{titulo}</h2>
    </div>
    {accion || icono || contenido}
  </div>
);

export default EncabezadoPanel;
