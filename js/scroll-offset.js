(function () {
  var titulo = document.querySelector('#proyectos .seccion__titulo');
  if (!titulo) return;
  var raiz = document.documentElement;

  function medir() {
    raiz.style.setProperty('--alto-titulo-fijo', titulo.offsetHeight + 'px');
  }

  medir();

  if ('ResizeObserver' in window) {
    new ResizeObserver(medir).observe(titulo);
  } else {
    window.addEventListener('resize', medir);
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
})();
