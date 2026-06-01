window.FactoryOS = window.FactoryOS || {};
(function (app) {
  var validRoutes = ['#dashboard', '#orders', '#production', '#qc', '#suppliers', '#shipments', '#documents', '#reports', '#settings'];
  function getRoute() { return validRoutes.indexOf(window.location.hash) >= 0 ? window.location.hash : '#dashboard'; }
  function scrollToTop() { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; }
  function syncRoute() { app.state.ui.route = getRoute(); scrollToTop(); if (app.ui) { app.ui.closeModal(); app.ui.closeDrawer(); } if (typeof app.renderApp === 'function') app.renderApp(); }
  function initRouter() { window.addEventListener('hashchange', syncRoute); if (!window.location.hash || validRoutes.indexOf(window.location.hash) === -1) { window.location.hash = '#dashboard'; } else { syncRoute(); } app.state.ui.route = getRoute(); }
  app.router = { initRouter: initRouter, getRoute: getRoute, validRoutes: validRoutes, scrollToTop: scrollToTop };
})(window.FactoryOS);
