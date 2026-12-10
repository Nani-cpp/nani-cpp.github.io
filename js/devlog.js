(function () {
  var linea = document.querySelector('.linea-tiempo');
  if (!linea) { return; }

  var LECTURA = 0.62;
  var MARGEN_FINAL = 24;
  var pendiente = false;
  var TOLERANCIA = 60;
  var movil = window.matchMedia('(max-width: 900px)');

  var hitos = Array.prototype.map.call(linea.querySelectorAll('.hito'), function (hito) {
    return {
      el: hito,
      titulo: hito.querySelector('.hito__titulo'),
      tareas: Array.prototype.slice.call(hito.querySelectorAll('.hito__tareas li'))
    };
  });

  linea.classList.add('linea-tiempo--progresiva');

  function actualizar() {
    pendiente = false;
    var caja = linea.getBoundingClientRect();
    var alto = window.innerHeight;
    var completa = caja.bottom <= alto - MARGEN_FINAL;
    var lectura = completa ? Infinity : alto * LECTURA;

    var largo = Math.max(0, caja.height - 20);
    var progreso = completa ? largo : Math.max(0, Math.min(largo, lectura - caja.top - 10));
    linea.style.setProperty('--progreso', progreso + 'px');

    hitos.forEach(function (hito) {
      var hechas = 0;
      hito.tareas.forEach(function (tarea) {
        var hecha = tarea.getBoundingClientRect().top + 15 <= lectura;
        tarea.classList.toggle('tarea--hecha', hecha);
        if (hecha) { hechas++; }
      });
      hito.el.classList.toggle('hito--alcanzado', hito.titulo.getBoundingClientRect().top + 14 <= lectura);
      hito.el.classList.toggle('hito--completo', hito.tareas.length > 0 && hechas === hito.tareas.length);
    });

    resaltarTarjeta(completa);
  }

  function resaltarTarjeta(completa) {
    if (!movil.matches) { limpiarTarjetas(); return; }
    var y = window.innerHeight * LECTURA;
    var distancias = hitos.map(function (hito) {
      var r = hito.el.querySelector('.hito__contenido').getBoundingClientRect();
      if (y >= r.top && y <= r.bottom) { return 0; }
      return Math.min(Math.abs(y - r.top), Math.abs(y - r.bottom));
    });
    var minima = Math.min.apply(null, distancias);
    hitos.forEach(function (hito, i) {
      var activa = completa ? i === hitos.length - 1 : (minima <= TOLERANCIA && distancias[i] === minima);
      hito.el.classList.toggle('hito--activo', activa);
    });
  }

  function limpiarTarjetas() {
    hitos.forEach(function (hito) { hito.el.classList.remove('hito--activo'); });
  }

  function pedirActualizacion() {
    if (!pendiente) {
      pendiente = true;
      window.requestAnimationFrame(actualizar);
    }
  }

  window.addEventListener('scroll', pedirActualizacion, { passive: true });
  window.addEventListener('resize', pedirActualizacion);
  window.addEventListener('load', pedirActualizacion);
  if (movil.addEventListener) { movil.addEventListener('change', pedirActualizacion); }
  else { movil.addListener(pedirActualizacion); }
  document.addEventListener('idiomacambiado', pedirActualizacion);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(pedirActualizacion); }

  actualizar();
})();
