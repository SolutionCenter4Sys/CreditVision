/**
 * CreditVision — redireciona docs para cv-shell (sidebar estática)
 * ou oculta sidebar quando carregado dentro do iframe.
 */
(function () {
  if (window !== window.top) {
    document.documentElement.classList.add('cv-embedded');
    var st = document.createElement('style');
    st.textContent =
      '.cv-embedded .sidebar{display:none!important}' +
      '.cv-embedded .app-shell{grid-template-columns:1fr!important}';
    document.head.appendChild(st);
    return;
  }

  var page = location.pathname.split('/').pop() || 'index.html';
  if (/^cv-shell\.html$/i.test(page)) return;
  if (!document.querySelector('.app-shell')) return;

  var q = 'p=' + encodeURIComponent(page + location.hash);
  location.replace('cv-shell.html?' + q);
})();
