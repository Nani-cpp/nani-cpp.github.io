(function () {
  var CLAVE = 'portfolio-idioma';
  var boton = document.getElementById('selector-idioma');
  if (!boton || !window.TRADUCCIONES) { return; }

  var ES = TRADUCCIONES.es;
  var REGLAS = TRADUCCIONES.reglas;
  var raiz = document.documentElement;

  var TITULO_EN = document.title;
  var TITULO_ES = raiz.getAttribute('data-titulo-es') || TRADUCCIONES.titulo;
  var meta = document.querySelector('meta[name="description"]');
  var META_EN = meta ? meta.getAttribute('content') : '';
  var META_ES = raiz.getAttribute('data-meta-es') || TRADUCCIONES.metaDescripcion;

  function traducir(texto) {
    var limpio = texto.replace(/\s+/g, ' ').trim();
    if (Object.prototype.hasOwnProperty.call(ES, limpio)) { return ES[limpio]; }
    for (var i = 0; i < REGLAS.length; i++) {
      if (REGLAS[i][0].test(limpio)) { return limpio.replace(REGLAS[i][0], REGLAS[i][1]); }
    }
    return null;
  }

  var textos = [];
  var atributos = [];
  var ATRIBUTOS = ['alt', 'aria-label', 'title', 'aria-roledescription', 'data-label'];

  var recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      if (!n.nodeValue.trim()) { return NodeFilter.FILTER_REJECT; }
      var padre = n.parentNode;
      if (padre.closest && padre.closest('script, style, noscript, pre, code')) { return NodeFilter.FILTER_REJECT; }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  while (recorrido.nextNode()) {
    var n = recorrido.currentNode;
    var propio = n.parentNode.getAttribute && n.parentNode.getAttribute('data-es');
    var es = propio || traducir(n.nodeValue);
    if (es !== null) { textos.push({ nodo: n, en: n.nodeValue, es: es }); }
  }

  Array.prototype.forEach.call(
    document.querySelectorAll('[alt], [aria-label], [title], [aria-roledescription], [data-label]'),
    function (el) {
      if (el.classList.contains('carrusel__punto')) { return; }
      if (el.id === 'boton-menu') { return; }
      ATRIBUTOS.forEach(function (a) {
        if (!el.hasAttribute(a)) { return; }
        var en = el.getAttribute(a);
        var es = traducir(en);
        if (es !== null) { atributos.push({ el: el, attr: a, en: en, es: es }); }
      });
    }
  );

  function aplicar(idioma) {
    var espanol = idioma === 'es';
    textos.forEach(function (t) {
      var ini = t.en.match(/^\s*/)[0];
      var fin = t.en.match(/\s*$/)[0];
      t.nodo.nodeValue = espanol ? ini + t.es + fin : t.en;
    });
    atributos.forEach(function (a) { a.el.setAttribute(a.attr, espanol ? a.es : a.en); });
    document.title = espanol ? TITULO_ES : TITULO_EN;
    if (meta) { meta.setAttribute('content', espanol ? META_ES : META_EN); }
    raiz.lang = espanol ? 'es' : 'en';
    try { localStorage.setItem(CLAVE, espanol ? 'es' : 'en'); } catch (e) {}
    document.dispatchEvent(new Event('idiomacambiado'));
  }

  boton.addEventListener('click', function () {
    aplicar(raiz.lang === 'es' ? 'en' : 'es');
  });

  var guardado = null;
  try { guardado = localStorage.getItem(CLAVE); } catch (e) {}
  if (guardado === 'es') { aplicar('es'); }
})();
