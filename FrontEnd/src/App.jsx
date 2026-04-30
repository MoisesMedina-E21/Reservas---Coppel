import { BrowserRouter } from 'react-router-dom';
import { ProveedorAutenticacion } from './Contexto/Autenticacion_Contexto';
import RutasApp from './Rutas/Rutas_App';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <ProveedorAutenticacion>
        <RutasApp />
      </ProveedorAutenticacion>
    </BrowserRouter>
  );
}

export default App;
