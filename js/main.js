// main.js
async function cargarConfig() {
  const respuesta = await fetch('./js/config.json');
  if (!respuesta.ok) throw new Error('No se pudo cargar config.json');
  return await respuesta.json();
}

// ---------- Funciones de renderizado (hero, sobre-mi, servicios, clientes, testimonios, proceso, cta, faq, contacto) ----------
function renderizarHero(props) {
  return `
    <div class="hero-contenido" style="background-image: url('${props.imagenFondo}')">
      <div class="hero-texto">
        <h1>${props.titulo}</h1>
        <p>${props.texto}</p>
        <a href="${props.botonPrincipal.enlace}" class="boton-primario">${props.botonPrincipal.texto}</a>
      </div>
    </div>
  `;
}

function renderizarSobreMi(props) {
  const orden = props.alineacionImagen === 'izquierda' ? 'img-izq' : 'img-der';
  return `
    <div class="sobre-mi ${orden}">
      <img src="${props.imagen}" alt="Foto de perfil" class="sobre-mi-imagen">
      <div class="sobre-mi-texto">
        <p>${props.texto}</p>
      </div>
    </div>
  `;
}

function renderizarServicios(props) {
  const tarjetas = props.items.map(item => `
    <div class="tarjeta-servicio">
      <img src="${item.icono}" alt="${item.titulo}" class="servicio-icono">
      <h3>${item.titulo}</h3>
      <p>${item.descripcion}</p>
      <a href="${item.enlace}" class="boton-secundario">Más información</a>
    </div>
  `).join('');
  return `
    <h2 class="titulo-seccion">${props.tituloSeccion}</h2>
    <div class="servicios-grid columnas-${props.columnas || 3}">${tarjetas}</div>
  `;
}

function renderizarClientes(props) {
  const logos = props.items.map(item => `
    <div class="cliente-logo">
      <img src="${item.logo}" alt="${item.nombre}" title="${item.nombre}">
    </div>
  `).join('');
  return `
    <h2 class="titulo-seccion">${props.tituloSeccion}</h2>
    <div class="clientes-grid columnas-${props.columnas || 5}">${logos}</div>
  `;
}

function renderizarTestimonios(props) {
  const citas = props.items.map(item => `
    <div class="testimonio">
      <blockquote>${item.texto}</blockquote>
      <div class="testimonio-autor">
        <img src="${item.foto}" alt="${item.autor}" class="testimonio-foto">
        <div><strong>${item.autor}</strong><span>${item.cargo}</span></div>
      </div>
    </div>
  `).join('');
  return `
    <h2 class="titulo-seccion">${props.tituloSeccion}</h2>
    <div class="testimonios-grid">${citas}</div>
  `;
}

function renderizarProceso(props) {
  const pasos = props.pasos.map(paso => `
    <div class="proceso-paso">
      <div class="proceso-paso-numero">${paso.numero}</div>
      <img src="${paso.icono}" alt="${paso.titulo}" class="proceso-paso-icono">
      <h3>${paso.titulo}</h3>
      <p>${paso.descripcion}</p>
    </div>
  `).join('');
  return `
    <h2 class="titulo-seccion">${props.tituloSeccion}</h2>
    <p class="seccion-subtitulo">${props.subtitulo || ''}</p>
    <div class="proceso-grid">${pasos}</div>
  `;
}

function renderizarCta(props) {
  const estiloFondo = props.fondoColor ? `style="background-color: ${props.fondoColor};"` : '';
  return `
    <div class="cta-contenido" ${estiloFondo}>
      <h2>${props.titulo}</h2>
      <p>${props.texto}</p>
      <a href="${props.boton.enlace}" class="boton-primario">${props.boton.texto}</a>
    </div>
  `;
}

function renderizarFaq(props) {
  const preguntas = props.preguntas.map((item, index) => `
    <div class="faq-item">
      <button class="faq-pregunta" aria-expanded="false" data-index="${index}">
        <span>${item.pregunta}</span><span class="faq-icono">+</span>
      </button>
      <div class="faq-respuesta" id="faq-respuesta-${index}"><p>${item.respuesta}</p></div>
    </div>
  `).join('');
  return `
    <h2 class="titulo-seccion">${props.tituloSeccion}</h2>
    <div class="faq-contenedor">${preguntas}</div>
  `;
}

