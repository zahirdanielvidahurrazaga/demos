import { cambia, hora } from './almacen';
import { hoyK } from './dia';

/** Apunta que un comprobante, una carta o un recibo de nómina se mandó, y por dónde. De prueba: no sale ningún correo ni WhatsApp. */
export const mandaPapel = (id, por) => cambia((s) => { s.enviados[id] = { por, k: hoyK(), hora: hora() }; });
