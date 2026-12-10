(function () {
  var cabecera = document.querySelector('.cabecera-principal');
  var nav = document.querySelector('.navegacion-principal');
  var boton = document.getElementById('boton-subir');
  var umbralSubir = 300;
  var pendiente = false;
  var activa = null;
  var destino = null;
  var finViaje = null;
  var sepTitulo = 28;
  var lista = nav.querySelector('.navegacion-principal__lista');
  var menuDesplazable = window.matchMedia('(max-width: 1199px)');
  var ESCALA_MIN = 0.82;

  var secciones = Array.prototype.slice
    .call(document.querySelectorAll('.navegacion-principal__enlace:not(.navegacion-principal__enlace--destacado)'))
    .map(function (enlace) {
      var seccion = document.getElementById(enlace.getAttribute('href').slice(1));
      return {
        enlace: enlace,
        seccion: seccion,
        titulo: seccion ? seccion.querySelector('.seccion__titulo, .seccion-inicio__titulo') : null
      };
    })
    .filter(function (s) { return s.seccion; })
    .sort(function (a, b) {
      return a.seccion.compareDocumentPosition(b.seccion) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });

  var titulos = Array.prototype.slice.call(document.querySelectorAll('.seccion__titulo'));

  var subtitulados = titulos.map(function (t) {
    var seccion = t.closest('section');
    var subs = seccion ? Array.prototype.slice.call(seccion.querySelectorAll('[data-subseccion]')) : [];
    if (!subs.length) { return null; }
    var marca = document.createElement('span');
    marca.className = 'seccion__subtitulo';
    marca.setAttribute('aria-hidden', 'true');
    t.appendChild(marca);
    return { titulo: t, marca: marca, subs: subs, actual: null };
  }).filter(Boolean);

  function nombreSubseccion(el) {
    var valor = el.getAttribute('data-subseccion');
    if (valor) { return valor; }
    var encabezado = el.querySelector('h3, h4, h5');
    return encabezado ? encabezado.textContent.trim() : '';
  }

  function actualizarSubtitulos() {
    subtitulados.forEach(function (s) {
      var actual = null;
      if (s.titulo.classList.contains('seccion__titulo--fijo')) {
        var limite = s.titulo.getBoundingClientRect().bottom + 40;
        s.subs.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top <= limite && r.bottom > limite) { actual = el; }
        });
      }
      if (actual === s.actual) { return; }
      s.actual = actual;
      s.marca.textContent = actual ? nombreSubseccion(actual) : '';
      s.titulo.classList.toggle('seccion__titulo--con-subtitulo', !!actual);
    });
  }

  function medirCabecera() {
    document.documentElement.style.setProperty('--alto-cabecera', cabecera.offsetHeight + 'px');
    var sep = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sep-titulo-fijo'));
    if (!isNaN(sep)) { sepTitulo = sep; }
  }

  function anchoNatural() {
    lista.style.width = 'max-content';
    lista.style.minWidth = '0';
    var ancho = lista.getBoundingClientRect().width;
    lista.style.width = '';
    lista.style.minWidth = '';
    return ancho;
  }

  function ajustarMenu() {
    lista.classList.remove('navegacion-principal__lista--en-filas');
    lista.style.setProperty('--menu-escala', '1');
    nav.scrollLeft = 0;
    if (menuDesplazable.matches) { return; }

    var estilo = getComputedStyle(nav);
    var disponible = nav.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
    var escala = 1;

    for (var i = 0; i < 5; i++) {
      var natural = anchoNatural();
      if (natural <= disponible) { return; }
      escala *= (disponible / natural) * 0.995;
      if (escala < ESCALA_MIN) { break; }
      lista.style.setProperty('--menu-escala', escala.toFixed(3));
    }

    lista.classList.add('navegacion-principal__lista--en-filas');
    lista.style.setProperty('--menu-escala', '0.9');
  }

  function remedir() {
    ajustarMenu();
    medirCabecera();
    pedirActualizacion();
  }

  function marcarActiva(actual) {
    secciones.forEach(function (s) { s.enlace.removeAttribute('aria-current'); });
    actual.enlace.setAttribute('aria-current', 'location');

    if (menuDesplazable.matches && nav.scrollWidth > nav.clientWidth) {
      var e = actual.enlace.getBoundingClientRect();
      var n = nav.getBoundingClientRect();
      nav.scrollLeft += (e.left - n.left) - (n.width - e.width) / 2;
    }
  }

  function actualizar() {
    pendiente = false;

    var bajoCabecera = cabecera.getBoundingClientRect().bottom;
    var sonda = bajoCabecera + 80;
    var finPagina = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

    var actual = secciones[0];
    if (finPagina) {
      actual = secciones[secciones.length - 1];
    } else {
      secciones.forEach(function (s) {
        if (s.seccion.getBoundingClientRect().top <= sonda) { actual = s; }
      });
    }
    if (!destino && actual !== activa) {
      activa = actual;
      marcarActiva(actual);
    }

    titulos.forEach(function (t) {
      t.classList.toggle('seccion__titulo--fijo', t.getBoundingClientRect().top <= bajoCabecera + sepTitulo + 1);
    });
    actualizarSubtitulos();

    boton.classList.toggle('boton-subir--visible', window.scrollY > umbralSubir);

    var recorrido = document.documentElement.scrollHeight - window.innerHeight;
    var progreso = recorrido > 0 ? Math.min(1, Math.max(0, window.scrollY / recorrido)) : 0;
    document.documentElement.style.setProperty('--progreso-pagina', progreso.toFixed(4));
  }

  function pedirActualizacion() {
    if (!pendiente) {
      pendiente = true;
      window.requestAnimationFrame(actualizar);
    }
  }

  function terminarViaje() {
    clearTimeout(finViaje);
    if (destino) {
      destino = null;
      pedirActualizacion();
    }
  }

  function iniciarViaje(s) {
    destino = s;
    activa = s;
    marcarActiva(s);
    clearTimeout(finViaje);
    finViaje = setTimeout(terminarViaje, 250);
  }

  document.querySelector('.cabecera-principal').addEventListener('click', function (e) {
    var enlace = e.target.closest('a[href^="#"]');
    if (!enlace || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
    var id = enlace.getAttribute('href').slice(1);
    var s = secciones.filter(function (x) { return x.seccion.id === id; })[0];
    if (s) { iniciarViaje(s); }
  });

  window.addEventListener('scroll', function () {
    if (destino) {
      clearTimeout(finViaje);
      finViaje = setTimeout(terminarViaje, 150);
    }
    pedirActualizacion();
  }, { passive: true });
  ['wheel', 'touchstart', 'keydown'].forEach(function (tipo) {
    window.addEventListener(tipo, terminarViaje, { passive: true });
  });
  window.addEventListener('resize', remedir);
  document.addEventListener('idiomacambiado', function () {
    subtitulados.forEach(function (s) { s.actual = null; });
    remedir();
  });
  window.addEventListener('load', remedir);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(remedir); }

  boton.addEventListener('click', function () {
    var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    iniciarViaje(secciones[0]);
    window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' });
  });

  ajustarMenu();
  medirCabecera();
  actualizar();
})();