function renderizarContacto(props) {
  const camposHTML = props.formulario.campos.map(campo => {
    if (campo.tipo === 'textarea') {
      return `<textarea name="${campo.nombre}" placeholder="${campo.placeholder}" rows="4" ${campo.requerido ? 'required' : ''}></textarea>`;
    }
    return `<input type="${campo.tipo}" name="${campo.nombre}" placeholder="${campo.placeholder}" ${campo.requerido ? 'required' : ''}>`;
  }).join('');
  const info = props.informacion;
  const mapaHTML = info.mapa ? `
    <div class="contacto-mapa">
      <iframe
        src="${info.mapa}"
        width="100%"
        height="250"
        style="border:0; border-radius: var(--border-radius);"
        allowfullscreen=""
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade">
      </iframe>
    </div>
  ` : '';

  return `
    <div class="contacto-contenedor">
      <div class="contacto-formulario">
        <h2>Envíame un mensaje</h2>
        <form action="#" method="POST">
          ${camposHTML}
          <button type="submit" class="boton-primario">${props.formulario.botonTexto}</button>
        </form>
      </div>
      <div class="contacto-info">
        <h3>Información de contacto</h3>
        <p><i class="bi bi-telephone-fill"></i> ${info.telefono}</p>
        <p><i class="bi bi-envelope-fill"></i> ${info.email}</p>
        <p><i class="bi bi-geo-alt-fill"></i> ${info.direccion}</p>
        <p><i class="bi bi-clock-fill"></i> ${info.horario}</p>
        ${mapaHTML}
      </div>
    </div>
  `;
}

