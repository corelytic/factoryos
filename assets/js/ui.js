window.FactoryOS = window.FactoryOS || {};
(function (app) {
  function formatCurrency(amount) {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount || 0);
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function label(prefix, value) {
    var key = prefix + '.' + value;
    var translated = app.t(key);
    return translated === key ? value : translated;
  }

  function riskClass(riskLevel) { return 'risk-' + riskLevel; }
  function stageLabel(stage) { return label('status', stage); }
  function riskLabel(riskLevel) { return label('risk', riskLevel); }
  function qcStatusLabel(status) { return label('qcStatus', status); }
  function sampleApprovalLabel(status) { return label('sampleApproval', status); }
  function shipmentStatusLabel(status) { return label('shipmentStatus', status); }
  function shipmentStageLabel(status) { return label('shipmentStage', status); }
  function deliveryStatusLabel(status) { return label('deliveryStatus', status); }
  function customsStatusLabel(status) { return label('customsStatus', status); }
  function supplierStatusLabel(status) { return label('supplierStatus', status); }
  function checklistLabel(key) { return label('checklist', key); }
  function readinessLabel(value) { return app.t(value ? 'readiness.ready' : 'readiness.missing'); }
  function severityLabel(value) { return label('severity', value); }
  function translateRawText(value) { return app.i18n.resolveRawText(value); }
  function actorLabel(value) { if (value === 'FactoryOS') return app.t('actors.system'); if (value === 'FactoryOS Upload') return app.t('actors.upload'); return value; }

  function showToast(message, tone) {
    var stack = document.getElementById('toast-stack');
    var toast = document.createElement('div');
    toast.className = 'toast' + (tone ? ' toast-' + tone : '');
    toast.textContent = message;
    stack.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 2800);
  }

  function openModal(config) {
    document.getElementById('modal-kicker').textContent = config.kicker || '';
    document.getElementById('modal-title').textContent = config.title || '';
    document.getElementById('modal-body').innerHTML = config.body || '';
    document.getElementById('modal-backdrop').classList.remove('hidden');
    app.i18n.applyTranslations(document.getElementById('modal-body'));
  }

  function closeModal() { document.getElementById('modal-backdrop').classList.add('hidden'); }

  function openDrawer(config) {
    document.getElementById('drawer-kicker').textContent = config.kicker || '';
    document.getElementById('drawer-title').textContent = config.title || '';
    document.getElementById('drawer-body').innerHTML = config.body || '';
    document.getElementById('drawer').classList.remove('hidden');
    app.i18n.applyTranslations(document.getElementById('drawer-body'));
  }

  function closeDrawer() { document.getElementById('drawer').classList.add('hidden'); }

  function downloadFile(filename, content, type) {
    var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function buildLanguageOptions() {
    return ['en', 'zh', 'ar', 'es', 'fr'].map(function (lang) { return '<option value="' + lang + '">' + app.t('languages.' + lang) + '</option>'; }).join('');
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    var themes = { dark: { accent: '#5fd0ff', accentStrong: '#0fa1d6', violet: '#7a88ff' }, ocean: { accent: '#68e6c7', accentStrong: '#2ca98b', violet: '#7db0ff' }, graphite: { accent: '#e1be6a', accentStrong: '#c6922d', violet: '#8da4b7' } };
    var chosen = themes[theme] || themes.dark;
    root.style.setProperty('--accent', chosen.accent);
    root.style.setProperty('--accent-strong', chosen.accentStrong);
    root.style.setProperty('--violet', chosen.violet);
    root.setAttribute('data-theme', theme || 'dark');
  }

  function pulseMarkup(state) {
    var delayed = state.orders.filter(function (order) { return new Date(order.deadline) < new Date('2026-06-01'); }).length;
    var fails = state.qcInspections.filter(function (inspection) { return inspection.status === 'fail'; }).length;
    var shipments = state.shipments.filter(function (shipment) { return shipment.delayRisk === 'high'; }).length;
    return [[app.t('dashboard.pressureOrders'), state.orders.length], [app.t('dashboard.delayed'), delayed], [app.t('dashboard.qcFailures'), fails], [app.t('dashboard.shipmentRisks'), shipments]].map(function (item) { return '<div class="pulse-item"><span>' + item[0] + '</span><span>' + item[1] + '</span></div>'; }).join('');
  }

  function emptyState(titleKey, bodyKey) {
    return '<div class="empty-state"><strong>' + app.t(titleKey) + '</strong><p>' + app.t(bodyKey) + '</p></div>';
  }

  app.ui = { formatCurrency: formatCurrency, formatDate: formatDate, riskClass: riskClass, stageLabel: stageLabel, riskLabel: riskLabel, qcStatusLabel: qcStatusLabel, sampleApprovalLabel: sampleApprovalLabel, shipmentStatusLabel: shipmentStatusLabel, shipmentStageLabel: shipmentStageLabel, deliveryStatusLabel: deliveryStatusLabel, customsStatusLabel: customsStatusLabel, supplierStatusLabel: supplierStatusLabel, checklistLabel: checklistLabel, readinessLabel: readinessLabel, severityLabel: severityLabel, translateRawText: translateRawText, actorLabel: actorLabel, showToast: showToast, openModal: openModal, closeModal: closeModal, openDrawer: openDrawer, closeDrawer: closeDrawer, downloadFile: downloadFile, buildLanguageOptions: buildLanguageOptions, applyTheme: applyTheme, pulseMarkup: pulseMarkup, emptyState: emptyState };
})(window.FactoryOS);
