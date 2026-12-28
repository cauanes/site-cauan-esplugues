/* Progressive UX/AX enhancements:
   1. Accessible mobile drawer with aria-expanded, focus restoration & direct WhatsApp CTA
   2. Smooth cross-page transitions (works on file:/// and web, bfcache-safe)
   3. Sticky header elevation + smart Floating Dock (Back-to-Top + WhatsApp booking)
*/
(function () {
  const root = document.documentElement;
  const isSpanish = root.lang && root.lang.toLowerCase().startsWith('es');
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const WA_MSG = isSpanish
    ? 'Hola%20Cauan%2C%20me%20gustar%C3%ADa%20agendar%20una%20primera%20sesi%C3%B3n%20de%20psicoterapia%20online.'
    : 'Ol%C3%A1%2C%20Cauan.%20Gostaria%20de%20agendar%20uma%20primeira%20conversa%20para%20psicoterapia.';
  const WA_URL = `https://wa.me/5541996249067?text=${WA_MSG}`;
  const WA_ICON =
    '<svg class="wa-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>' +
    '</svg>';

  // Always clear transition state on load or bfcache restore (Back/Forward button)
  const clearLeaving = () => root.classList.remove('is-leaving');
  clearLeaving();
  window.addEventListener('pageshow', clearLeaving);

  // 1. Mobile navigation drawer
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const dialog = document.querySelector('dialog.mobile-nav');

  if (openBtn && dialog) {
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.setAttribute('aria-haspopup', 'dialog');

    // Add direct WhatsApp booking CTA inside mobile drawer footer
    if (!dialog.querySelector('.mobile-nav-foot')) {
      const foot = document.createElement('div');
      foot.className = 'mobile-nav-foot';
      foot.innerHTML =
        `<a class="btn btn-primary" href="${WA_URL}" target="_blank" rel="noopener noreferrer">` +
        `${WA_ICON}${isSpanish ? 'Agendar por WhatsApp ↗' : 'Agendar pelo WhatsApp ↗'}</a>` +
        `<p class="mobile-nav-meta">CRP 08/23.691 · ${isSpanish ? 'Atención 100% online (ES / PT)' : 'Atendimento 100% online (PT / ES)'}</p>`;
      dialog.appendChild(foot);
    }

    const closeDrawer = () => {
      if (dialog.open) dialog.close();
      openBtn.setAttribute('aria-expanded', 'false');
    };

    openBtn.addEventListener('click', () => {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      openBtn.setAttribute('aria-expanded', 'true');
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeDrawer);
    }

    dialog.addEventListener('close', () => {
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.focus({ preventScroll: true });
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeDrawer();
    });

    dialog.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // 2. Smooth page-to-page transitions (graceful fade on navigation)
  if (!prefersReduced) {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const link = e.target.closest('a[href]');
      if (!link) return;
      if (link.target && link.target !== '_self') return;
      if (link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let dest;
      try {
        dest = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      const isLocalFile = window.location.protocol === 'file:' && dest.protocol === 'file:';
      const isSameOrigin = !isLocalFile && dest.origin === window.location.origin;
      if (!isLocalFile && !isSameOrigin) return;

      if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
        if (dest.hash) return;
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const supportsNativeMpaVt =
        !isLocalFile && 'onpagereveal' in window && CSS && CSS.supports && CSS.supports('view-transition-name: none');
      if (supportsNativeMpaVt) return;

      e.preventDefault();
      root.classList.add('is-leaving');
      window.setTimeout(() => {
        window.location.href = dest.href;
      }, 150);
    });
  }

  // 3. Sticky header elevation + Smart Floating Dock (Back-to-Top + WhatsApp booking)
  const header = document.querySelector('.site-header');

  const dock = document.createElement('div');
  dock.className = 'floating-dock';

  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'back-to-top';
  topBtn.setAttribute('aria-label', isSpanish ? 'Volver arriba' : 'Voltar ao topo');
  topBtn.textContent = isSpanish ? '↑ Arriba' : '↑ Topo';
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  const waLink = document.createElement('a');
  waLink.className = 'wa-float';
  waLink.href = WA_URL;
  waLink.target = '_blank';
  waLink.rel = 'noopener noreferrer';
  waLink.setAttribute(
    'aria-label',
    isSpanish ? 'Agendar primera entrevista por WhatsApp' : 'Agendar primeira conversa pelo WhatsApp'
  );
  waLink.innerHTML =
    WA_ICON + '<span><span class="wa-label-long">Agendar · </span>WhatsApp</span>';

  dock.appendChild(topBtn);
  dock.appendChild(waLink);
  document.body.appendChild(dock);

  // Avoid showing two competing WhatsApp buttons simultaneously on the initial Hero screen
  const heroWaBtn = document.querySelector('.hero a[href*="wa.me"]');
  if (heroWaBtn && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          waLink.classList.toggle('is-hidden', entry.isIntersecting);
        });
      },
      { threshold: 0.2 }
    );
    io.observe(heroWaBtn);
  }

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 16);
    topBtn.classList.toggle('is-visible', y > 480);
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();
})();
