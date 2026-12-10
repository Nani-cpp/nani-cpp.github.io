(function () {
  var rejilla = document.querySelector('.contacto__rejilla');
  var boton = document.getElementById('contacto-desplegar');
  var formulario = document.getElementById('formulario-contacto');
  if (!rejilla || !boton || !formulario) return;

  rejilla.classList.add('contacto--plegable');

  function fijarEstado(abierto) {
    rejilla.classList.toggle('contacto--abierto', abierto);
    boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  }

  fijarEstado(false);

  var estado = document.getElementById('contacto-estado');
  var enviar = formulario.querySelector('button[type="submit"]');
  var CORREO = (formulario.getAttribute('action').match(/formsubmit\.co\/([^\/?#]+)/) || [])[1];
  var TEXTOS = {
    es: {
      enviando: 'Enviando…',
      ok: '¡Mensaje enviado! Te responderé lo antes posible.',
      error: 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme a '
    },
    en: {
      enviando: 'Sending…',
      ok: 'Message sent! I will get back to you as soon as possible.',
      error: 'The message could not be sent. Please try again or email me at '
    }
  };
  var ultimo = null;

  var ERRORES = {
    es: {
      name: 'Escribe tu nombre.',
      email: 'Escribe tu correo electrónico.',
      correoMal: 'Escribe un correo válido, por ejemplo nombre@ejemplo.com.',
      message: 'Escribe un mensaje.'
    },
    en: {
      name: 'Please enter your name.',
      email: 'Please enter your email address.',
      correoMal: 'Please enter a valid email address, like name@example.com.',
      message: 'Please write a message.'
    }
  };

  function idioma() {
    return (document.documentElement.lang || 'en').slice(0, 2) === 'es' ? 'es' : 'en';
  }

  formulario.setAttribute('novalidate', '');
  var campos = Array.prototype.slice.call(formulario.querySelectorAll('.formulario-contacto__entrada[required]'))
    .map(function (entrada) {
      var aviso = document.createElement('p');
      aviso.className = 'formulario-contacto__error';
      aviso.id = entrada.id + '-error';
      aviso.hidden = true;
      entrada.parentNode.appendChild(aviso);
      return { entrada: entrada, aviso: aviso, clave: null };
    });

  function problema(entrada) {
    if (!entrada.value.trim()) return entrada.name;
    if (entrada.type === 'email' && entrada.validity.typeMismatch) return 'correoMal';
    return null;
  }

  function pintar(c) {
    if (c.clave) {
      c.aviso.textContent = ERRORES[idioma()][c.clave];
      c.aviso.hidden = false;
      c.entrada.setAttribute('aria-invalid', 'true');
      c.entrada.setAttribute('aria-describedby', c.aviso.id);
    } else {
      c.aviso.hidden = true;
      c.entrada.removeAttribute('aria-invalid');
      c.entrada.removeAttribute('aria-describedby');
    }
  }

  function comprobar(c) {
    c.clave = problema(c.entrada);
    pintar(c);
    return !c.clave;
  }

  campos.forEach(function (c) {
    c.entrada.addEventListener('input', function () {
      if (c.clave) comprobar(c);
    });
    c.entrada.addEventListener('blur', function () {
      if (c.clave || (c.entrada.type === 'email' && c.entrada.value.trim())) comprobar(c);
    });
  });

  document.addEventListener('idiomacambiado', function () { campos.forEach(pintar); });

  function mostrar(clave, tipo) {
    ultimo = clave;
    estado.hidden = false;
    estado.setAttribute('data-tipo', tipo);
    estado.textContent = TEXTOS[idioma()][clave] + (clave === 'error' ? CORREO : '');
  }

  document.addEventListener('idiomacambiado', function () {
    if (ultimo && !estado.hidden) mostrar(ultimo, estado.getAttribute('data-tipo'));
  });

  formulario.addEventListener('submit', function (e) {
    var malos = campos.filter(function (c) { return !comprobar(c); });
    if (malos.length) {
      e.preventDefault();
      malos[0].entrada.focus();
      return;
    }
    if (!window.fetch || !CORREO) return;
    e.preventDefault();
    if (enviar.disabled) return;

    enviar.disabled = true;
    formulario.setAttribute('aria-busy', 'true');
    mostrar('enviando', 'info');

    fetch('https://formsubmit.co/ajax/' + CORREO, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(formulario)
    })
      .then(function (r) {
        return r.json().then(function (d) { return { ok: r.ok, datos: d }; });
      })
      .then(function (res) {
        if (!res.ok || String(res.datos.success) !== 'true') throw new Error('envio');
        formulario.reset();
        mostrar('ok', 'ok');
      })
      .catch(function () {
        mostrar('error', 'error');
      })
      .then(function () {
        enviar.disabled = false;
        formulario.removeAttribute('aria-busy');
      });
  });

  boton.addEventListener('click', function () {
    var abrir = boton.getAttribute('aria-expanded') !== 'true';
    fijarEstado(abrir);
    if (abrir) {
      var campo = formulario.querySelector('input, textarea');
      formulario.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      if (campo) campo.focus({ preventScroll: true });
    }
  });
})();
