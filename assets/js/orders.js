window.FactoryOS = window.FactoryOS || {};
(function (app) {
  function filteredOrders() {
    var state = app.stateApi.getState();
    var filters = state.ui.orderFilters;
    return state.orders.filter(function (order) {
      var supplier = app.stateApi.getSupplier(order.factoryId);
      var client = app.stateApi.getClient(order.importerId);
      var haystack = [order.id, order.skuSummary, supplier.name, client.name].join(' ').toLowerCase();
      var searchMatch = !filters.search || haystack.indexOf(filters.search.toLowerCase()) >= 0;
      var stageMatch = filters.stage === 'all' || order.stage === filters.stage;
      var riskMatch = filters.risk === 'all' || order.riskLevel === filters.risk;
      return searchMatch && stageMatch && riskMatch;
    });
  }

  function buildOrderForm(order) {
    var state = app.stateApi.getState();
    var suppliers = state.suppliers.map(function (supplier) { return '<option value="' + supplier.id + '"' + (order && order.factoryId === supplier.id ? ' selected' : '') + '>' + supplier.name + '</option>'; }).join('');
    var clients = state.clients.map(function (client) { return '<option value="' + client.id + '"' + (order && order.importerId === client.id ? ' selected' : '') + '>' + client.name + '</option>'; }).join('');
    var stages = app.stateApi.stageOrder.map(function (stage) { return '<option value="' + stage + '"' + (order && order.stage === stage ? ' selected' : '') + '>' + app.ui.stageLabel(stage) + '</option>'; }).join('');
    var risks = ['low', 'medium', 'high'].map(function (risk) { return '<option value="' + risk + '"' + (order && order.riskLevel === risk ? ' selected' : '') + '>' + app.ui.riskLabel(risk) + '</option>'; }).join('');
    return '<div class="subtext" style="margin-bottom:16px">' + app.t('orders.form.createHint') + '</div><form id="order-form" data-mode="' + (order ? 'edit' : 'create') + '" data-order-id="' + (order ? order.id : '') + '"><div class="grid-2"><label class="input-shell"><span>' + app.t('orders.form.skuSummary') + '</span><input name="skuSummary" required value="' + (order ? order.skuSummary : '') + '"></label><label class="input-shell"><span>' + app.t('orders.form.owner') + '</span><input name="owner" required value="' + (order ? order.owner : '') + '"></label><label class="select-shell"><span>' + app.t('orders.form.supplier') + '</span><select name="factoryId">' + suppliers + '</select></label><label class="select-shell"><span>' + app.t('orders.form.importer') + '</span><select name="importerId">' + clients + '</select></label><label class="input-shell"><span>' + app.t('orders.form.skuCode') + '</span><input name="skuCode" required value="' + (order ? order.skus[0].code : '') + '"></label><label class="input-shell"><span>' + app.t('orders.form.skuName') + '</span><input name="skuName" required value="' + (order ? order.skus[0].name : '') + '"></label><label class="input-shell"><span>' + app.t('orders.form.quantity') + '</span><input type="number" name="quantity" required value="' + (order ? order.quantity : 5000) + '"></label><label class="input-shell"><span>' + app.t('orders.form.unitPrice') + '</span><input type="number" step="0.1" name="unitPrice" required value="' + (order ? order.skus[0].unitPrice : 12.5) + '"></label><label class="input-shell"><span>' + app.t('orders.form.deadline') + '</span><input type="date" name="deadline" required value="' + (order ? order.deadline : '2026-06-20') + '"></label><label class="select-shell"><span>' + app.t('orders.form.stage') + '</span><select name="stage">' + stages + '</select></label><label class="select-shell"><span>' + app.t('orders.form.risk') + '</span><select name="riskLevel">' + risks + '</select></label><label class="input-shell"><span>' + app.t('orders.form.blockers') + '</span><input name="blockers" value="' + (order ? order.blockers.join(' | ') : '') + '"></label></div><div style="margin-top:16px"><button class="primary-button" type="submit">' + app.t(order ? 'actions.save' : 'actions.create') + '</button></div></form>';
  }

  function render() {
    var state = app.stateApi.getState();
    var filters = state.ui.orderFilters;
    var rows = filteredOrders().map(function (order) {
      var supplier = app.stateApi.getSupplier(order.factoryId);
      var client = app.stateApi.getClient(order.importerId);
      return '<div class="order-row"><div><div class="order-title">' + order.id + '</div><div class="subtext">' + order.skuSummary + '</div></div><div><div>' + supplier.name + '</div><div class="subtext">' + client.name + '</div></div><div><span class="status-pill">' + app.ui.stageLabel(order.stage) + '</span><div class="subtext">' + app.ui.formatDate(order.deadline) + '</div></div><div><span class="risk-pill ' + app.ui.riskClass(order.riskLevel) + '">' + app.ui.riskLabel(order.riskLevel) + '</span></div><div><div class="progress-shell"><span style="width:' + order.progress + '%"></span></div><div class="subtext">' + order.progress + '%</div></div><div class="tag-row"><button class="secondary-button" data-action="view-order" data-order-id="' + order.id + '">' + app.t('actions.view') + '</button><button class="secondary-button" data-action="edit-order" data-order-id="' + order.id + '">' + app.t('actions.edit') + '</button></div></div>';
    }).join('');
    return '<section class="panel"><div class="section-head"><div><p class="eyebrow">' + app.t('orders.title') + '</p><h2>' + app.t('orders.subtitle') + '</h2></div><button class="primary-button" data-action="quick-create-order">' + app.t('orders.create') + '</button></div><div class="toolbar" style="margin-top:18px"><label class="input-shell"><span>' + app.t('common.search') + '</span><input id="orders-search" data-i18n-placeholder="orders.searchPlaceholder" value="' + filters.search + '"></label><label class="select-shell"><span>' + app.t('orders.filterStage') + '</span><select id="orders-stage-filter"><option value="all">' + app.t('common.all') + '</option>' + app.stateApi.stageOrder.map(function (stage) { return '<option value="' + stage + '"' + (filters.stage === stage ? ' selected' : '') + '>' + app.ui.stageLabel(stage) + '</option>'; }).join('') + '</select></label><label class="select-shell"><span>' + app.t('orders.filterRisk') + '</span><select id="orders-risk-filter"><option value="all">' + app.t('common.all') + '</option><option value="low"' + (filters.risk === 'low' ? ' selected' : '') + '>' + app.ui.riskLabel('low') + '</option><option value="medium"' + (filters.risk === 'medium' ? ' selected' : '') + '>' + app.ui.riskLabel('medium') + '</option><option value="high"' + (filters.risk === 'high' ? ' selected' : '') + '>' + app.ui.riskLabel('high') + '</option></select></label></div></section><section class="panel"><div class="command-list">' + (rows || app.ui.emptyState('orders.title', 'orders.empty')) + '</div></section>';
  }

  function orderDetail(orderId) {
    var order = app.stateApi.getOrder(orderId);
    var supplier = app.stateApi.getSupplier(order.factoryId);
    var client = app.stateApi.getClient(order.importerId);
    var activities = app.stateApi.getState().activityLogs.filter(function (log) { return log.orderId === orderId; }).slice(0, 8).map(function (log) { return '<div class="activity-item"><strong>' + app.ui.actorLabel(log.actor) + '</strong><div class="subtext">' + app.ui.formatDate(log.time) + '</div><div>' + app.ui.translateRawText(log.message) + '</div></div>'; }).join('');
    return '<div class="settings-list"><div class="stat-grid"><div class="stat-block"><div class="subtext">' + app.t('common.supplier') + '</div><div>' + supplier.name + '</div></div><div class="stat-block"><div class="subtext">' + app.t('common.importer') + '</div><div>' + client.name + '</div></div><div class="stat-block"><div class="subtext">' + app.t('common.value') + '</div><div>' + app.ui.formatCurrency(order.value) + '</div></div><div class="stat-block"><div class="subtext">' + app.t('common.qc') + '</div><div>' + app.ui.qcStatusLabel(order.qcStatus) + '</div></div></div><div class="panel"><h3>' + app.t('common.blockers') + '</h3><div class="activity-feed">' + (order.blockers.length ? order.blockers.map(function (item) { return '<div class="activity-item">' + app.ui.translateRawText(item) + '</div>'; }).join('') : app.ui.emptyState('common.blockers', 'common.none')) + '</div></div><div class="panel"><h3>' + app.t('orders.activity') + '</h3><div class="activity-feed">' + (activities || app.ui.emptyState('orders.activity', 'empty.noActivities')) + '</div></div></div>';
  }
  app.modules = app.modules || {};
  app.modules.orders = { render: render, buildOrderForm: buildOrderForm, orderDetail: orderDetail, filteredOrders: filteredOrders };
})(window.FactoryOS);
