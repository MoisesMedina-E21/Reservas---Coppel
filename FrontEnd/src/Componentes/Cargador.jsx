import { LoaderCircle } from 'lucide-react';

const Cargador = ({ texto = 'Cargando' }) => (
  <div className="caja-cargador" role="status">
    <LoaderCircle className="girar" size={22} aria-hidden="true" />
    <span>{texto}</span>
  </div>
);

export default Cargador;
