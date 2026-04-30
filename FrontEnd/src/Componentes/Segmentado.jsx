const Segmentado = ({ opciones = [], valor, onChange }) => (
  <div className="segmentado">
    {opciones.map((opcion) => {
      const valorOpcion = typeof opcion === 'string' ? opcion : opcion.valor;
      const etiqueta = typeof opcion === 'string' ? opcion : opcion.etiqueta;

      return (
        <button
          key={valorOpcion}
          type="button"
          className={valor === valorOpcion ? 'esta-activo' : ''}
          onClick={() => onChange(valorOpcion)}
        >
          {etiqueta}
        </button>
      );
    })}
  </div>
);

export default Segmentado;
