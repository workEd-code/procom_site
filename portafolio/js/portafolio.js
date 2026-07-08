// portafolio.js
const CONFIG_URL = './js/config-portafolio.json';

// Categorías disponibles (clave, etiqueta, icono Bootstrap)
const CATEGORIAS = [
  { clave: 'Mantenimiento', etiqueta: 'Mantenimiento', icono: 'bi bi-tools' },
  { clave: 'Desarrollo', etiqueta: 'Desarrollo', icono: 'bi bi-code-slash' },
  { clave: 'Nube', etiqueta: 'Nube', icono: 'bi bi-cloud-arrow-up-fill' },
  { clave: 'Redes', etiqueta: 'Redes', icono: 'bi bi-hdd-network' }
];

async function cargarConfig() {
  const res = await fetch(CONFIG_URL);
  if (!res.ok) throw new Error('No se pudo cargar config-portafolio.json');
  return await res.json();
}

// ---------- Header ----------
function crearHeader(props) {
  return `
    <header class="header-portafolio">
      <h1>${props.titulo}</h1>
      <p>${props.descripcion}</p>
    </header>
  `;
}

// ---------- Barra de filtro de categorías ----------
function crearFiltroCategorias(categoriaActiva, onCambiarCategoria) {
  const contenedor = document.createElement('div');
  contenedor.className = 'filtro-categorias';
  
  // Botón "Mostrar todo"
  const btnTodos = document.createElement('button');
  btnTodos.className = 'filtro-cat';
  btnTodos.innerHTML = '<i class="bi bi-grid-fill"></i> Mostrar todo';
  btnTodos.dataset.categoria = 'todos';
  if (!categoriaActiva) btnTodos.classList.add('activo');
  btnTodos.addEventListener('click', () => onCambiarCategoria(null));
  contenedor.appendChild(btnTodos);
  
  // Separador inicial
  const sepInicial = document.createElement('span');
  sepInicial.className = 'filtro-separador';
  sepInicial.textContent = '/';
  contenedor.appendChild(sepInicial);
  
  // Categorías individuales
  CATEGORIAS.forEach((cat, index) => {
    const btn = document.createElement('button');
    btn.className = 'filtro-cat';
    btn.innerHTML = `<i class="${cat.icono}"></i> ${cat.etiqueta}`;
    btn.dataset.categoria = cat.clave;
    if (cat.clave === categoriaActiva) btn.classList.add('activo');
    
    btn.addEventListener('click', () => {
      const nuevaCat = cat.clave === categoriaActiva ? null : cat.clave;
      onCambiarCategoria(nuevaCat);
    });
    
    contenedor.appendChild(btn);
    
    if (index < CATEGORIAS.length - 1) {
      const separador = document.createElement('span');
      separador.className = 'filtro-separador';
      separador.textContent = '/';
      contenedor.appendChild(separador);
    }
  });
  
  return contenedor;
}

// ---------- Proyectos (grid filtrable) ----------
let modalActual = null;
let gridProyectos = null;       // referencia al grid para actualizar
let proyectosData = [];         // todos los proyectos cargados

function crearProyectos(proyectos) {
  const grid = document.createElement('div');
  grid.className = 'proyectos-grid';
  gridProyectos = grid;

  proyectos.forEach((proy, index) => {
    const card = crearTarjetaProyecto(proy, index);
    grid.appendChild(card);
  });

  return grid;
}

