export function cargarFuentes() {
  [
    ['av-letra-Cormorant', 'https://fonts.googleapis.com/css2?family=Cormorant:wght@500;600&display=swap'], // la de los títulos: primero, para que la carga ya salga con ella
    ['ar-f-saira', 'https://fonts.googleapis.com/css2?family=Saira:wght@200;300;400;500;600&family=Saira+Condensed:wght@200;300;500;700&display=swap'],
    ['ar-f-instrument', 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap'],
    ['ar-f-inter-tight', 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;800&display=swap'],
    ['ar-f-caveat', 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&display=swap'],
  ].forEach(([id, href]) => {
    if (document.getElementById(id)) return;
    const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
  });
}
