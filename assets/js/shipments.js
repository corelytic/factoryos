(function (app) {
  function orderForShipment(shipment) {
    return app.stateApi.getState().orders.find(function (item) {
      return item.id === shipment.orderId;
    }) || {};
  }

  function dependencyKeys(shipment) {
    return Object.keys(shipment.checklist || {}).filter(function (key) {
      return !shipment.checklist[key];
    });
  }

  function severityScore(shipment) {
    var order = orderForShipment(shipment);
    var base = shipment.delayRisk === "high" ? 76 : shipment.delayRisk === "medium" ? 54 : 32;
    base += dependencyKeys(shipment).length * 7;
    if (shipment.customsStatus === "awaitingDocs") base += 14;
    if (shipment.customsStatus === "documentsReview") base += 8;
    if ((order.blockers || []).length) base += 6;
    return Math.min(98, base);
  }

  function customsRiskScore(shipment) {
    var missing = dependencyKeys(shipment).length * 9;
    var docs = shipment.customsStatus === "awaitingDocs" ? 36 : shipment.customsStatus === "documentsReview" ? 22 : 10;
    return Math.min(97, docs + missing + (shipment.delayRisk === "high" ? 14 : 4));
  }

  function releaseConfidence(shipment) {
    return Math.max(18, 100 - customsRiskScore(shipment) - dependencyKeys(shipment).length * 3);
  }

  function escalationHours(shipment) {
    return shipment.delayRisk === "high" ? 9 : shipment.delayRisk === "medium" ? 18 : 32;
  }

  function congestionLevel(shipment) {
    var score = severityScore(shipment);
    if (score > 80) return app.t("shipments.congestionHigh");
    if (score > 60) return app.t("shipments.congestionElevated");
    return app.t("shipments.congestionStable");
  }

  function shipmentExposure(shipment) {
    return Math.round((orderForShipment(shipment).value || 0) * (0.45 + severityScore(shipment) / 180));
  }

  function dependencyWarnings(shipment) {
    var items = dependencyKeys(shipment);
    if (!items.length) {
      return '<div class="activity-item"><strong>' + app.t("shipments.releaseConfidence") + '</strong><div>' + app.t("shipments.releaseReadyCopy") + "</div></div>";
    }
    return items.map(function (key) {
      return '<div class="activity-item"><strong>' + app.ui.checklistLabel(key) + '</strong><div>' + app.t("shipments.dependencyWarning") + "</div></div>";
    }).join("");
  }

  function routeAlertMarkup(shipment) {
    var items = [];
    if (shipment.delayRisk === "high") {
      items.push('<div class="signal-card danger"><span>' + app.t("shipments.routeInterruption") + '</span><strong>' + app.t("shipments.delayEscalating") + "</strong></div>");
    }
    if (shipment.customsStatus !== "cleared") {
      items.push('<div class="signal-card warning"><span>' + app.t("shipments.customsRiskScore") + '</span><strong>' + customsRiskScore(shipment) + "%</strong></div>");
    }
    items.push('<div class="signal-card info"><span>' + app.t("shipments.portPressure") + '</span><strong>' + congestionLevel(shipment) + "</strong></div>");
    return items.join("");
  }

  function readinessFlow(shipment) {
    var order = orderForShipment(shipment);
    var checklist = shipment.checklist || {};
    var steps = [
      { label: app.t("shipments.readinessPacking"), ready: order.stage === "shipment" || order.stage === "delivered" || order.progress >= 82 },
      { label: app.t("shipments.readinessQc"), ready: order.qcStatus === "passed" || order.qcStatus === "pass" },
      { label: app.t("shipments.readinessLabeling"), ready: !!checklist.packingList },
      { label: app.t("shipments.readinessCarton"), ready: !!checklist.invoice },
      { label: app.t("shipments.readinessPickup"), ready: shipment.stage !== "booking" },
      { label: app.t("shipments.readinessForwarder"), ready: !!shipment.forwarder },
      { label: app.t("shipments.readinessCustoms"), ready: shipment.customsStatus === "cleared" || shipment.customsStatus === "documentsReview" },
      { label: app.t("shipments.readinessWarehouse"), ready: shipment.stage === "delivered" || shipment.stage === "inTransit" },
      { label: app.t("shipments.readinessDeparture"), ready: shipment.stage === "inTransit" || shipment.stage === "delivered" }
    ];
    return '<div class="readiness-flow">' + steps.map(function (step) {
      return '<div class="readiness-step ' + (step.ready ? "ready" : "blocked") + '"><span></span><strong>' + step.label + "</strong></div>";
    }).join("") + "</div>";
  }

  function journeyFlow(shipment) {
    return (shipment.routeHistory || []).map(function (step, index) {
      return '<div class="journey-step ' + (step.status || "upcoming") + '"><div class="journey-badge">' + (index + 1) + '</div><div><strong>' + step.stage + '</strong><p>' + step.location + '</p></div></div>';
    }).join('<div class="journey-link"></div>');
  }

  function transitPressure(shipment) {
    var score = severityScore(shipment);
    return '<div class="shipment-pressure"><span>' + app.t("shipments.transitPressure") + '</span><div class="risk-bar"><span style="width:' + score + '%"></span></div><strong>' + score + "%</strong></div>";
  }

  function dependencyChain(shipment) {
    var order = orderForShipment(shipment);
    var blockers = (order.blockers || []).length;
    return '<div class="dependency-chain"><div class="dependency-node"><span>' + app.t("shipments.qcGate") + '</span><strong>' + app.ui.qcStatusLabel(order.qcStatus || "pending") + '</strong></div><div class="dependency-arrow"></div><div class="dependency-node"><span>' + app.t("shipments.docsGate") + '</span><strong>' + dependencyKeys(shipment).length + '</strong></div><div class="dependency-arrow"></div><div class="dependency-node"><span>' + app.t("shipments.blockerChain") + '</span><strong>' + blockers + '</strong></div></div>';
  }

  function intelligenceStrip(shipments) {
    var highRisk = shipments.filter(function (item) { return item.delayRisk === "high"; }).length;
    var docsRisk = shipments.filter(function (item) { return item.customsStatus !== "cleared"; }).length;
    var exposed = shipments.reduce(function (sum, item) { return sum + shipmentExposure(item); }, 0);
    var readyCount = shipments.filter(function (item) { return releaseConfidence(item) > 70; }).length;
    return '<section class="shipment-intel-strip">' +
      '<article class="intel-tile"><span>' + app.t("shipments.logisticsSeverity") + '</span><strong>' + Math.round(shipments.reduce(function (sum, item) { return sum + severityScore(item); }, 0) / Math.max(shipments.length, 1)) + '%</strong><small>' + app.t("shipments.severitySubtitle") + '</small></article>' +
      '<article class="intel-tile"><span>' + app.t("shipments.customsExposure") + '</span><strong>' + docsRisk + '</strong><small>' + app.t("shipments.customsExposureCopy") + '</small></article>' +
      '<article class="intel-tile"><span>' + app.t("shipments.releaseConfidence") + '</span><strong>' + readyCount + '/' + shipments.length + '</strong><small>' + app.t("shipments.releaseConfidenceCopy") + '</small></article>' +
      '<article class="intel-tile"><span>' + app.t("shipments.financialExposure") + '</span><strong>' + app.ui.formatCurrency(exposed) + '</strong><small>' + highRisk + ' ' + app.t("shipments.highRiskLanes") + '</small></article>' +
      '</section>';
  }

  function crisisQueue(shipments) {
    var rows = shipments.slice().sort(function (a, b) {
      return severityScore(b) - severityScore(a);
    }).slice(0, 3).map(function (shipment) {
      return '<button class="crisis-row severity-' + (severityScore(shipment) > 80 ? "critical" : "major") + '" data-action="open-shipment-journey" data-shipment-id="' + shipment.id + '"><div><span class="eyebrow">' + shipment.id + '</span><strong>' + shipment.container + '</strong><p>' + shipment.port + ' · ' + app.ui.customsStatusLabel(shipment.customsStatus) + '</p></div><div class="crisis-meta"><span class="risk-pill ' + app.ui.riskClass(shipment.delayRisk) + '">' + severityScore(shipment) + '%</span><small>' + app.i18n.format("shipments.escalatesIn", { hours: escalationHours(shipment) }) + '</small></div></button>';
    }).join("");
    return '<article class="panel shipment-crisis-panel"><div class="section-head"><div><p class="eyebrow">' + app.t("shipments.crisisQueue") + '</p><h3>' + app.t("shipments.crisisQueueSubtitle") + '</h3></div><button class="secondary-button" data-route="#dashboard">' + app.t("actions.view") + '</button></div><div class="crisis-list">' + rows + "</div></article>";
  }

  function shipmentCard(shipment) {
    var dependencyCount = dependencyKeys(shipment).length;
    var severity = severityScore(shipment);
    var order = orderForShipment(shipment);
    return '<article class="shipment-journey-card shipment-intelligence-card"><div class="section-head"><div><p class="eyebrow">' + shipment.id + '</p><h3>' + shipment.orderId + '</h3><p>' + shipment.container + '</p></div><span class="risk-pill ' + app.ui.riskClass(shipment.delayRisk) + '">' + app.ui.riskLabel(shipment.delayRisk) + '</span></div><div class="shipment-journey-hero"><div><span>' + app.t("shipments.port") + '</span><strong>' + shipment.port + '</strong><small>' + shipment.forwarder + '</small></div><div><span>' + app.t("shipments.customs") + '</span><strong>' + app.ui.customsStatusLabel(shipment.customsStatus) + '</strong><small>' + app.ui.shipmentStageLabel(shipment.stage) + '</small></div><div><span>' + app.t("shipments.eta") + '</span><strong>' + app.ui.formatDate(shipment.eta) + '</strong><small>' + app.t("shipments.dependencies") + ': ' + dependencyCount + '</small></div></div><div class="shipment-intel-band"><div class="signal-card"><span>' + app.t("shipments.logisticsSeverity") + '</span><strong>' + severity + '%</strong></div><div class="signal-card"><span>' + app.t("shipments.customsRiskScore") + '</span><strong>' + customsRiskScore(shipment) + '%</strong></div><div class="signal-card"><span>' + app.t("shipments.releaseConfidence") + '</span><strong>' + releaseConfidence(shipment) + '%</strong></div><div class="signal-card"><span>' + app.t("shipments.financialExposure") + '</span><strong>' + app.ui.formatCurrency(shipmentExposure(shipment)) + '</strong></div></div><div class="journey-flow compact">' + journeyFlow(shipment) + '</div>' + transitPressure(shipment) + '<div class="route-alert-grid">' + routeAlertMarkup(shipment) + '</div><div class="intel-split"><div class="panel subsection-panel"><div class="section-head"><div><p class="eyebrow">' + app.t("shipments.factoryToPort") + '</p><h3>' + app.t("shipments.readinessFlow") + '</h3></div><span class="small-pill">' + app.i18n.format("shipments.releaseScore", { score: releaseConfidence(shipment) }) + '</span></div>' + readinessFlow(shipment) + '</div><div class="panel subsection-panel"><div class="section-head"><div><p class="eyebrow">' + app.t("shipments.dependencyChain") + '</p><h3>' + app.t("shipments.criticalPath") + '</h3></div><span class="small-pill">' + order.owner + '</span></div>' + dependencyChain(shipment) + '<div class="activity-feed">' + dependencyWarnings(shipment) + '</div></div></div><div class="tag-row"><button class="secondary-button" data-action="advance-shipment" data-shipment-id="' + shipment.id + '">' + app.t("actions.moveForward") + '</button><button class="secondary-button" data-action="shipment-summary" data-shipment-id="' + shipment.id + '">' + app.t("actions.summary") + '</button><button class="secondary-button" data-action="open-shipment-journey" data-shipment-id="' + shipment.id + '">' + app.t("shipments.viewJourney") + "</button></div></article>";
  }

  function summary(shipmentId) {
    var shipment = app.stateApi.getState().shipments.find(function (item) { return item.id === shipmentId; });
    if (!shipment) return "";
    return '<div class="panel shipment-summary-drawer"><div class="section-head"><div><p class="eyebrow">' + app.t("shipments.summaryTitle") + '</p><h3>' + shipment.orderId + ' · ' + shipment.container + '</h3></div><span class="risk-pill ' + app.ui.riskClass(shipment.delayRisk) + '">' + severityScore(shipment) + '%</span></div><div class="shipment-intel-band"><div class="signal-card"><span>' + app.t("common.status") + '</span><strong>' + app.ui.shipmentStageLabel(shipment.stage) + '</strong></div><div class="signal-card"><span>' + app.t("common.customs") + '</span><strong>' + app.ui.customsStatusLabel(shipment.customsStatus) + '</strong></div><div class="signal-card"><span>' + app.t("shipments.releaseConfidence") + '</span><strong>' + releaseConfidence(shipment) + '%</strong></div><div class="signal-card"><span>' + app.t("shipments.escalationTimer") + '</span><strong>' + app.i18n.format("shipments.escalatesIn", { hours: escalationHours(shipment) }) + '</strong></div></div>' + transitPressure(shipment) + '<div class="check-list">' + Object.keys(shipment.checklist || {}).map(function (key) { return '<div class="check-item"><span>' + app.ui.checklistLabel(key) + '</span><strong>' + app.ui.readinessLabel(shipment.checklist[key]) + '</strong></div>'; }).join("") + "</div></div>";
  }

  function journey(shipmentId) {
    var shipment = app.stateApi.getState().shipments.find(function (item) { return item.id === shipmentId; });
    if (!shipment) return "";
    return '<div class="panel shipment-journey-drawer"><div class="section-head"><div><p class="eyebrow">' + app.t("shipments.containerJourney") + '</p><h3>' + shipment.container + '</h3></div><span class="risk-pill ' + app.ui.riskClass(shipment.delayRisk) + '">' + app.ui.riskLabel(shipment.delayRisk) + '</span></div><div class="journey-flow">' + journeyFlow(shipment) + '</div><div class="grid-2"><div class="panel subsection-panel"><h3>' + app.t("shipments.routeInterruptions") + '</h3><div class="activity-feed">' + dependencyWarnings(shipment) + '</div></div><div class="panel subsection-panel"><h3>' + app.t("shipments.customsHoldStages") + '</h3><div class="activity-feed"><div class="activity-item"><strong>' + app.ui.customsStatusLabel(shipment.customsStatus) + '</strong><div>' + app.t("shipments.customsImpact") + "</div></div><div class=\"activity-item\"><strong>" + app.t("shipments.warehouseArrival") + '</strong><div>' + app.ui.readinessLabel(shipment.stage === "delivered") + "</div></div></div></div></div><div class=\"panel subsection-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("shipments.factoryToPort") + '</p><h3>' + app.t("shipments.readinessFlow") + '</h3></div><span class="small-pill">' + app.i18n.format("shipments.releaseScore", { score: releaseConfidence(shipment) }) + "</span></div>" + readinessFlow(shipment) + "</div></div>";
  }

  function render() {
    var shipments = app.stateApi.getState().shipments;
    var rows = shipments.map(shipmentCard).join("");
    return '<section class="panel shipment-command-hero"><div class="section-head"><div><p class="eyebrow">' + app.t("shipments.title") + '</p><h2>' + app.t("shipments.subtitle") + '</h2><p>' + app.t("shipments.immersionCopy") + '</p></div><div class="tag-row"><span class="small-pill">' + shipments.length + ' ' + app.t("shipments.activeLanes") + '</span><span class="small-pill">' + app.t("shipments.customsWatch") + '</span><span class="small-pill">' + app.t("shipments.routeInterruptions") + '</span></div></div></section>' + intelligenceStrip(shipments) + '<section class="grid-2 logistics-command-grid">' + crisisQueue(shipments) + '<article class="panel shipment-logistics-panel"><div class="section-head"><div><p class="eyebrow">' + app.t("shipments.containerIntelligence") + '</p><h3>' + app.t("shipments.containerIntelligenceSubtitle") + '</h3></div><button class="secondary-button" data-route="#dashboard">' + app.t("actions.view") + '</button></div><div class="shipment-logistics-copy"><p>' + app.t("shipments.containerIntelligenceCopy") + '</p></div><div class="journey-flow">' + shipments.slice(0, 1).map(journeyFlow).join("") + '</div><div class="route-alert-grid">' + shipments.slice(0, 2).map(routeAlertMarkup).join("") + '</div></article></section><section class="shipment-journey-list">' + (rows || app.ui.emptyState("shipments.title", "empty.noShipments")) + '</section>';
  }

  app.modules = app.modules || {};
  app.modules.shipments = { render: render, summary: summary, journey: journey };
})(window.FactoryOS);
