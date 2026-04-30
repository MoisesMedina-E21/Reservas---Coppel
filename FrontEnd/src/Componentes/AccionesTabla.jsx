const AccionesTabla = ({ children: contenido, clase = '' }) => (
  <div className={`acciones-tabla ${clase}`}>
    {contenido}
  </div>
);

export default AccionesTabla;
