const TarjetaMetrica = ({ icono, etiqueta, valor }) => (
  <article className="tarjeta-metrica">
    {icono}
    <span>{etiqueta}</span>
    <strong>{valor}</strong>
  </article>
);

export default TarjetaMetrica;