// ---------- Menú lateral (off‑canvas en móvil, minimizable en escritorio) ----------
function crearMenuLateral(config) {
  const menu = document.getElementById('menu-lateral');
  const toggleBtn = document.getElementById('toggle-menu');
  if (!menu || !toggleBtn) return;

  // --- Construir enlaces de secciones (filtrando mostrarEnMenu) ---
  const itemsMenu = config.secciones
    .filter(s => s.visible && s.mostrarEnMenu !== false)
    .sort((a, b) => a.orden - b.orden)
    .map(s => {
      const texto = s.aparicion || s.id.charAt(0).toUpperCase() + s.id.slice(1).replace(/-/g, ' ');
      let iconoHTML = '';
      const icono = s.menuIcono || (s.propiedades && s.propiedades.menuIcono);
      if (icono) {
        iconoHTML = icono.trim().startsWith('bi ')
          ? `<i class="${icono}"></i>`
          : `<img src="${icono}" alt="" class="menu-icono-img">`;
      }
      return { texto, enlace: `#${s.id}`, iconoHTML };
    });

    // Enlace fijo al portafolio si está activo
  if (config.sitio.portafolioActivo) {
    itemsMenu.push({
      texto: 'Portafolio',
      enlace: 'portafolio/',   // relativo al index.html
      iconoHTML: '<i class="bi bi-folder-fill"></i>'
    });
  }

  const nav = document.createElement('nav');
  nav.innerHTML = `
    <ul>
      ${itemsMenu.map(item => `
        <li>
          <a href="${item.enlace}" title="${item.texto}">
            ${item.iconoHTML} <span class="menu-texto">${item.texto}</span>
          </a>
        </li>
      `).join('')}
    </ul>
  `;

  // --- Bloque de contacto (email y redes en una línea, solo iconos) ---
  const sitio = config.sitio;
  const redes = config.redesSociales || [];
  const contactoHTML = `
    <div class="menu-contacto">
      <h3>Contacto</h3>
      <p><a href="tel:${sitio.telefono.replace(/\s/g, '')}" title="Llamar"><i class="bi bi-telephone-fill"></i> <span class="menu-texto">${sitio.telefono}</span></a></p>
      <div class="menu-redes-linea">
        <a href="mailto:${sitio.email}" class="icono-solo" title="Correo"><i class="bi bi-envelope-fill"></i></a>
        ${redes.map(r => `
          <a href="${r.url}" target="_blank" rel="noopener" title="${r.nombre}" class="icono-solo">
            <i class="bi bi-${r.icono || 'link-45deg'}"></i>
          </a>
        `).join('')}
      </div>
      <p><i class="bi bi-geo-alt-fill"></i> <span class="menu-texto">${sitio.ubicacion || ''}</span></p>
    </div>
  `;

  menu.appendChild(nav);
  menu.insertAdjacentHTML('beforeend', contactoHTML);

  // --- Función para posicionar el botón dinámicamente ---
  function actualizarPosicionBoton() {
    const esMovil = window.innerWidth < 769;
    if (esMovil) {
      toggleBtn.style.left = '1rem';
      toggleBtn.style.right = 'auto';
    } else {
      const menuWidth = menu.classList.contains('menu-minimizado') ? 70 : 260;
      toggleBtn.style.left = `${menuWidth}px`;
      toggleBtn.style.right = 'auto';
    }
  }

  // Ícono fijo: siempre hamburguesa
  toggleBtn.innerHTML = '<i class="bi bi-list"></i>';

  // --- Evento click del botón ---
  toggleBtn.addEventListener('click', () => {
    const esMovil = window.innerWidth < 769;
    if (esMovil) {
      // Móvil: alternar menú abierto (off‑canvas)
      menu.classList.toggle('menu-abierto');
      menu.classList.remove('menu-minimizado');
      const overlay = document.getElementById('menu-overlay');
      if (overlay) overlay.classList.toggle('visible', menu.classList.contains('menu-abierto'));
    } else {
      // Escritorio: alternar minimizado
      menu.classList.toggle('menu-minimizado');
      menu.classList.remove('menu-abierto');
      const overlay = document.getElementById('menu-overlay');
      if (overlay) overlay.classList.remove('visible');
    }
    actualizarPosicionBoton();
  });

  // --- Navegación suave y cierre del menú (móvil) al hacer clic en un enlace ---
  menu.querySelectorAll('a[href^="#"]').forEach(enlace => {
    enlace.addEventListener('click', function(e) {
      e.preventDefault();
      const id = this.getAttribute('href').substring(1);
      const destino = document.getElementById(id);
      if (destino) {
        destino.scrollIntoView({ behavior: 'smooth' });
        // Solo en móvil cerramos el off‑canvas
        if (window.innerWidth < 769) {
          menu.classList.remove('menu-abierto');
          document.getElementById('menu-overlay').classList.remove('visible');
          actualizarPosicionBoton();
        }
      }
    });
  });

  // --- Cerrar menú al hacer clic en el overlay (solo móvil) ---
  document.getElementById('menu-overlay').addEventListener('click', () => {
    if (window.innerWidth < 769) {
      menu.classList.remove('menu-abierto');
      document.getElementById('menu-overlay').classList.remove('visible');
      actualizarPosicionBoton();
    }
  });

  // --- Reajustar al cambiar el tamaño de la ventana ---
  window.addEventListener('resize', () => {
    const esMovil = window.innerWidth < 769;
    if (esMovil) {
      menu.classList.remove('menu-minimizado');
      if (!menu.classList.contains('menu-abierto')) {
        document.getElementById('menu-overlay').classList.remove('visible');
      }
    } else {
      menu.classList.remove('menu-abierto');
      document.getElementById('menu-overlay').classList.remove('visible');
    }
    actualizarPosicionBoton();
  });

  // --- Estado inicial ---
 // Estado inicial: en escritorio minimizado, en móvil oculto (pero listo para abrir)
  if (window.innerWidth >= 769) {
    menu.classList.add('menu-minimizado');   // ← ahora inicia minimizado
    menu.classList.remove('menu-abierto');
  } else {
    menu.classList.remove('menu-minimizado');
    menu.classList.remove('menu-abierto');
  }
  actualizarPosicionBoton();
}


// ---------- FAQ interactivo ----------
function inicializarFaq() {
  document.querySelectorAll('.faq-pregunta').forEach(boton => {
    boton.addEventListener('click', function() {
      const index = this.dataset.index;
      const respuesta = document.getElementById(`faq-respuesta-${index}`);
      const estaAbierto = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', !estaAbierto);
      respuesta.classList.toggle('faq-respuesta--abierta');
      this.querySelector('.faq-icono').textContent = estaAbierto ? '+' : '−';
    });
  });
}