function crearTarjetaProyecto(proy, index) {
  const card = document.createElement('div');
  card.className = 'proyecto-card';
  card.dataset.index = index;

  let mediaHTML = '';
  if (proy.video) {
    mediaHTML = `<video src="${proy.video}" class="proyecto-media" muted loop playsinline></video>`;
  } else if (proy.galeria && proy.galeria.length > 0) {
    mediaHTML = `<img src="${proy.galeria[0]}" alt="${proy.titulo}" class="proyecto-media">`;
  } else {
    mediaHTML = `<img src="${proy.imagen}" alt="${proy.titulo}" class="proyecto-media">`;
  }

  card.innerHTML = `
    ${mediaHTML}
    <div class="proyecto-overlay">
      <h3>${proy.titulo}</h3>
      <span class="cliente">${proy.cliente}</span>
    </div>
  `;

  card.addEventListener('click', (e) => {
    if (window.innerWidth >= 769) {
      abrirModal(proy);
    } else {
      const overlay = card.querySelector('.proyecto-overlay');
      if (overlay.dataset.expandido === 'true') {
        overlay.innerHTML = `<h3>${proy.titulo}</h3><span class="cliente">${proy.cliente}</span>`;
        overlay.dataset.expandido = 'false';
      } else {
        overlay.innerHTML = `
          <h3>${proy.titulo}</h3>
          <span class="cliente">${proy.cliente}</span>
          <p style="margin-top:0.5rem; font-size:0.9rem;">${proy.descripcion}</p>
          ${proy.enlace ? `<a href="${proy.enlace}" class="btn-proyecto" style="margin-top:0.5rem; display:inline-block; background:var(--color-acento); color:#fff; padding:0.3rem 1rem; border-radius:20px; text-decoration:none;">Ver más</a>` : ''}
        `;
        overlay.dataset.expandido = 'true';
      }
    }
  });

  return card;
}

// Filtrado y actualización del grid
function filtrarProyectos(categoria) {
  if (!gridProyectos) return;
  
  let filtrados = proyectosData;
  if (categoria) {
    filtrados = proyectosData.filter(p => p.categorias && p.categorias.includes(categoria));
  }
  
  // Limpiar grid y reconstruir
  gridProyectos.innerHTML = '';
  filtrados.forEach((proy, i) => {
    const card = crearTarjetaProyecto(proy, i);
    gridProyectos.appendChild(card);
  });

  // Si es necesario, reinicializar videos en móvil
  if (window.innerWidth < 769) {
    inicializarVideosMovil();
  }
}

// ---------- Modal (desktop) ----------
function abrirModal(proy) {
  if (modalActual) modalActual.remove();
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop activo';

  let mediaHTML = '';
  if (proy.video) {
    mediaHTML = `<video src="${proy.video}" controls autoplay style="max-height:60vh;"></video>`;
  } else if (proy.galeria && proy.galeria.length > 0) {
    const imgs = proy.galeria.map((src, i) => 
      `<img src="${src}" alt="${proy.titulo}" class="galeria-img-modal" style="display:${i===0?'block':'none'}; max-height:60vh; object-fit:contain;">`
    ).join('');
    const dots = proy.galeria.map((_, i) => 
      `<button class="galeria-dot" data-index="${i}">${i+1}</button>`
    ).join('');
    mediaHTML = `
      <div class="galeria-container" style="position:relative;">
        ${imgs}
        <div class="galeria-nav">${dots}</div>
      </div>`;
  } else {
    mediaHTML = `<img src="${proy.imagen}" alt="${proy.titulo}" style="max-height:60vh; object-fit:contain;">`;
  }

  backdrop.innerHTML = `
    <div class="modal-contenido">
      <button class="modal-cerrar">&times;</button>
      <div class="modal-media">${mediaHTML}</div>
      <div class="modal-info">
        <span class="cliente">${proy.cliente}</span>
        <h2>${proy.titulo}</h2>
        <p>${proy.descripcion}</p>
        ${proy.enlace ? `<a href="${proy.enlace}" class="btn-proyecto" style="display:inline-block; margin-top:1rem; background:var(--color-acento); color:#fff; padding:0.5rem 1.5rem; border-radius:20px; text-decoration:none;">Ver más</a>` : ''}
      </div>
    </div>
  `;

  backdrop.querySelector('.modal-cerrar').addEventListener('click', () => {
    backdrop.classList.remove('activo');
    setTimeout(() => backdrop.remove(), 300);
  });
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      backdrop.classList.remove('activo');
      setTimeout(() => backdrop.remove(), 300);
    }
  });

  const galeriaContainer = backdrop.querySelector('.galeria-container');
  if (galeriaContainer) {
    const imgs = galeriaContainer.querySelectorAll('.galeria-img-modal');
    const dots = galeriaContainer.querySelectorAll('.galeria-dot');
    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        const index = parseInt(dot.dataset.index, 10);
        imgs.forEach(img => img.style.display = 'none');
        imgs[index].style.display = 'block';
      });
    });
  }

  document.body.appendChild(backdrop);
  modalActual = backdrop;
}

