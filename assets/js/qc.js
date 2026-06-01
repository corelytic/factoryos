(function (app) {
  function inspectionReport(inspectionId) {
    var inspection = app.stateApi.getState().qcInspections.find(function (item) { return item.id === inspectionId; });
    var order = app.stateApi.getOrder(inspection.orderId);
    return '<div class="report-preview"><h1>' + app.t('qc.reportTitle') + '</h1><p><strong>' + app.t('qc.inspection') + ':</strong> ' + inspection.id + '</p><p><strong>' + app.t('common.order') + ':</strong> ' + order.id + ' - ' + order.skuSummary + '</p><p><strong>' + app.t('qc.inspector') + ':</strong> ' + inspection.inspector + '</p><p><strong>' + app.t('common.status') + ':</strong> ' + app.ui.qcStatusLabel(inspection.status) + '</p><p><strong>' + app.t('common.notes') + ':</strong> ' + app.ui.translateRawText(inspection.notes) + '</p><h2>' + app.t('qc.defects') + '</h2><ul>' + inspection.defects.map(function (defect) { return '<li>' + defect.label + ' (' + app.ui.severityLabel(defect.severity) + ') - ' + defect.zone + '</li>'; }).join('') + '</ul></div>';
  }

  function severityBars(defects) {
    var counts = { critical: 0, major: 0, minor: 0 };
    defects.forEach(function (defect) { counts[defect.severity] += 1; });
    return ['critical', 'major', 'minor'].map(function (severity) {
      return '<div class="severity-distribution-row"><span>' + app.ui.severityLabel(severity) + '</span><span class="severity-bar"><i style="width:' + (counts[severity] * 28 + 12) + '%"></i></span><strong>' + counts[severity] + '</strong></div>';
    }).join('');
  }

  function zoneCluster(defects) {
    var grouped = {};
    defects.forEach(function (defect) { grouped[defect.zone] = grouped[defect.zone] || []; grouped[defect.zone].push(defect); });
    return Object.keys(grouped).map(function (zone) {
      return '<div class="cluster-card"><strong>' + zone + '</strong><p>' + grouped[zone].map(function (item) { return item.label; }).join(' • ') + '</p></div>';
    }).join('');
  }

  function evidenceGallery(inspection) {
    return (inspection.evidence || []).map(function (item, index) {
      return '<article class="evidence-card"><div class="evidence-frame"><span>' + (index + 1) + '</span></div><strong>' + item.title + '</strong><small>' + item.zone + '</small></article>';
    }).join('');
  }

  function noteHistoryMarkup(inspection) {
    return (inspection.noteHistory || []).map(function (entry) {
      return '<div class="activity-item"><strong>' + entry.author + '</strong><div>' + entry.note + '</div><div class="subtext">' + app.ui.formatDate(entry.time) + '</div></div>';
    }).join('');
  }

  function approvalTimeline(inspection) {
    return (inspection.approvalHistory || []).map(function (step) {
      return '<div class="approval-step"><span class="pulse-status nominal"><i></i><strong>' + step.label + '</strong></span><small>' + app.ui.formatDate(step.time) + '</small></div>';
    }).join('');
  }

  function comparisonVisual(primary, secondary) {
    var leftPins = primary.defects.map(function (defect, index) { return '<button class="defect-pin defect-' + defect.severity + '" style="left:' + defect.x + '%; top:' + defect.y + '%;" title="' + defect.label + '">' + (index + 1) + '</button>'; }).join('');
    var rightPins = secondary.defects.map(function (defect, index) { return '<button class="defect-pin defect-' + defect.severity + '" style="left:' + defect.x + '%; top:' + defect.y + '%;" title="' + defect.label + '">' + (index + 1) + '</button>'; }).join('');
    return '<div class="comparison-board"><article class="comparison-panel"><div class="section-head"><div><p class="eyebrow">' + app.t('qc.sampleReference') + '</p><h3>' + primary.id + '</h3></div><span class="small-pill">' + app.ui.qcStatusLabel(primary.status) + '</span></div><div class="qc-visual comparison-visual">' + leftPins + '</div></article><article class="comparison-panel"><div class="section-head"><div><p class="eyebrow">' + app.t('qc.productionReference') + '</p><h3>' + secondary.id + '</h3></div><span class="small-pill">' + app.ui.qcStatusLabel(secondary.status) + '</span></div><div class="qc-visual comparison-visual">' + rightPins + '</div></article></div>';
  }

  function render() {
    var state = app.stateApi.getState();
    var selected = state.qcInspections.find(function (inspection) { return inspection.id === state.ui.selectedInspectionId; }) || state.qcInspections[0];
    var compare = state.qcInspections.find(function (inspection) { return inspection.id === state.ui.qcCompareInspectionId; }) || state.qcInspections[1] || selected;
    var selectedOrder = app.stateApi.getOrder(selected.orderId);
    var cards = state.qcInspections.map(function (inspection) {
      return '<article class="inspection-card premium-inspection-card"><div class="section-head"><div><p class="eyebrow">' + inspection.id + '</p><h3>' + inspection.orderId + '</h3><p>' + inspection.inspector + '</p></div><span class="risk-pill ' + app.ui.riskClass(inspection.status === 'fail' ? 'high' : inspection.status === 'pending' ? 'medium' : 'low') + '">' + app.ui.qcStatusLabel(inspection.status) + '</span></div><div class="kpi-band"><div class="stat-block"><div class="subtext">' + app.t('qc.sampleSize') + '</div><div>' + inspection.sampleSize + '</div></div><div class="stat-block"><div class="subtext">' + app.t('qc.passRate') + '</div><div>' + inspection.passRate + '%</div></div><div class="stat-block"><div class="subtext">' + app.t('qc.defects') + '</div><div>' + inspection.defects.length + '</div></div></div><div class="tag-row"><button class="secondary-button" data-action="select-inspection" data-inspection-id="' + inspection.id + '">' + app.t('actions.view') + '</button><button class="secondary-button" data-action="set-compare-inspection" data-inspection-id="' + inspection.id + '">' + app.t('qc.compareAction') + '</button><button class="secondary-button" data-action="approve-inspection" data-inspection-id="' + inspection.id + '">' + app.t('actions.approve') + '</button><button class="secondary-button" data-action="reject-inspection" data-inspection-id="' + inspection.id + '">' + app.t('actions.reject') + '</button><button class="secondary-button" data-action="export-qc-report" data-inspection-id="' + inspection.id + '">' + app.t('actions.downloadQc') + '</button></div></article>';
    }).join('');
    var heatmap = selected.defects.map(function (defect) { var width = defect.severity === 'critical' ? 95 : defect.severity === 'major' ? 72 : 38; return '<div class="heatmap-bar"><span>' + defect.zone + '</span><span><i style="width:' + width + '%"></i></span><span>' + app.ui.severityLabel(defect.severity) + '</span></div>'; }).join('');
    return '<section class="panel qc-command-hero"><div class="section-head"><div><p class="eyebrow">' + app.t('qc.title') + '</p><h2>' + app.t('qc.subtitle') + '</h2><p>' + app.t('qc.immersionCopy') + '</p></div><div class="tag-row"><span class="small-pill">' + app.t('common.selected') + ' ' + selected.id + '</span><span class="small-pill">' + selectedOrder.id + '</span><button class="primary-button" data-action="toggle-qc-session">' + app.t(state.ui.qcSessionMode ? 'qc.exitSession' : 'qc.sessionMode') + '</button></div></div></section><section class="grid-2 qc-session-shell"><div class="inspection-list">' + cards + '</div><div class="panel qc-analytics-panel"><div class="section-head"><div><p class="eyebrow">' + app.t('qc.analytics') + '</p><h3>' + selectedOrder.skuSummary + '</h3></div><label class="select-shell compact-select"><span>' + app.t('qc.compareWith') + '</span><select id="qc-compare-select">' + state.qcInspections.map(function (inspection) { return '<option value="' + inspection.id + '"' + (inspection.id === compare.id ? ' selected' : '') + '>' + inspection.id + '</option>'; }).join('') + '</select></label></div>' + comparisonVisual(selected, compare) + '<div class="grid-2"><div class="panel"><h3>' + app.t('qc.severityDistribution') + '</h3><div class="severity-distribution">' + severityBars(selected.defects) + '</div></div><div class="panel"><h3>' + app.t('qc.recurringZones') + '</h3><div class="cluster-grid">' + zoneCluster(selected.defects) + '</div></div></div><div class="grid-2"><div class="panel"><h3>' + app.t('qc.heatmap') + '</h3><div class="heatmap-bars">' + (heatmap || app.ui.emptyState('qc.defects', 'empty.noDefects')) + '</div></div><div class="panel"><h3>' + app.t('qc.approvalTimeline') + '</h3><div class="approval-timeline">' + approvalTimeline(selected) + '</div></div></div><div class="grid-2"><div class="panel"><h3>' + app.t('qc.evidenceGallery') + '</h3><div class="evidence-gallery">' + evidenceGallery(selected) + '</div></div><div class="panel"><h3>' + app.t('qc.inspectorNotes') + '</h3><form id="qc-note-form" data-inspection-id="' + selected.id + '" class="label-stack textarea-shell"><span>' + app.t('qc.noteInput') + '</span><textarea name="noteText" placeholder="' + app.t('qc.notePlaceholder') + '"></textarea><button class="primary-button" type="submit">' + app.t('actions.save') + '</button></form><div class="activity-feed" style="margin-top:16px">' + noteHistoryMarkup(selected) + '</div></div></div></div></section>';
  }

  app.modules = app.modules || {};
  app.modules.qc = { render: render, inspectionReport: inspectionReport };
})(window.FactoryOS);
