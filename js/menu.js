(function () {
  var cabecera = document.querySelector('.cabecera-principal');
  var boton = document.getElementById('boton-menu');
  var lista = document.getElementById('menu-navegacion');
  if (!cabecera || !boton || !lista) return;

  var CLASE_JS = 'cabecera-principal--menu-js';
  var CLASE_ABIERTO = 'cabecera-principal--menu-abierto';
  var movil = window.matchMedia('(max-width: 1199px)');
  var textos = { es: ['Abrir menú', 'Cerrar menú'], en: ['Open menu', 'Close menu'] };

  function idioma() {
    return (document.documentElement.lang || 'en').slice(0, 2) === 'es' ? 'es' : 'en';
  }

  function estaAbierto() {
    return cabecera.classList.contains(CLASE_ABIERTO);
  }

  function pintar() {
    var abierto = estaAbierto();
    var etiqueta = textos[idioma()][abierto ? 1 : 0];
    boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    boton.setAttribute('aria-label', etiqueta);
    boton.setAttribute('title', etiqueta);
  }

  function fijar(abierto) {
    cabecera.classList.toggle(CLASE_ABIERTO, abierto);
    pintar();
  }

  cabecera.classList.add(CLASE_JS);
  fijar(false);

  boton.addEventListener('click', function () {
    fijar(!estaAbierto());
  });

  lista.addEventListener('click', function (e) {
    var enlace = e.target.closest('a');
    if (!enlace) return;
    fijar(false);
    enlace.blur();
  });

  document.addEventListener('click', function (e) {
    if (estaAbierto() && (e.target === cabecera || !cabecera.contains(e.target))) fijar(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && estaAbierto()) {
      fijar(false);
      boton.focus();
    }
  });

  function alCambiarVista() {
    if (!movil.matches) fijar(false);
  }
  if (movil.addEventListener) movil.addEventListener('change', alCambiarVista);
  else movil.addListener(alCambiarVista);

  new MutationObserver(pintar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
