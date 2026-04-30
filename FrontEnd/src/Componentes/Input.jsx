const Input = ({
  etiqueta, ayuda, error, icono, clase = '', id, ...propiedades
}) => {
  const idInput = id || propiedades.name || etiqueta;

  return (
    <label className={`campo ${clase}`} htmlFor={idInput}>
      {etiqueta && <span className="etiqueta-campo">{etiqueta}</span>}
      <span className={`control-campo ${error ? 'tiene-error' : ''}`}>
        {icono && <span className="icono-campo">{icono}</span>}
        <input id={idInput} {...propiedades} />
      </span>
      {error ? <span className="error-campo">{error}</span> : null}
      {!error && ayuda ? <span className="ayuda-campo">{ayuda}</span> : null}
    </label>
  );
};

export default Input;
