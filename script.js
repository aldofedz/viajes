// ???????????????????????????????????????????
//  VIAJES ANDRADE – Scripts
// ???????????????????????????????????????????

document.addEventListener('DOMContentLoaded', () => {

  // ?? Navbar scroll effect ??????????????????
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ?? Hamburger menu ????????????????????????
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });

  // Close mobile menu on link click
  mobileMenu.querySelectorAll('a').forEach(link =>
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
    })
  );

  // ?? Hero slideshow ????????????????????????
  const slides    = Array.from(document.querySelectorAll('.hero-slide'));
  const dots      = Array.from(document.querySelectorAll('.dot'));
  let current     = 0;
  let slideTimer;

  const goTo = (index) => {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  };

  const nextSlide = () => goTo(current + 1);

  const startTimer = () => {
    clearInterval(slideTimer);
    slideTimer = setInterval(nextSlide, 5500);
  };

  dots.forEach(dot =>
    dot.addEventListener('click', () => {
      goTo(parseInt(dot.dataset.index, 10));
      startTimer();
    })
  );

  startTimer();

  // ?? Search & gallery filter ???????????????
  const searchInput   = document.getElementById('searchInput');
  const searchBtn     = document.getElementById('searchBtn');
  const tags          = document.querySelectorAll('.search-tags .tag');
  const fotoCards     = document.querySelectorAll('.foto-card');
  const noResults     = document.getElementById('noResults');
  const galeriaDesc   = document.getElementById('galeria-desc');
  const destinoCards  = document.querySelectorAll('.destino-card');

  // keyword ? category map for text-based search
  const keywordMap = {
    cancun:     ['cancún','cancun','caribe','playa','hotel','resort','mar'],
    pueblos:    ['pueblos','mágicos','magicos','taxco','tepoztlan','tepoztlán','colonial','valle'],
    guanajuato: ['guanajuato','callejón','callejo','teatro','juarez','juárez','patrimonio'],
    europa:     ['europa','paris','parís','roma','barcelona','amsterdam','santorini','grecia','italia','francia','españa'],
    colombia:   ['colombia','colombiano','cartagena','medellin','medellín','bogota','bogotá','cafetero','tayrona','cali'],
    peru:       ['peru','perú','peruano','machu','picchu','cusco','cuzco','lima','titicaca','nazca','inca','andino'],
    brasil:     ['brasil','brazil','brasileño','rio','janeiro','florianopolis','florianópolis','amazonia','amazónica','iguazu','iguazú','bahia','bahía','sao paulo','são paulo']
  };

  const resolveCategory = (query) => {
    const q = query.toLowerCase().trim();
    if (!q) return 'all';
    for (const [cat, words] of Object.entries(keywordMap)) {
      if (words.some(w => q.includes(w) || w.includes(q))) return cat;
    }
    return 'none'; // no match
  };

  const filterGallery = (category, label) => {
    let visible = 0;

    fotoCards.forEach(card => {
      const match = category === 'all' || card.dataset.category === category;
      card.classList.toggle('hidden', !match);
      if (match) visible++;
    });

    destinoCards.forEach(card => {
      const match = category === 'all' || card.dataset.dest === category;
      card.style.display = match ? '' : 'none';
    });

    if (label) {
      galeriaDesc.textContent = category === 'all'
        ? 'Mostrando todos los destinos'
        : `Mostrando resultados para: ${label}`;
    }

    noResults.style.display = visible === 0 ? 'block' : 'none';

    // Scroll to gallery
    document.getElementById('galeria').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Tag buttons
  tags.forEach(tag => {
    tag.addEventListener('click', () => {
      tags.forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
      searchInput.value = '';
      filterGallery(tag.dataset.filter, tag.textContent);
    });
  });

  // Search button
  const runSearch = () => {
    const query    = searchInput.value.trim();
    const category = resolveCategory(query);

    tags.forEach(t => {
      t.classList.toggle('active', t.dataset.filter === category || (!query && t.dataset.filter === 'all'));
    });

    if (category === 'none') {
      // hide everything and show no-results
      fotoCards.forEach(c => c.classList.add('hidden'));
      destinoCards.forEach(c => c.style.display = 'none');
      noResults.style.display = 'block';
      galeriaDesc.textContent = `Sin resultados para "${query}"`;
      document.getElementById('galeria').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      filterGallery(category, query || 'Todos');
    }
  };

  searchBtn.addEventListener('click', runSearch);
  searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') runSearch(); });

  // Gallery links from destino cards
  document.querySelectorAll('.btn-ver[data-filter]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const cat = btn.dataset.filter;
      tags.forEach(t => t.classList.toggle('active', t.dataset.filter === cat));
      filterGallery(cat, cat.charAt(0).toUpperCase() + cat.slice(1));
    });
  });

  // Footer gallery links
  document.querySelectorAll('.footer-links a[data-filter]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const cat = link.dataset.filter;
      tags.forEach(t => t.classList.toggle('active', t.dataset.filter === cat));
      filterGallery(cat, cat.charAt(0).toUpperCase() + cat.slice(1));
    });
  });

  // ?? Lightbox ??????????????????????????????
  const lightbox        = document.getElementById('lightbox');
  const lightboxImg     = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxPrev    = document.getElementById('lightboxPrev');
  const lightboxNext    = document.getElementById('lightboxNext');

  let activeCards  = [];
  let lightboxIdx  = 0;

  const getVisible = () => Array.from(fotoCards).filter(c => !c.classList.contains('hidden'));

  const openLightbox = (index) => {
    activeCards = getVisible();
    lightboxIdx = index;
    showLightboxImg();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  const showLightboxImg = () => {
    const card = activeCards[lightboxIdx];
    const img  = card.querySelector('img');
    lightboxImg.src     = img.src.replace('w=600', 'w=1200');
    lightboxImg.alt     = img.alt;
    lightboxCaption.textContent = card.querySelector('.foto-overlay span').textContent;
  };

  fotoCards.forEach(card => {
    card.addEventListener('click', () => {
      const visible = getVisible();
      const idx     = visible.indexOf(card);
      if (idx !== -1) openLightbox(idx);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  lightboxPrev.addEventListener('click', () => {
    lightboxIdx = (lightboxIdx - 1 + activeCards.length) % activeCards.length;
    showLightboxImg();
  });
  lightboxNext.addEventListener('click', () => {
    lightboxIdx = (lightboxIdx + 1) % activeCards.length;
    showLightboxImg();
  });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  { lightboxIdx = (lightboxIdx - 1 + activeCards.length) % activeCards.length; showLightboxImg(); }
    if (e.key === 'ArrowRight') { lightboxIdx = (lightboxIdx + 1) % activeCards.length; showLightboxImg(); }
  });

  // ?? Contact form ??????????????????????????
  const form        = document.getElementById('contactoForm');
  const formSuccess = document.getElementById('formSuccess');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Enviando…';
    btn.disabled = true;

    setTimeout(() => {
      formSuccess.style.display = 'block';
      form.reset();
      btn.textContent = 'Enviar Mensaje ?';
      btn.disabled = false;
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1200);
  });

  // ?? Flip Cards ????????????????????????????????????
  document.querySelectorAll('.btn-mas-info').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.destino-card').classList.add('flipped');
    });
  });
  document.querySelectorAll('.btn-volver').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.destino-card').classList.remove('flipped');
    });
  });

  // ?? Scroll reveal ?????????????????????????
  const revealEls = document.querySelectorAll(
    '.destino-card, .foto-card, .testi-card, .nosotros-inner, .contacto-inner, .section-header'
  );
  revealEls.forEach(el => el.classList.add('reveal'));

  const io = new IntersectionObserver(
    (entries) => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    }),
    { threshold: 0.12 }
  );
  revealEls.forEach(el => io.observe(el));

});