// ---------- CTA ----------
function crearCta(cta) {
  const section = document.createElement('section');
  section.className = 'seccion tipo-cta';
  section.innerHTML = `
    <div class="cta-contenido" style="background-color: var(--color-primario);">
      <h2>${cta.titulo}</h2>
      <p>${cta.texto}</p>
      <a href="${cta.enlace}" class="boton-primario">${cta.botonTexto}</a>
    </div>
  `;
  return section;
}

// ---------- Videos en móvil ----------
function inicializarVideosMovil() {
  if (window.innerWidth >= 769) return;
  const videos = document.querySelectorAll('.proyecto-card video');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const video = entry.target;
      if (entry.isIntersecting) video.play();
      else video.pause();
    });
  }, { threshold: 0.6 });
  videos.forEach(video => observer.observe(video));
  videos.forEach(video => {
    video.addEventListener('click', (e) => {
      e.stopPropagation();
      video.paused ? video.play() : video.pause();
    });
  });
}

// ---------- Construcción de la página ----------
async function initPortafolio() {
  try {
    const config = await cargarConfig();
    if (!config.header) {
      document.getElementById('app').innerHTML = '<p>Error: falta la configuración del header.</p>';
      return;
    }

    const app = document.getElementById('app');
    if (!app) return;

    // Header
    app.insertAdjacentHTML('beforeend', crearHeader(config.header));

    // Leer categoría de la URL (parámetro ?categoria=...)
    const params = new URLSearchParams(window.location.search);
    let categoriaInicial = params.get('categoria') || null;
    // Validar que sea una categoría válida
    if (categoriaInicial && !CATEGORIAS.some(c => c.clave === categoriaInicial)) {
      categoriaInicial = null;
    }

    proyectosData = config.proyectos || [];

    // Crear y añadir filtro
    const filtroBar = crearFiltroCategorias(categoriaInicial, (nuevaCat) => {
      // Actualizar URL sin recargar
      const url = new URL(window.location);
      if (nuevaCat) {
        url.searchParams.set('categoria', nuevaCat);
      } else {
        url.searchParams.delete('categoria');
      }
      window.history.replaceState({}, '', url);
      
      // Actualizar UI del filtro
      document.querySelectorAll('.filtro-cat').forEach(btn => {
        const catClave = CATEGORIAS.find(c => btn.innerHTML.includes(c.etiqueta))?.clave;
        if (catClave === nuevaCat) btn.classList.add('activo');
        else btn.classList.remove('activo');
      });
      
      filtrarProyectos(nuevaCat);
    });
    app.appendChild(filtroBar);

    // Grid inicial
    if (proyectosData.length > 0) {
      const gridContainer = crearProyectos(proyectosData);
      app.appendChild(gridContainer);
      // Si hay filtro inicial, aplicarlo
      if (categoriaInicial) {
        filtrarProyectos(categoriaInicial);
      }
    }

    // CTA
    if (config.cta) {
      app.appendChild(crearCta(config.cta));
    }

    // Widget WhatsApp
    const whatsappData = config.redesSociales?.find(r => r.icono === 'whatsapp');
    if (whatsappData) {
      const telefono = whatsappData.url.replace('https://wa.me/', '');
      const btn = document.createElement('a');
      btn.href = `https://wa.me/${telefono}`;
      btn.target = '_blank';
      btn.rel = 'noopener';
      btn.className = 'whatsapp-flotante';
      btn.innerHTML = '<i class="bi bi-whatsapp"></i>';
      btn.title = 'Chatea con nosotros';
      document.body.appendChild(btn);
    }

    inicializarVideosMovil();

    document.title = config.metadata.title || 'Portafolio';
    const favicon = document.querySelector("link[rel='icon']");
    if (favicon && config.metadata?.favicon) {
      favicon.href = config.metadata.favicon;
    }
  } catch (error) {
    console.error(error);
    document.getElementById('app').innerHTML = '<p>Error al cargar la página.</p>';
  }
}

window.addEventListener('DOMContentLoaded', initPortafolio);

