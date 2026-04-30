const TarjetaEstadistica = ({
  icono, etiqueta, valor, estatica = false, as, onClick,
}) => {
  const Componente = as || (onClick ? 'button' : 'article');

  return (
    <Componente
      className={`tarjeta-estadistica ${estatica ? 'estatica' : ''}`}
      type={Componente === 'button' ? 'button' : undefined}
      onClick={onClick}
    >
      {icono}
      <span>{etiqueta}</span>
      <strong>{valor}</strong>
    </Componente>
  );
};

export default TarjetaEstadistica;
