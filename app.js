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

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : 'Solicitar asesoramiento';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }

      const waText = encodeURIComponent(
        `Hola Veltor Energy, soy ${nombre}.\n` +
        `Localidad: ${localidad}\n` +
        `Tipo de instalación: ${tipo}\n` +
        `Teléfono: ${telefono}\n` +
        `Email: ${email}\n` +
        `Consulta: ${mensaje}`
      );
      const waUrl = `https://wa.me/5491141746077?text=${waText}`;

      // If opened locally via file://, FormSubmit AJAX is blocked by CORS (Origin: null)
      if (window.location.protocol === 'file:') {
        const mailSubject = encodeURIComponent(`Consulta Veltor Energy - ${nombre}`);
        const mailBody = encodeURIComponent(
          `Nombre y apellido: ${nombre}\n` +
          `Teléfono: ${telefono}\n` +
          `Correo electrónico: ${email}\n` +
          `Localidad: ${localidad}\n` +
          `Tipo de instalación: ${tipo}\n\n` +
          `Mensaje:\n${mensaje}`
        );
        window.location.href = `mailto:ivandimiero@gmail.com?subject=${mailSubject}&body=${mailBody}`;

        formFeedback.classList.add('success');
        formFeedback.innerHTML =
          `Se abrió tu cliente de correo para enviar la solicitud a <strong>ivandimiero@gmail.com</strong>. ` +
          `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; font-weight: 600;">También podés enviarla directo por WhatsApp</a>.`;

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
        contactForm.reset();
        return;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      fetch('https://formsubmit.co/ajax/ivandimiero@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          _subject: `Nueva consulta web Veltor Energy - ${nombre} (${localidad})`,
          Nombre: nombre,
          Telefono: telefono,
          Email: email,
          Localidad: localidad,
          'Tipo de instalacion': tipo,
          Mensaje: mensaje,
        }),
      })
        .then((response) => {
          clearTimeout(timeoutId);
          if (!response.ok) throw new Error('Error en el envío');
          return response.json();
        })
        .then(() => {
          formFeedback.classList.add('success');
          formFeedback.innerHTML =
            `¡Gracias, ${nombre}! Tu solicitud fue enviada a nuestro equipo. ` +
            `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; font-weight: 600;">También podés enviarla directo por WhatsApp</a>.`;
          contactForm.reset();
        })
        .catch(() => {
          const mailSubject = encodeURIComponent(`Consulta Veltor Energy - ${nombre}`);
          const mailBody = encodeURIComponent(
            `Nombre y apellido: ${nombre}\n` +
            `Teléfono: ${telefono}\n` +
            `Correo electrónico: ${email}\n` +
            `Localidad: ${localidad}\n` +
            `Tipo de instalación: ${tipo}\n\n` +
            `Mensaje:\n${mensaje}`
          );
          const mailtoUrl = `mailto:ivandimiero@gmail.com?subject=${mailSubject}&body=${mailBody}`;

          formFeedback.classList.add('error');
          formFeedback.innerHTML =
            `No pudimos enviar el formulario automáticamente. ` +
            `<a href="${mailtoUrl}" style="text-decoration: underline; font-weight: 600;">Hacé clic acá para enviarlo por correo</a> o ` +
            `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; font-weight: 600;">escribinos por WhatsApp</a>.`;
        })
        .finally(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        });
    });
  }

  // 6. Monthly Charging Cost Calculator (ARS)
  const simKm = document.getElementById('simKm');
  const simKmVal = document.getElementById('simKmVal');
  const simElecPrice = document.getElementById('simElecPrice');
  const simFuelPrice = document.getElementById('simFuelPrice');
  const simEvCons = document.getElementById('simEvCons');
  const simFuelCons = document.getElementById('simFuelCons');
  const resElecCost = document.getElementById('resElecCost');
  const resFuelCost = document.getElementById('resFuelCost');
  const resSavings = document.getElementById('resSavings');

  const formatARS = (val) => '$ ' + Math.round(val).toLocaleString('es-AR');

  const updateCostCalculator = () => {
    if (!simKm || !resElecCost) return;
    const km = Number(simKm.value) || 0;
    const elecPrice = Number(simElecPrice.value) || 0;
    const fuelPrice = Number(simFuelPrice.value) || 0;
    const evCons = Number(simEvCons.value) || 0;
    const fuelCons = Number(simFuelCons.value) || 0;

    if (simKmVal) {
      simKmVal.textContent = `${km.toLocaleString('es-AR')} km`;
    }

    const elecCost = (km / 100) * evCons * elecPrice;
    const fuelCost = (km / 100) * fuelCons * fuelPrice;
    const savings = Math.max(0, fuelCost - elecCost);
    const pct = fuelCost > 0 ? Math.round((savings / fuelCost) * 100) : 0;

    resElecCost.textContent = formatARS(elecCost);
    resFuelCost.textContent = formatARS(fuelCost);
    resSavings.textContent = `${formatARS(savings)} (${pct}%)`;
  };

  [simKm, simElecPrice, simFuelPrice, simEvCons, simFuelCons].forEach((el) => {
    if (el) el.addEventListener('input', updateCostCalculator);
  });
  updateCostCalculator();

  // 7. Domestic Charging Time Simulator
  const simVehicle = document.getElementById('simVehicle');
  const simSocRange = document.getElementById('simSocRange');
  const simPower = document.getElementById('simPower');
  const resEnergyKwh = document.getElementById('resEnergyKwh');
  const resChargeTime = document.getElementById('resChargeTime');
  const resChargeBar = document.getElementById('resChargeBar');

  const updateTimeSimulator = () => {
    if (!simVehicle || !resChargeTime) return;
    const batteryKwh = Number(simVehicle.value) || 60;
    const socFraction = Number(simSocRange.value) || 0.6;
    const powerKw = Number(simPower.value) || 7.4;

    const energyKwh = batteryKwh * socFraction;
    // Account for ~90% AC charging efficiency
    const totalHours = energyKwh / (powerKw * 0.9);
    const hours = Math.floor(totalHours);
    const mins = Math.round((totalHours - hours) * 60);

    if (resEnergyKwh) {
      resEnergyKwh.textContent = `${energyKwh.toFixed(1).replace('.', ',')} kWh`;
    }
    resChargeTime.textContent = `${hours} h ${mins.toString().padStart(2, '0')} min`;
    if (resChargeBar) {
      resChargeBar.style.width = `${Math.round(socFraction * 100)}%`;
    }
  };

  [simVehicle, simSocRange, simPower].forEach((el) => {
    if (el) el.addEventListener('change', updateTimeSimulator);
  });
  updateTimeSimulator();
});
