const Select = ({
  etiqueta, opciones = [], marcador = 'Selecciona una opcion', obtenerValor, obtenerEtiqueta, error, clase = '', id, ...propiedades
}) => {
  const idSelect = id || propiedades.name || etiqueta;
  const valorDe = obtenerValor || ((opcion) => opcion.valor ?? opcion.value ?? opcion.id ?? opcion);
  const etiquetaDe = obtenerEtiqueta || ((opcion) => (
    opcion.etiqueta ?? opcion.label ?? opcion.nombre ?? opcion.titulo ?? opcion
  ));

  return (
    <label className={`campo ${clase}`} htmlFor={idSelect}>
      {etiqueta && <span className="etiqueta-campo">{etiqueta}</span>}
      <span className={`control-campo control-seleccion ${error ? 'tiene-error' : ''}`}>
        <select id={idSelect} {...propiedades}>
          <option value="">{marcador}</option>
          {opciones.map((opcion) => (
            <option key={valorDe(opcion)} value={valorDe(opcion)}>
              {etiquetaDe(opcion)}
            </option>
          ))}
        </select>
      </span>
      {error ? <span className="error-campo">{error}</span> : null}
    </label>
  );
};

export default Select;
