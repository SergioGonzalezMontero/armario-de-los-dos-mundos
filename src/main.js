/**
 * Punto de entrada. Comprueba que el navegador puede con el juego antes de cargarlo.
 */
import './styles/index.css';
import { byId } from './core/dom.js';

function supportsWebGL() {
  const canvas = document.createElement('canvas');
  return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
}

function showLoadError(button, message) {
  byId('go').textContent = button;
  byId('msg').textContent = message;
}

if (supportsWebGL()) {
  import('./app.js').catch((error) => {
    console.error(error);
    showLoadError('Error al cargar', 'No se ha podido iniciar el juego. Recarga la página.');
  });
} else {
  showLoadError('No disponible', 'Este navegador no puede mostrar gráficos 3D (WebGL).');
}
