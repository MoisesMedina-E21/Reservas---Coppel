import Cargador from './Cargador';

const Tabla = ({ columnas = [], datos = [], cargando = false, vacio = 'Sin registros', llaveFila = 'id',
}) => {
  if (cargando) {
    return <Cargador texto="Cargando registros" />;
  }

  return (
    <div className="contenedor-tabla">
      <table className="tabla-datos">
        <thead>
          <tr>
            {columnas.map((columna) => (
              <th key={columna.llave || columna.titulo} className={columna.alinear ? `texto-${columna.alinear}` : ''}>
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {datos.length === 0 ? (
            <tr>
              <td className="celda-vacia" colSpan={columnas.length}>{vacio}</td>
            </tr>
          ) : (
            datos.map((registro, indice) => (
              <tr key={registro[llaveFila] || registro.id || registro.folio || indice}>
                {columnas.map((columna) => (
                  <td key={columna.llave || columna.titulo} className={columna.alinear ? `texto-${columna.alinear}` : ''}>
                    {columna.renderizar ? columna.renderizar(registro, indice) : registro[columna.llave]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Tabla;
