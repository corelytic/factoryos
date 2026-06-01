(function (app) {
  var stageOrder = ['inquiry', 'quotation', 'sample', 'sampleApproval', 'production', 'qcInspection', 'packing', 'shipment', 'delivered', 'supplierEvaluation'];

  function now() { return new Date(); }
  function toDate(value) { return value ? new Date(value) : null; }
  function diffHours(a, b) { return Math.round((a.getTime() - b.getTime()) / 36e5); }
  function stageIndex(stage) { return stageOrder.indexOf(stage); }
  function currentStageDue(order) { return order.stageDueDates && order.stageDueDates[order.stage] ? order.stageDueDates[order.stage] : order.deadline; }
  function findShipmentByOrder(orderId, state) { return state.shipments.find(function (shipment) { return shipment.orderId === orderId; }); }
  function findInspectionByOrder(orderId, state) { return state.qcInspections.find(function (inspection) { return inspection.orderId === orderId; }); }
  function docsMissingCount(shipment) { return Object.keys(shipment.checklist || {}).filter(function (key) { return !shipment.checklist[key]; }).length; }
  function responseHours(response) { var match = String(response || '').match(/(\d+)/); return match ? Number(match[1]) : 0; }

  function addAction(collection, payload) {
    collection.push({
      id: payload.id,
      ruleKey: payload.ruleKey,
      severity: payload.severity,
      titleKey: payload.titleKey,
      recommendationKey: payload.recommendationKey,
      impactKey: payload.impactKey,
      owner: payload.owner,
      teamKey: payload.teamKey,
      relatedType: payload.relatedType,
      relatedId: payload.relatedId,
      route: payload.route,
      escalationLevel: payload.escalationLevel,
      dueHours: payload.dueHours,
      score: payload.score
    });
  }

  function addAlert(collection, payload) {
    collection.push({
      id: payload.id,
      type: payload.type,
      severity: payload.severity,
      workflowKey: payload.workflowKey,
      titleKey: payload.titleKey,
      consequenceKey: payload.consequenceKey,
      resolutionKey: payload.resolutionKey,
      relatedId: payload.relatedId,
      route: payload.route,
      ageHours: payload.ageHours,
      escalationStage: payload.escalationStage,
      urgencyHours: payload.urgencyHours,
      score: payload.score
    });
  }

  function addTimeline(collection, payload) {
    collection.push({
      id: payload.id,
      time: payload.time,
      severity: payload.severity,
      icon: payload.icon,
      titleKey: payload.titleKey,
      detailKey: payload.detailKey,
      relatedId: payload.relatedId,
      relatedType: payload.relatedType,
      route: payload.route
    });
  }

  function buildCommandActions(state, referenceNow) {
    var actions = [];
    state.orders.forEach(function (order) {
      var shipment = findShipmentByOrder(order.id, state);
      var inspection = findInspectionByOrder(order.id, state);
      var dueDate = toDate(currentStageDue(order));
      var overdueHours = dueDate ? diffHours(referenceNow, dueDate) : 0;

      if (order.sampleApproval === 'pending' && overdueHours > 0) {
        addAction(actions, {
          id: 'CMD-SAMPLE-' + order.id,
          ruleKey: 'sample-approval-overdue',
          severity: 'high',
          titleKey: 'brain.action.sampleApproval.title',
          recommendationKey: 'brain.action.sampleApproval.recommendation',
          impactKey: 'brain.action.sampleApproval.impact',
          owner: order.owner,
          teamKey: 'brain.team.merchandising',
          relatedType: 'order',
          relatedId: order.id,
          route: '#orders',
          escalationLevel: overdueHours > 72 ? 'executive' : 'manager',
          dueHours: 8,
          score: 92
        });
      }

      if (order.stage === 'production' && order.blockers.length) {
        addAction(actions, {
          id: 'CMD-PROD-' + order.id,
          ruleKey: 'production-pressure',
          severity: order.riskLevel === 'high' ? 'high' : 'medium',
          titleKey: 'brain.action.productionPressure.title',
          recommendationKey: 'brain.action.productionPressure.recommendation',
          impactKey: 'brain.action.productionPressure.impact',
          owner: order.owner,
          teamKey: 'brain.team.production',
          relatedType: 'order',
          relatedId: order.id,
          route: '#production',
          escalationLevel: order.riskLevel === 'high' ? 'director' : 'manager',
          dueHours: 12,
          score: order.riskLevel === 'high' ? 88 : 74
        });
      }

      if (inspection && inspection.status === 'fail') {
        addAction(actions, {
          id: 'CMD-QC-' + inspection.id,
          ruleKey: 'qc-bottleneck',
          severity: 'high',
          titleKey: 'brain.action.qcFailure.title',
          recommendationKey: 'brain.action.qcFailure.recommendation',
          impactKey: 'brain.action.qcFailure.impact',
          owner: inspection.inspector,
          teamKey: 'brain.team.quality',
          relatedType: 'inspection',
          relatedId: inspection.id,
          route: '#qc',
          escalationLevel: 'director',
          dueHours: 6,
          score: 95
        });
      }

      if (shipment && shipment.delayRisk === 'high') {
        addAction(actions, {
          id: 'CMD-SHIP-' + shipment.id,
          ruleKey: 'shipment-delay-risk',
          severity: 'high',
          titleKey: 'brain.action.shipmentRisk.title',
          recommendationKey: 'brain.action.shipmentRisk.recommendation',
          impactKey: 'brain.action.shipmentRisk.impact',
          owner: order.owner,
          teamKey: 'brain.team.logistics',
          relatedType: 'shipment',
          relatedId: shipment.id,
          route: '#shipments',
          escalationLevel: docsMissingCount(shipment) > 1 ? 'executive' : 'director',
          dueHours: 10,
          score: 90
        });
      }

      if (shipment && shipment.stage === 'docsHold' && docsMissingCount(shipment) > 0) {
        addAction(actions, {
          id: 'CMD-DOC-' + shipment.id,
          ruleKey: 'customs-documents-missing',
          severity: 'high',
          titleKey: 'brain.action.customsDocs.title',
          recommendationKey: 'brain.action.customsDocs.recommendation',
          impactKey: 'brain.action.customsDocs.impact',
          owner: order.owner,
          teamKey: 'brain.team.documentation',
          relatedType: 'shipment',
          relatedId: shipment.id,
          route: '#documents',
          escalationLevel: 'director',
          dueHours: 4,
          score: 94
        });
      }

      if (order.stage === 'packing' && order.blockers.length && shipment && shipment.stage !== 'inTransit') {
        addAction(actions, {
          id: 'CMD-PACK-' + order.id,
          ruleKey: 'packing-block',
          severity: 'medium',
          titleKey: 'brain.action.packingBlock.title',
          recommendationKey: 'brain.action.packingBlock.recommendation',
          impactKey: 'brain.action.packingBlock.impact',
          owner: order.owner,
          teamKey: 'brain.team.packout',
          relatedType: 'order',
          relatedId: order.id,
          route: '#production',
          escalationLevel: 'manager',
          dueHours: 18,
          score: 72
        });
      }
    });

    state.suppliers.forEach(function (supplier) {
      if (supplier.riskStatus !== 'trusted' || responseHours(supplier.responseSpeed) >= 10 || supplier.delayRate >= 18) {
        addAction(actions, {
          id: 'CMD-SUP-' + supplier.id,
          ruleKey: 'supplier-instability',
          severity: supplier.riskStatus === 'blocked' ? 'high' : 'medium',
          titleKey: 'brain.action.supplierInstability.title',
          recommendationKey: 'brain.action.supplierInstability.recommendation',
          impactKey: 'brain.action.supplierInstability.impact',
          owner: supplier.name,
          teamKey: 'brain.team.sourcing',
          relatedType: 'supplier',
          relatedId: supplier.id,
          route: '#suppliers',
          escalationLevel: supplier.riskStatus === 'blocked' ? 'executive' : 'manager',
          dueHours: supplier.riskStatus === 'blocked' ? 6 : 24,
          score: supplier.riskStatus === 'blocked' ? 89 : 68
        });
      }
    });

    return actions.sort(function (a, b) { return b.score - a.score; });
  }

  function buildOperationalAlerts(state, referenceNow) {
    var alerts = [];
    state.orders.forEach(function (order) {
      var shipment = findShipmentByOrder(order.id, state);
      var inspection = findInspectionByOrder(order.id, state);
      var updatedAt = toDate(order.lastUpdated) || referenceNow;
      var ageHours = Math.max(0, diffHours(referenceNow, updatedAt));
      if (order.sampleApproval === 'pending') {
        addAlert(alerts, {
          id: 'ALT-SAMPLE-' + order.id,
          type: 'approval',
          severity: ageHours > 72 ? 'high' : 'medium',
          workflowKey: 'brain.workflow.approval',
          titleKey: 'brain.alert.sampleOverdue.title',
          consequenceKey: 'brain.alert.sampleOverdue.consequence',
          resolutionKey: 'brain.alert.sampleOverdue.resolution',
          relatedId: order.id,
          route: '#orders',
          ageHours: ageHours,
          escalationStage: ageHours > 96 ? 'executive' : ageHours > 48 ? 'director' : 'manager',
          urgencyHours: 8,
          score: ageHours > 96 ? 93 : 79
        });
      }
      if (inspection && inspection.status === 'fail') {
        addAlert(alerts, {
          id: 'ALT-QC-' + inspection.id,
          type: 'qc',
          severity: 'high',
          workflowKey: 'brain.workflow.quality',
          titleKey: 'brain.alert.qcCluster.title',
          consequenceKey: 'brain.alert.qcCluster.consequence',
          resolutionKey: 'brain.alert.qcCluster.resolution',
          relatedId: inspection.id,
          route: '#qc',
          ageHours: Math.max(0, diffHours(referenceNow, toDate(inspection.date) || updatedAt)),
          escalationStage: 'director',
          urgencyHours: 6,
          score: 96
        });
      }
      if (shipment && shipment.delayRisk === 'high') {
        addAlert(alerts, {
          id: 'ALT-SHIP-' + shipment.id,
          type: 'shipment',
          severity: 'high',
          workflowKey: 'brain.workflow.logistics',
          titleKey: 'brain.alert.shipmentDependency.title',
          consequenceKey: 'brain.alert.shipmentDependency.consequence',
          resolutionKey: 'brain.alert.shipmentDependency.resolution',
          relatedId: shipment.id,
          route: '#shipments',
          ageHours: ageHours,
          escalationStage: docsMissingCount(shipment) > 1 ? 'executive' : 'director',
          urgencyHours: 10,
          score: 91
        });
      }
      if (order.blockers.length && ['production', 'packing', 'qcInspection'].indexOf(order.stage) >= 0) {
        addAlert(alerts, {
          id: 'ALT-BLOCK-' + order.id,
          type: 'blocker',
          severity: order.riskLevel === 'high' ? 'high' : 'medium',
          workflowKey: 'brain.workflow.production',
          titleKey: 'brain.alert.blockerChain.title',
          consequenceKey: 'brain.alert.blockerChain.consequence',
          resolutionKey: 'brain.alert.blockerChain.resolution',
          relatedId: order.id,
          route: '#production',
          ageHours: ageHours,
          escalationStage: order.riskLevel === 'high' ? 'director' : 'manager',
          urgencyHours: 12,
          score: order.riskLevel === 'high' ? 87 : 71
        });
      }
    });

    state.suppliers.forEach(function (supplier) {
      if (supplier.riskStatus !== 'trusted') {
        addAlert(alerts, {
          id: 'ALT-SUP-' + supplier.id,
          type: 'supplier',
          severity: supplier.riskStatus === 'blocked' ? 'high' : 'medium',
          workflowKey: 'brain.workflow.sourcing',
          titleKey: 'brain.alert.supplierInstability.title',
          consequenceKey: 'brain.alert.supplierInstability.consequence',
          resolutionKey: 'brain.alert.supplierInstability.resolution',
          relatedId: supplier.id,
          route: '#suppliers',
          ageHours: 24,
          escalationStage: supplier.riskStatus === 'blocked' ? 'executive' : 'manager',
          urgencyHours: supplier.riskStatus === 'blocked' ? 6 : 24,
          score: supplier.riskStatus === 'blocked' ? 88 : 69
        });
      }
    });

    return alerts.sort(function (a, b) { return b.score - a.score; });
  }

  function buildTimeline(state) {
    var timeline = [];

    state.activityLogs.forEach(function (item) {
      addTimeline(timeline, {
        id: 'TL-ACT-' + item.id,
        time: item.time,
        severity: /failed|delay|blocked|hold|restricted/i.test(item.message) ? 'high' : /shipment|packing|sample|production/i.test(item.message) ? 'medium' : 'low',
        icon: /QC|defect/i.test(item.message) ? 'quality' : /shipment|port|customs/i.test(item.message) ? 'shipment' : /supplier/i.test(item.message) ? 'supplier' : 'activity',
        titleKey: /QC failed/i.test(item.message) ? 'brain.timeline.qcFailed.title' :
          /Shipment entered/i.test(item.message) ? 'brain.timeline.shipmentDeparted.title' :
          /Sample approval is overdue/i.test(item.message) ? 'brain.timeline.sampleOverdue.title' :
          /Packing delayed/i.test(item.message) ? 'brain.timeline.packingDelayed.title' :
          /restricted supplier review/i.test(item.message) ? 'brain.timeline.supplierEscalation.title' :
          'brain.timeline.productionEvent.title',
        detailKey: /QC failed/i.test(item.message) ? 'brain.timeline.qcFailed.detail' :
          /Shipment entered/i.test(item.message) ? 'brain.timeline.shipmentDeparted.detail' :
          /Sample approval is overdue/i.test(item.message) ? 'brain.timeline.sampleOverdue.detail' :
          /Packing delayed/i.test(item.message) ? 'brain.timeline.packingDelayed.detail' :
          /restricted supplier review/i.test(item.message) ? 'brain.timeline.supplierEscalation.detail' :
          'brain.timeline.productionEvent.detail',
        relatedId: item.orderId,
        relatedType: 'order',
        route: /Shipment|port|customs/i.test(item.message) ? '#shipments' : /QC|defect/i.test(item.message) ? '#qc' : '#orders'
      });
    });

    state.qcInspections.forEach(function (inspection) {
      addTimeline(timeline, {
        id: 'TL-QC-' + inspection.id,
        time: inspection.date,
        severity: inspection.status === 'fail' ? 'high' : inspection.status === 'pending' ? 'medium' : 'low',
        icon: 'quality',
        titleKey: inspection.status === 'fail' ? 'brain.timeline.qcFailed.title' : inspection.status === 'pending' ? 'brain.timeline.qcPending.title' : 'brain.timeline.qcPassed.title',
        detailKey: inspection.status === 'fail' ? 'brain.timeline.qcFailed.detail' : inspection.status === 'pending' ? 'brain.timeline.qcPending.detail' : 'brain.timeline.qcPassed.detail',
        relatedId: inspection.id,
        relatedType: 'inspection',
        route: '#qc'
      });
    });

    state.shipments.forEach(function (shipment) {
      addTimeline(timeline, {
        id: 'TL-SHIP-' + shipment.id,
        time: shipment.eta,
        severity: shipment.delayRisk === 'high' ? 'high' : shipment.delayRisk === 'medium' ? 'medium' : 'low',
        icon: 'shipment',
        titleKey: shipment.stage === 'docsHold' ? 'brain.timeline.customsHold.title' : shipment.stage === 'inTransit' ? 'brain.timeline.shipmentDeparted.title' : 'brain.timeline.shipmentPrepared.title',
        detailKey: shipment.stage === 'docsHold' ? 'brain.timeline.customsHold.detail' : shipment.stage === 'inTransit' ? 'brain.timeline.shipmentDeparted.detail' : 'brain.timeline.shipmentPrepared.detail',
        relatedId: shipment.id,
        relatedType: 'shipment',
        route: '#shipments'
      });
    });

    state.documents.forEach(function (document) {
      addTimeline(timeline, {
        id: 'TL-DOC-' + document.id,
        time: document.uploadedAt,
        severity: 'low',
        icon: 'document',
        titleKey: 'brain.timeline.documentReceived.title',
        detailKey: 'brain.timeline.documentReceived.detail',
        relatedId: document.orderId,
        relatedType: 'document',
        route: '#documents'
      });
    });

    return timeline.sort(function (a, b) { return new Date(b.time) - new Date(a.time); });
  }

  function buildDecisionQueue(state, actions, alerts) {
    var queue = state.orders.map(function (order) {
      var supplier = state.suppliers.find(function (item) { return item.id === order.factoryId; });
      var shipment = findShipmentByOrder(order.id, state);
      var inspection = findInspectionByOrder(order.id, state);
      var score = 0;
      score += order.riskLevel === 'high' ? 32 : order.riskLevel === 'medium' ? 18 : 8;
      score += order.blockers.length * 11;
      score += order.sampleApproval === 'pending' ? 18 : 0;
      score += shipment && shipment.delayRisk === 'high' ? 22 : shipment && shipment.delayRisk === 'medium' ? 10 : 0;
      score += shipment && docsMissingCount(shipment) ? docsMissingCount(shipment) * 6 : 0;
      score += inspection && inspection.status === 'fail' ? 24 : inspection && inspection.status === 'pending' ? 10 : 0;
      score += supplier && supplier.riskStatus === 'blocked' ? 18 : supplier && supplier.riskStatus === 'warning' ? 9 : 0;
      score += Math.max(0, 100 - order.progress) / 10;
      return {
        id: 'DEC-' + order.id,
        orderId: order.id,
        route: '#orders',
        score: Math.round(score),
        value: order.value,
        pressure: Math.min(100, Math.round(score)),
        riskLevel: order.riskLevel,
        stage: order.stage,
        owner: order.owner,
        supplierId: order.factoryId,
        shipmentId: shipment ? shipment.id : null,
        inspectionId: inspection ? inspection.id : null
      };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 5);

    return {
      highestRiskOrders: queue,
      affectedValue: queue.reduce(function (sum, item) { return sum + item.value; }, 0),
      executiveCount: actions.filter(function (item) { return item.escalationLevel === 'executive'; }).length,
      directorCount: alerts.filter(function (item) { return item.escalationStage === 'director' || item.escalationStage === 'executive'; }).length
    };
  }

  function buildSupplierTrends(state) {
    var trends = {};
    state.suppliers.forEach(function (supplier) {
      var loadOrders = state.orders.filter(function (order) { return order.factoryId === supplier.id; });
      var openIssues = loadOrders.reduce(function (sum, order) { return sum + order.blockers.length; }, 0);
      var reliability = Math.max(42, Math.round((supplier.score * 0.4) + ((100 - supplier.delayRate) * 0.28) + (supplier.qcPassRate * 0.24) + ((24 - Math.min(24, responseHours(supplier.responseSpeed))) * 0.7)));
      var escalationCount = state.operational && state.operational.alerts ? state.operational.alerts.filter(function (alert) { return alert.relatedId === supplier.id; }).length : (supplier.riskStatus === 'trusted' ? 0 : 1);
      trends[supplier.id] = {
        reliabilityIndex: reliability,
        deliveryTrend: [Math.max(48, 100 - supplier.delayRate - 8), Math.max(46, 100 - supplier.delayRate - 3), Math.max(44, 100 - supplier.delayRate)],
        qcTrend: [Math.max(52, supplier.qcPassRate - 4), Math.max(52, supplier.qcPassRate - 1), supplier.qcPassRate],
        responseTrend: [Math.max(2, responseHours(supplier.responseSpeed) - 4), Math.max(2, responseHours(supplier.responseSpeed) - 2), responseHours(supplier.responseSpeed)],
        loadPressure: Math.min(100, loadOrders.length * 21 + openIssues * 8),
        issueFrequency: openIssues,
        escalationHistory: escalationCount,
        confidenceScore: Math.max(40, Math.round((reliability * 0.62) + ((100 - Math.min(100, loadOrders.length * 12 + openIssues * 7)) * 0.38)))
      };
    });
    return trends;
  }

  function refreshOperationalState(state) {
    var referenceNow = now();
    var actions = buildCommandActions(state, referenceNow);
    var alerts = buildOperationalAlerts(state, referenceNow);
    state.operational = state.operational || {};
    state.operational.commandActions = actions;
    state.operational.alerts = alerts;
    state.operational.timeline = buildTimeline(state);
    state.operational.decisionCenter = buildDecisionQueue(state, actions, alerts);
    state.operational.supplierTrends = buildSupplierTrends(state);
    state.operational.lastRefresh = referenceNow.toISOString();
    return state;
  }

  function initState() {
    var loaded = app.storage.loadState();
    app.state = refreshOperationalState(loaded || app.createSeedState());
    app.storage.saveState(app.state);
  }
  function getState() { return app.state; }
  function getOrder(orderId) { return app.state.orders.find(function (order) { return order.id === orderId; }); }
  function getSupplier(supplierId) { return app.state.suppliers.find(function (supplier) { return supplier.id === supplierId; }); }
  function getClient(clientId) { return app.state.clients.find(function (client) { return client.id === clientId; }); }
  function commit() { refreshOperationalState(app.state); app.storage.saveState(app.state); if (typeof app.renderApp === 'function') app.renderApp(); }
  function addActivity(orderId, actor, message) { app.state.activityLogs.unshift({ id: 'ACT-' + Math.random().toString(16).slice(2, 8).toUpperCase(), orderId: orderId, time: new Date().toISOString(), actor: actor, message: message }); }
  function setOrderStage(orderId, nextStage) { var order = getOrder(orderId); if (!order) return; order.stage = nextStage; order.progress = Math.min(100, Math.max(8, (stageOrder.indexOf(nextStage) + 1) * 10)); order.lastUpdated = new Date().toISOString(); addActivity(orderId, 'FactoryOS', 'Stage updated to ' + nextStage + '.'); commit(); }
  function moveOrderStage(orderId, direction) { var order = getOrder(orderId); if (!order) return; var currentIndex = stageOrder.indexOf(order.stage); var targetIndex = currentIndex + direction; if (targetIndex < 0 || targetIndex >= stageOrder.length) return; setOrderStage(orderId, stageOrder[targetIndex]); }
  function updateOrder(payload) { var existing = getOrder(payload.id); if (!existing) return; existing.factoryId = payload.factoryId; existing.importerId = payload.importerId; existing.skuSummary = payload.skuSummary; existing.skus = [{ code: payload.skuCode, name: payload.skuName, quantity: Number(payload.quantity), unitPrice: Number(payload.unitPrice) }]; existing.quantity = Number(payload.quantity); existing.value = Number(payload.quantity) * Number(payload.unitPrice); existing.deadline = payload.deadline; existing.stage = payload.stage; existing.riskLevel = payload.riskLevel; existing.progress = Math.max(10, (stageOrder.indexOf(payload.stage) + 1) * 10); existing.blockers = payload.blockers ? payload.blockers.split('|').map(function (item) { return item.trim(); }).filter(Boolean) : []; existing.owner = payload.owner; existing.lastUpdated = new Date().toISOString(); addActivity(payload.id, 'FactoryOS', 'Order profile updated.'); commit(); }
  function createOrder(payload) { var numericSuffix = String(app.state.orders.length + 24023).slice(-5); var id = 'ORD-' + numericSuffix; var order = { id: id, factoryId: payload.factoryId, importerId: payload.importerId, skuSummary: payload.skuSummary, skus: [{ code: payload.skuCode, name: payload.skuName, quantity: Number(payload.quantity), unitPrice: Number(payload.unitPrice) }], quantity: Number(payload.quantity), value: Number(payload.quantity) * Number(payload.unitPrice), deadline: payload.deadline, stage: payload.stage, riskLevel: payload.riskLevel, progress: Math.max(10, (stageOrder.indexOf(payload.stage) + 1) * 10), blockers: payload.blockers ? payload.blockers.split('|').map(function (item) { return item.trim(); }).filter(Boolean) : [], qcStatus: 'pending', shipmentStatus: 'notReady', owner: payload.owner, sampleApproval: payload.stage === 'sampleApproval' ? 'pending' : 'approved', stageDueDates: {}, activityTimeline: ['Order created in FactoryOS'], lastUpdated: new Date().toISOString() }; stageOrder.forEach(function (stage, index) { order.stageDueDates[stage] = payload.deadline; if (index <= stageOrder.indexOf(payload.stage)) order.activityTimeline.push('Checkpoint active: ' + stage); }); app.state.orders.unshift(order); addActivity(id, payload.owner || 'FactoryOS', 'Order created and added to command center.'); commit(); }
  function updateInspectionStatus(inspectionId, approval) { var inspection = app.state.qcInspections.find(function (item) { return item.id === inspectionId; }); if (!inspection) return; inspection.approval = approval; inspection.status = approval === 'approve' ? 'pass' : approval === 'reject' ? 'fail' : 'pending'; var order = getOrder(inspection.orderId); if (order) { order.qcStatus = inspection.status === 'pass' ? 'passed' : inspection.status === 'fail' ? 'failed' : 'scheduled'; addActivity(order.id, 'FactoryOS', 'QC decision recorded: ' + approval + '.'); } commit(); }
  function selectInspection(inspectionId) { app.state.ui.selectedInspectionId = inspectionId; commit(); }
  function setCompareInspection(inspectionId) { app.state.ui.qcCompareInspectionId = inspectionId; commit(); }
  function toggleQcSessionMode() { app.state.ui.qcSessionMode = !app.state.ui.qcSessionMode; commit(); }
  function addInspectionNote(inspectionId, note) {
    var inspection = app.state.qcInspections.find(function (item) { return item.id === inspectionId; });
    if (!inspection || !String(note || '').trim()) return false;
    inspection.noteHistory = inspection.noteHistory || [];
    inspection.noteHistory.unshift({ time: new Date().toISOString(), author: 'FactoryOS', note: String(note).trim() });
    inspection.notes = String(note).trim();
    commit();
    return true;
  }
  function setSupplierRisk(supplierId, riskStatus) { var supplier = getSupplier(supplierId); if (!supplier) return; supplier.riskStatus = riskStatus; commit(); }
  function simulateDocumentUpload(orderId, type) { var timestamp = new Date().toISOString(); app.state.documents.unshift({ id: 'DOC-' + Math.random().toString(16).slice(2, 6).toUpperCase(), orderId: orderId, type: type, name: type + '_' + orderId + '_' + timestamp.slice(0, 10) + '.txt', uploadedAt: timestamp, owner: 'FactoryOS Upload' }); addActivity(orderId, 'FactoryOS Upload', type + ' document uploaded.'); commit(); }
  function updateShipmentStage(shipmentId, nextStage) { var shipment = app.state.shipments.find(function (item) { return item.id === shipmentId; }); if (!shipment) return; shipment.stage = nextStage; shipment.deliveryStatus = nextStage === 'delivered' ? 'delivered' : nextStage === 'inTransit' ? 'inTransit' : shipment.deliveryStatus; addActivity(shipment.orderId, 'FactoryOS', 'Shipment stage updated to ' + nextStage + '.'); commit(); }
  function toggleWarRoomMode() { app.state.ui.warRoomMode = !app.state.ui.warRoomMode; commit(); return app.state.ui.warRoomMode; }
  function toggleFocusMode() { app.state.ui.focusMode = !app.state.ui.focusMode; commit(); return app.state.ui.focusMode; }
  function setSimulationScenario(scenario) { app.state.ui.simulationScenario = scenario; commit(); }
  function togglePresentationMode() { app.state.ui.presentationMode = !app.state.ui.presentationMode; commit(); return app.state.ui.presentationMode; }
  function toggleScreenshotMode() { app.state.ui.screenshotMode = !app.state.ui.screenshotMode; commit(); return app.state.ui.screenshotMode; }
  function setDemoSceneIndex(index) { app.state.ui.demoSceneIndex = Math.max(0, Number(index) || 0); commit(); return app.state.ui.demoSceneIndex; }
  function runIntegrityCheck() { try { app.state = refreshOperationalState(app.storage.normalizeState(app.state)); app.state.settings.lastIntegrityCheck = new Date().toISOString(); app.storage.saveState(app.state); return true; } catch (error) { app.state = refreshOperationalState(app.storage.resetState()); app.storage.saveState(app.state); return false; } }

  app.stateApi = {
    initState: initState,
    getState: getState,
    getOrder: getOrder,
    getSupplier: getSupplier,
    getClient: getClient,
    moveOrderStage: moveOrderStage,
    setOrderStage: setOrderStage,
    updateOrder: updateOrder,
    createOrder: createOrder,
    addActivity: addActivity,
    updateInspectionStatus: updateInspectionStatus,
    selectInspection: selectInspection,
    setCompareInspection: setCompareInspection,
    toggleQcSessionMode: toggleQcSessionMode,
    addInspectionNote: addInspectionNote,
    setSupplierRisk: setSupplierRisk,
    simulateDocumentUpload: simulateDocumentUpload,
    updateShipmentStage: updateShipmentStage,
    toggleWarRoomMode: toggleWarRoomMode,
    toggleFocusMode: toggleFocusMode,
    setSimulationScenario: setSimulationScenario,
    togglePresentationMode: togglePresentationMode,
    toggleScreenshotMode: toggleScreenshotMode,
    setDemoSceneIndex: setDemoSceneIndex,
    runIntegrityCheck: runIntegrityCheck,
    refreshOperationalState: refreshOperationalState,
    stageOrder: stageOrder,
    commit: commit
  };
})(window.FactoryOS);
