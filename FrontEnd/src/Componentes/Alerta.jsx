const Alerta = ({ children: contenido, tipo = 'peligro', clase = '', ...propiedades }) => {
  if (!contenido) return null;

  return (
    <div className={`alerta alerta-${tipo} ${clase}`} {...propiedades}>
      {contenido}
    </div>
  );
};

export default Alerta;
