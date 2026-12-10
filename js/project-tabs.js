(function () {
  var selector = document.querySelector('.selector-proyectos');
  if (!selector) return;
  var seccion = selector.closest('section');

  var pestanas = Array.prototype.slice.call(selector.querySelectorAll('.selector-proyectos__tarjeta'))
    .map(function (tarjeta) {
      return { tarjeta: tarjeta, panel: document.getElementById(tarjeta.getAttribute('data-proyecto')) };
    })
    .filter(function (p) { return p.panel; });
  if (pestanas.length < 2) return;

  seccion.classList.add('seccion--pestanas');
  selector.setAttribute('role', 'tablist');
  pestanas.forEach(function (p, i) {
    var id = 'pestana-' + p.panel.id;
    p.tarjeta.id = id;
    p.tarjeta.setAttribute('role', 'tab');
    p.tarjeta.setAttribute('aria-controls', p.panel.id);
    p.panel.setAttribute('role', 'tabpanel');
    p.panel.setAttribute('aria-labelledby', id);
    p.panel.setAttribute('tabindex', '-1');
  });

  pestanas.forEach(function (p, i) {
    var otra = pestanas[(i + 1) % pestanas.length];
    var t = otra.tarjeta;
    var texto = function (clase) {
      var el = t.querySelector('.selector-proyectos__' + clase);
      return el ? el.textContent : '';
    };

    var enlace = document.createElement('a');
    enlace.className = 'siguiente-proyecto';
    enlace.href = '#' + otra.panel.id;
    enlace.innerHTML =
      '<img class="siguiente-proyecto__portada" alt="" width="630" height="500" loading="lazy">' +
      '<span class="siguiente-proyecto__texto">' +
        '<span class="siguiente-proyecto__etiqueta">View next project</span>' +
        '<span class="siguiente-proyecto__nombre"></span>' +
        '<span class="siguiente-proyecto__datos">' +
          '<span class="siguiente-proyecto__jam"></span>' +
          '<span class="siguiente-proyecto__resultado"></span>' +
        '</span>' +
      '</span>' +
      '<span class="siguiente-proyecto__flecha" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
      '</span>';
    enlace.querySelector('img').src = t.querySelector('.selector-proyectos__portada').src;
    enlace.querySelector('.siguiente-proyecto__nombre').textContent = texto('nombre');
    enlace.querySelector('.siguiente-proyecto__jam').textContent = texto('jam');
    enlace.querySelector('.siguiente-proyecto__resultado').textContent = texto('resultado');
    var tecnologias = t.querySelector('.selector-proyectos__tecnologias');
    if (tecnologias) {
      var copia = tecnologias.cloneNode(true);
      copia.className = 'siguiente-proyecto__tecnologias';
      enlace.querySelector('.siguiente-proyecto__datos').appendChild(copia);
    }
    p.panel.appendChild(enlace);
  });

  function buscar(id) {
    return pestanas.filter(function (p) { return p.panel.id === id; })[0];
  }

  function activar(elegida) {
    pestanas.forEach(function (p) {
      var activa = p === elegida;
      p.tarjeta.setAttribute('aria-selected', activa ? 'true' : 'false');
      p.tarjeta.setAttribute('tabindex', activa ? '0' : '-1');
      p.tarjeta.classList.toggle('selector-proyectos__tarjeta--activa', activa);
      p.panel.hidden = !activa;
    });
    window.dispatchEvent(new Event('scroll'));
  }

  selector.addEventListener('click', function (e) {
    var tarjeta = e.target.closest('.selector-proyectos__tarjeta');
    if (!tarjeta || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    var p = pestanas.filter(function (x) { return x.tarjeta === tarjeta; })[0];
    if (!p) return;
    e.preventDefault();
    activar(p);
    if (history.replaceState) { history.replaceState(null, '', '#' + p.panel.id); }
  });

  selector.addEventListener('keydown', function (e) {
    var actual = pestanas.map(function (p) { return p.tarjeta; }).indexOf(document.activeElement);
    if (actual < 0) return;
    var siguiente = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { siguiente = (actual + 1) % pestanas.length; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { siguiente = (actual - 1 + pestanas.length) % pestanas.length; }
    if (e.key === 'Home') { siguiente = 0; }
    if (e.key === 'End') { siguiente = pestanas.length - 1; }
    if (siguiente === null) return;
    e.preventDefault();
    activar(pestanas[siguiente]);
    pestanas[siguiente].tarjeta.focus();
    if (history.replaceState) { history.replaceState(null, '', '#' + pestanas[siguiente].panel.id); }
  });

  document.addEventListener('click', function (e) {
    var enlace = e.target.closest('a[href^="#"]');
    if (!enlace || selector.contains(enlace)) return;
    var p = buscar(enlace.getAttribute('href').slice(1));
    if (!p) return;
    activar(p);
    if (location.hash === '#' + p.panel.id) {
      e.preventDefault();
      p.panel.scrollIntoView();
    }
  }, true);

  window.addEventListener('hashchange', function () {
    var p = buscar(location.hash.slice(1));
    if (p) { activar(p); p.panel.scrollIntoView(); }
  });

  var inicial = buscar(location.hash.slice(1));
  activar(inicial || pestanas[0]);
  if (inicial) {
    requestAnimationFrame(function () { inicial.panel.scrollIntoView(); });
  }
})();
