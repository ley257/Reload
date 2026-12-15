document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Sticky Header Scroll State
  const header = document.getElementById('header');
  const handleScroll = () => {
    if (!header) return;
    if (window.scrollY > 16) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 3. Mobile Menu Toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const setMenuState = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    mobileMenu.classList.toggle('open', isOpen);
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isExpanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  // 4. Subtle Scroll Reveal Animations
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  // 5. Contact Form Validation & Submission
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formFeedback.className = 'form-feedback';
      formFeedback.textContent = '';

      const nombre = contactForm.nombre.value.trim();
      const telefono = contactForm.telefono.value.trim();
      const email = contactForm.email.value.trim();
      const localidad = contactForm.localidad.value.trim();
      const tipo = contactForm.tipo.value;
      const mensaje = contactForm.mensaje.value.trim();

      if (!nombre || !telefono || !email || !localidad || !tipo || !mensaje) {
        formFeedback.classList.add('error');
        formFeedback.textContent = 'Por favor, completá todos los campos obligatorios.';
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        formFeedback.classList.add('error');
        formFeedback.textContent = 'Por favor, ingresá un correo electrónico válido.';
        return;
      }

      // Build WhatsApp pre-filled message for immediate follow-up
      const waText = encodeURIComponent(
        `Hola RE-Load, soy ${nombre}.\n` +
        `Localidad: ${localidad}\n` +
        `Tipo de instalación: ${tipo}\n` +
        `Teléfono: ${telefono}\n` +
        `Email: ${email}\n` +
        `Consulta: ${mensaje}`
      );
      const waUrl = `https://wa.me/5491100000000?text=${waText}`;

      formFeedback.classList.add('success');
      formFeedback.innerHTML =
        `¡Gracias, ${nombre}! Recibimos tu consulta. Nuestro equipo técnico se comunicará a la brevedad. ` +
        `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; font-weight: 600;">También podés enviarla directo por WhatsApp</a>.`;

      contactForm.reset();
    });
  }
});
