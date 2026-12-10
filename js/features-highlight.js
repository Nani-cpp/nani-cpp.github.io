(function () {
  var listas = Array.prototype.slice.call(document.querySelectorAll('.caracteristicas__lista'));
  var tarjetas = Array.prototype.slice.call(document.querySelectorAll('.caracteristicas__lista .caracteristica'));
  if (!tarjetas.length) return;

  var CLASE = 'caracteristica--activa';
  var TOLERANCIA = 60;
  var movil = window.matchMedia('(max-width: 900px)');
  var cabecera = document.querySelector('.cabecera-principal');
  var visibles = 0;
  var pendiente = false;

  function linea() {
    var arriba = cabecera ? cabecera.getBoundingClientRect().bottom : 0;
    return arriba + (window.innerHeight - arriba) * 0.5;
  }

  function actualizar() {
    pendiente = false;
    if (!movil.matches || !visibles) return;

    var y = linea();
    var distancias = tarjetas.map(function (t) {
      var r = t.getBoundingClientRect();
      if (y >= r.top && y <= r.bottom) return 0;
      return Math.min(Math.abs(y - r.top), Math.abs(y - r.bottom));
    });
    var minima = Math.min.apply(null, distancias);

    tarjetas.forEach(function (t, i) {
      t.classList.toggle(CLASE, minima <= TOLERANCIA && distancias[i] === minima);
    });
  }

  function pedir() {
    if (pendiente) return;
    pendiente = true;
    window.requestAnimationFrame(actualizar);
  }

  function limpiar() {
    tarjetas.forEach(function (t) { t.classList.remove(CLASE); });
  }

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);

  if ('IntersectionObserver' in window) {
    var enPantalla = new Map();
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { enPantalla.set(e.target, e.isIntersecting); });
      visibles = 0;
      enPantalla.forEach(function (v) { if (v) visibles++; });
      if (visibles) pedir(); else limpiar();
    }, { rootMargin: '80px 0px' });
    listas.forEach(function (l) { observador.observe(l); });
  } else {
    visibles = 1;
  }

  function alCambiarVista() {
    if (movil.matches) pedir(); else limpiar();
  }
  if (movil.addEventListener) movil.addEventListener('change', alCambiarVista);
  else movil.addListener(alCambiarVista);

  pedir();
})();
