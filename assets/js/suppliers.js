(function (app) {
  function trendBars(values, mode) {
    return "<div class=\"mini-trend " + mode + "\">" + values.map(function (value) {
      return "<span style=\"height:" + Math.max(18, value) + "px\"></span>";
    }).join("") + "</div>";
  }

  function compareMarkup() {
    var state = app.stateApi.getState();
    var suppliers = state.suppliers.slice(0, 4);
    if (!suppliers.length) return app.ui.emptyState('suppliers.title', 'empty.noComparison');
    return '<div class="grid-2">' + suppliers.map(function (supplier) {
      var trend = state.operational.supplierTrends[supplier.id];
      return '<div class="panel supplier-compare-card"><h3>' + supplier.name + '</h3><div class="activity-feed"><div class="activity-item">' + app.t('suppliers.score') + ': ' + supplier.score + '</div><div class="activity-item">' + app.t('suppliers.reliability') + ': ' + trend.reliabilityIndex + '</div><div class="activity-item">' + app.t('suppliers.delayRate') + ': ' + supplier.delayRate + '%</div><div class="activity-item">' + app.t('suppliers.passRate') + ': ' + supplier.qcPassRate + '%</div><div class="activity-item">' + app.t('suppliers.response') + ': ' + supplier.responseSpeed + '</div><div class="activity-item">' + app.t('common.status') + ': ' + app.ui.supplierStatusLabel(supplier.riskStatus) + '</div></div><div class="supplier-trend-mini">' + trendBars(trend.deliveryTrend, 'delivery') + trendBars(trend.qcTrend, 'quality') + '</div></div>';
    }).join('') + '</div>';
  }

  function supplierDetail(supplierId) {
    var state = app.stateApi.getState();
    var supplier = app.stateApi.getSupplier(supplierId);
    var trend = state.operational.supplierTrends[supplierId];
    return '<div class="settings-list"><div class="stat-grid"><div class="stat-block"><div class="subtext">' + app.t('suppliers.score') + '</div><div>' + supplier.score + '</div></div><div class="stat-block"><div class="subtext">' + app.t('suppliers.reliability') + '</div><div>' + trend.reliabilityIndex + '</div></div><div class="stat-block"><div class="subtext">' + app.t('suppliers.confidence') + '</div><div>' + trend.confidenceScore + '</div></div><div class="stat-block"><div class="subtext">' + app.t('suppliers.loadPressure') + '</div><div>' + trend.loadPressure + '%</div></div></div><div class="grid-2"><div class="panel"><h3>' + app.t('suppliers.deliveryTrend') + '</h3>' + trendBars(trend.deliveryTrend, 'delivery') + '</div><div class="panel"><h3>' + app.t('suppliers.qcTrend') + '</h3>' + trendBars(trend.qcTrend, 'quality') + '</div><div class="panel"><h3>' + app.t('suppliers.responseTrend') + '</h3>' + trendBars(trend.responseTrend.map(function (value) { return 100 - Math.min(80, value * 4); }), 'response') + '</div><div class="panel"><h3>' + app.t('suppliers.escalationHistory') + '</h3><div class="activity-feed"><div class="activity-item">' + app.t('suppliers.issueFrequency') + ': ' + trend.issueFrequency + '</div><div class="activity-item">' + app.t('suppliers.escalationHistory') + ': ' + trend.escalationHistory + '</div><div class="activity-item">' + app.t('suppliers.response') + ': ' + supplier.responseSpeed + '</div></div></div></div><div class="panel"><h3>' + app.t('suppliers.profile') + '</h3><p>' + supplier.specialization + ' · ' + supplier.region + ' · ' + supplier.factoryCode + '</p></div></div>';
  }

  function intelligenceHero(state) {
    var unstable = state.suppliers.filter(function (supplier) { return supplier.riskStatus !== 'trusted'; }).length;
    var avgReliability = Math.round(state.suppliers.reduce(function (sum, supplier) {
      return sum + state.operational.supplierTrends[supplier.id].reliabilityIndex;
    }, 0) / Math.max(1, state.suppliers.length));
    return '<section class="panel supplier-intel-hero"><div><p class="eyebrow">' + app.t('suppliers.intelligenceEyebrow') + '</p><h2>' + app.t('suppliers.subtitle') + '</h2><p>' + app.t('suppliers.intelligenceCopy') + '</p></div><div class="tag-row"><span class="small-pill">' + app.t('suppliers.reliability') + ': ' + avgReliability + '</span><span class="small-pill">' + app.t('suppliers.instabilityCount') + ': ' + unstable + '</span><button class="secondary-button" data-action="compare-suppliers">' + app.t('actions.compare') + '</button></div></section>';
  }

  function render() {
    var state = app.stateApi.getState();
    var rows = state.suppliers.map(function (supplier) {
      var trend = state.operational.supplierTrends[supplier.id];
      return '<div class="supplier-intel-row"><div class="supplier-intel-head"><div><div class="row-title">' + supplier.name + '</div><div class="subtext">' + supplier.region + ' · ' + supplier.specialization + '</div></div><span class="risk-pill ' + app.ui.riskClass(supplier.riskStatus === 'blocked' ? 'high' : supplier.riskStatus === 'warning' ? 'medium' : 'low') + '">' + app.ui.supplierStatusLabel(supplier.riskStatus) + '</span></div><div class="supplier-intel-grid"><div class="stat-block"><div class="subtext">' + app.t('suppliers.reliability') + '</div><div>' + trend.reliabilityIndex + '</div></div><div class="stat-block"><div class="subtext">' + app.t('suppliers.confidence') + '</div><div>' + trend.confidenceScore + '</div></div><div class="stat-block"><div class="subtext">' + app.t('suppliers.loadPressure') + '</div><div>' + trend.loadPressure + '%</div></div><div class="stat-block"><div class="subtext">' + app.t('suppliers.issueFrequency') + '</div><div>' + trend.issueFrequency + '</div></div></div><div class="supplier-trend-grid"><div class="panel"><div class="section-head"><div><p class="eyebrow">' + app.t('suppliers.deliveryTrend') + '</p><h3>' + supplier.delayRate + '%</h3></div></div>' + trendBars(trend.deliveryTrend, 'delivery') + '</div><div class="panel"><div class="section-head"><div><p class="eyebrow">' + app.t('suppliers.qcTrend') + '</p><h3>' + supplier.qcPassRate + '%</h3></div></div>' + trendBars(trend.qcTrend, 'quality') + '</div><div class="panel"><div class="section-head"><div><p class="eyebrow">' + app.t('suppliers.responseTrend') + '</p><h3>' + supplier.responseSpeed + '</h3></div></div>' + trendBars(trend.responseTrend.map(function (value) { return 100 - Math.min(80, value * 4); }), 'response') + '</div></div><div class="tag-row"><button class="secondary-button" data-action="view-supplier" data-supplier-id="' + supplier.id + '">' + app.t('actions.view') + '</button><button class="secondary-button" data-action="set-supplier-status" data-supplier-id="' + supplier.id + '" data-supplier-status="trusted">' + app.t('actions.markTrusted') + '</button><button class="secondary-button" data-action="set-supplier-status" data-supplier-id="' + supplier.id + '" data-supplier-status="warning">' + app.t('actions.markWarning') + '</button><button class="secondary-button" data-action="set-supplier-status" data-supplier-id="' + supplier.id + '" data-supplier-status="blocked">' + app.t('actions.markBlocked') + '</button></div></div>';
    }).join('');
    return intelligenceHero(state) + '<section class="supplier-intelligence-list">' + (rows || app.ui.emptyState('suppliers.title', 'suppliers.empty')) + '</section>';
  }

  app.modules = app.modules || {};
  app.modules.suppliers = { render: render, compareMarkup: compareMarkup, supplierDetail: supplierDetail };
})(window.FactoryOS);
