// Africam Safari · «La ruta» (13-dic-2026; prospecto REAL, propuesta de sitio inmersivo).
// La demo es una página estática con three.js por importmap (public/safari-africam/);
// aquí solo se enmarca a pantalla completa para que pase por el candado.
// Fuente original y su historia: repo privado africam-propuesta (rama demo).
export default function SafariDemo() {
  return (
    <iframe
      src="/safari-africam/index.html"
      title="Africam Safari · La ruta"
      allow="fullscreen"
      allowFullScreen
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0, background: '#0d0f0c' }}
    />
  );
}