// ---------- Construcción de la página ----------
function construirPagina(config) {
  const app = document.getElementById('app');
  if (!app) return;

  // Overlay (ya existe en HTML, solo nos aseguramos de que esté)
  const overlay = document.getElementById('menu-overlay');

  // Renderizar secciones
  const seccionesOrdenadas = config.secciones
    .filter(s => s.visible)
    .sort((a, b) => a.orden - b.orden);

  seccionesOrdenadas.forEach(seccion => {
    const elemento = document.createElement(seccion.etiquetaHtml);
    elemento.id = seccion.id;
    elemento.classList.add('seccion', `tipo-${seccion.tipo}`);

    switch (seccion.tipo) {
      case 'hero': elemento.innerHTML = renderizarHero(seccion.propiedades); break;
      case 'sobre-mi': elemento.innerHTML = renderizarSobreMi(seccion.propiedades); break;
      case 'servicios': elemento.innerHTML = renderizarServicios(seccion.propiedades); break;
      case 'clientes': elemento.innerHTML = renderizarClientes(seccion.propiedades); break;
      case 'testimonios': elemento.innerHTML = renderizarTestimonios(seccion.propiedades); break;
      case 'proceso': elemento.innerHTML = renderizarProceso(seccion.propiedades); break;
      case 'cta': elemento.innerHTML = renderizarCta(seccion.propiedades); break;
      case 'faq': elemento.innerHTML = renderizarFaq(seccion.propiedades); break;
      case 'contacto': elemento.innerHTML = renderizarContacto(seccion.propiedades); break;
      default: elemento.innerHTML = `<p>Sección no soportada: ${seccion.tipo}</p>`;
    }
    app.appendChild(elemento);

    // Después del bucle de secciones, antes de crearMenuLateral
    scrollToHash();
    crearWhatsAppFlotante(config);
  });

  crearMenuLateral(config);
  if (document.querySelector('.faq-pregunta')) {
    inicializarFaq();
  }

  // Footer general
  const footer = document.createElement('footer');
  footer.className = 'footer-sitio';
  footer.innerHTML = `
    <div class="footer-contenido">
      <p>&copy; ${new Date().getFullYear()} ${config.sitio.nombre} – ${config.sitio.eslogan}</p>
      <small>${config.sitio.ubicacion}</small>
    </div>
  `;
  app.appendChild(footer);

  document.title = config.metadata.title;
  const favicon = document.querySelector("link[rel='icon']");
  if (favicon && config.metadata.favicon) {
    favicon.href = config.metadata.favicon;
  }
}

// Arranque
window.addEventListener('DOMContentLoaded', async () => {
  try {
    const config = await cargarConfig();
    construirPagina(config);
  } catch (error) {
    console.error(error);
    document.getElementById('app').innerHTML = '<p>Error al cargar la página. Verifique que config.json exista.</p>';
  }
});

// --- Desplazamiento suave a ancla después de cargar ---
function scrollToHash() {
  if (window.location.hash) {
    const id = window.location.hash.substring(1);
    // Esperar un momento a que el DOM esté listo
    setTimeout(() => {
      const elemento = document.getElementById(id);
      if (elemento) {
        elemento.scrollIntoView({ behavior: 'smooth' });
      }
    }, 300);
  }
}

// --- Widget flotante de WhatsApp ---
function crearWhatsAppFlotante(config) {
  // Buscar el número de WhatsApp en redes sociales
  const whatsappRed = config.redesSociales.find(r => r.icono === 'whatsapp');
  if (!whatsappRed) return;

  const telefono = whatsappRed.url.replace('https://wa.me/', '');
  const enlace = document.createElement('a');
  enlace.href = `https://wa.me/${telefono}`;
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  enlace.className = 'whatsapp-flotante';
  enlace.innerHTML = '<i class="bi bi-whatsapp"></i>';
  enlace.title = 'Chatea con nosotros por WhatsApp';
  document.body.appendChild(enlace);
}