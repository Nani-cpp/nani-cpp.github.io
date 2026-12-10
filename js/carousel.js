(function () {
  Array.prototype.forEach.call(document.querySelectorAll('.carrusel'), iniciar);

  function iniciar(carrusel) {
    var pista = carrusel.querySelector('.carrusel__pista');
    if (!pista) { return; }
    var diapositivas = Array.prototype.slice.call(pista.children);
    if (diapositivas.length < 2) {
      carrusel.classList.add('carrusel--unica');
      return;
    }

    var anterior = carrusel.querySelector('[data-carrusel="anterior"]');
    var siguiente = carrusel.querySelector('[data-carrusel="siguiente"]');
    var contenedorPuntos = carrusel.querySelector('.carrusel__puntos');
    var puntos = [];
    var actual = 0;

    function irA(i) {
      i = Math.max(0, Math.min(diapositivas.length - 1, i));
      var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      pista.scrollTo({ left: diapositivas[i].offsetLeft - diapositivas[0].offsetLeft, behavior: reducido ? 'auto' : 'smooth' });
    }

    function marcar(i) {
      actual = i;
      puntos.forEach(function (p, n) { p.setAttribute('aria-current', n === i ? 'true' : 'false'); });
      anterior.disabled = i === 0;
      siguiente.disabled = i === diapositivas.length - 1;
    }

    diapositivas.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'carrusel__punto';
      b.addEventListener('click', function () { irA(i); });
      contenedorPuntos.appendChild(b);
      puntos.push(b);
    });

    function etiquetarPuntos() {
      var es = document.documentElement.lang === 'es';
      puntos.forEach(function (p, n) {
        p.setAttribute('aria-label', (es ? 'Ir a la captura ' : 'Go to screenshot ') + (n + 1) + (es ? ' de ' : ' of ') + diapositivas.length);
      });
    }
    etiquetarPuntos();
    document.addEventListener('idiomacambiado', etiquetarPuntos);

    anterior.addEventListener('click', function () { irA(actual - 1); });
    siguiente.addEventListener('click', function () { irA(actual + 1); });

    pista.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); irA(actual + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); irA(actual - 1); }
    });

    var pendiente = false;
    pista.addEventListener('scroll', function () {
      if (pendiente) { return; }
      pendiente = true;
      window.requestAnimationFrame(function () {
        pendiente = false;
        var base = pista.scrollLeft + diapositivas[0].offsetLeft;
        var mejor = 0, dist = Infinity;
        diapositivas.forEach(function (d, i) {
          var dd = Math.abs(d.offsetLeft - base);
          if (dd < dist) { dist = dd; mejor = i; }
        });
        if (pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 2) { mejor = diapositivas.length - 1; }
        if (mejor !== actual) { marcar(mejor); }
      });
    }, { passive: true });

    var INTERVALO = 5000;
    var INTERVALO_TRAS_USO = 8000;
    var botonPausa = carrusel.querySelector('.carrusel__pausa');
    var temporizador = null;
    var reproduciendo = true;
    var enPantalla = true;

    function programar(retraso) {
      clearTimeout(temporizador);
      if (!reproduciendo || !enPantalla || document.hidden) { return; }
      temporizador = setTimeout(function () {
        irA(actual === diapositivas.length - 1 ? 0 : actual + 1);
        programar();
      }, retraso || INTERVALO);
    }

    function etiquetarPausa() {
      var es = document.documentElement.lang === 'es';
      botonPausa.dataset.reproduciendo = String(reproduciendo);
      botonPausa.setAttribute('aria-label', reproduciendo
        ? (es ? 'Pausar el desplazamiento automático' : 'Pause autoplay')
        : (es ? 'Reanudar el desplazamiento automático' : 'Resume autoplay'));
    }

    botonPausa.addEventListener('click', function () {
      reproduciendo = !reproduciendo;
      etiquetarPausa();
      programar();
    });
    document.addEventListener('idiomacambiado', etiquetarPausa);
    etiquetarPausa();

    function usado() { programar(INTERVALO_TRAS_USO); }
    carrusel.addEventListener('pointerdown', usado, { passive: true });
    carrusel.addEventListener('keydown', usado, { passive: true });
    pista.addEventListener('wheel', usado, { passive: true });
    document.addEventListener('visibilitychange', function () { programar(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        enPantalla = entradas[0].isIntersecting;
        programar();
      }, { threshold: 0.25 }).observe(carrusel);
    }
    programar();

    marcar(0);
  }
})();
