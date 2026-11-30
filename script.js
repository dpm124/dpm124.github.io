document.addEventListener('DOMContentLoaded', () => {


  // ========================================
  // 0.1 READING PROGRESS BAR
  // ========================================
  const progressBar = document.getElementById('reading-progress-bar');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
      progressBar.style.width = scrolled + '%';
    }, { passive: true });
  }

  // ========================================
  // 1. MOBILE NAV TOGGLE
  // ========================================
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      navMenu.classList.toggle('open');
    });

    // Close mobile nav on link click
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('open');
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('open');
        navToggle.focus();
      }
    });
  }

  // ========================================
  // 2. SIDEBAR NAV — Active section tracking
  // ========================================
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  const sections = [];

  sidebarLinks.forEach(link => {
    const id = link.getAttribute('data-section');
    const el = document.getElementById(id);
    if (el) sections.push({ id, el, link });
  });

  function updateSidebar() {
    const scrollY = window.scrollY + 120;

    let current = sections[0];
    for (const sec of sections) {
      if (sec.el.offsetTop <= scrollY) current = sec;
    }

    sidebarLinks.forEach(l => l.classList.remove('active'));
    if (current) current.link.classList.add('active');
  }

  if (sections.length > 0) {
    window.addEventListener('scroll', updateSidebar, { passive: true });
    updateSidebar();
  }

  // ========================================
  // 3. BACK TO TOP BUTTON
  // ========================================
  const btt = document.getElementById('back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });

    btt.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ========================================
  // 4. SCROLL-TRIGGERED REVEAL
  // ========================================
  const revealTargets = document.querySelectorAll(
    '.map-card, .story, .project-card, .award-item, .fintech-demo, .hw-demo, .pattern-section, .contact-section'
  );

  // Only animate if user hasn't opted out
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    revealTargets.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach(el => revealObserver.observe(el));
  }

  // ========================================
  // 5. FINANCE SIMULATOR
  // ========================================
  const sliders = {
    capital: document.getElementById('s-capital'),
    monthly: document.getElementById('s-monthly'),
    rate:    document.getElementById('s-rate'),
    years:   document.getElementById('s-years'),
  };

  const outputs = {
    capital: document.getElementById('v-capital'),
    monthly: document.getElementById('v-monthly'),
    rate:    document.getElementById('v-rate'),
    years:   document.getElementById('v-years'),
  };

  const results = {
    total:       document.getElementById('r-total'),
    contributed: document.getElementById('r-contributed'),
    interest:    document.getElementById('r-interest'),
    barContrib:  document.getElementById('bar-contrib'),
    barInterest: document.getElementById('bar-interest'),
  };

  const fmt = (n) => new Intl.NumberFormat('es-ES', {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0
  }).format(n);

  function recalcFinance() {
    if (!sliders.capital) return;

    const P    = parseFloat(sliders.capital.value);
    const PMT  = parseFloat(sliders.monthly.value);
    const rAnn = parseFloat(sliders.rate.value) / 100;
    const r    = rAnn / 12;
    const yrs  = parseInt(sliders.years.value);
    const n    = yrs * 12;

    let fv = r > 0
      ? P * Math.pow(1 + r, n) + PMT * ((Math.pow(1 + r, n) - 1) / r)
      : P + PMT * n;

    const contrib  = P + PMT * n;
    const interest = Math.max(0, fv - contrib);

    // Labels
    outputs.capital.textContent = fmt(P);
    outputs.monthly.textContent = fmt(PMT) + '/mes';
    outputs.rate.textContent    = (rAnn * 100).toFixed(1).replace('.', ',') + '%';
    outputs.years.textContent   = yrs + (yrs === 1 ? ' año' : ' años');

    // Update ARIA
    sliders.capital.setAttribute('aria-valuenow', P);
    sliders.monthly.setAttribute('aria-valuenow', PMT);
    sliders.rate.setAttribute('aria-valuenow', sliders.rate.value);
    sliders.years.setAttribute('aria-valuenow', yrs);

    // Results
    results.total.textContent       = fmt(fv);
    results.contributed.textContent = fmt(contrib);
    results.interest.textContent    = '+' + fmt(interest);

    // Bars
    const pct = fv > 0 ? Math.round((contrib / fv) * 100) : 50;
    results.barContrib.style.width  = pct + '%';
    results.barInterest.style.width = (100 - pct) + '%';
  }

  Object.values(sliders).forEach(s => {
    if (s) s.addEventListener('input', recalcFinance);
  });
  recalcFinance();

  // ========================================
  // 6. HARDWARE LAB TABS
  // ========================================
  const hwTabs  = document.querySelectorAll('.hw-tab');
  const hwPanel = document.getElementById('hw-panel');

  const hwData = {
    drift: {
      title: '¿Por qué se mueve solo? Drift analógico',
      desc: 'El joystick de fábrica utiliza un potenciómetro: dos contactos metálicos que rozan de continuo sobre pistas de carbono. Con el uso, la fricción desprende micro-residuos que alteran la resistencia óhmica, provocando que la consola interprete lecturas fantasma cuando el stick está en reposo.',
      steps: [
        'Diagnóstico de señal: análisis de fluctuaciones anómalas de voltaje en estado neutro',
        'Inspección de desgaste: verificación del deterioro superficial en las pistas de carbono',
        'Causa raíz identificada: degradación mecánica inevitable por fricción de materiales',
        'Resolución: sustitución de módulo, saneamiento de circuito y recalibración de firmware',
      ],
      footer: 'Enfoque técnico: diagnóstico de causa raíz frente a comprar un mando nuevo de 70 €.',
    },
    flex: {
      title: 'Botones laterales y LEDs inoperativos: fatiga mecánica del cable flex',
      desc: 'El cable flex es una cinta ultra-fina con pistas de cobre microscópicas. El radio de curvatura impuesto por el chasis provoca fatiga mecánica en el metal con cada acople, generando micro-fracturas internas que cortan la continuidad eléctrica sin daño visible exterior.',
      steps: [
        'Test de continuidad pin a pin con multímetro para aislar la pista interrumpida en el bus',
        'Análisis estructural del trazado para mitigar el ángulo de tensión dentro del chasis',
        'Sustitución del bus plano guiando la trayectoria para absorber esfuerzos mecánicos futuros',
        'Verificación de bus: comprobación de respuesta instantánea de LEDs y sin rebotes en pulsadores',
      ],
      footer: 'Enfoque técnico: comprensión de tolerancia mecánica y fiabilidad de conexionado.',
    },
    hall: {
      title: 'La solución definitiva: inducción magnética (Efecto Hall)',
      desc: 'En lugar de piezas que rozan entre sí, los sensores Hall miden la variación del campo magnético inducido por un imán móvil sin contacto físico alguno. Al no existir fricción mecánica, la degradación por desgaste pasa a ser nula.',
      steps: [
        'Salto de arquitectura: paso de transducción resistiva por contacto a sensado magnético sin fricción',
        'Integración en PCB: respeto de blindajes de señal de radio (RF) y aislamiento de vibración háptica',
        'Calibración de punto cero: configuración de respuesta lineal de coordenadas sin desviación temporal',
        'Resultado probado: eliminación estructural del fallo de diseño original con coste mínimo de material',
      ],
      footer: 'Ventaja técnica: vida útil ilimitada al suprimir por completo el desgaste mecánico por fricción.',
    },
  };

  function renderHwPanel(key) {
    if (!hwPanel) return;
    const d = hwData[key];
    hwPanel.setAttribute('aria-labelledby', 'tab-' + key);
    hwPanel.innerHTML = `
      <h4>${d.title}</h4>
      <p>${d.desc}</p>
      <ol class="hw-steps">
        ${d.steps.map(s => `<li>${s}</li>`).join('')}
      </ol>
      <div class="hw-footer">${d.footer}</div>
    `;
  }

  hwTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      hwTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderHwPanel(tab.dataset.hw);
    });
  });

  renderHwPanel('drift');

  // Keyboard navigation for tabs
  const tabList = document.querySelector('[role="tablist"]');
  if (tabList) {
    tabList.addEventListener('keydown', (e) => {
      const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;

      let next;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = tabs[(idx + 1) % tabs.length];
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = tabs[(idx - 1 + tabs.length) % tabs.length];
      } else if (e.key === 'Home') {
        next = tabs[0];
      } else if (e.key === 'End') {
        next = tabs[tabs.length - 1];
      }

      if (next) {
        e.preventDefault();
        next.focus();
        next.click();
      }
    });
  }

  // ========================================
  // 6.5 TOAST NOTIFICATION HELPER
  // ========================================
  const toastEl = document.getElementById('toast-notification');
  let toastTimer = null;
  function showToast(message, duration = 3000) {
    if (!toastEl) return;
    toastEl.innerHTML = message;
    toastEl.classList.add('active');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('active');
    }, duration);
  }

    // ========================================
  // 6.6 HUB FILTER TOOLBAR & 3D FLIP CARDS
  // ========================================
  const hubFilterBtns = document.querySelectorAll('.hub-filter-btn');
  const mapCards = document.querySelectorAll('.map-card');

  // Helper para desgirar todas las tarjetas
  function unflipAllCards() {
    mapCards.forEach(card => {
      card.classList.remove('is-flipped');
      card.setAttribute('aria-expanded', 'false');
    });
  }

  // 1. Filtros por categoría
  if (hubFilterBtns.length > 0 && mapCards.length > 0) {
    hubFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        hubFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Al cambiar de filtro, volvemos a poner las tarjetas en la cara frontal
        unflipAllCards();

        const filter = btn.getAttribute('data-filter');
        mapCards.forEach(card => {
          const category = card.getAttribute('data-category') || '';
          if (filter === 'all' || category.includes(filter) || category === 'all') {
            card.classList.remove('is-filtered-out');
          } else {
            card.classList.add('is-filtered-out');
          }
        });
      });
    });
  }

  // 2. Interacción 3D: Clic 1 = Girar tarjeta | Clic 2 = Desplazar a la sección
  if (mapCards.length > 0) {
    mapCards.forEach(card => {
      // Manejador centralizado
      const handleCardAction = (e) => {
        // En modo admin edición, permitir editar texto sin activar el giro
        if (document.body.classList.contains('admin-mode-active') && (e.target.isContentEditable || e.target.closest('[contenteditable="true"]'))) {
          return;
        }

        // Si se hace clic en el botón específico de desgirar (↺)
        if (e.target.closest('.map-unflip-btn')) {
          e.stopPropagation();
          e.preventDefault();
          card.classList.remove('is-flipped');
          card.setAttribute('aria-expanded', 'false');
          return;
        }

        const isFlipped = card.classList.contains('is-flipped');

        if (!isFlipped) {
          // PRIMER CLIC: Girar la tarjeta para mostrar todos los detalles
          e.preventDefault();
          // Cerramos cualquier otra tarjeta que estuviera abierta para mantener limpieza visual
          mapCards.forEach(other => {
            if (other !== card) {
              other.classList.remove('is-flipped');
              other.setAttribute('aria-expanded', 'false');
            }
          });
          card.classList.add('is-flipped');
          card.setAttribute('aria-expanded', 'true');
        } else {
          // SEGUNDO CLIC: Ya está girada con todos los detalles -> Navegar a la sección
          e.preventDefault();
          const targetSelector = card.getAttribute('data-target');
          if (targetSelector) {
            const targetEl = document.querySelector(targetSelector);
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              try {
                history.pushState(null, '', targetSelector);
              } catch (_) {}
            }
          }
        }
      };

      card.addEventListener('click', handleCardAction);

      // Accesibilidad con teclado (Enter o Espacio)
      card.addEventListener('keydown', (e) => {
        // Editando texto en modo admin: dejar escribir (espacios e intros incluidos)
        if (e.target.isContentEditable || e.target.closest('[contenteditable="true"]')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardAction(e);
        }
      });
    });

    // Clic fuera del grid de proyectos: desgirar cualquier tarjeta abierta
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#map-grid') && !e.target.closest('.hub-filter-bar')) {
        unflipAllCards();
      }
    });
  }

  // ========================================
  // 6.7 WAVEBROK SCHEMA INSPECTOR TABS
  // ========================================
  const schemaTabBtns = document.querySelectorAll('.schema-tab-btn');
  const schemaPanels  = document.querySelectorAll('.schema-panel');

  if (schemaTabBtns.length > 0) {
    schemaTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        schemaTabBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        schemaPanels.forEach(p => {
          p.classList.remove('active');
          p.hidden = true;
        });

        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        const targetId = btn.getAttribute('data-tab-target');
        const panel = document.getElementById(targetId);
        if (panel) {
          panel.classList.add('active');
          panel.hidden = false;
        }
      });
    });
  }

  // ========================================
  // 6.8 WAVEBROK T-SQL CODE INSPECTOR TABS & COPY
  // ========================================
  const codeTabBtns = document.querySelectorAll('.code-tab-btn');
  const codePres    = document.querySelectorAll('.code-inspector-pre');
  const copySqlBtn  = document.getElementById('copy-sql-code-btn');

  if (codeTabBtns.length > 0) {
    codeTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        codeTabBtns.forEach(b => b.classList.remove('active'));
        codePres.forEach(p => {
          p.classList.remove('active');
          p.hidden = true;
        });

        btn.classList.add('active');
        const targetId = btn.getAttribute('data-code-target');
        const pre = document.getElementById(targetId);
        if (pre) {
          pre.classList.add('active');
          pre.hidden = false;
        }
      });
    });
  }

  if (copySqlBtn) {
    copySqlBtn.addEventListener('click', () => {
      const activePre = document.querySelector('.code-inspector-pre.active');
      if (activePre) {
        navigator.clipboard.writeText(activePre.innerText).then(() => {
          showToast('📋 ¡Consulta T-SQL copiada al portapapeles!');
          const origText = copySqlBtn.innerHTML;
          copySqlBtn.innerHTML = '<span>¡Copiado!</span>';
          setTimeout(() => { copySqlBtn.innerHTML = origText; }, 2000);
        });
      }
    });
  }

  // ========================================
  // 6.9 RECRUITER ELEVATOR PITCH COPY
  // ========================================
  const pitchBtn = document.getElementById('btn-copy-pitch');
  if (pitchBtn) {
    pitchBtn.addEventListener('click', () => {
      const pitchText = `Diego Palomino Moreno · Perfil Técnico de Ingeniería del Software
🎓 4º Grado en Ingeniería Informática (Mención Software) · UCLM ESI Ciudad Real
🏆 1º Premio Nacional Hackathon #OperaciónVidA (City-Go) entre 46 proyectos
🥈 Subcampeón Hack&Win 2026 (Ciberseguridad, IoT & CTF)
🌐 Programa Líderes Digitales Universitarios · Red de Cátedras Telefónica
⚡ Especialidad: Optimización BBDD (SQL Server -99,2%), Microservicios (Spring Boot/Docker), Algoritmia IA
📍 Residencia: Consuegra (Toledo) · Coche propio y movilidad total (Toledo, Madrid, Ciudad Real)
🗣️ B2 Inglés · ✉️ 12diegopm@gmail.com · 🔗 linkedin.com/in/diego-palomino-moreno-0198bb32b/`;

      navigator.clipboard.writeText(pitchText).then(() => {
        showToast('📋 <strong>¡Ficha Técnica RRHH copiada!</strong> Lista para pegar en email o ATS');
        const orig = pitchBtn.innerHTML;
        pitchBtn.innerHTML = '<span>¡Ficha Copiada!</span>';
        setTimeout(() => { pitchBtn.innerHTML = orig; }, 2200);
      });
    });
  }

  // ========================================
  // 6.10 HIGH-RES LIGHTBOX MODAL
  // ========================================
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg   = document.getElementById('lightbox-img');
  const lightboxCap   = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close-btn');
  const lightboxBack  = document.getElementById('lightbox-backdrop');

  function openLightbox(src, alt, caption) {
    if (!lightboxModal || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxCap) lightboxCap.textContent = caption || alt || '';
    lightboxModal.classList.add('active');
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('active');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.zoomable-image, .schema-diagram-box img, .award-item img').forEach(img => {
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(img.src, img.alt, img.getAttribute('data-caption'));
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBack) lightboxBack.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxModal && lightboxModal.classList.contains('active')) {
      closeLightbox();
    }
  });

  // ========================================
  // 7. COPY EMAIL
  // ========================================
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = '12diegopm@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        showToast('✉️ <strong>12diegopm@gmail.com</strong> copiado al portapapeles');
        const orig = copyBtn.textContent;
        copyBtn.textContent = '¡Copiado!';
        copyBtn.setAttribute('aria-label', 'Email copiado al portapapeles');
        setTimeout(() => {
          copyBtn.textContent = orig;
          copyBtn.setAttribute('aria-label', 'Copiar email al portapapeles');
        }, 2000);
      });
    });
  }

});


