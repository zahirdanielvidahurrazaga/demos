import { Component } from 'react';
import { reinicia } from './almacen';
import { sal } from './sesion';

// SI UNA PANTALLA FALLA, no se lleva todo lo demás: se queda esta hoja con una salida, en vez de dejar la demo en blanco. Con otra `key` empieza de nuevo.
export default class Resguardo extends Component {
  state = { mal: false };
  static getDerivedStateFromError() { return { mal: true }; }
  render() {
    const { children, alVolver, telefono } = this.props; if (!this.state.mal) return children;
    const limpia = () => { reinicia(); sal(); window.location.reload(); };
    return <div className={`sn-falla ${telefono ? 'tel' : ''}`} role="alert"><h2>Esta pantalla no cargó</h2><p>Regresa al inicio y vuelve a intentarlo. Si pasa otra vez, reinicia los datos de ejemplo.</p><div><button type="button" onClick={() => { this.setState({ mal: false }); alVolver?.(); }}>Volver al inicio</button><button type="button" className="otra" onClick={limpia}>Reiniciar la demo</button></div></div>;
  }
}
