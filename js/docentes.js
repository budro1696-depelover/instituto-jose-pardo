/* Plana Docente - interactividad. Cargar al final del <body>. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const colores = {
    dsi: '#2563EB', mecatronica: '#C2410C', electronica: '#7C3AED',
    metalurgia: '#A16207', construccion: '#047857',
    mecanica: '#475569', electricidad: '#B91C1C'
  };

  const grupos = $$('.grupo-carrera');
  const tarjetas = $$('.docente-card');
  const filtros = $$('.filtro');
  const barra = $('.filtros-carreras');
  const buscador = $('#buscarDocente');
  const resultado = $('#resultadoBusqueda');
  let filtroActual = 'todos';

  /* Deja la barra de filtros debajo del encabezado, si este es fijo */
  const ubicarBarra = () => {
    const cab = $('.header');
    const fija = cab && ['fixed', 'sticky'].includes(getComputedStyle(cab).position);
    barra.style.top = (fija ? cab.offsetHeight : 0) + 'px';
  };
  ubicarBarra();
  addEventListener('resize', ubicarBarra);

  grupos.forEach(g => g.style.setProperty('--acento', colores[g.dataset.carrera]));

  filtros.forEach(f => {
    const clave = f.dataset.filtro;
    const total = clave === 'todos'
      ? tarjetas.length
      : $$(`.grupo-carrera[data-carrera="${clave}"] .docente-card`).length;
    const contador = document.createElement('b');
    contador.textContent = total;
    f.append(contador);
    if (colores[clave]) f.style.setProperty('--acento', colores[clave]);
  });

  /* Búsqueda sin tildes; conserva la misma cantidad de letras para resaltar */
  const simple = t => [...t.normalize('NFC')]
    .map(c => c.normalize('NFD')[0]).join('').toLowerCase();

  const resaltar = (h4, texto) => {
    const original = h4.dataset.original;
    const i = texto ? simple(original).indexOf(texto) : -1;
    if (i < 0) { h4.textContent = original; return; }
    const marca = document.createElement('mark');
    marca.textContent = original.slice(i, i + texto.length);
    h4.replaceChildren(original.slice(0, i), marca, original.slice(i + texto.length));
  };

  tarjetas.forEach(t => {
    const h4 = $('h4', t);
    h4.dataset.original = h4.textContent.trim().normalize('NFC');
  });

  const filtrar = () => {
    const texto = simple(buscador.value.trim());
    let visibles = 0;
    grupos.forEach(g => {
      const delFiltro = filtroActual === 'todos' || g.dataset.carrera === filtroActual;
      let enGrupo = 0;
      $$('.docente-card', g).forEach(t => {
        const h4 = $('h4', t);
        const ver = delFiltro && simple(h4.dataset.original).includes(texto);
        t.hidden = !ver;
        resaltar(h4, texto);
        t.classList.remove('entra');
        if (ver) {
          void t.offsetWidth; // reinicia la animación
          t.classList.add('entra');
          enGrupo++;
        }
      });
      g.hidden = enGrupo === 0;
      visibles += enGrupo;
    });
    $('#sinResultados').hidden = visibles > 0;
    resultado.textContent = `Mostrando ${visibles} de ${tarjetas.length} docentes.`;
  };

  filtros.forEach(f => f.addEventListener('click', () => {
    filtros.forEach(x => x.classList.toggle('activo', x === f));
    filtroActual = f.dataset.filtro;
    filtrar();
    f.scrollIntoView({ block: 'nearest', inline: 'center' });
  }));

  buscador.addEventListener('input', filtrar);
  $('#limpiarBusqueda').addEventListener('click', () => {
    buscador.value = '';
    filtrar();
    buscador.focus();
  });

  /* Ventana de hoja de vida */
  const modal = $('#modalHojaVida');
  const foto = document.createElement('img');
  foto.className = 'modal-foto';
  $('.modal-contenido').prepend(foto);

  const nav = document.createElement('div');
  nav.className = 'modal-nav';
  nav.innerHTML = '<button type="button">‹ Anterior</button><button type="button">Siguiente ›</button>';
  $('.modal-contenido').append(nav);

  let actual;
  const mostrar = tarjeta => {
    actual = tarjeta;
    const boton = $('.btn-hoja-vida', tarjeta);
    const nombre = $('h4', tarjeta).dataset.original;
    foto.src = $('img', tarjeta).src;
    foto.alt = nombre;
    modal.style.setProperty('--acento', colores[tarjeta.closest('.grupo-carrera').dataset.carrera]);
    $('#modalNombre').textContent = nombre;
    $('#modalCarrera').textContent = boton.dataset.carrera;
    $('.modal-datos p').lastChild.textContent = ' ' + $('.docente-info p', tarjeta).textContent.trim();
    $('#enlaceCV').href = boton.dataset.cv;
    if (!modal.open) modal.showModal();
  };

  const mover = paso => {
    const lista = tarjetas.filter(t => !t.hidden);
    const i = (lista.indexOf(actual) + paso + lista.length) % lista.length;
    mostrar(lista[i]);
  };

  tarjetas.forEach(t => t.addEventListener('click', () => mostrar(t)));
  const [anterior, siguiente] = $$('button', nav);
  anterior.addEventListener('click', () => mover(-1));
  siguiente.addEventListener('click', () => mover(1));
  modal.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') mover(-1);
    if (e.key === 'ArrowRight') mover(1);
  });
  $('#cerrarModal').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  /* Volver arriba */
  const arriba = $('#volverArriba');
  addEventListener('scroll', () => arriba.classList.toggle('visible', scrollY > 400), { passive: true });
  arriba.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
})();
