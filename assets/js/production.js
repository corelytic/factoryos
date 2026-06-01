window.FactoryOS = window.FactoryOS || {};
(function (app) {
  function stageState(order, stage) {
    var currentIndex = app.stateApi.stageOrder.indexOf(order.stage);
    var stageIndex = app.stateApi.stageOrder.indexOf(stage);
    if (stageIndex < currentIndex) return "complete";
    if (stageIndex === currentIndex) return "active";
    return "upcoming";
  }

  function bottleneckClass(order, stage) {
    if (stage !== order.stage) return "";
    if (order.riskLevel === "high" || order.blockers.length) return "is-bottleneck";
    return "";
  }

  function stageCompletion(order, stage) {
    var activeIndex = app.stateApi.stageOrder.indexOf(order.stage);
    var stageIndex = app.stateApi.stageOrder.indexOf(stage);
    if (stageIndex < activeIndex) return 100;
    if (stageIndex > activeIndex) return 0;
    return order.progress;
  }

  function stageCard(order, stage) {
    var status = stageState(order, stage);
    var completion = stageCompletion(order, stage);
    var stageDetails = stage === order.stage ? (order.blockers[0] ? app.ui.translateRawText(order.blockers[0]) : app.t("production.activeStageHealthy")) : app.t("production.stageReady");
    return "<div class=\"pipeline-stage " + status + " " + bottleneckClass(order, stage) + "\"><div class=\"pipeline-stage-top\"><span class=\"pipeline-index\">" + (app.stateApi.stageOrder.indexOf(stage) + 1) + "</span><div><strong>" + app.ui.stageLabel(stage) + "</strong><small>" + app.i18n.format("production.dueLabel", { date: app.ui.formatDate(order.stageDueDates[stage] || order.deadline) }) + "</small></div><span class=\"pipeline-percent\">" + completion + "%</span></div><div class=\"pipeline-progress\"><span style=\"width:" + completion + "%\"></span></div><p>" + stageDetails + "</p></div>";
  }

  function render() {
    var state = app.stateApi.getState();
    var cards = state.orders.map(function (order) {
      var supplier = app.stateApi.getSupplier(order.factoryId);
      var pressure = order.riskLevel === "high" ? app.t("production.delay") : app.t("production.stable");
      var blockers = order.blockers.length ? order.blockers.map(function (item) { return "<div class=\"activity-item\">" + app.ui.translateRawText(item) + "</div>"; }).join("") : app.ui.emptyState("common.blockers", "production.noBlocker");
      return "<article class=\"timeline-card pipeline-card\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + order.id + "</p><h3>" + order.skuSummary + "</h3><p>" + supplier.name + " • " + order.owner + "</p></div><div class=\"tag-row\"><span class=\"risk-pill " + app.ui.riskClass(order.riskLevel) + "\">" + app.ui.riskLabel(order.riskLevel) + "</span><span class=\"status-pill pulse-status\">" + app.ui.stageLabel(order.stage) + "</span></div></div><div class=\"pipeline-hero\"><div class=\"progress-shell pipeline-shell\"><span style=\"width:" + order.progress + "%\"></span></div><div class=\"pipeline-meta\"><div><span>" + app.t("common.progress") + "</span><strong>" + order.progress + "%</strong></div><div><span>" + app.t("production.delayPressure") + "</span><strong>" + pressure + "</strong></div><div><span>" + app.t("common.deadline") + "</span><strong>" + app.ui.formatDate(order.deadline) + "</strong></div></div></div><div class=\"pipeline-flow\">" + app.stateApi.stageOrder.map(function (stage) { return stageCard(order, stage); }).join("<div class=\"pipeline-link\"></div>") + "</div><div class=\"grid-2 pipeline-detail-grid\"><div class=\"panel inset-panel\"><h4>" + app.t("common.blockers") + "</h4><div class=\"activity-feed\">" + blockers + "</div></div><div class=\"panel inset-panel\"><h4>" + app.t("production.pressureSignals") + "</h4><div class=\"pressure-stack\"><div><span>" + app.t("production.bottleneckSignal") + "</span><strong>" + (order.blockers.length ? app.t("production.signalElevated") : app.t("production.signalNominal")) + "</strong></div><div><span>" + app.t("production.ownerVisibility") + "</span><strong>" + order.owner + "</strong></div><div><span>" + app.t("common.qc") + "</span><strong>" + app.ui.qcStatusLabel(order.qcStatus) + "</strong></div></div></div></div><div class=\"tag-row\"><button class=\"secondary-button\" data-action=\"move-stage-back\" data-order-id=\"" + order.id + "\">" + app.t("actions.moveBack") + "</button><button class=\"primary-button\" data-action=\"move-stage-forward\" data-order-id=\"" + order.id + "\">" + app.t("actions.moveForward") + "</button><button class=\"secondary-button\" data-action=\"view-order\" data-order-id=\"" + order.id + "\">" + app.t("actions.view") + "</button></div></article>";
    }).join("");
    return "<section class=\"panel production-hero-panel\"><div class=\"section-head\"><div><p class=\"eyebrow\">" + app.t("production.title") + "</p><h2>" + app.t("production.subtitle") + "</h2><p>" + app.t("production.heroCopy") + "</p></div><div class=\"tag-row\"><span class=\"small-pill\">10 " + app.t("production.workflowStages") + "</span><span class=\"small-pill\">" + app.t("production.ownerVisibility") + "</span><span class=\"small-pill\">" + app.t("production.pressureSignals") + "</span></div></div></section><section class=\"timeline-list pipeline-list\">" + cards + "</section>";
  }

  app.modules = app.modules || {};
  app.modules.production = { render: render };
})(window.FactoryOS);
