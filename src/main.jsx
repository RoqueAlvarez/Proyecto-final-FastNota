import { StrictMode } from 'react'; // Activa comprobaciones adicionales de React durante el desarrollo.
import { createRoot } from 'react-dom/client'; // Importa la función que monta React en el documento.
import 'bootstrap/dist/css/bootstrap.min.css'; // Carga los estilos de Bootstrap.
import 'bootstrap/dist/js/bootstrap.bundle.min.js'; // Carga los componentes JavaScript de Bootstrap.
import './index.css'; // Carga los estilos globales de la aplicación.
import App from './App.jsx'; // Importa el componente principal.
import Provider from './context/Provider.jsx'; // Importa el proveedor del estado global.

createRoot(document.getElementById('root')).render( // Monta la aplicación dentro del elemento raíz.
  <StrictMode>
    <Provider>
      <App /> {/* Renderiza la aplicación dentro del proveedor global. */}
    </Provider>
  </StrictMode>
);