/**
 * Shell CreditVision — sidebar fixa; só o iframe recarrega.
 */
(function () {
  const iframe = document.getElementById('cv-main');
  const sidebar = document.querySelector('.sidebar');
  if (!iframe || !sidebar) return;

  const SCROLL_KEY = 'cv-shell-sidebar-scroll';

  function fileName(href) {
    if (!href) return '';
    return href.split('#')[0].split('/').pop() || 'index.html';
  }

  function saveScroll() {
    sessionStorage.setItem(SCROLL_KEY, String(sidebar.scrollTop));
  }

  function restoreScroll() {
    const v = sessionStorage.getItem(SCROLL_KEY);
    if (v != null) sidebar.scrollTop = parseInt(v, 10) || 0;
  }

  sidebar.addEventListener('scroll', saveScroll, { passive: true });

  function setActiveFromSrc(src) {
    let target = '';
    try {
      target = fileName(new URL(src, location.href).pathname);
    } catch (e) {
      target = fileName(src);
    }
    sidebar.querySelectorAll('.nav-item, .nav-subitem').forEach(function (el) {
      el.classList.remove('active');
      const href = el.getAttribute('href') || '';
      if (fileName(href) === target) el.classList.add('active');
    });
  }

  sidebar.addEventListener('click', function (e) {
    const a = e.target.closest('a.nav-item, a.nav-subitem');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('../') || href.startsWith('http')) return;

    saveScroll();

    if (href.includes('#')) {
      e.preventDefault();
      iframe.src = href;
      try {
        history.replaceState(null, '', 'cv-shell.html?p=' + encodeURIComponent(href));
      } catch (err) { /* ignore */ }
      setActiveFromSrc(href);
      restoreScroll();
      return;
    }

    e.preventDefault();
    iframe.src = href;
    try {
      history.replaceState(null, '', 'cv-shell.html?p=' + encodeURIComponent(href));
    } catch (err) { /* ignore */ }
    setActiveFromSrc(href);
    restoreScroll();
  });

  iframe.addEventListener('load', function () {
    setActiveFromSrc(iframe.src);
    restoreScroll();
  });

  const params = new URLSearchParams(location.search);
  const start = params.get('p') || 'index.html';
  iframe.src = start;
  setActiveFromSrc(start);
  restoreScroll();
  requestAnimationFrame(restoreScroll);
})();
