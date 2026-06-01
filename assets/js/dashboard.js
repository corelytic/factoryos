(function (app) {
  function getDashboardData(state) {
    var delayed = state.orders.filter(function (order) { return new Date(order.deadline) < new Date("2026-06-08"); });
    var pendingSamples = state.orders.filter(function (order) { return order.sampleApproval === "pending"; });
    var qcFails = state.qcInspections.filter(function (inspection) { return inspection.status === "fail"; });
    var shipmentRisks = state.shipments.filter(function (shipment) { return shipment.delayRisk === "high"; });
    var supplierWarnings = state.suppliers.filter(function (supplier) { return supplier.riskStatus !== "trusted"; });
    var productionOrders = state.orders.filter(function (order) {
      return ["production", "qcInspection", "packing", "shipment"].indexOf(order.stage) >= 0;
    });
    var productionValue = productionOrders.reduce(function (sum, order) { return sum + order.value; }, 0);
    var totalRisk = state.orders.reduce(function (sum, order) { return sum + (order.riskLevel === "high" ? 3 : order.riskLevel === "medium" ? 2 : 1); }, 0);
    var totalSupplierScore = state.suppliers.reduce(function (sum, supplier) { return sum + supplier.score; }, 0);
    var totalShipmentVolume = state.shipments.length;
    var efficiencyScore = Math.max(58, Math.round(100 - delayed.length * 6 - qcFails.length * 5 + productionOrders.length * 1.5));
    var pressureIndex = Math.min(100, Math.round((totalRisk / Math.max(1, state.orders.length * 3)) * 100));
    var trustIndex = Math.round(totalSupplierScore / Math.max(1, state.suppliers.length));
    var executionVelocity = Math.round(state.orders.reduce(function (sum, order) { return sum + order.progress; }, 0) / Math.max(1, state.orders.length));
    var riskTrend = [62, 58, 55, 60, 64, pressureIndex];
    var factoryLoad = state.suppliers.slice(0, 4).map(function (supplier) {
      var orders = state.orders.filter(function (order) { return order.factoryId === supplier.id; });
      var value = orders.reduce(function (sum, order) { return sum + order.value; }, 0);
      var progress = orders.reduce(function (sum, order) { return sum + order.progress; }, 0) / Math.max(1, orders.length);
      return { supplier: supplier, orderCount: orders.length, value: value, progress: Math.round(progress) };
    });
    return {
      delayed: delayed,
      pendingSamples: pendingSamples,
      qcFails: qcFails,
      shipmentRisks: shipmentRisks,
      supplierWarnings: supplierWarnings,
      productionOrders: productionOrders,
      productionValue: productionValue,
      totalRisk: totalRisk,
      efficiencyScore: efficiencyScore,
      pressureIndex: pressureIndex,
      trustIndex: trustIndex,
      executionVelocity: executionVelocity,
      totalShipmentVolume: totalShipmentVolume,
      riskTrend: riskTrend,
      factoryLoad: factoryLoad
    };
  }

  function mapLocations(state) {
    return [
      { type: "factory", level: "low", x: 77, y: 42, title: state.suppliers[0].name, body: state.suppliers[0].region + " • " + app.ui.supplierStatusLabel(state.suppliers[0].riskStatus) },
      { type: "factory", level: "low", x: 73, y: 54, title: state.suppliers[1].name, body: state.suppliers[1].region + " • " + app.ui.supplierStatusLabel(state.suppliers[1].riskStatus) },
      { type: "supplier", level: "medium", x: 59, y: 39, title: state.suppliers[2].name, body: state.suppliers[2].region + " • " + app.ui.supplierStatusLabel(state.suppliers[2].riskStatus) },
      { type: "risk", level: "high", x: 58, y: 57, title: state.suppliers[3].name, body: state.suppliers[3].region + " • " + app.ui.supplierStatusLabel(state.suppliers[3].riskStatus) },
      { type: "risk", level: "high", x: 80, y: 48, title: state.suppliers[4].name, body: state.suppliers[4].region + " • " + app.ui.supplierStatusLabel(state.suppliers[4].riskStatus) },
      { type: "port", level: "high", x: 79, y: 44, title: "Yantian", body: app.ui.customsStatusLabel("documentsReview") },
      { type: "port", level: "medium", x: 55, y: 54, title: "Alexandria", body: app.ui.customsStatusLabel("awaitingDocs") },
      { type: "container", level: "medium", x: 68, y: 46, title: "OOLU5421903", body: app.ui.shipmentStageLabel("inTransit") }
    ];
  }

  function mapRoutes() {
    return [
      { from: [77, 42], c1: [72, 34], c2: [66, 31], to: [55, 30], level: "low" },
      { from: [79, 44], c1: [72, 50], c2: [62, 52], to: [55, 54], level: "high" },
      { from: [73, 54], c1: [68, 58], c2: [61, 57], to: [55, 54], level: "medium" }
    ];
  }

  function mapMarkup(state, dashboard) {
    var nodes = mapLocations(state).map(function (node) {
      return "<button class=\"map-node map-node-" + node.type + " risk-" + node.level + "\" style=\"left:" + node.x + "%;top:" + node.y + "%\"><span class=\"map-node-core\"></span><span class=\"map-node-ring\"></span><span class=\"map-tooltip\"><strong>" + node.title + "</strong><small>" + node.body + "</small></span></button>";
    }).join("");
    var routes = mapRoutes().map(function (route) {
      return "<path class=\"map-route risk-" + route.level + "\" d=\"M " + route.from[0] + " " + route.from[1] + " C " + route.c1[0] + " " + route.c1[1] + ", " + route.c2[0] + " " + route.c2[1] + ", " + route.to[0] + " " + route.to[1] + "\" pathLength=\"100\"></path>";
    }).join("");
    return "<article class=\"panel map-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.mapTitle") + "</p><h3>" + app.t("dashboard.mapSubtitle") + "</h3><p>" + app.t("dashboard.mapMicrocopy") + "</p></div><div class=\"tag-row\"><span class=\"small-pill\">" + state.suppliers.length + " " + app.t("dashboard.mapFactories") + "</span><span class=\"small-pill\">" + dashboard.totalShipmentVolume + " " + app.t("dashboard.activeShipmentVolume") + "</span><span class=\"small-pill\">" + dashboard.shipmentRisks.length + " " + app.t("dashboard.delayedPorts") + "</span></div></div><div class=\"operations-map\"><svg class=\"map-svg\" viewBox=\"0 0 100 60\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><path class=\"map-continent\" d=\"M6 21 L14 16 L24 18 L30 15 L38 18 L42 25 L37 29 L31 30 L24 28 L18 24 L10 25 Z\"></path><path class=\"map-continent\" d=\"M34 18 L42 14 L49 16 L54 20 L58 22 L63 19 L71 21 L75 25 L74 30 L66 33 L59 30 L53 28 L48 24 L43 24 L37 23 Z\"></path><path class=\"map-continent\" d=\"M74 18 L82 16 L91 20 L94 25 L89 28 L82 27 L76 23 Z\"></path><path class=\"map-continent\" d=\"M44 34 L49 33 L54 36 L56 41 L53 46 L47 48 L43 44 L42 38 Z\"></path><path class=\"map-continent\" d=\"M79 38 L87 37 L92 41 L90 46 L83 48 L78 44 Z\"></path>" + routes + "</svg>" + nodes + "<div class=\"map-hud\"><div class=\"map-hud-card\"><span>" + app.t("dashboard.riskScore") + "</span><strong>" + dashboard.totalRisk + "</strong></div><div class=\"map-hud-card\"><span>" + app.t("dashboard.productionValue") + "</span><strong>" + app.ui.formatCurrency(dashboard.productionValue) + "</strong></div></div></div><div class=\"map-legend\"><span><i class=\"legend-dot risk-low\"></i>" + app.t("dashboard.mapLegendFactory") + "</span><span><i class=\"legend-dot risk-medium\"></i>" + app.t("dashboard.mapLegendTransit") + "</span><span><i class=\"legend-dot risk-high\"></i>" + app.t("dashboard.mapLegendRisk") + "</span></div></article>";
  }

  function activityRailMarkup(state) {
    var feed = state.activityLogs.slice(0, 7).map(function (item) {
      var severity = /failed|delay|blocked|hold|reject/i.test(item.message) ? "high" : /shipment|packing|sample|production/i.test(item.message) ? "medium" : "low";
      return "<div class=\"live-rail-item severity-" + severity + "\"><span class=\"live-rail-pulse\"></span><div><div class=\"live-rail-head\"><strong>" + app.ui.translateRawText(item.message) + "</strong><span>" + app.ui.formatDate(item.time) + "</span></div><p>" + item.orderId + " • " + app.ui.actorLabel(item.actor) + "</p></div></div>";
    }).join("");
    return "<article class=\"panel live-rail-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.liveRailTitle") + "</p><h3>" + app.t("dashboard.liveRailSubtitle") + "</h3></div><span class=\"small-pill\">" + app.t("dashboard.liveStatus") + "</span></div><div class=\"live-rail-list\">" + feed + "</div></article>";
  }

  function executiveScoreboardMarkup(dashboard, operational) {
    var trendBars = dashboard.riskTrend.map(function (point, index) {
      return "<div class=\"trend-bar\"><span style=\"height:" + Math.max(18, point) + "px\"></span><em>" + app.t("brain.trend.day" + (index + 1)) + "</em></div>";
    }).join("");
    var loadCards = dashboard.factoryLoad.map(function (item) {
      return "<div class=\"load-card\"><div><strong>" + item.supplier.name + "</strong><small>" + item.orderCount + " " + app.t("dashboard.mapFactories") + "</small></div><div class=\"progress-shell\"><span style=\"width:" + item.progress + "%\"></span></div><div class=\"load-card-foot\"><span>" + app.ui.formatCurrency(item.value) + "</span><span>" + item.progress + "%</span></div></div>";
    }).join("");
    return "<section class=\"grid-4 executive-grid\"><article class=\"metric-card score-card\" data-animate-counter=\"" + dashboard.efficiencyScore + "\"><div class=\"metric-label\">" + app.t("dashboard.efficiencyScore") + "</div><div class=\"metric-value\">" + dashboard.efficiencyScore + "</div><div class=\"micro-copy\">" + app.t("dashboard.efficiencyCopy") + "</div><div class=\"score-trail\"><span style=\"width:" + dashboard.efficiencyScore + "%\"></span></div></article><article class=\"metric-card score-card\" data-animate-counter=\"" + dashboard.pressureIndex + "\"><div class=\"metric-label\">" + app.t("dashboard.productionPressure") + "</div><div class=\"metric-value\">" + dashboard.pressureIndex + "</div><div class=\"micro-copy\">" + app.t("dashboard.productionPressureCopy") + "</div><div class=\"score-trail\"><span style=\"width:" + dashboard.pressureIndex + "%\"></span></div></article><article class=\"metric-card score-card\" data-animate-counter=\"" + dashboard.trustIndex + "\"><div class=\"metric-label\">" + app.t("dashboard.supplierTrustIndex") + "</div><div class=\"metric-value\">" + dashboard.trustIndex + "</div><div class=\"micro-copy\">" + app.t("dashboard.supplierTrustCopy") + "</div><div class=\"score-trail\"><span style=\"width:" + dashboard.trustIndex + "%\"></span></div></article><article class=\"metric-card score-card\" data-animate-counter=\"" + dashboard.executionVelocity + "\"><div class=\"metric-label\">" + app.t("dashboard.executionVelocity") + "</div><div class=\"metric-value\">" + dashboard.executionVelocity + "</div><div class=\"micro-copy\">" + app.t("dashboard.executionVelocityCopy") + "</div><div class=\"score-trail\"><span style=\"width:" + dashboard.executionVelocity + "%\"></span></div></article><article class=\"panel load-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.factoryLoadDistribution") + "</p><h3>" + app.t("dashboard.factoryLoadSubtitle") + "</h3></div><span class=\"small-pill\">" + dashboard.factoryLoad.length + " " + app.t("dashboard.mapFactories") + "</span></div><div class=\"load-grid\">" + loadCards + "</div></article><article class=\"panel trend-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.riskTrend") + "</p><h3>" + app.t("dashboard.riskTrendSubtitle") + "</h3></div><span class=\"small-pill\">" + app.t("dashboard.compositeRisk") + "</span></div><div class=\"trend-bars\">" + trendBars + "</div></article><article class=\"panel summary-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("brain.executiveAttention") + "</p><h3>" + operational.decisionCenter.executiveCount + "</h3></div><span class=\"small-pill\">" + app.t("brain.executiveEscalation") + "</span></div><div class=\"summary-stack\"><div class=\"summary-row\"><span>" + app.t("dashboard.productionValue") + "</span><strong>" + app.ui.formatCurrency(operational.decisionCenter.affectedValue) + "</strong></div><div class=\"summary-row\"><span>" + app.t("brain.directorQueue") + "</span><strong>" + operational.decisionCenter.directorCount + "</strong></div><div class=\"summary-row\"><span>" + app.t("brain.commandActions") + "</span><strong>" + operational.commandActions.length + "</strong></div></div></article><article class=\"panel summary-panel risk-layer-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.globalScale") + "</p><h3>" + app.t("dashboard.globalScaleSubtitle") + "</h3></div><span class=\"small-pill\">" + app.t("dashboard.liveStatus") + "</span></div><div class=\"summary-stack\"><div class=\"summary-row\"><span>" + app.t("dashboard.critical") + "</span><strong>" + dashboard.totalRisk + "</strong></div><div class=\"summary-row\"><span>" + app.t("dashboard.delayedPorts") + "</span><strong>" + dashboard.shipmentRisks.length + "</strong></div><div class=\"summary-row\"><span>" + app.t("dashboard.supplierWarnings") + "</span><strong>" + dashboard.supplierWarnings.length + "</strong></div></div></article></section>";
  }

  function riskCenterMarkup(dashboard) {
    var risks = [
      { key: "supplier", label: app.t("dashboard.riskSupplier"), count: dashboard.supplierWarnings.length, level: "medium" },
      { key: "production", label: app.t("dashboard.riskProduction"), count: dashboard.delayed.length, level: "high" },
      { key: "shipment", label: app.t("dashboard.riskShipment"), count: dashboard.shipmentRisks.length, level: "high" },
      { key: "qc", label: app.t("dashboard.riskQc"), count: dashboard.qcFails.length, level: "high" },
      { key: "approval", label: app.t("dashboard.riskApproval"), count: dashboard.pendingSamples.length, level: "medium" },
      { key: "customs", label: app.t("dashboard.riskCustoms"), count: dashboard.shipmentRisks.length + 1, level: "medium" }
    ];
    var cards = risks.map(function (risk) {
      var width = Math.min(100, 18 + risk.count * 17);
      return "<div class=\"risk-card severity-" + risk.level + " " + risk.level + "\"><div class=\"risk-card-head\"><strong>" + risk.label + "</strong><span class=\"risk-badge\">" + app.ui.riskLabel(risk.level) + "</span></div><div class=\"risk-bar\"><span style=\"width:" + width + "%\"></span></div><p>" + app.t("dashboard.riskNarrative." + risk.key) + "</p></div>";
    }).join("");
    return "<section class=\"panel risk-center-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.riskCenterTitle") + "</p><h3>" + app.t("dashboard.riskCenterSubtitle") + "</h3></div><button class=\"secondary-button\" data-action=\"open-command-center\">" + app.t("actions.summary") + "</button></div><div class=\"risk-grid\">" + cards + "</div></section>";
  }

  function commandActionsMarkup(state) {
    var actions = state.operational.commandActions.slice(0, 6).map(function (action) {
      return "<div class=\"command-action-card severity-" + action.severity + "\"><div class=\"command-action-top\"><div><span class=\"eyebrow\">" + app.t("brain." + action.escalationLevel) + "</span><strong>" + app.t(action.titleKey) + "</strong></div><span class=\"risk-pill " + app.ui.riskClass(action.severity) + "\">" + app.ui.riskLabel(action.severity) + "</span></div><p>" + app.t(action.recommendationKey) + "</p><div class=\"command-action-grid\"><div><span>" + app.t("brain.recommendedAction") + "</span><strong>" + app.t(action.recommendationKey) + "</strong></div><div><span>" + app.t("brain.operationalImpact") + "</span><strong>" + app.t(action.impactKey) + "</strong></div><div><span>" + app.t("brain.ownerTeam") + "</span><strong>" + action.owner + " • " + app.t(action.teamKey) + "</strong></div><div><span>" + app.t("brain.dueTiming") + "</span><strong>" + app.i18n.format("brain.dueHours", { count: action.dueHours }) + "</strong></div></div><div class=\"command-action-foot\"><span class=\"small-pill\">" + action.relatedId + "</span><button class=\"secondary-button\" data-route=\"" + action.route + "\">" + app.t("actions.view") + "</button></div></div>";
    }).join("");
    return "<article class=\"panel command-actions-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("brain.commandActions") + "</p><h3>" + app.t("brain.commandActionsSubtitle") + "</h3><p>" + app.t("brain.commandActionsCopy") + "</p></div><button class=\"primary-button\" data-action=\"open-command-center\">" + app.t("actions.commandCenter") + "</button></div><div class=\"command-action-list\">" + (actions || app.ui.emptyState("brain.commandActions", "empty.noAlerts")) + "</div></article>";
  }

  function smartAlertsMarkup(state) {
    var rows = state.operational.alerts.slice(0, 6).map(function (alert) {
      var agePercent = Math.min(100, Math.max(14, alert.ageHours));
      return "<div class=\"alert-intel-card severity-" + alert.severity + "\"><div class=\"alert-intel-top\"><div><span class=\"eyebrow\">" + app.t(alert.workflowKey) + "</span><strong>" + app.t(alert.titleKey) + "</strong></div><span class=\"risk-pill " + app.ui.riskClass(alert.severity) + "\">" + app.ui.riskLabel(alert.severity) + "</span></div><p>" + app.t(alert.consequenceKey) + "</p><div class=\"alert-aging\"><span style=\"width:" + agePercent + "%\"></span></div><div class=\"command-action-grid\"><div><span>" + app.t("brain.escalationStage") + "</span><strong>" + app.t("brain." + alert.escalationStage) + "</strong></div><div><span>" + app.t("brain.urgencyTimer") + "</span><strong>" + app.i18n.format("brain.dueHours", { count: alert.urgencyHours }) + "</strong></div><div><span>" + app.t("brain.suggestedResolution") + "</span><strong>" + app.t(alert.resolutionKey) + "</strong></div><div><span>" + app.t("brain.affectedWorkflow") + "</span><strong>" + app.t(alert.workflowKey) + "</strong></div></div><div class=\"command-action-foot\"><span class=\"small-pill\">" + alert.relatedId + "</span><button class=\"secondary-button\" data-route=\"" + alert.route + "\">" + app.t("actions.view") + "</button></div></div>";
    }).join("");
    return "<article class=\"panel alert-intelligence-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("brain.smartAlerts") + "</p><h3>" + app.t("brain.smartAlertsSubtitle") + "</h3></div><span class=\"small-pill\">" + state.operational.alerts.length + " " + app.t("dashboard.critical") + "</span></div><div class=\"alert-intel-list\">" + (rows || app.ui.emptyState("brain.smartAlerts", "empty.noAlerts")) + "</div></article>";
  }

  function decisionCenterMarkup(state) {
    var queue = state.operational.decisionCenter.highestRiskOrders.map(function (item, index) {
      var order = app.stateApi.getOrder(item.orderId);
      var supplier = app.stateApi.getSupplier(item.supplierId);
      return "<div class=\"decision-card severity-" + item.riskLevel + "\"><div class=\"decision-rank\">0" + (index + 1) + "</div><div class=\"decision-body\"><div class=\"decision-top\"><div><span class=\"eyebrow\">" + item.orderId + "</span><strong>" + order.skuSummary + "</strong></div><span class=\"risk-pill " + app.ui.riskClass(item.riskLevel) + "\">" + item.score + "</span></div><div class=\"decision-grid\"><div><span>" + app.t("brain.operationalExposure") + "</span><strong>" + app.ui.formatCurrency(item.value) + "</strong></div><div><span>" + app.t("brain.executionPressure") + "</span><strong>" + item.pressure + "%</strong></div><div><span>" + app.t("common.owner") + "</span><strong>" + item.owner + "</strong></div><div><span>" + app.t("suppliers.title") + "</span><strong>" + supplier.name + "</strong></div></div><div class=\"command-action-foot\"><span class=\"small-pill\">" + app.ui.stageLabel(item.stage) + "</span><button class=\"secondary-button\" data-action=\"view-order\" data-order-id=\"" + item.orderId + "\">" + app.t("actions.view") + "</button></div></div></div>";
    }).join("");
    return "<section class=\"panel decision-center-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("brain.decisionCenter") + "</p><h3>" + app.t("brain.decisionCenterSubtitle") + "</h3><p>" + app.t("brain.decisionCenterCopy") + "</p></div><div class=\"tag-row\"><span class=\"small-pill\">" + app.t("brain.affectedValue") + ": " + app.ui.formatCurrency(state.operational.decisionCenter.affectedValue) + "</span><span class=\"small-pill\">" + app.t("brain.executiveAttention") + ": " + state.operational.decisionCenter.executiveCount + "</span></div></div><div class=\"decision-list\">" + queue + "</div></section>";
  }

  function timelineIcon(icon) {
    return icon === "quality" ? "Q" : icon === "shipment" ? "S" : icon === "supplier" ? "F" : icon === "document" ? "D" : "O";
  }

  function groupedTimelineItems(state) {
    var filter = state.ui.timelineFilter || "all";
    var items = state.operational.timeline.filter(function (item) {
      return filter === "all" || item.relatedType === filter || item.icon === filter;
    });
    var groups = {};
    items.forEach(function (item) {
      var key = app.ui.formatDate(item.time);
      groups[key] = groups[key] || [];
      groups[key].push(item);
    });
    return Object.keys(groups).map(function (key) {
      return {
        label: key,
        items: groups[key]
      };
    });
  }

  function timelineMarkup(state) {
    var groups = groupedTimelineItems(state).map(function (group) {
      var rows = group.items.map(function (item) {
        return "<button class=\"timeline-intel-item severity-" + item.severity + "\" data-route=\"" + item.route + "\"><span class=\"timeline-intel-icon\">" + timelineIcon(item.icon) + "</span><div class=\"timeline-intel-body\"><div class=\"live-rail-head\"><strong>" + app.t(item.titleKey) + "</strong><time>" + app.ui.formatDate(item.time) + "</time></div><p>" + app.t(item.detailKey) + "</p><div class=\"timeline-intel-foot\"><span class=\"small-pill\">" + item.relatedId + "</span><span class=\"small-pill\">" + app.t("brain.routeLink") + "</span></div></div></button>";
      }).join("");
      return "<div class=\"timeline-day-group\"><div class=\"timeline-day-label\">" + group.label + "</div><div class=\"timeline-day-list\">" + rows + "</div></div>";
    }).join("");
    return "<section class=\"panel operational-timeline-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("brain.operationalTimeline") + "</p><h3>" + app.t("brain.operationalTimelineSubtitle") + "</h3><p>" + app.t("brain.operationalTimelineCopy") + "</p></div><div class=\"tag-row\"><button class=\"chip-button" + ((state.ui.timelineFilter || "all") === "all" ? " active" : "") + "\" data-action=\"set-timeline-filter\" data-timeline-filter=\"all\">" + app.t("brain.filterAll") + "</button><button class=\"chip-button" + ((state.ui.timelineFilter || "all") === "quality" ? " active" : "") + "\" data-action=\"set-timeline-filter\" data-timeline-filter=\"quality\">" + app.t("brain.filterQuality") + "</button><button class=\"chip-button" + ((state.ui.timelineFilter || "all") === "shipment" ? " active" : "") + "\" data-action=\"set-timeline-filter\" data-timeline-filter=\"shipment\">" + app.t("brain.filterShipment") + "</button><button class=\"chip-button" + ((state.ui.timelineFilter || "all") === "supplier" ? " active" : "") + "\" data-action=\"set-timeline-filter\" data-timeline-filter=\"supplier\">" + app.t("brain.filterSupplier") + "</button><button class=\"chip-button" + ((state.ui.timelineFilter || "all") === "document" ? " active" : "") + "\" data-action=\"set-timeline-filter\" data-timeline-filter=\"document\">" + app.t("brain.filterDocument") + "</button></div></div><div class=\"timeline-intel-shell\">" + (groups || app.ui.emptyState("brain.operationalTimeline", "empty.noAlerts")) + "</div></section>";
  }

  function shipmentEscalationQueue(state) {
    var rows = state.shipments.slice().sort(function (a, b) {
      var aRisk = a.delayRisk === "high" ? 3 : a.delayRisk === "medium" ? 2 : 1;
      var bRisk = b.delayRisk === "high" ? 3 : b.delayRisk === "medium" ? 2 : 1;
      return bRisk - aRisk;
    }).slice(0, 3).map(function (shipment) {
      var docsMissing = Object.keys(shipment.checklist || {}).filter(function (key) { return !shipment.checklist[key]; }).length;
      return "<button class=\"escalation-queue-item\" data-route=\"#shipments\"><div><span class=\"eyebrow\">" + shipment.id + "</span><strong>" + shipment.container + "</strong><p>" + shipment.port + " · " + app.ui.customsStatusLabel(shipment.customsStatus) + "</p></div><div class=\"crisis-meta\"><span class=\"risk-pill " + app.ui.riskClass(shipment.delayRisk) + "\">" + app.ui.riskLabel(shipment.delayRisk) + "</span><small>" + docsMissing + " " + app.t("shipments.dependencies") + "</small></div></button>";
    }).join("");
    return "<div class=\"escalation-queue\">" + rows + "</div>";
  }

  function executiveHeroMarkup(state, dashboard) {
    var operational = state.operational || {};
    var topAction = (operational.commandActions || [])[0];
    var topAlert = (operational.alerts || [])[0];
    return "<section class=\"panel executive-hero-masterpiece\"><div class=\"hero-command-copy\"><p class=\"eyebrow\">" + app.t("dashboard.heroEyebrow") + "</p><h2>" + app.t("dashboard.heroHeadline") + "</h2><p>" + app.t("dashboard.heroNarrative") + "</p><div class=\"hero-command-actions\"><button class=\"primary-button\" data-action=\"toggle-war-room\">" + app.t(state.ui.warRoomMode ? "warRoom.exit" : "warRoom.enter") + "</button><button class=\"secondary-button\" data-action=\"toggle-presentation-mode\">" + app.t("presentation.mode") + "</button><button class=\"secondary-button\" data-action=\"toggle-screenshot-mode\">" + app.t("presentation.screenshotMode") + "</button></div></div><div class=\"hero-preview-grid\"><article class=\"hero-focal-card\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.containerIntelligence") + "</p><h3>" + app.t("dashboard.containerIntelligenceSubtitle") + "</h3></div><span class=\"small-pill\">" + dashboard.totalShipmentVolume + " " + app.t("shipments.activeLanes") + "</span></div><div class=\"hero-focal-metrics\"><div class=\"hero-signal live\"><span>" + app.t("dashboard.activeShipmentVolume") + "</span><strong>" + dashboard.totalShipmentVolume + "</strong><small>" + app.t("warRoom.globalMovement") + "</small></div><div class=\"hero-signal danger\"><span>" + app.t("dashboard.riskScore") + "</span><strong>" + dashboard.totalRisk + "</strong><small>" + app.t("dashboard.compositeRisk") + "</small></div><div class=\"hero-signal warning\"><span>" + app.t("dashboard.productionPressure") + "</span><strong>" + dashboard.pressureIndex + "</strong><small>" + app.t("warRoom.productionPressure") + "</small></div></div><div class=\"hero-focal-queue\">" + shipmentEscalationQueue(state) + "</div></article><article class=\"hero-incident-card\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.executiveAttention") + "</p><h3>" + app.t("dashboard.executiveAttentionSubtitle") + "</h3></div><span class=\"small-pill\">" + ((operational.alerts || []).length || 0) + " " + app.t("dashboard.alertQueue") + "</span></div><div class=\"incident-card-stack\"><div class=\"incident-card " + (topAction ? "tone-" + (topAction.severity || "medium") : "") + "\"><span>" + app.t("brain.commandActions") + "</span><strong>" + (topAction ? app.t(topAction.titleKey) : app.t("empty.noAlerts")) + "</strong><p>" + (topAction ? app.t(topAction.recommendationKey) : app.t("dashboard.noDelayed")) + "</p></div><div class=\"incident-card tone-critical\"><span>" + app.t("brain.smartAlerts") + "</span><strong>" + (topAlert ? app.t(topAlert.titleKey) : app.t("empty.noAlerts")) + "</strong><p>" + (topAlert ? app.t(topAlert.consequenceKey) : app.t("dashboard.followUp")) + "</p></div><div class=\"incident-card tone-info\"><span>" + app.t("dashboard.recoveryOperations") + "</span><strong>" + app.t("dashboard.recoveryOperationsTitle") + "</strong><p>" + app.t("dashboard.recoveryOperationsCopy") + "</p></div></div></article></div></section>";
  }

  function warRoomBanner(state, dashboard) {
    return "<section class=\"panel war-room-banner\"><div><p class=\"eyebrow\">" + app.t("warRoom.title") + "</p><h2>" + app.t("warRoom.subtitle") + "</h2><p>" + app.t("warRoom.copy") + "</p></div><div class=\"war-room-actions\"><span class=\"small-pill\">" + app.t("warRoom.shortcut") + "</span><span class=\"small-pill\">" + app.t("warRoom.fullscreenHint") + "</span><button class=\"primary-button\" data-action=\"toggle-war-room\">" + app.t(state.ui.warRoomMode ? "warRoom.exit" : "warRoom.enter") + "</button></div><div class=\"war-room-kpis\"><div class=\"hero-signal live\"><span>" + app.t("warRoom.globalMovement") + "</span><strong>" + dashboard.totalShipmentVolume + "</strong><small>" + app.t("shipments.title") + "</small></div><div class=\"hero-signal warning\"><span>" + app.t("warRoom.productionPressure") + "</span><strong>" + dashboard.pressureIndex + "</strong><small>" + app.t("dashboard.productionPressure") + "</small></div><div class=\"hero-signal danger\"><span>" + app.t("warRoom.instability") + "</span><strong>" + dashboard.supplierWarnings.length + "</strong><small>" + app.t("dashboard.supplierWarnings") + "</small></div></div></section>";
  }

  function simulationMarkup(state) {
    var scenario = state.ui.simulationScenario || "supplierDelay";
    var baseOrders = state.operational.decisionCenter.highestRiskOrders;
    var config = {
      supplierDelay: { pressure: 11, days: 5, exposure: 184000, count: 3, title: "simulation.supplierDelay" },
      qcFailAgain: { pressure: 14, days: 4, exposure: 146000, count: 2, title: "simulation.qcFailAgain" },
      customsDelay: { pressure: 9, days: 6, exposure: 121000, count: 2, title: "simulation.customsDelay" },
      packingSlip: { pressure: 7, days: 3, exposure: 84200, count: 2, title: "simulation.packingSlip" }
    }[scenario];
    var impacted = baseOrders.slice(0, config.count).map(function (item) {
      var nextPressure = Math.min(100, item.pressure + config.pressure);
      return "<div class=\"simulation-impact-card\"><div class=\"command-action-top\"><div><span class=\"eyebrow\">" + item.orderId + "</span><strong>" + app.t(config.title) + "</strong></div><span class=\"risk-pill " + app.ui.riskClass(nextPressure > 79 ? "high" : "medium") + "\">+" + config.days + "d</span></div><div class=\"decision-grid\"><div><span>" + app.t("simulation.deadlineImpact") + "</span><strong>" + config.days + "d</strong></div><div><span>" + app.t("simulation.pressureProjection") + "</span><strong>" + nextPressure + "%</strong></div><div><span>" + app.t("simulation.exposure") + "</span><strong>" + app.ui.formatCurrency(Math.round(config.exposure / config.count)) + "</strong></div><div><span>" + app.t("simulation.escalationGrowth") + "</span><strong>" + app.t(nextPressure > 79 ? "brain.executive" : "brain.director") + "</strong></div></div></div>";
    }).join("");
    return "<section class=\"panel simulation-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("simulation.title") + "</p><h3>" + app.t("simulation.subtitle") + "</h3><p>" + app.t("simulation.copy") + "</p></div><label class=\"select-shell compact-select\"><span>" + app.t("simulation.scenario") + "</span><select id=\"simulation-scenario\"><option value=\"supplierDelay\"" + (scenario === "supplierDelay" ? " selected" : "") + ">" + app.t("simulation.supplierDelay") + "</option><option value=\"qcFailAgain\"" + (scenario === "qcFailAgain" ? " selected" : "") + ">" + app.t("simulation.qcFailAgain") + "</option><option value=\"customsDelay\"" + (scenario === "customsDelay" ? " selected" : "") + ">" + app.t("simulation.customsDelay") + "</option><option value=\"packingSlip\"" + (scenario === "packingSlip" ? " selected" : "") + ">" + app.t("simulation.packingSlip") + "</option></select></label></div><div class=\"simulation-summary-grid\"><div class=\"panel\"><span class=\"eyebrow\">" + app.t("simulation.affectedOrders") + "</span><strong class=\"metric-value\">" + config.count + "</strong></div><div class=\"panel\"><span class=\"eyebrow\">" + app.t("simulation.exposure") + "</span><strong class=\"metric-value\">" + app.ui.formatCurrency(config.exposure) + "</strong></div><div class=\"panel\"><span class=\"eyebrow\">" + app.t("simulation.pressureProjection") + "</span><strong class=\"metric-value\">+" + config.pressure + "</strong></div></div><div class=\"simulation-impact-list\">" + impacted + "</div></section>";
  }

  function render() {
    var state = app.stateApi.getState();
    var dashboard = getDashboardData(state);
    var operational = state.operational;
    var focusRows = dashboard.delayed.slice(0, 4).map(function (order) {
      var supplier = app.stateApi.getSupplier(order.factoryId);
      return "<div class=\"order-row focus-order-row\"><div><div class=\"order-title\">" + order.id + "</div><div class=\"subtext\">" + order.skuSummary + "</div></div><div><div class=\"subtext\">" + supplier.name + "</div><div>" + app.ui.stageLabel(order.stage) + "</div></div><div><div class=\"subtext\">" + app.t("common.deadline") + "</div><div>" + app.ui.formatDate(order.deadline) + "</div></div><div><span class=\"risk-pill " + app.ui.riskClass(order.riskLevel) + "\">" + app.ui.riskLabel(order.riskLevel) + "</span></div><div><div class=\"progress-shell\"><span style=\"width:" + order.progress + "%\"></span></div><div class=\"subtext\">" + order.progress + "%</div></div><div><button class=\"secondary-button\" data-action=\"view-order\" data-order-id=\"" + order.id + "\">" + app.t("actions.view") + "</button></div></div>";
    }).join("");
    var supplierRows = dashboard.supplierWarnings.map(function (supplier) {
      return "<div class=\"supplier-row\"><div><div class=\"row-title\">" + supplier.name + "</div><div class=\"subtext\">" + supplier.region + "</div></div><div>" + supplier.score + "</div><div>" + supplier.delayRate + "%</div><div>" + supplier.responseSpeed + "</div><div><span class=\"risk-pill " + app.ui.riskClass(supplier.riskStatus === "blocked" ? "high" : "medium") + "\">" + app.ui.supplierStatusLabel(supplier.riskStatus) + "</span></div></div>";
    }).join("");
    return warRoomBanner(state, dashboard) + executiveHeroMarkup(state, dashboard) + "<section class=\"section-head panel hero-panel\"><div><p class=\"eyebrow\">" + app.t("dashboard.title") + "</p><h2>" + app.t("dashboard.subtitle") + "</h2><p>" + app.t("dashboard.heroCopy") + "</p></div><div class=\"tag-row\"><span class=\"small-pill\">6 " + app.t("dashboard.liveModules") + "</span><span class=\"small-pill\">" + app.t("dashboard.offlineReady") + "</span><span class=\"small-pill\">" + app.t("dashboard.electronReady") + "</span></div></div></section>" + executiveScoreboardMarkup(dashboard, operational) + "<section class=\"grid-2 command-grid strategic-grid\">" + mapMarkup(state, dashboard) + activityRailMarkup(state) + "</section>" + riskCenterMarkup(dashboard) + "<section class=\"brain-grid\">" + commandActionsMarkup(state) + smartAlertsMarkup(state) + "</section>" + decisionCenterMarkup(state) + simulationMarkup(state) + timelineMarkup(state) + "<section class=\"split-layout command-split\"><article class=\"panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("dashboard.supplierWarnings") + "</p><h3>" + app.t("dashboard.watchlistTitle") + "</h3></div><button class=\"secondary-button\" data-route=\"#suppliers\">" + app.t("actions.view") + "</button></div><div class=\"supplier-list\">" + supplierRows + "</div></article><article class=\"panel focus-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("warRoom.delayedQueue") + "</p><h3>" + app.t("dashboard.executionFocusSubtitle") + "</h3></div><button class=\"secondary-button\" data-route=\"#orders\">" + app.t("actions.view") + "</button></div><div class=\"command-list\">" + (focusRows || app.ui.emptyState("dashboard.executionFocus", "dashboard.noDelayed")) + "</div></article></section>";
  }

  app.modules = app.modules || {};
  app.modules.dashboard = { render: render };
})(window.FactoryOS);
