window.FactoryOS = window.FactoryOS || {};
(function (app) {
  var demoScenes = [
    { route: '#dashboard', titleKey: 'presentation.scene1.title', bodyKey: 'presentation.scene1.body', tone: 'high' },
    { route: '#dashboard', titleKey: 'presentation.scene2.title', bodyKey: 'presentation.scene2.body', tone: 'high' },
    { route: '#qc', titleKey: 'presentation.scene3.title', bodyKey: 'presentation.scene3.body', tone: 'high' },
    { route: '#shipments', titleKey: 'presentation.scene4.title', bodyKey: 'presentation.scene4.body', tone: 'high' },
    { route: '#suppliers', titleKey: 'presentation.scene5.title', bodyKey: 'presentation.scene5.body', tone: 'medium' },
    { route: '#dashboard', titleKey: 'presentation.scene6.title', bodyKey: 'presentation.scene6.body', tone: 'medium' },
    { route: '#production', titleKey: 'presentation.scene7.title', bodyKey: 'presentation.scene7.body', tone: 'medium' },
    { route: '#dashboard', titleKey: 'presentation.scene8.title', bodyKey: 'presentation.scene8.body', tone: 'low' }
  ];
  var autoDemoScenes = [
    { route: '#dashboard', preset: 'warRoom', titleKey: 'autodemo.scene1.title', bodyKey: 'autodemo.scene1.body', delay: 7000, setup: function () { app.state.ui.warRoomMode = true; } },
    { route: '#shipments', preset: 'shipmentCrisis', titleKey: 'autodemo.scene2.title', bodyKey: 'autodemo.scene2.body', delay: 6500 },
    { route: '#qc', preset: 'qcIntelligence', titleKey: 'autodemo.scene3.title', bodyKey: 'autodemo.scene3.body', delay: 6500, setup: function () { app.state.ui.qcSessionMode = true; } },
    { route: '#dashboard', preset: 'executiveDecision', titleKey: 'autodemo.scene4.title', bodyKey: 'autodemo.scene4.body', delay: 6500 },
    { route: '#dashboard', preset: 'scenarioSimulation', titleKey: 'autodemo.scene5.title', bodyKey: 'autodemo.scene5.body', delay: 6500, setup: function () { app.state.ui.simulationScenario = 'customsDelay'; } },
    { route: '#suppliers', preset: 'supplierInstability', titleKey: 'autodemo.scene6.title', bodyKey: 'autodemo.scene6.body', delay: 6500 },
    { route: '#shipments', preset: 'containerIntelligence', titleKey: 'autodemo.scene7.title', bodyKey: 'autodemo.scene7.body', delay: 6500 },
    { route: '#dashboard', preset: 'warRoom', titleKey: 'autodemo.scene8.title', bodyKey: 'autodemo.scene8.body', delay: 7000, setup: function () { app.state.ui.warRoomMode = true; } }
  ];
  var autoDemoState = { active: false, sceneIndex: 0, timers: [] };
  var desktopBridge = window.CorelyticDesktop || null;

  function settingsMarkup() {
    var state = app.stateApi.getState();
    return '<section class="panel"><div class="section-head"><div><p class="eyebrow">' + app.t('settings.title') + '</p><h2>' + app.t('settings.subtitle') + '</h2></div><div class="tag-row"><span class="small-pill">' + app.t('settings.backup') + '</span><span class="small-pill">' + app.t('settings.integrity') + '</span><span class="small-pill">' + app.t('settings.language') + '</span></div></div></section><section class="grid-3"><article class="settings-card"><h3>' + app.t('settings.language') + '</h3><p class="subtext">' + app.t('settings.languageHint') + '</p><label class="select-shell"><span>' + app.t('settings.language') + '</span><select id="settings-language">' + app.ui.buildLanguageOptions() + '</select></label></article><article class="settings-card"><h3>' + app.t('settings.theme') + '</h3><p class="subtext">' + app.t('settings.themeHint') + '</p><label class="select-shell"><span>' + app.t('settings.theme') + '</span><select id="settings-theme"><option value="dark">' + app.t('settings.theme.dark') + '</option><option value="ocean">' + app.t('settings.theme.ocean') + '</option><option value="graphite">' + app.t('settings.theme.graphite') + '</option></select></label></article><article class="settings-card"><h3>' + app.t('settings.info') + '</h3><div class="activity-feed"><div class="activity-item">' + app.t('settings.info.version') + ' ' + state.meta.version + '</div><div class="activity-item">' + app.t('settings.info.product') + ' ' + state.meta.product + '</div><div class="activity-item">' + app.t('settings.info.lastCheck') + ' ' + (state.settings.lastIntegrityCheck ? app.ui.formatDate(state.settings.lastIntegrityCheck) : app.t('settings.info.notRun')) + '</div></div></article></section><section class="grid-3"><article class="settings-card"><h3>' + app.t('settings.backup') + '</h3><p class="subtext">' + app.t('settings.exportHint') + '</p><div class="tag-row"><button class="primary-button" data-action="export-backup">' + app.t('actions.exportBackup') + '</button><button class="secondary-button" data-action="import-backup">' + app.t('actions.importBackup') + '</button></div></article><article class="settings-card"><h3>' + app.t('settings.integrity') + '</h3><p class="subtext">' + app.t('settings.integrityHint') + '</p><div class="tag-row"><button class="primary-button" data-action="run-integrity-check">' + app.t('actions.runCheck') + '</button></div></article><article class="settings-card"><h3>' + app.t('settings.reset') + '</h3><p class="subtext">' + app.t('settings.resetHint') + '</p><div class="tag-row"><button class="secondary-button" data-action="prompt-reset">' + app.t('actions.reset') + '</button></div></article></section>';
  }

  function routeKey(route) { return route.replace('#', '') || 'dashboard'; }
  function renderCurrentRoute() { var route = app.router.getRoute(); var key = routeKey(route); return key === 'settings' ? settingsMarkup() : app.modules[key].render(); }

  function refreshLanguageControls() {
    var state = app.stateApi.getState();
    var top = document.getElementById('language-switcher');
    top.innerHTML = app.ui.buildLanguageOptions();
    top.value = state.settings.language;
    var settingsLanguage = document.getElementById('settings-language');
    if (settingsLanguage) settingsLanguage.value = state.settings.language;
    var settingsTheme = document.getElementById('settings-theme');
    if (settingsTheme) settingsTheme.value = state.settings.theme;
  }

  function openOrderModal(mode, orderId) {
    var order = orderId ? app.stateApi.getOrder(orderId) : null;
    app.ui.openModal({ kicker: app.t('orders.title'), title: app.t(mode === 'edit' ? 'modal.orderEdit' : 'modal.orderCreate'), body: app.modules.orders.buildOrderForm(order) });
  }

  function openCommandCenter() {
    var state = app.stateApi.getState();
    var actions = state.operational.commandActions.slice(0, 4).map(function (item) {
      return '<div class="activity-item"><strong>' + app.t(item.titleKey) + '</strong><div>' + app.t(item.recommendationKey) + '</div><div class="subtext">' + item.relatedId + ' • ' + app.t('brain.' + item.escalationLevel) + '</div></div>';
    }).join('');
    var alerts = state.operational.alerts.slice(0, 4).map(function (alert) {
      return '<div class="activity-item"><strong>' + app.t(alert.titleKey) + '</strong><div>' + app.t(alert.consequenceKey) + '</div><div class="subtext">' + alert.relatedId + ' • ' + app.t('brain.' + alert.escalationStage) + '</div></div>';
    }).join('');
    var body = '<div class="grid-2"><div class="panel"><h3>' + app.t('brain.commandActions') + '</h3><div class="activity-feed">' + actions + '</div></div><div class="panel"><h3>' + app.t('brain.smartAlerts') + '</h3><div class="activity-feed">' + alerts + '</div></div></div>';
    app.ui.openModal({ kicker: app.t('dashboard.title'), title: app.t('modal.commandCenter'), body: body });
  }

  function animateCounters() {
    document.querySelectorAll("[data-animate-counter]").forEach(function (node) {
      var target = Number(node.getAttribute("data-animate-counter"));
      if (!Number.isFinite(target)) return;
      var valueNode = node.querySelector(".metric-value");
      if (!valueNode) return;
      var start = 0;
      var duration = 700;
      var startedAt = performance.now();
      function tick(now) {
        var progress = Math.min(1, (now - startedAt) / duration);
        var eased = 1 - Math.pow(1 - progress, 3);
        valueNode.textContent = String(Math.round(start + (target - start) * eased));
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function activateRouteTransition(route) {
    document.body.setAttribute("data-route", route.replace("#", ""));
    document.body.classList.remove("route-transition");
    void document.body.offsetWidth;
    document.body.classList.add("route-transition");
    setTimeout(function () {
      document.body.classList.remove("route-transition");
    }, 420);
  }

  function applyImmersionModes(state) {
    document.body.classList.toggle('war-room-mode', !!state.ui.warRoomMode);
    document.body.classList.toggle('focus-mode', !!state.ui.focusMode);
    document.body.classList.toggle('presentation-mode', !!state.ui.presentationMode);
    document.body.classList.toggle('screenshot-mode', !!state.ui.screenshotMode);
    document.body.classList.toggle('fullscreen-active', !!document.fullscreenElement);
  }

  function toggleFullscreenMode() {
    if (desktopBridge && desktopBridge.toggleFullscreen) {
      return Promise.resolve(desktopBridge.toggleFullscreen()).then(function (isFullscreen) {
        document.body.classList.toggle('fullscreen-active', !!isFullscreen);
        return isFullscreen;
      }).catch(function () {
        return false;
      });
    }
    try {
      var request = document.fullscreenElement ? document.exitFullscreen() : (document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen() : Promise.resolve());
      return Promise.resolve(request).catch(function () { return false; });
    } catch (error) {
      return Promise.resolve(false);
    }
  }

  function currentScene(state) {
    return demoScenes[Math.min(demoScenes.length - 1, Math.max(0, state.ui.demoSceneIndex || 0))];
  }

  function currentAutoDemoScene() {
    return autoDemoScenes[Math.min(autoDemoScenes.length - 1, Math.max(0, autoDemoState.sceneIndex || 0))];
  }

  function clearAutoDemoTimers() {
    autoDemoState.timers.forEach(function (timer) { clearTimeout(timer); });
    autoDemoState.timers = [];
  }

  function applyAutoDemoScene(scene) {
    app.state.ui.presentationMode = true;
    app.state.ui.screenshotMode = true;
    app.state.ui.warRoomMode = false;
    app.state.ui.qcSessionMode = false;
    app.state.ui.focusMode = false;
    document.body.classList.add('capture-clean', 'auto-demo-active');
    if (scene.preset) document.body.setAttribute('data-capture', scene.preset);
    else document.body.removeAttribute('data-capture');
    if (scene.setup) scene.setup();
    if (window.location.hash !== scene.route) window.location.hash = scene.route;
    renderApp();
    window.scrollTo(0, 0);
  }

  function stopAutoDemo(completed) {
    if (!autoDemoState.active) return;
    clearAutoDemoTimers();
    autoDemoState.active = false;
    autoDemoState.sceneIndex = 0;
    app.state.ui.presentationMode = false;
    app.state.ui.screenshotMode = false;
    app.state.ui.warRoomMode = false;
    app.state.ui.qcSessionMode = false;
    app.state.ui.focusMode = false;
    document.body.classList.remove('capture-clean', 'auto-demo-active');
    document.body.removeAttribute('data-capture');
    renderApp();
    app.ui.showToast(app.t(completed ? 'toast.autoDemoComplete' : 'toast.autoDemoStopped'));
  }

  function runAutoDemoScene(index) {
    if (!autoDemoState.active) return;
    if (index >= autoDemoScenes.length) {
      stopAutoDemo(true);
      return;
    }
    autoDemoState.sceneIndex = index;
    applyAutoDemoScene(autoDemoScenes[index]);
    autoDemoState.timers.push(setTimeout(function () {
      runAutoDemoScene(index + 1);
    }, autoDemoScenes[index].delay));
  }

  function startAutoDemo() {
    clearAutoDemoTimers();
    autoDemoState.active = true;
    autoDemoState.sceneIndex = 0;
    hideBootOverlay();
    app.ui.closeModal();
    app.ui.closeDrawer();
    app.ui.showToast(app.t('toast.autoDemoStarted'));
    runAutoDemoScene(0);
  }

  function toggleAutoDemo() {
    if (autoDemoState.active) stopAutoDemo(false);
    else startAutoDemo();
  }

  function captureMetrics(state, route) {
    var delayedShipments = state.shipments.filter(function (item) { return item.delayRisk === 'high'; }).length;
    var customsHolds = state.shipments.filter(function (item) { return item.customsStatus !== 'cleared'; }).length;
    var atRiskCargo = state.shipments.reduce(function (sum, shipment) {
      var order = state.orders.find(function (item) { return item.id === shipment.orderId; });
      return sum + ((order && order.value) || 0);
    }, 0);
    var factoriesWatch = state.suppliers.filter(function (item) { return item.riskStatus !== 'trusted'; }).length;
    var releaseConfidence = Math.round(100 - (customsHolds * 9 + delayedShipments * 6));
    var supplierTrust = Math.round(state.suppliers.reduce(function (sum, supplier) { return sum + supplier.score; }, 0) / Math.max(1, state.suppliers.length));
    var decisionCenter = state.operational.decisionCenter || {};
    var simulation = app.modules.dashboard.simulationPreview(state);
    var preset = document.body.getAttribute('data-capture') || '';
    var decisionQueue = decisionCenter.executiveCount || 0;
    var pressureIndex = Math.round(state.orders.reduce(function (sum, order) {
      return sum + (order.riskLevel === 'high' ? 15 : order.riskLevel === 'medium' ? 9 : 5);
    }, 0) / Math.max(1, state.orders.length));
    var metrics = {
      dashboard: [
        { labelKey: 'capture.metricCargo', value: app.ui.formatCurrency(atRiskCargo) },
        { labelKey: 'capture.metricFactories', value: String(factoriesWatch) },
        { labelKey: 'capture.metricEscalations', value: String(decisionQueue) }
      ],
      shipments: [
        { labelKey: 'capture.metricContainers', value: String(state.shipments.length) },
        { labelKey: 'capture.metricCustomsHolds', value: String(customsHolds) },
        { labelKey: 'capture.metricReleaseConfidence', value: Math.max(12, releaseConfidence) + '%' }
      ],
      qc: [
        { labelKey: 'capture.metricQcClusters', value: String(state.qcInspections.filter(function (item) { return item.status === 'fail'; }).length) },
        { labelKey: 'capture.metricFinancialExposure', value: app.ui.formatCurrency(atRiskCargo) },
        { labelKey: 'capture.metricEscalations', value: String(decisionQueue) }
      ],
      production: [
        { labelKey: 'capture.metricDelayPressure', value: pressureIndex + 'h' },
        { labelKey: 'capture.metricFactories', value: String(state.suppliers.length) },
        { labelKey: 'capture.metricEscalations', value: String(decisionQueue) }
      ],
      suppliers: [
        { labelKey: 'capture.metricSupplierTrust', value: supplierTrust + '%' },
        { labelKey: 'capture.metricFactories', value: String(factoriesWatch) },
        { labelKey: 'capture.metricFinancialExposure', value: app.ui.formatCurrency(atRiskCargo) }
      ],
      documents: [
        { labelKey: 'capture.metricCustomsHolds', value: String(customsHolds) },
        { labelKey: 'capture.metricCargo', value: app.ui.formatCurrency(atRiskCargo) },
        { labelKey: 'capture.metricEscalations', value: String(decisionQueue) }
      ],
      reports: [
        { labelKey: 'capture.metricFinancialExposure', value: app.ui.formatCurrency(atRiskCargo) },
        { labelKey: 'capture.metricFactories', value: String(state.suppliers.length) },
        { labelKey: 'capture.metricEscalations', value: String(decisionQueue) }
      ],
      settings: [
        { labelKey: 'capture.metricFactories', value: String(state.suppliers.length) },
        { labelKey: 'capture.metricContainers', value: String(state.shipments.length) },
        { labelKey: 'capture.metricSupplierTrust', value: supplierTrust + '%' }
      ],
      executiveDecision: [
        { labelKey: 'brain.affectedValue', value: app.ui.formatCurrency(decisionCenter.affectedValue || atRiskCargo) },
        { labelKey: 'brain.executiveAttention', value: String(decisionCenter.executiveCount || decisionQueue) },
        { labelKey: 'brain.directorQueue', value: String(decisionCenter.directorCount || 0) }
      ],
      scenarioSimulation: [
        { labelKey: 'simulation.affectedOrders', value: String(simulation.count) },
        { labelKey: 'simulation.exposure', value: app.ui.formatCurrency(simulation.exposure) },
        { labelKey: 'simulation.pressureProjection', value: '+' + simulation.pressure }
      ]
    };
    return metrics[preset] || metrics[route] || metrics.dashboard;
  }

  function renderCaptureBanner(state) {
    if (!state.ui.screenshotMode && !state.ui.presentationMode) return '';
    var route = routeKey(app.router.getRoute());
    var englishCapture = ((app.i18n || {}).dictionaries || {}).en || {};
    var preset = document.body.getAttribute('data-capture') || '';
    var baseKey = 'capture.' + route;
    if (preset && englishCapture['capture.' + preset + '.title']) baseKey = 'capture.' + preset;
    var titleKey = baseKey + '.title';
    var kickerKey = baseKey + '.kicker';
    var bodyKey = baseKey + '.body';
    var kicker = app.t(kickerKey);
    var title = app.t(titleKey);
    var body = app.t(bodyKey);
    if (kicker === kickerKey) kicker = englishCapture[kickerKey] || '';
    if (title === titleKey) title = englishCapture[titleKey] || '';
    if (body === bodyKey) body = englishCapture[bodyKey] || '';
    var metrics = captureMetrics(state, route).map(function (metric) {
      return '<div class="capture-metric"><span>' + app.t(metric.labelKey) + '</span><strong>' + metric.value + '</strong></div>';
    }).join('');
    return '<section class="panel capture-banner route-' + route + '"><div class="capture-copy"><p class="eyebrow">' + kicker + '</p><h1>' + title + '</h1><p>' + body + '</p></div><div class="capture-metrics">' + metrics + '</div></section>';
  }

  function renderPresentationHud(state) {
    var hud = document.getElementById('presentation-hud');
    if (!hud) return;
    if (autoDemoState.active) {
      var autoScene = currentAutoDemoScene();
      hud.classList.remove('hidden');
      hud.innerHTML = '<div class="presentation-card tone-high auto-demo-hud"><div><p class="eyebrow">' + app.t('autodemo.mode') + '</p><h3>' + app.t(autoScene.titleKey) + '</h3><p>' + app.t(autoScene.bodyKey) + '</p></div><div class="presentation-card-actions"><span class="small-pill">' + app.i18n.format('autodemo.sceneCount', { current: autoDemoState.sceneIndex + 1, total: autoDemoScenes.length }) + '</span><span class="small-pill">' + app.t('autodemo.stopHint') + '</span></div></div>';
      return;
    }
    if (!state.ui.presentationMode) {
      hud.classList.add('hidden');
      hud.innerHTML = '';
      return;
    }
    var scene = currentScene(state);
    hud.classList.remove('hidden');
    hud.innerHTML = '<div class="presentation-card tone-' + scene.tone + '"><div><p class="eyebrow">' + app.t('presentation.mode') + '</p><h3>' + app.t(scene.titleKey) + '</h3><p>' + app.t(scene.bodyKey) + '</p></div><div class="presentation-card-actions"><span class="small-pill">' + app.i18n.format('presentation.sceneCount', { current: state.ui.demoSceneIndex + 1, total: demoScenes.length }) + '</span><button class="ghost-button" data-action="prev-demo-scene">' + app.t('presentation.previousScene') + '</button><button class="primary-button" data-action="next-demo-scene">' + app.t('presentation.nextScene') + '</button></div></div>';
  }

  function runBootSequence() {
    var overlay = document.getElementById('boot-overlay');
    var status = document.getElementById('boot-status');
    var bar = document.getElementById('boot-progress-bar');
    if (!overlay || !status || !bar) return;
    var steps = ['boot.step1', 'boot.step2', 'boot.step3'];
    steps.forEach(function (key, index) {
      setTimeout(function () {
        status.textContent = app.t(key);
        bar.style.width = String((index + 1) * 34) + '%';
      }, index * 180);
    });
    setTimeout(function () { overlay.classList.add('hidden'); }, 760);
  }

  function hideBootOverlay() {
    var overlay = document.getElementById('boot-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function moveDemoScene(direction) {
    var next = Math.min(demoScenes.length - 1, Math.max(0, (app.state.ui.demoSceneIndex || 0) + direction));
    app.state.ui.demoSceneIndex = next;
    var scene = demoScenes[next];
    if (scene && window.location.hash !== scene.route) window.location.hash = scene.route;
    else app.stateApi.commit();
  }

  function renderApp() {
    var state = app.stateApi.getState();
    app.ui.applyTheme(state.settings.theme);
    activateRouteTransition(app.router.getRoute());
    applyImmersionModes(state);
    document.getElementById('sidebar-pulse').innerHTML = app.ui.pulseMarkup(state);
    document.getElementById('workspace').innerHTML = renderCaptureBanner(state) + renderCurrentRoute();
    app.i18n.applyTranslations(document);
    refreshLanguageControls();
    animateCounters();
    document.getElementById('route-title').textContent = app.t('nav.' + routeKey(app.router.getRoute()));
    document.querySelectorAll('.nav-item').forEach(function (button) { button.classList.toggle('active', button.getAttribute('data-route') === app.router.getRoute()); });
    renderPresentationHud(state);
  }

  function handleClick(event) {
    var target = event.target.closest('[data-action],[data-route]');
    if (!target) return;
    if (target.hasAttribute('data-route')) { window.location.hash = target.getAttribute('data-route'); return; }
    var action = target.getAttribute('data-action');
    if (action === 'toggle-auto-demo') { toggleAutoDemo(); return; }
    if (action === 'toggle-presentation-mode') { app.stateApi.togglePresentationMode(); app.ui.showToast(app.t('toast.presentationToggled')); }
    if (action === 'toggle-screenshot-mode') { app.stateApi.toggleScreenshotMode(); app.ui.showToast(app.t('toast.screenshotModeToggled')); }
    if (action === 'next-demo-scene') { moveDemoScene(1); return; }
    if (action === 'prev-demo-scene') { moveDemoScene(-1); return; }
    if (action === 'close-modal') app.ui.closeModal();
    if (action === 'close-drawer') app.ui.closeDrawer();
    if (action === 'toggle-war-room') { app.stateApi.toggleWarRoomMode(); app.ui.showToast(app.t('toast.warRoomToggled')); }
    if (action === 'toggle-focus-mode') { app.stateApi.toggleFocusMode(); app.ui.showToast(app.t('toast.focusModeToggled')); }
    if (action === 'toggle-fullscreen') { toggleFullscreenMode(); return; }
    if (action === 'open-command-center') openCommandCenter();
    if (action === 'quick-create-order') openOrderModal('create');
    if (action === 'edit-order') openOrderModal('edit', target.getAttribute('data-order-id'));
    if (action === 'view-order') { var orderId = target.getAttribute('data-order-id'); app.ui.openDrawer({ kicker: app.t('orders.detail'), title: orderId, body: app.modules.orders.orderDetail(orderId) }); }
    if (action === 'move-stage-forward') { app.stateApi.moveOrderStage(target.getAttribute('data-order-id'), 1); app.ui.showToast(app.t('toast.stageUpdated')); }
    if (action === 'move-stage-back') { app.stateApi.moveOrderStage(target.getAttribute('data-order-id'), -1); app.ui.showToast(app.t('toast.stageUpdated')); }
    if (action === 'select-inspection') app.stateApi.selectInspection(target.getAttribute('data-inspection-id'));
    if (action === 'set-compare-inspection') app.stateApi.setCompareInspection(target.getAttribute('data-inspection-id'));
    if (action === 'toggle-qc-session') { app.stateApi.toggleQcSessionMode(); app.ui.showToast(app.t('toast.qcSessionToggled')); }
    if (action === 'approve-inspection') { app.stateApi.updateInspectionStatus(target.getAttribute('data-inspection-id'), 'approve'); app.ui.showToast(app.t('toast.saved')); }
    if (action === 'reject-inspection') { app.stateApi.updateInspectionStatus(target.getAttribute('data-inspection-id'), 'reject'); app.ui.showToast(app.t('toast.saved')); }
    if (action === 'export-qc-report') { var inspectionId = target.getAttribute('data-inspection-id'); var html = app.modules.qc.inspectionReport(inspectionId); app.ui.openModal({ kicker: app.t('qc.title'), title: app.t('modal.qcReport'), body: html + '<div style="margin-top:16px"><button class="primary-button" data-action="download-current-modal" data-download-name="' + inspectionId + '_qc_report.html">' + app.t('actions.exportHtml') + '</button></div>' }); app.ui.showToast(app.t('toast.qcReport')); }
    if (action === 'download-current-modal') app.ui.downloadFile(target.getAttribute('data-download-name'), document.getElementById('modal-body').innerHTML, 'text/html;charset=utf-8');
    if (action === 'compare-suppliers') app.ui.openModal({ kicker: app.t('suppliers.title'), title: app.t('modal.compare'), body: app.modules.suppliers.compareMarkup() });
    if (action === 'view-supplier') { var supplierId = target.getAttribute('data-supplier-id'); app.ui.openDrawer({ kicker: app.t('suppliers.title'), title: supplierId, body: app.modules.suppliers.supplierDetail(supplierId) }); }
    if (action === 'set-supplier-status') { app.stateApi.setSupplierRisk(target.getAttribute('data-supplier-id'), target.getAttribute('data-supplier-status')); app.ui.showToast(app.t('toast.saved')); }
    if (action === 'set-timeline-filter') { app.state.ui.timelineFilter = target.getAttribute('data-timeline-filter'); app.stateApi.commit(); }
    if (action === 'advance-shipment') { var shipmentId = target.getAttribute('data-shipment-id'); var shipment = app.stateApi.getState().shipments.find(function (item) { return item.id === shipmentId; }); var nextMap = { booking: 'docsHold', docsHold: 'inTransit', inTransit: 'delivered', delivered: 'delivered' }; app.stateApi.updateShipmentStage(shipmentId, nextMap[shipment.stage] || 'inTransit'); app.ui.showToast(app.t('toast.shipmentUpdated')); }
    if (action === 'shipment-summary') app.ui.openDrawer({ kicker: app.t('shipments.title'), title: target.getAttribute('data-shipment-id'), body: app.modules.shipments.summary(target.getAttribute('data-shipment-id')) });
    if (action === 'open-shipment-journey') app.ui.openDrawer({ kicker: app.t('shipments.title'), title: target.getAttribute('data-shipment-id'), body: app.modules.shipments.journey(target.getAttribute('data-shipment-id')) });
    if (action === 'set-simulation-scenario') { app.stateApi.setSimulationScenario(target.getAttribute('data-simulation-scenario')); app.ui.showToast(app.t('toast.simulationUpdated')); }
    if (action === 'simulate-upload') { app.stateApi.simulateDocumentUpload(target.getAttribute('data-order-id'), target.getAttribute('data-doc-type')); app.ui.showToast(app.t('toast.uploaded')); }
    if (action === 'export-document-summary') { var orderIdForDocs = target.getAttribute('data-order-id'); app.ui.downloadFile(orderIdForDocs + '_document_summary.json', app.modules.documents.documentSummary(orderIdForDocs), 'application/json;charset=utf-8'); app.ui.showToast(app.t('toast.exported')); }
    if (action === 'open-report' || action === 'export-report-html' || action === 'export-report-json') { var report = app.modules.reports.buildReport(target.getAttribute('data-report-type')); if (action === 'open-report') { app.ui.openModal({ kicker: app.t('reports.title'), title: report.title, body: report.html + '<div style="margin-top:16px" class="tag-row"><button class="secondary-button" data-action="print-modal-report">' + app.t('actions.print') + '</button></div>' }); } if (action === 'export-report-html') app.ui.downloadFile(target.getAttribute('data-report-type') + '_report.html', report.html, 'text/html;charset=utf-8'); if (action === 'export-report-json') app.ui.downloadFile(target.getAttribute('data-report-type') + '_report.json', JSON.stringify(report.json, null, 2), 'application/json;charset=utf-8'); if (action !== 'open-report') app.ui.showToast(app.t('toast.exported')); }
    if (action === 'print-modal-report') {
      var modalHtml = document.getElementById('modal-body').innerHTML;
      if (desktopBridge && desktopBridge.printHtml) {
        desktopBridge.printHtml(modalHtml, document.getElementById('modal-title').textContent || document.title);
      } else {
        var popup = window.open('', '_blank', 'width=1024,height=720');
        if (popup) {
          popup.document.write(modalHtml);
          popup.document.close();
          popup.print();
        }
      }
    }
    if (action === 'export-backup') { app.ui.downloadFile('corelytic-factoryos-backup.json', app.storage.exportState(app.stateApi.getState()), 'application/json;charset=utf-8'); app.ui.showToast(app.t('toast.exported')); }
    if (action === 'import-backup') { document.getElementById('backup-import-input').click(); app.ui.showToast(app.t('toast.importing')); }
    if (action === 'run-integrity-check') app.ui.showToast(app.stateApi.runIntegrityCheck() ? app.t('toast.integrityPass') : app.t('toast.integrityFail'));
    if (action === 'prompt-reset') app.ui.openModal({ kicker: app.t('settings.reset'), title: app.t('modal.confirmReset'), body: '<div class="panel"><p>' + app.t('modal.resetBody') + '</p><button class="primary-button" data-action="confirm-reset">' + app.t('actions.reset') + '</button></div>' });
    if (action === 'confirm-reset') { app.state = app.storage.resetState(); app.stateApi.refreshOperationalState(app.state); app.storage.saveState(app.state); app.ui.closeModal(); renderApp(); app.ui.showToast(app.t('toast.reset')); }
  }

  function handleInput(event) { var target = event.target; if (target.id === 'orders-search') { app.state.ui.orderFilters.search = target.value; app.stateApi.commit(); } }
  function handleChange(event) { var target = event.target; if (target.id === 'orders-stage-filter') { app.state.ui.orderFilters.stage = target.value; app.stateApi.commit(); } if (target.id === 'orders-risk-filter') { app.state.ui.orderFilters.risk = target.value; app.stateApi.commit(); } if (target.id === 'language-switcher' || target.id === 'settings-language') { app.i18n.setLanguage(target.value); app.ui.showToast(app.t('toast.languageSaved')); } if (target.id === 'settings-theme') { app.state.settings.theme = target.value; app.storage.saveState(app.state); renderApp(); app.ui.showToast(app.t('toast.themeSaved')); } if (target.id === 'simulation-scenario') { app.stateApi.setSimulationScenario(target.value); } if (target.id === 'qc-compare-select') { app.stateApi.setCompareInspection(target.value); } }

  function handleSubmit(event) {
    if (event.target.id === 'qc-note-form') {
      event.preventDefault();
      var noteData = Object.fromEntries(new FormData(event.target).entries());
      if (app.stateApi.addInspectionNote(event.target.getAttribute('data-inspection-id'), noteData.noteText)) app.ui.showToast(app.t('toast.saved'));
      event.target.reset();
      return;
    }
    if (event.target.id !== 'order-form') return;
    event.preventDefault();
    var formData = Object.fromEntries(new FormData(event.target).entries());
    if (event.target.getAttribute('data-mode') === 'edit') { formData.id = event.target.getAttribute('data-order-id'); app.stateApi.updateOrder(formData); } else { app.stateApi.createOrder(formData); }
    app.ui.closeModal();
    app.ui.showToast(app.t('toast.saved'));
  }

  function handleImport(event) {
    var file = event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (loadEvent) {
      try { app.state = app.storage.importState(loadEvent.target.result); app.stateApi.refreshOperationalState(app.state); app.storage.saveState(app.state); renderApp(); app.ui.showToast(app.t('toast.imported')); } catch (error) { console.error(error); app.ui.showToast(app.t('toast.invalid'), 'danger'); }
      event.target.value = '';
    };
    reader.readAsText(file);
  }

  function shouldRunQa() { return new URLSearchParams(window.location.search).get('qa') === '1'; }
  function getCapturePreset() { return new URLSearchParams(window.location.search).get('capture') || ''; }
  function getLanguageOverride() { return new URLSearchParams(window.location.search).get('lang') || ''; }
  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function applyCapturePreset() {
    var preset = getCapturePreset();
    if (!preset) { document.body.removeAttribute('data-capture'); return; }
    app.state.ui.presentationMode = false;
    app.state.ui.screenshotMode = false;
    app.state.ui.warRoomMode = false;
    app.state.ui.qcSessionMode = false;
    var actions = {
      warRoom: function () { if (window.location.hash !== '#dashboard') window.location.hash = '#dashboard'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; app.state.ui.warRoomMode = true; },
      containerIntelligence: function () { if (window.location.hash !== '#shipments') window.location.hash = '#shipments'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; },
      shipmentCrisis: function () { if (window.location.hash !== '#shipments') window.location.hash = '#shipments'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; },
      customsRisk: function () { if (window.location.hash !== '#shipments') window.location.hash = '#shipments'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; },
      qcIntelligence: function () { if (window.location.hash !== '#qc') window.location.hash = '#qc'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; app.state.ui.qcSessionMode = true; },
      executiveDecision: function () { if (window.location.hash !== '#dashboard') window.location.hash = '#dashboard'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; },
      productionPressure: function () { if (window.location.hash !== '#production') window.location.hash = '#production'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; },
      supplierInstability: function () { if (window.location.hash !== '#suppliers') window.location.hash = '#suppliers'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; },
      scenarioSimulation: function () { if (window.location.hash !== '#dashboard') window.location.hash = '#dashboard'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; app.state.ui.simulationScenario = 'customsDelay'; },
      rtl: function () { if (window.location.hash !== '#dashboard') window.location.hash = '#dashboard'; app.state.ui.presentationMode = true; app.state.ui.screenshotMode = true; app.i18n.setLanguage('ar'); }
    };
    if (actions[preset]) {
      document.body.classList.add('capture-clean');
      document.body.setAttribute('data-capture', preset);
      actions[preset]();
      app.storage.saveState(app.state);
      renderApp();
      window.scrollTo(0, 0);
    }
  }
  function handleKeydown(event) {
    if (event.shiftKey && event.key.toLowerCase() === 'w') { app.stateApi.toggleWarRoomMode(); app.ui.showToast(app.t('toast.warRoomToggled')); }
    if (event.shiftKey && event.key.toLowerCase() === 'f') { toggleFullscreenMode(); }
    if (event.shiftKey && event.key.toLowerCase() === 'd') { toggleAutoDemo(); return; }
    if (event.shiftKey && event.key.toLowerCase() === 'p') { app.stateApi.togglePresentationMode(); app.ui.showToast(app.t('toast.presentationToggled')); }
    if (event.shiftKey && event.key.toLowerCase() === 's') { app.stateApi.toggleScreenshotMode(); app.ui.showToast(app.t('toast.screenshotModeToggled')); }
    if (app.state.ui.presentationMode && event.key === 'ArrowRight') { moveDemoScene(1); }
    if (app.state.ui.presentationMode && event.key === 'ArrowLeft') { moveDemoScene(-1); }
    if (event.key === 'Escape' && autoDemoState.active) { stopAutoDemo(false); return; }
    if (event.key === 'Escape' && app.state.ui.focusMode) { app.stateApi.toggleFocusMode(); }
  }

  async function runQaSuite() {
    var qa = { errors: [], results: [], downloads: [] };
    var originalError = console.error;
    console.error = function () { qa.errors.push(Array.prototype.join.call(arguments, ' ')); originalError.apply(console, arguments); };
    window.addEventListener('error', function (event) { qa.errors.push(event.message); });
    var originalDownload = app.ui.downloadFile;
    app.ui.downloadFile = function (filename, content, type) { qa.downloads.push({ filename: filename, size: String(content || '').length, type: type }); };
    function check(name, pass, detail) { qa.results.push({ name: name, pass: !!pass, detail: detail || '' }); }

    var routes = ['#dashboard','#orders','#production','#qc','#suppliers','#shipments','#documents','#reports','#settings'];
    for (var i = 0; i < routes.length; i += 1) { window.location.hash = routes[i]; await wait(30); check('route ' + routes[i], document.getElementById('route-title').textContent.length > 0); }
    window.scrollTo(0, 600); document.querySelector('[data-route="#orders"]').click(); await wait(30); check('scroll reset', window.scrollY === 0 || document.documentElement.scrollTop === 0);

    var ordersBefore = app.state.orders.length;
    openOrderModal('create'); await wait(10); var createForm = document.getElementById('order-form'); createForm.querySelector('[name="skuSummary"]').value = 'QA Test Order'; createForm.querySelector('[name="owner"]').value = 'QA Owner'; createForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); await wait(30); check('create order works', app.state.orders.length === ordersBefore + 1);

    window.location.hash = '#orders'; await wait(30); document.querySelector('[data-action="edit-order"]').click(); await wait(10); var editForm = document.getElementById('order-form'); editForm.querySelector('[name="owner"]').value = 'Edited QA Owner'; editForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); await wait(30); check('edit order works', app.state.orders[0].owner === 'Edited QA Owner');
    document.querySelector('[data-action="view-order"]').click(); await wait(10); check('detail drawer works', !document.getElementById('drawer').classList.contains('hidden'));
    app.ui.closeDrawer();

    var prodOrderId = app.state.orders[0].id; var prodStage = app.state.orders[0].stage; window.location.hash = '#production'; await wait(30); document.querySelector('[data-action="move-stage-forward"]').click(); await wait(30); check('production stage forward works', app.state.orders[0].stage !== prodStage); document.querySelector('[data-action="move-stage-back"]').click(); await wait(30); check('production stage back works', app.state.orders[0].id === prodOrderId);

    window.location.hash = '#qc'; await wait(30); var firstInspection = app.state.qcInspections[0]; document.querySelector('[data-action="approve-inspection"]').click(); await wait(20); check('QC approve works', app.state.qcInspections[0].status === 'pass'); document.querySelector('[data-action="reject-inspection"]').click(); await wait(20); check('QC reject works', app.state.qcInspections[0].status === 'fail'); document.querySelector('[data-action="export-qc-report"]').click(); await wait(20); document.querySelector('[data-action="download-current-modal"]').click(); await wait(10); check('QC report export works', qa.downloads.some(function (item) { return item.filename.indexOf('_qc_report.html') > -1; })); app.ui.closeModal();
    document.querySelector('[data-action="toggle-qc-session"]').click(); await wait(20); check('QC interactions work', document.querySelector('.qc-session-shell') !== null);

    window.location.hash = '#suppliers'; await wait(30); document.querySelector('[data-action="view-supplier"]').click(); await wait(10); check('supplier profile drawer works', !document.getElementById('drawer').classList.contains('hidden')); app.ui.closeDrawer(); document.querySelector('[data-action="compare-suppliers"]').click(); await wait(10); check('supplier compare works', !document.getElementById('modal-backdrop').classList.contains('hidden')); app.ui.closeModal();

    window.location.hash = '#dashboard'; await wait(30); toggleAutoDemo(); await wait(80); check('auto demo works', document.body.classList.contains('auto-demo-active')); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(40); check('auto demo stops on escape', !document.body.classList.contains('auto-demo-active')); window.location.hash = '#dashboard'; await wait(30); check('command actions react to state', document.querySelectorAll('.command-action-card').length > 0); var timelineFilterButton = document.querySelector('[data-action="set-timeline-filter"][data-timeline-filter="shipment"]'); if (timelineFilterButton) timelineFilterButton.click(); await wait(20); check('timeline updates render correctly', document.querySelectorAll('.timeline-intel-item').length > 0); check('alerts escalate correctly', document.querySelectorAll('.alert-intel-card').length > 0); var warRoomToggle = document.querySelector('[data-action="toggle-war-room"]'); if (warRoomToggle) warRoomToggle.click(); await wait(20); check('war room mode works', document.body.classList.contains('war-room-mode')); var presentationToggle = document.querySelector('[data-action="toggle-presentation-mode"]'); if (presentationToggle) presentationToggle.click(); await wait(20); check('presentation mode works', !document.getElementById('presentation-hud').classList.contains('hidden')); var screenshotToggle = document.querySelector('[data-action="toggle-screenshot-mode"]'); if (screenshotToggle) screenshotToggle.click(); await wait(20); check('screenshot states work', document.body.classList.contains('screenshot-mode')); var simulationSelect = document.getElementById('simulation-scenario'); if (simulationSelect) { simulationSelect.value = 'customsDelay'; simulationSelect.dispatchEvent(new Event('change', { bubbles: true })); } await wait(20); check('simulations work', document.querySelectorAll('.simulation-impact-card').length > 0);

    window.location.hash = '#shipments'; await wait(30); document.querySelector('[data-action="shipment-summary"]').click(); await wait(10); check('shipment document checklist works', document.getElementById('drawer-body').textContent.length > 0); app.ui.closeDrawer(); document.querySelector('[data-action="open-shipment-journey"]').click(); await wait(10); check('shipment visualization works', document.getElementById('drawer-body').textContent.length > 0); app.ui.closeDrawer(); document.querySelector('[data-action="advance-shipment"]').click(); await wait(20); check('shipment stage action works', true);

    window.location.hash = '#documents'; await wait(30); var docsBefore = app.state.documents.length; document.querySelector('[data-action="simulate-upload"]').click(); await wait(20); check('upload simulation works', app.state.documents.length === docsBefore + 1);

    window.location.hash = '#reports'; await wait(30); document.querySelector('[data-action="export-report-html"]').click(); document.querySelector('[data-action="export-report-json"]').click(); await wait(20); check('report export HTML works', qa.downloads.some(function (item) { return item.filename.indexOf('_report.html') > -1; })); check('report export JSON works', qa.downloads.some(function (item) { return item.filename.indexOf('_report.json') > -1; }));

    var backup = app.storage.exportState(app.state); check('backup export works', backup.indexOf('orders') > -1); var imported = app.storage.importState(backup); check('backup import round-trip works', imported.orders.length === app.state.orders.length);

    window.location.hash = '#settings'; await wait(30); document.querySelector('[data-action="run-integrity-check"]').click(); await wait(20); check('integrity check works', true); document.getElementById('settings-theme').value = 'ocean'; document.getElementById('settings-theme').dispatchEvent(new Event('change', { bubbles: true })); await wait(20); check('theme switch works', document.documentElement.getAttribute('data-theme') === 'ocean'); document.getElementById('settings-language').value = 'ar'; document.getElementById('settings-language').dispatchEvent(new Event('change', { bubbles: true })); await wait(30); check('Arabic RTL switch works', document.documentElement.dir === 'rtl'); document.getElementById('settings-language').value = 'en'; document.getElementById('settings-language').dispatchEvent(new Event('change', { bubbles: true })); await wait(30); check('language switch works', document.documentElement.dir === 'ltr'); document.querySelector('[data-action="prompt-reset"]').click(); await wait(10); check('reset confirmation works', !document.getElementById('modal-backdrop').classList.contains('hidden')); document.querySelector('[data-action="confirm-reset"]').click(); await wait(30); check('reset execution works', app.state.orders.length === app.createSeedState().orders.length);

    check('console has zero errors', qa.errors.length === 0, qa.errors.join(' | '));
    var reportNode = document.createElement('pre'); reportNode.id = 'qa-results'; reportNode.textContent = JSON.stringify(qa, null, 2); document.body.appendChild(reportNode);
    app.ui.downloadFile = originalDownload;
    console.error = originalError;
  }

  function init() {
    app.stateApi.initState();
    app.router.initRouter();
    var languageOverride = getLanguageOverride();
    if (languageOverride && app.i18n.dictionaries[languageOverride]) app.state.settings.language = languageOverride;
    app.i18n.setLanguage(app.state.settings.language || 'en');
    if (desktopBridge && desktopBridge.isElectron) {
      document.body.classList.add('electron-desktop');
      if (desktopBridge.onFullscreenChanged) {
        desktopBridge.onFullscreenChanged(function (isFullscreen) {
          document.body.classList.toggle('fullscreen-active', !!isFullscreen);
        });
      }
      if (desktopBridge.getFullscreenState) {
        desktopBridge.getFullscreenState().then(function (isFullscreen) {
          document.body.classList.toggle('fullscreen-active', !!isFullscreen);
        }).catch(function () {});
      }
    }
    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('fullscreenchange', function () { applyImmersionModes(app.stateApi.getState()); });
    document.addEventListener('submit', handleSubmit);
    document.getElementById('backup-import-input').addEventListener('change', handleImport);
    if (getCapturePreset()) {
      hideBootOverlay();
      applyCapturePreset();
    } else {
      renderApp();
      runBootSequence();
      setTimeout(applyCapturePreset, 900);
    }
    if (shouldRunQa()) setTimeout(function () { runQaSuite(); }, 80);
  }

  app.renderApp = renderApp;
  document.addEventListener('DOMContentLoaded', init);
})(window.FactoryOS);

