window.FactoryOS = window.FactoryOS || {};
(function (app) {
  function groupedMarkup() {
    var state = app.stateApi.getState();
    return state.orders.map(function (order) {
      var docs = state.documents.filter(function (doc) { return doc.orderId === order.id; });
      return '<div class="panel"><div class="section-head"><div><p class="eyebrow">' + order.id + '</p><h3>' + order.skuSummary + '</h3></div><button class="secondary-button" data-action="simulate-upload" data-order-id="' + order.id + '" data-doc-type="Evidence">' + app.t('actions.upload') + '</button></div><div class="doc-list">' + (docs.length ? docs.map(function (doc) { return '<div class="doc-row"><div><div class="row-title">' + doc.name + '</div><div class="subtext">' + doc.type + '</div></div><div>' + app.ui.actorLabel(doc.owner) + '</div><div>' + app.ui.formatDate(doc.uploadedAt) + '</div><div>' + app.ui.qcStatusLabel(order.qcStatus) + '</div><div><button class="secondary-button" data-action="export-document-summary" data-order-id="' + order.id + '">' + app.t('actions.summary') + '</button></div></div>'; }).join('') : app.ui.emptyState('documents.title', 'empty.noDocs')) + '</div></div>';
    }).join('');
  }
  function documentSummary(orderId) { var state = app.stateApi.getState(); var docs = state.documents.filter(function (doc) { return doc.orderId === orderId; }); return JSON.stringify({ orderId: orderId, count: docs.length, documents: docs }, null, 2); }
  function render() { return '<section class="panel"><div class="section-head"><div><p class="eyebrow">' + app.t('documents.title') + '</p><h2>' + app.t('documents.subtitle') + '</h2></div><div class="tag-row"><span class="small-pill">' + app.t('documents.grouped') + '</span><span class="small-pill">' + app.t('documents.timeline') + '</span></div></div></section><section class="settings-list">' + groupedMarkup() + '</section>'; }
  app.modules = app.modules || {};
  app.modules.documents = { render: render, documentSummary: documentSummary };
})(window.FactoryOS);
