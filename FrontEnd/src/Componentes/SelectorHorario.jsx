const SelectorHorario = ({
  icono, titulo = 'Horario', cargando = false, horasInicio = [], horasFinal = [], horaInicio, horaFinal, etiquetaInicio = 'Inicio',
  etiquetaFinal = 'Terminacion', mensajeSinInicio, mensajeSinFinal = 'Selecciona primero una hora de inicio.', onSeleccionarInicio, onSeleccionarFinal,
}) => (
  <div className="panel-horario">
    <div className="titulo-horario">
      {icono}
      <strong>{titulo}</strong>
      {cargando ? <span>Cargando disponibilidad</span> : null}
    </div>
    <div className="columnas-horario">
      <div>
        <span className="etiqueta-campo">{etiquetaInicio}</span>
        <div className="rejilla-horas solo-disponibles">
          {horasInicio.map((bloque) => (
            <button
              key={bloque}
              type="button"
              className={`bloque-hora ${horaInicio === bloque ? 'esta-seleccionado' : ''}`}
              onClick={() => onSeleccionarInicio(bloque)}
            >
              {bloque}
            </button>
          ))}
          {mensajeSinInicio ? <p className="horario-vacio">{mensajeSinInicio}</p> : null}
        </div>
      </div>
      <div>
        <span className="etiqueta-campo">{etiquetaFinal}</span>
        <div className="rejilla-horas solo-disponibles">
          {horasFinal.map((bloque) => (
            <button
              key={bloque}
              type="button"
              className={`bloque-hora ${horaFinal === bloque ? 'esta-seleccionado' : ''}`}
              onClick={() => onSeleccionarFinal(bloque)}
            >
              {bloque}
            </button>
          ))}
          {mensajeSinFinal ? <p className="horario-vacio">{mensajeSinFinal}</p> : null}
        </div>
      </div>
    </div>
  </div>
);

export default SelectorHorario;