// ========================================
// MENÚ INTERACTIVO ESTILO DVD (TALLER DE DIEGO)
// ==========================================================================
// MENÚ INTERACTIVO ISOMÉTRICO 2.5D A PANTALLA COMPLETA
// DIEGO CAMINA FÍSICAMENTE POR LA SALA (5 SEGUNDOS) Y REDIRIGE
// ==========================================================================
(function initIsometricFullscreenWalkingHero() {
  const isoViewport       = document.getElementById('iso-viewport');
  const isoIslands        = document.querySelectorAll('.iso-island');
  const scrollDownBtn     = document.getElementById('iso-scroll-down-btn');
  const diegoSitting      = document.getElementById('diego-sitting');
  const diegoTraveler     = document.getElementById('diego-traveler');
  const walkerLegL        = document.getElementById('walker-leg-l');
  const walkerLegR        = document.getElementById('walker-leg-r');
  const walkerArmL        = document.getElementById('walker-arm-l');
  const walkerArmR        = document.getElementById('walker-arm-r');
  const walkerTorso       = document.getElementById('walker-torso');
  const walkerHead        = document.getElementById('walker-head');
  const walkerShadow      = document.getElementById('walker-shadow');
  const walkerRipple      = document.getElementById('walker-ripple');
  const travelerGoggles   = document.getElementById('traveler-goggles');
  const travelerJacket    = document.getElementById('traveler-jacket');
  const navbar            = document.querySelector('.navbar');
  const sidebarNav        = document.getElementById('sidebar-nav');

  // Elementos para el abrigo, llaves y mangas en Contacto
  const sleeveArmL        = document.getElementById('sleeve-arm-l');
  const sleeveOutlineL    = document.getElementById('sleeve-outline-l');
  const sleeveArmR        = document.getElementById('sleeve-arm-r');
  const sleeveOutlineR    = document.getElementById('sleeve-outline-r');
  const keysSpinner       = document.getElementById('keys-spinner');
  const travelerSpeechBubble = document.getElementById('traveler-speech-bubble');

  // Nuevos controles PRO: HUD, Audio, Saltar, Chips e Idle
  const isoHudTooltip     = document.getElementById('iso-hud-tooltip');
  const isoHudTag         = document.getElementById('iso-hud-tag');
  const isoHudTitle       = document.getElementById('iso-hud-title');
  const isoHudDesc        = document.getElementById('iso-hud-desc');
  const isoAudioToggle    = document.getElementById('iso-audio-toggle');
  const isoAudioIcon      = document.getElementById('iso-audio-icon');
  const isoAudioText      = document.getElementById('iso-audio-text');
  const isoSkipBtn        = document.getElementById('iso-skip-btn');
  const isoChips          = document.querySelectorAll('.iso-chip');
  const speechBubble      = document.getElementById('sitting-speech-bubble');
  const speechText        = document.getElementById('sitting-speech-text');

  // Accesorios de taller (props) en el suelo
  const propStool         = document.getElementById('prop-stool');
  const propLadderFloor   = document.getElementById('prop-ladder-floor');
  const propLadderDeployed= document.getElementById('prop-ladder-deployed');

  // Herramientas que Diego coge con las manos
  const heldLadder        = document.getElementById('held-ladder');
  const heldMarker        = document.getElementById('held-marker');
  const heldSolderingIron = document.getElementById('held-soldering-iron');
  const heldCamera        = document.getElementById('held-camera');
  const heldKeys          = document.getElementById('held-keys');

  // Efectos visuales de acción
  const fxWavebrokMarker  = document.getElementById('fx-wavebrok-marker');
  const wavebrokCircle    = document.getElementById('wavebrok-drawn-circle');
  const wavebrokCheck     = document.getElementById('wavebrok-drawn-check');
  const fxSolderingSparks = document.getElementById('fx-soldering-sparks');
  const fxCameraFlash     = document.getElementById('fx-camera-flash');
  const fxFinanceArrow    = document.getElementById('fx-finance-arrow');
  const fxTrophySparkle   = document.getElementById('fx-trophy-sparkle');
  const fxKeysJingle      = document.getElementById('fx-keys-jingle');

  // Sin hero (publicacion parcial): la barra superior se ve siempre y el resto de este bloque no aplica
  if (!document.getElementById('hero-interactive-universe')) {
    document.body.classList.add('sin-hero');
    if (navbar) navbar.classList.add('navbar-visible', 'navbar-scrolled');
  }

  if (!isoViewport || isoIslands.length === 0) return;

  // ESCALA DEL MONIGOTE: 1.15x sobre su tamaño nativo grande para máxima presencia
  const STICKMAN_SCALE = 1.0;

  // Metadata enriquecida de cada isla para el HUD interactivo
  const ISLAND_META = {
    premios: {
      tag: 'RECONOCIMIENTOS',
      title: 'Premios y Distinciones 🏆',
      desc: '1º Premio Hackathon y reconocimientos académicos UCLM.'
    },
    wavebrok: {
      tag: 'ARQUITECTURA DE DATOS',
      title: 'BBDD Wavebrok (-99,2%) 📊',
      desc: 'Optimización masiva de consultas SQL y reducción radical del 99,2% en costes de bases de datos.'
    },
    hardware: {
      tag: 'HARDWARE & REPARACIÓN',
      title: 'Laboratorio de Hardware 🛠️',
      desc: 'Reparación de mandos de Nintendo y montaje de ordenadores.'
    },
    fotos: {
      tag: 'FOTOGRAFÍA & ALMACENAMIENTO',
      title: 'Datos, Fotografía y NAS 📸',
      desc: 'Base de datos personal con más de 1 TB de multimedia, bien ordenada.'
    },
    finanzas: {
      tag: 'FINANZAS CUANTITATIVAS',
      title: 'Motor de Finanzas 📈',
      desc: 'Vitalia, mi app personal: ahorros, salud (gimnasio y medicación), eventos y agenda universitaria para exámenes y estudios.'
    },
    contacto: {
      tag: 'MOVILIDAD Y CONTACTO',
      title: 'Contacto & Movilidad ✉️',
      desc: 'Disponibilidad para desplazamientos en Madrid, Toledo y Ciudad Real. ¡Hablemos!'
    },
    software: {
      tag: 'DESARROLLO SOFTWARE',
      title: 'Software & Repositorios 💻',
      desc: 'Proyectos full-stack, arquitecturas en producción y repositorios de código abierto.'
    }
  };

  // =========================================================================
  // SISTEMA DE EFECTOS DE SONIDO SINTETIZADOS EN TIEMPO REAL (Web Audio API)
  // =========================================================================
  let audioCtx = null;
  let isAudioEnabled = localStorage.getItem('diego_hero_audio') === 'on';

  function initAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSfx(type) {
    if (!isAudioEnabled) return;
    initAudioContext();
    if (!audioCtx) return;

    const t = audioCtx.currentTime;

    try {
      if (type === 'step') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140 + Math.random() * 40, t);
        osc.frequency.exponentialRampToValueAtTime(45, t + 0.045);
        gain.gain.setValueAtTime(0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.05);
      } else if (type === 'jetpack') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, t);
        osc.frequency.exponentialRampToValueAtTime(360, t + 0.12);
        osc.frequency.exponentialRampToValueAtTime(210, t + 0.45);
        gain.gain.setValueAtTime(0.01, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.55);
      } else if (type === 'fanfare') {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + idx * 0.11);
          gain.gain.setValueAtTime(0, t + idx * 0.11);
          gain.gain.linearRampToValueAtTime(0.12, t + idx * 0.11 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.11 + 0.65);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t + idx * 0.11);
          osc.stop(t + idx * 0.11 + 0.7);
        });
      } else if (type === 'spark') {
        const bufferSize = Math.floor(audioCtx.sampleRate * 0.12);
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2400, t);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        noise.start(t);
      } else if (type === 'boot') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.setValueAtTime(1760, t + 0.08);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      } else if (type === 'shutter') {
        [0, 0.045].forEach(delay => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(650, t + delay);
          osc.frequency.exponentialRampToValueAtTime(120, t + delay + 0.03);
          gain.gain.setValueAtTime(0.12, t + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.03);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t + delay);
          osc.stop(t + delay + 0.035);
        });
      } else if (type === 'marker') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(950, t);
        osc.frequency.linearRampToValueAtTime(1450, t + 0.09);
        gain.gain.setValueAtTime(0.035, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
      } else if (type === 'cash') {
        [2093, 4186].forEach((freq) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t);
          osc.stop(t + 0.52);
        });
      } else if (type === 'keys') {
        [1800, 2400, 3100].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + idx * 0.04);
          gain.gain.setValueAtTime(0.06, t + idx * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.04 + 0.11);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t + idx * 0.04);
          osc.stop(t + idx * 0.04 + 0.12);
        });
      } else if (type === 'zip') {
        const bufferSize = Math.floor(audioCtx.sampleRate * 0.22);
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, t);
        filter.frequency.exponentialRampToValueAtTime(3200, t + 0.2);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        noise.start(t);
      } else if (type === 'car_beep') {
        [0, 0.12].forEach(delay => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(2300, t + delay);
          gain.gain.setValueAtTime(0.09, t + delay);
          gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.05);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(t + delay);
          osc.stop(t + delay + 0.055);
        });
      } else if (type === 'type') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(700 + Math.random() * 250, t);
        gain.gain.setValueAtTime(0.035, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.035);
      } else if (type === 'sip') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(640, t + 0.1);
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      }
    } catch (_) {}
  }

  function updateAudioUi() {
    if (isoAudioToggle) {
      if (isAudioEnabled) {
        isoAudioToggle.classList.add('audio-enabled');
        if (isoAudioIcon) isoAudioIcon.textContent = '🔊';
        if (isoAudioText) isoAudioText.textContent = 'Sonido ON';
      } else {
        isoAudioToggle.classList.remove('audio-enabled');
        if (isoAudioIcon) isoAudioIcon.textContent = '🔇';
        if (isoAudioText) isoAudioText.textContent = 'Sonido';
      }
    }
  }

  if (isoAudioToggle) {
    isoAudioToggle.addEventListener('click', () => {
      isAudioEnabled = !isAudioEnabled;
      localStorage.setItem('diego_hero_audio', isAudioEnabled ? 'on' : 'off');
      updateAudioUi();
      if (isAudioEnabled) {
        initAudioContext();
        playSfx('fanfare');
      }
    });
    updateAudioUi();
  }

  // El stickman comienza en su escritorio
  const startCoords = { x: 310, y: 285 };

  // Gestor de Sprites para el Robot Astronauta
  const ROBOT_SPRITES = {
    idle:  'assets/robot/robot-chibi-wave.png',
    wave:  'assets/robot/robot-chibi-wave.png',
    cheer: 'assets/robot/robot-chibi-cheer.png',
    happy: 'assets/robot/robot-chibi-cheer.png'
  };

  const robotAvatarImg = document.getElementById('robot-avatar-img');

  function setRobotSprite(spriteKey) {
    if (!robotAvatarImg) return;
    const url = ROBOT_SPRITES[spriteKey] || spriteKey;
    if (robotAvatarImg.getAttribute('href') !== url) {
      robotAvatarImg.setAttribute('href', url);
    }
  }

  let isTraveling = false;
  let animRafId = null;
  let completeTimeoutId = null;
  let currentCompleteFn = null;
  let lastStepSfxTime = 0;

  // 1. Reset limpio de todos los accesorios y efectos
  function resetAllPropsAndFx() {
    if (propStool) {
      propStool.style.transition = 'none';
      propStool.setAttribute('transform', 'translate(440, 205)');
    }
    if (propLadderFloor) propLadderFloor.style.opacity = '1';
    if (propLadderDeployed) propLadderDeployed.style.opacity = '0';

    if (travelerGoggles) travelerGoggles.style.display = 'none';
    if (travelerJacket) travelerJacket.style.display = 'none';
    if (sleeveArmL) sleeveArmL.style.display = 'none';
    if (sleeveOutlineL) sleeveOutlineL.style.display = 'none';
    if (sleeveArmR) sleeveArmR.style.display = 'none';
    if (sleeveOutlineR) sleeveOutlineR.style.display = 'none';

    if (keysSpinner) keysSpinner.classList.remove('anim-keys-twirl');
    if (travelerSpeechBubble) travelerSpeechBubble.style.opacity = '0';

    if (heldLadder) heldLadder.style.display = 'none';
    if (heldMarker) heldMarker.style.display = 'none';
    if (heldSolderingIron) heldSolderingIron.style.display = 'none';
    if (heldCamera) heldCamera.style.display = 'none';
    if (heldKeys) heldKeys.style.display = 'none';

    if (fxWavebrokMarker) fxWavebrokMarker.style.opacity = '0';
    if (wavebrokCircle) wavebrokCircle.style.strokeDashoffset = '160';
    if (wavebrokCheck) wavebrokCheck.style.opacity = '0';

    if (fxSolderingSparks) fxSolderingSparks.style.opacity = '0';
    if (fxCameraFlash) fxCameraFlash.style.opacity = '0';
    if (fxFinanceArrow) {
      fxFinanceArrow.style.opacity = '0';
      fxFinanceArrow.setAttribute('transform', 'translate(420, 440)');
    }
    if (fxTrophySparkle) fxTrophySparkle.style.opacity = '0';
    if (fxKeysJingle) fxKeysJingle.style.opacity = '0';

    if (walkerLegL) walkerLegL.setAttribute('transform', 'rotate(0)');
    if (walkerLegR) walkerLegR.setAttribute('transform', 'rotate(0)');
    if (walkerArmL) walkerArmL.setAttribute('transform', 'rotate(0)');
    if (walkerArmR) walkerArmR.setAttribute('transform', 'rotate(0)');
    if (walkerTorso) walkerTorso.setAttribute('transform', 'translate(0, 0)');
    if (walkerHead) walkerHead.setAttribute('transform', 'rotate(0)');
    if (walkerShadow) walkerShadow.style.opacity = '0.35';

    if (isoSkipBtn) isoSkipBtn.classList.remove('is-active');
  }

  // 2. Foco teatral y actualización de HUD interactivo
  function showHud(id) {
    if (isTraveling || !isoHudTooltip) return;
    const meta = ISLAND_META[id];
    if (!meta) return;
    if (isoHudTag) isoHudTag.textContent = meta.tag;
    if (isoHudTitle) isoHudTitle.textContent = meta.title;
    if (isoHudDesc) isoHudDesc.textContent = meta.desc;
    isoHudTooltip.classList.add('is-visible');
  }

  function hideHud() {
    if (isoHudTooltip) isoHudTooltip.classList.remove('is-visible');
  }

  function setHoverFocus(id) {
    if (isTraveling) return;
    isoViewport.classList.add('has-active-focus');
    showHud(id);
  }

  function clearHoverFocus() {
    if (isTraveling) return;
    isoViewport.classList.remove('has-active-focus');
    hideHud();
  }

  // 3. Sistema de cálculo de trayectoria por pasillos de suelo libre
  function computePathData(pts) {
    const segments = [];
    let totalLength = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x;
      const dy = pts[i + 1].y - pts[i].y;
      const len = Math.sqrt(dx * dx + dy * dy);
      segments.push({
        p0: pts[i],
        p1: pts[i + 1],
        length: len,
        dirScale: dx >= 0 ? 1 : -1
      });
      totalLength += len;
    }
    return { segments, totalLength };
  }

  function samplePath(pathData, progress) {
    if (progress <= 0) return { x: pathData.segments[0].p0.x, y: pathData.segments[0].p0.y, dirScale: pathData.segments[0].dirScale };
    if (progress >= 1) {
      const last = pathData.segments[pathData.segments.length - 1];
      return { x: last.p1.x, y: last.p1.y, dirScale: last.dirScale };
    }
    const targetDist = progress * pathData.totalLength;
    let accumulated = 0;
    for (let i = 0; i < pathData.segments.length; i++) {
      const seg = pathData.segments[i];
      if (accumulated + seg.length >= targetDist) {
        const segT = (targetDist - accumulated) / (seg.length || 1);
        return {
          x: seg.p0.x + (seg.p1.x - seg.p0.x) * segT,
          y: seg.p0.y + (seg.p1.y - seg.p0.y) * segT,
          dirScale: seg.dirScale
        };
      }
      accumulated += seg.length;
    }
    const last = pathData.segments[pathData.segments.length - 1];
    return { x: last.p1.x, y: last.p1.y, dirScale: last.dirScale };
  }

  // Función auxiliar para aplicar el paso cómico del stickman con pasos sonoros
  function applyWalkingStep(stepFreq) {
    const legAngle = Math.sin(stepFreq) * 28;
    const armAngle = -legAngle * 0.9;
    const bounceY = Math.abs(Math.sin(stepFreq)) * 3;

    if (walkerLegL) walkerLegL.setAttribute('transform', 'rotate(' + legAngle + ')');
    if (walkerLegR) walkerLegR.setAttribute('transform', 'rotate(' + (-legAngle) + ')');
    if (walkerArmL) walkerArmL.setAttribute('transform', 'rotate(' + armAngle + ')');
    if (walkerArmR) walkerArmR.setAttribute('transform', 'rotate(' + (-armAngle) + ')');
    if (walkerTorso) walkerTorso.setAttribute('transform', 'translate(0, ' + (-bounceY) + ')');

    const nowTime = performance.now();
    if (Math.abs(legAngle) > 22 && nowTime - lastStepSfxTime > 210) {
      playSfx('step');
      lastStepSfxTime = nowTime;
    }
  }

  // 4. SISTEMA DE NAVEGACIÓN GLIDE JETPACK COMPANION (VELOCIDAD 3 SEGUNDOS)
  // Duración total: exactamente 3.0s (1.9s de vuelo suave + 1.1s de interacción especial con el entorno)
  const STATION_DESTINATIONS = {
    software:  { x: 380, y: 255, badge: '💻 Software & Repositorios de Código' },
    wavebrok:  { x: 730, y: 195, badge: '⚡ BBDD Wavebrok: -99,2% Espacio Optimizado' },
    premios:   { x: 885, y: 200, badge: '🏆 Premios: Hackathons y Hack&Win' },
    hardware:  { x: 590, y: 340, badge: '🔧 Reparación de mandos y montaje de PCs' },
    finanzas:  { x: 390, y: 460, badge: '📈 Vitalia: mi app personal' },
    datos:     { x: 210, y: 380, badge: '📸 +1 TB de multimedia ordenada' },
    contacto:  { x: 840, y: 440, badge: '🚗 Disponible en Madrid, Toledo y Ciudad Real' }
  };

  const robotStationBadge = document.getElementById('robot-station-badge');
  const robotStationText  = document.getElementById('robot-station-text');
  const robotScanBeacon   = document.getElementById('robot-scan-beacon');
  const robotSpriteBody   = document.getElementById('robot-sprite-body');
  const thrusterTrail     = document.getElementById('jetpack-thruster-trail');

  function showStationBadge(text) {
    if (!robotStationBadge || !robotStationText) return;
    robotStationText.textContent = text;
    robotStationBadge.classList.add('is-visible');
    robotStationBadge.style.opacity = '1';
  }

  function hideStationBadge() {
    if (!robotStationBadge) return;
    robotStationBadge.classList.remove('is-visible');
    robotStationBadge.style.opacity = '0';
  }

  function startDiegoJourney(islandId, targetSelector) {
    if (isTraveling) return;
    isTraveling = true;

    hideHud();
    hideStationBadge();
    resetAllPropsAndFx();
    const targetEl = document.querySelector(targetSelector);

    // Botón de saltar disponible inmediatamente para quien no quiera esperar los 3s
    if (isoSkipBtn) isoSkipBtn.classList.add('is-active');

    // Foco teatral en la estación objetivo
    isoViewport.classList.add('has-active-focus');
    isoIslands.forEach(isl => {
      if (isl.getAttribute('data-island') === islandId) {
        isl.classList.add('is-targeted');
      } else {
        isl.classList.remove('is-targeted');
      }
    });

    const startPos = { x: 380, y: 255 };
    const dest = STATION_DESTINATIONS[islandId] || { x: 500, y: 300 };

    // Sonido de propulsores jetpack al despegar
    playSfx('jetpack');

    // Despegue: el robot del suelo se camufla y toma el relevo el robot volador
    if (diegoSitting) diegoSitting.style.opacity = '0';
    if (diegoTraveler) {
      diegoTraveler.style.opacity = '1';
      diegoTraveler.style.transition = 'none';
      diegoTraveler.setAttribute('transform', 'translate(' + startPos.x + ', ' + startPos.y + ')');
    }

    setRobotSprite('idle');

    // Parábola de vuelo Bézier cuadrática que sobrevuela limpiamente la sala
    const midX = (startPos.x + dest.x) / 2;
    // Si vuela a sitios cercanos como software, no se eleva excesivamente
    const midY = Math.min(startPos.y, dest.y) - (Math.abs(startPos.x - dest.x) > 80 ? 65 : 25);

    // TEMPORIZACIÓN: 3 SEGUNDOS TOTALES SOLICITADOS POR EL USUARIO
    const flightDuration = 1900; // 1.9s de vuelo visible y cinematográfico
    const totalDuration  = 3000; // 3.0s exactos antes de ejecutar el scroll
    const startTime = performance.now();
    let hasTriggeredStationFx = false;

    // Función de culminación (scroll y reanudación)
    function completeJourney() {
      if (completeTimeoutId) clearTimeout(completeTimeoutId);
      if (animRafId) cancelAnimationFrame(animRafId);

      hideStationBadge();

      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        try { history.pushState(null, '', targetSelector); } catch (_) {}
      } else {
        // Seccion aun no publicada: aviso en lugar de scroll
        const aviso = document.getElementById('toast-notification');
        if (aviso) {
          aviso.textContent = '🚧 Esta sección está en desarrollo: próximamente.';
          aviso.classList.add('active');
          setTimeout(() => aviso.classList.remove('active'), 3200);
        }
      }

      setTimeout(() => {
        isTraveling = false;
        isoIslands.forEach(isl => isl.classList.remove('is-targeted'));
        clearHoverFocus();
        resetAllPropsAndFx();
        hideStationBadge();

        if (diegoTraveler) {
          diegoTraveler.style.opacity = '0';
          diegoTraveler.setAttribute('transform', 'translate(' + startPos.x + ', ' + startPos.y + ')');
        }
        if (diegoSitting) diegoSitting.style.opacity = '1';
        setRobotSprite('wave');
      }, 1600);
    }

    currentCompleteFn = completeJourney;

    // Bucle de animación física de vuelo
    function flightLoop(now) {
      const elapsed = now - startTime;
      const flightProgress = Math.min(elapsed / flightDuration, 1);

      // Easing cúbico aerodinámico
      const ease = flightProgress < 0.5
        ? 4 * flightProgress * flightProgress * flightProgress
        : 1 - Math.pow(-2 * flightProgress + 2, 3) / 2;

      // Cálculo de posición Bézier cuadrática
      const oneMinusT = 1 - ease;
      const curX = oneMinusT * oneMinusT * startPos.x + 2 * oneMinusT * ease * midX + ease * ease * dest.x;
      const curY = oneMinusT * oneMinusT * startPos.y + 2 * oneMinusT * ease * midY + ease * ease * dest.y;

      // Orientación según la dirección de vuelo (flips horizontales orgánicos)
      const dirScale = dest.x < startPos.x ? -1 : 1;

      // Inclinación aerodinámica durante el vuelo (-11° a +11°)
      const bankAngle = (1 - ease) * Math.sin(flightProgress * Math.PI) * (dest.x > startPos.x ? 11 : -11);

      // Altitud de vuelo sobre el plano del suelo
      const altitude = Math.sin(flightProgress * Math.PI) * 40;

      // Sombra dinámica proyectada en el suelo debajo del robot
      if (walkerShadow) {
        const shadowScale = Math.max(0.6, 1 - (altitude / 85));
        const shadowOpacity = Math.max(0.12, 0.28 - (altitude / 140));
        walkerShadow.setAttribute('transform', 'translate(0, ' + altitude + ') scale(' + shadowScale + ')');
        walkerShadow.style.opacity = String(shadowOpacity);
      }

      // Aplicar posición e inclinación al grupo viajero (sin voltear el texto del badge)
      if (diegoTraveler) {
        diegoTraveler.setAttribute(
          'transform',
          'translate(' + curX.toFixed(2) + ', ' + curY.toFixed(2) + ') rotate(' + bankAngle.toFixed(1) + ')'
        );
      }
      if (robotSpriteBody) robotSpriteBody.setAttribute('transform', 'scale(' + dirScale + ', 1)');
      if (thrusterTrail) thrusterTrail.setAttribute('transform', 'scale(' + dirScale + ', 1)');

      // Al alcanzar el destino (o 95% del vuelo), detonar la interacción especial única
      if (flightProgress >= 0.95 && !hasTriggeredStationFx) {
        hasTriggeredStationFx = true;
        triggerStationArrivalInteraction(islandId, dest);
      }

      if (elapsed < totalDuration) {
        // Durante el tiempo de interacción restante (de 1.9s a 3.0s), robot flota suavemente en destino
        if (flightProgress >= 1) {
          const hoverOffset = Math.sin((elapsed - flightDuration) * 0.006) * 3;
          if (diegoTraveler) {
            diegoTraveler.setAttribute(
              'transform',
              'translate(' + dest.x + ', ' + (dest.y + hoverOffset).toFixed(1) + ') rotate(0)'
            );
          }
          if (robotSpriteBody) robotSpriteBody.setAttribute('transform', 'scale(' + dirScale + ', 1)');
        }
        animRafId = requestAnimationFrame(flightLoop);
      } else {
        // Cumplidos los 3 segundos exactos, ejecutar scroll
        completeJourney();
      }
    }

    // =========================================================================
    // INTERACCIONES ESPECIALES RICAS EN CADA ESTACIÓN DEL TALLER
    // =========================================================================
    function triggerStationArrivalInteraction(stationId, stationCoord) {
      const stationInfo = STATION_DESTINATIONS[stationId] || {};
      showStationBadge(stationInfo.badge || 'Explorando estación...');

      if (stationId === 'wavebrok') {
        // 1. WAVEBROK: Rotulador láser dibuja el círculo naranja y check verde
        setRobotSprite('wave');
        playSfx('marker');
        if (fxWavebrokMarker) fxWavebrokMarker.style.opacity = '1';
        if (wavebrokCircle) wavebrokCircle.style.strokeDashoffset = '0';
        if (wavebrokCheck) {
          setTimeout(() => { if (wavebrokCheck) wavebrokCheck.style.opacity = '1'; }, 220);
        }
      } else if (stationId === 'premios') {
        // 2. PREMIOS: Robot levanta ambos brazos celebrando con lluvia de estrellas y fanfarria
        setRobotSprite('cheer');
        playSfx('fanfare');
        if (fxTrophySparkle) {
          fxTrophySparkle.style.opacity = '1';
          fxTrophySparkle.classList.add('anim-sparkle-pulse');
        }
      } else if (stationId === 'hardware') {
        // 3. HARDWARE: Escaneo de circuito con chispa de soldador y crujido eléctrico
        setRobotSprite('idle');
        playSfx('spark');
        if (robotScanBeacon) {
          robotScanBeacon.style.opacity = '1';
          robotScanBeacon.setAttribute('r', '8');
        }
        if (fxSolderingSparks) {
          fxSolderingSparks.style.opacity = '1';
        }
      } else if (stationId === 'finanzas') {
        // 4. MOTOR FINANZAS: Flecha ascendente salta y sonido de caja registradora
        setRobotSprite('cheer');
        playSfx('cash');
        if (fxFinanceArrow) {
          fxFinanceArrow.style.opacity = '1';
          fxFinanceArrow.setAttribute('transform', 'translate(420, 420)');
        }
      } else if (stationId === 'datos') {
        // 5. DATOS & FOTOS: Flash fotográfico completo de la cámara réflex y obturador
        setRobotSprite('wave');
        playSfx('shutter');
        if (fxCameraFlash) {
          fxCameraFlash.style.opacity = '0.9';
          setTimeout(() => { if (fxCameraFlash) fxCameraFlash.style.opacity = '0'; }, 320);
        }
      } else if (stationId === 'contacto') {
        // 6. CONTACTO: Tintineo de llaves con 'beep-beep' de coche y robot saludando
        setRobotSprite('wave');
        playSfx('car_beep');
        if (fxKeysJingle) {
          fxKeysJingle.style.opacity = '1';
          fxKeysJingle.classList.add('anim-keys-twirl');
        }
      } else {
        // 7. SOFTWARE: Tecleo en el teclado del portátil y bienvenida
        setRobotSprite('wave');
        playSfx('type');
      }
    }

    animRafId = requestAnimationFrame(flightLoop);
  }

  // 5. Asignar eventos de clic, hover, foco y accesibilidad (Enter y Espacio)
  isoIslands.forEach(island => {
    const id = island.getAttribute('data-island');
    const target = island.getAttribute('data-target');

    island.addEventListener('mouseenter', () => setHoverFocus(id));
    island.addEventListener('mouseleave', () => clearHoverFocus());
    island.addEventListener('focus', () => setHoverFocus(id));
    island.addEventListener('blur', () => clearHoverFocus());

    island.addEventListener('click', (e) => {
      e.preventDefault();
      startDiegoJourney(id, target);
    });

    island.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        startDiegoJourney(id, target);
      }
    });
  });

  // Al hacer clic sobre los propios accesorios del suelo también se viaja
  if (propStool) {
    propStool.addEventListener('click', (e) => {
      e.preventDefault();
      startDiegoJourney('wavebrok', '#wavebrok');
    });
  }

  if (propLadderFloor) {
    propLadderFloor.addEventListener('click', (e) => {
      e.preventDefault();
      startDiegoJourney('premios', '#premios');
    });
  }

  // Píldora interactiva para saltar la animación
  if (isoSkipBtn) {
    isoSkipBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (currentCompleteFn) currentCompleteFn();
    });
  }

  // Chips móviles de acceso rápido
  isoChips.forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      const islandId = chip.getAttribute('data-island');
      const target = chip.getAttribute('data-target');
      isoChips.forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      startDiegoJourney(islandId, target);
    });
  });

  // Posibilidad de saltar la espera haciendo clic en la pantalla durante la animación
  isoViewport.addEventListener('click', (e) => {
    if (isTraveling && !e.target.closest('.iso-island') && currentCompleteFn) {
      currentCompleteFn();
    }
  });

  // 6. Botón sutil de scroll directo
  if (scrollDownBtn) {
    scrollDownBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const bioEl = document.getElementById('hero-intro-bio');
      if (bioEl) bioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // =========================================================================
  // SISTEMA DE RUTINAS AUTÓNOMAS DE DIEGO (Idle Behaviors & Retorno al Taller)
  // =========================================================================
  let idleTimerId = null;

  const IDLE_THOUGHTS = [
    'Un café más y a programar ☕',
    'Compilando en TypeScript...',
    '¿Has probado a pulsar un objeto? 👆',
    'Pensando en algoritmos... 💡',
    'Todo listo en el taller 🛠️'
  ];

  function resetIdleTimer() {
    if (speechBubble) speechBubble.style.opacity = '0';
    if (idleTimerId) clearTimeout(idleTimerId);
    if (!isTraveling) {
      idleTimerId = setTimeout(triggerIdleRoutine, 11000);
    }
  }

  function triggerIdleRoutine() {
    if (isTraveling || window.scrollY > 200) return;
    const thought = IDLE_THOUGHTS[Math.floor(Math.random() * IDLE_THOUGHTS.length)];
    if (speechBubble && speechText) {
      speechText.textContent = thought;
      speechBubble.style.opacity = '1';
      playSfx('sip');
      setTimeout(() => {
        if (speechBubble) speechBubble.style.opacity = '0';
      }, 3500);
    }
    idleTimerId = setTimeout(triggerIdleRoutine, 14000);
  }

  window.addEventListener('mousemove', resetIdleTimer, { passive: true });
  window.addEventListener('touchstart', resetIdleTimer, { passive: true });
  window.addEventListener('keydown', resetIdleTimer, { passive: true });
  resetIdleTimer();

  // Saludo amistoso al volver arriba al taller
  let wasScrolledPastHero = false;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 350) {
      wasScrolledPastHero = true;
    } else if (window.scrollY === 0 && wasScrolledPastHero) {
      wasScrolledPastHero = false;
      if (speechBubble && speechText && !isTraveling) {
        speechText.textContent = '¡Hola de nuevo! 👋';
        speechBubble.style.opacity = '1';
        playSfx('step');
        setTimeout(() => {
          if (speechBubble) speechBubble.style.opacity = '0';
        }, 2600);
      }
    }
  }, { passive: true });

  // 7. Navbar y Sidebar: Visibilidad reactiva con scroll
  function updateNavVisibility() {
    const threshold = window.innerHeight * 0.4;
    const isPastHero = window.scrollY > threshold;
    if (navbar) {
      if (isPastHero) {
        navbar.classList.add('navbar-visible');
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-visible');
        navbar.classList.remove('navbar-scrolled');
      }
    }
    if (sidebarNav) {
      if (isPastHero) {
        sidebarNav.classList.add('sidebar-visible');
      } else {
        sidebarNav.classList.remove('sidebar-visible');
      }
    }
  }

  window.addEventListener('scroll', updateNavVisibility, { passive: true });
  updateNavVisibility();

})();
