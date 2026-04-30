const Panel = ({
  children: contenido, pagina = false, as: Componente = 'section', clase = '', ...propiedades
}) => (
  <Componente className={`panel ${pagina ? 'panel-pagina' : ''} ${clase}`} {...propiedades}>
    {contenido}
  </Componente>
);

export default Panel;
