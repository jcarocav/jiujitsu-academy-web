// ============================================================
// CONFIGURACIÓN — reemplazar con los datos reales de la academia
// ============================================================
const CONFIG = {
  whatsappNumber: '56984403763', // formato: 56 9 XXXX XXXX sin espacios ni "+"
  whatsappMessage: 'Hola, me gustaría agendar una clase de prueba de Jiu-Jitsu 🥋'
};

// Construye el link de WhatsApp una sola vez y lo aplica a todos los botones
function buildWhatsappLink(customMessage) {
  const message = encodeURIComponent(customMessage || CONFIG.whatsappMessage);
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${message}`;
}

// ============================================================
// FONDO DEL HERO — por ahora una sola imagen estática (no hay
// video todavía). Si más adelante consigues videos del día a día,
// solo agrégalos a este arreglo como { type: 'video', src: '...' }
// y el carrusel se activa solo, sin tocar nada más.
// ============================================================
const HERO_MEDIA = [
  { type: 'image', src: 'assets/hero/portada.jpg', alt: '055 - Academia de Jiu-Jitsu Brasileño' }
];

function initHeroMedia() {
  const container = document.getElementById('hero-media');
  if (!container || HERO_MEDIA.length === 0) return;

  // Un solo elemento: se muestra fijo, sin carrusel ni temporizador.
  if (HERO_MEDIA.length === 1) {
    const item = HERO_MEDIA[0];
    const el = document.createElement(item.type === 'video' ? 'video' : 'img');
    if (item.type === 'video') {
      el.src = item.src;
      el.muted = true;
      el.playsInline = true;
      el.autoplay = true;
      el.loop = true;
    } else {
      el.src = item.src;
      el.alt = item.alt || 'Instalaciones de la academia';
    }
    el.classList.add('active');
    container.appendChild(el);
    return;
  }

  let current = 0;
  let advanceTimer = null;

  const els = HERO_MEDIA.map(item => {
    let el;
    if (item.type === 'video') {
      el = document.createElement('video');
      el.src = item.src;
      el.muted = true;
      el.playsInline = true;
      el.preload = 'auto';
    } else {
      el = document.createElement('img');
      el.src = item.src;
      el.alt = item.alt || 'Instalaciones de la academia';
    }
    container.appendChild(el);
    return el;
  });

  function clearAdvanceTimer() {
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
  }

  function showSlide(index) {
    clearAdvanceTimer();
    els.forEach((el, i) => el.classList.toggle('active', i === index));
    const item = HERO_MEDIA[index];

    if (item.type === 'video') {
      const video = els[index];
      try { video.currentTime = 0; } catch (e) { /* ignora si aún no cargó */ }
      const playPromise = video.play();
      // Si el navegador bloquea el autoplay, o el archivo aún no existe,
      // igual avanzamos al siguiente slide tras un tiempo prudente.
      if (playPromise && playPromise.catch) {
        playPromise.catch(() => { advanceTimer = setTimeout(nextSlide, 4000); });
      }
    } else {
      advanceTimer = setTimeout(nextSlide, item.duration || 6000);
    }
  }

  function nextSlide() {
    current = (current + 1) % HERO_MEDIA.length;
    showSlide(current);
  }

  els.forEach((el, i) => {
    if (HERO_MEDIA[i].type === 'video') {
      el.addEventListener('ended', () => { if (i === current) nextSlide(); });
      el.addEventListener('error', () => { if (i === current) nextSlide(); });
    }
  });

  showSlide(0);
}

document.addEventListener('DOMContentLoaded', () => {

  // Iconos Lucide
  if (window.lucide) lucide.createIcons();

  // Fondo del hero (imagen fija por ahora)
  initHeroMedia();

  // Aplica el link de WhatsApp a todos los botones/links relevantes
  const whatsappTargets = [
    'nav-whatsapp',
    'hero-whatsapp',
    'about-whatsapp',
    'schedule-whatsapp',
    'footer-whatsapp-link',
    'footer-whatsapp-consulta',
    'footer-whatsapp-btn',
    'whatsapp-float'
  ];
  whatsappTargets.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = buildWhatsappLink();
  });

  // Menú móvil
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      mainNav.classList.toggle('open');
    });
    // cierra el menú al tocar un link
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => mainNav.classList.remove('open'));
    });
  }

  // Reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => observer.observe(el));

});
