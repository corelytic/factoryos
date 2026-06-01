window.FactoryOS = window.FactoryOS || {};
(function (app) {
  app.createSeedState = function createSeedState() {
    return {
      meta: {
        version: '1.0.0',
        product: 'Corelytic FactoryOS',
        generatedAt: '2026-05-26T09:00:00Z'
      },
      settings: {
        language: 'en',
        theme: 'dark',
        lastIntegrityCheck: null
      },
      ui: {
        route: '#dashboard',
        orderFilters: { search: '', stage: 'all', risk: 'all' },
        supplierFilter: 'all',
        shipmentFilter: 'all',
        selectedInspectionId: 'QC-1001',
        timelineFilter: 'all',
        warRoomMode: false,
        focusMode: false,
        simulationScenario: 'supplierDelay',
        qcCompareInspectionId: 'QC-1002',
        qcSessionMode: false,
        presentationMode: false,
        screenshotMode: false,
        demoSceneIndex: 0
      },
      operational: {
        commandActions: [],
        alerts: [],
        timeline: [],
        decisionCenter: { highestRiskOrders: [], affectedValue: 0, executiveCount: 0, directorCount: 0 },
        supplierTrends: {},
        lastRefresh: null
      },
      suppliers: [
        { id: 'SUP-01', name: 'Pearl River Precision', region: 'Guangdong, China', score: 93, delayRate: 6, qcPassRate: 97, responseSpeed: '4h', riskStatus: 'trusted', specialization: 'Small appliances', factoryCode: 'GZ-A12' },
        { id: 'SUP-02', name: 'Delta Forge Works', region: 'Ho Chi Minh City, Vietnam', score: 86, delayRate: 11, qcPassRate: 91, responseSpeed: '7h', riskStatus: 'trusted', specialization: 'Metal hardware', factoryCode: 'HCM-77' },
        { id: 'SUP-03', name: 'Atlas Mold Systems', region: 'Istanbul, Turkiye', score: 78, delayRate: 18, qcPassRate: 88, responseSpeed: '10h', riskStatus: 'warning', specialization: 'Plastic molding', factoryCode: 'IST-44' },
        { id: 'SUP-04', name: 'Nile Textile Labs', region: 'Cairo, Egypt', score: 72, delayRate: 21, qcPassRate: 82, responseSpeed: '12h', riskStatus: 'warning', specialization: 'Soft goods', factoryCode: 'CAI-19' },
        { id: 'SUP-05', name: 'Blue Circuit Assembly', region: 'Shenzhen, China', score: 58, delayRate: 29, qcPassRate: 75, responseSpeed: '18h', riskStatus: 'blocked', specialization: 'PCB integration', factoryCode: 'SZ-311' }
      ],
      clients: [
        { id: 'CLI-01', name: 'Northstar Retail Group', region: 'Chicago, USA' },
        { id: 'CLI-02', name: 'Mercato Home Europe', region: 'Milan, Italy' },
        { id: 'CLI-03', name: 'Sierra Living LATAM', region: 'Bogota, Colombia' },
        { id: 'CLI-04', name: 'Al Basra Distribution', region: 'Dubai, UAE' }
      ],
      orders: [
        { id: 'ORD-24017', factoryId: 'SUP-01', importerId: 'CLI-01', skuSummary: 'Smart kettle / matte black / 1.7L', skus: [{ code: 'KT-17-BLK', name: 'Smart Kettle 1.7L', quantity: 4800, unitPrice: 23 }], quantity: 4800, value: 110400, deadline: '2026-06-18', stage: 'production', riskLevel: 'medium', progress: 62, blockers: ['Heating element subcomponent batch released 2 days late'], qcStatus: 'scheduled', shipmentStatus: 'booking', owner: 'Lina Zhao', sampleApproval: 'approved', stageDueDates: { inquiry: '2026-04-20', quotation: '2026-04-23', sample: '2026-05-01', sampleApproval: '2026-05-05', production: '2026-06-10', qcInspection: '2026-06-12', packing: '2026-06-14', shipment: '2026-06-17', delivered: '2026-07-09', supplierEvaluation: '2026-07-15' }, activityTimeline: ['PO confirmed', 'Packaging dieline approved', 'Heating element delay raised'], lastUpdated: '2026-05-25T13:10:00Z' },
        { id: 'ORD-24018', factoryId: 'SUP-03', importerId: 'CLI-02', skuSummary: 'Storage bins / nesting / 4-piece set', skus: [{ code: 'SB-04-NST', name: 'Nesting Storage Bin Set', quantity: 9200, unitPrice: 9.4 }], quantity: 9200, value: 86480, deadline: '2026-06-07', stage: 'sampleApproval', riskLevel: 'high', progress: 33, blockers: ['Color swatch mismatch on lid resin', 'Sample courier customs hold'], qcStatus: 'pending', shipmentStatus: 'notReady', owner: 'Marco Bellini', sampleApproval: 'pending', stageDueDates: { inquiry: '2026-04-17', quotation: '2026-04-19', sample: '2026-04-28', sampleApproval: '2026-05-06', production: '2026-05-28', qcInspection: '2026-05-31', packing: '2026-06-02', shipment: '2026-06-05', delivered: '2026-06-27', supplierEvaluation: '2026-07-03' }, activityTimeline: ['RFQ shared', 'Tooling sample revised twice', 'Approval decision overdue'], lastUpdated: '2026-05-25T09:40:00Z' },
        { id: 'ORD-24019', factoryId: 'SUP-02', importerId: 'CLI-04', skuSummary: 'Brass valve kit / industrial pack', skus: [{ code: 'VK-88-BRS', name: 'Brass Valve Kit', quantity: 15000, unitPrice: 6.8 }], quantity: 15000, value: 102000, deadline: '2026-06-24', stage: 'qcInspection', riskLevel: 'low', progress: 79, blockers: [], qcStatus: 'failed', shipmentStatus: 'awaitingQc', owner: 'Omar Haddad', sampleApproval: 'approved', stageDueDates: { inquiry: '2026-04-15', quotation: '2026-04-18', sample: '2026-04-24', sampleApproval: '2026-04-27', production: '2026-06-05', qcInspection: '2026-06-08', packing: '2026-06-11', shipment: '2026-06-14', delivered: '2026-07-02', supplierEvaluation: '2026-07-08' }, activityTimeline: ['Forging run completed', 'Leak test failure isolated to seal trim'], lastUpdated: '2026-05-24T16:10:00Z' },
        { id: 'ORD-24020', factoryId: 'SUP-04', importerId: 'CLI-03', skuSummary: 'Canvas organizer / beige / 3-pocket', skus: [{ code: 'CO-03-BGE', name: 'Canvas Wall Organizer', quantity: 6200, unitPrice: 8.9 }], quantity: 6200, value: 55180, deadline: '2026-05-30', stage: 'packing', riskLevel: 'high', progress: 88, blockers: ['Carton drop test rerun required'], qcStatus: 'passed', shipmentStatus: 'docsMissing', owner: 'Sofia Ramirez', sampleApproval: 'approved', stageDueDates: { inquiry: '2026-03-28', quotation: '2026-03-31', sample: '2026-04-06', sampleApproval: '2026-04-09', production: '2026-05-14', qcInspection: '2026-05-18', packing: '2026-05-23', shipment: '2026-05-27', delivered: '2026-06-14', supplierEvaluation: '2026-06-18' }, activityTimeline: ['Fabric lot approved', 'Carton compression issue logged'], lastUpdated: '2026-05-25T11:55:00Z' },
        { id: 'ORD-24021', factoryId: 'SUP-01', importerId: 'CLI-02', skuSummary: 'Digital scale / stainless top / EU plug', skus: [{ code: 'DS-EU-11', name: 'Digital Kitchen Scale', quantity: 7600, unitPrice: 11.7 }], quantity: 7600, value: 88920, deadline: '2026-06-12', stage: 'shipment', riskLevel: 'medium', progress: 94, blockers: ['Port congestion alert at Yantian'], qcStatus: 'passed', shipmentStatus: 'inTransit', owner: 'Helene Dubois', sampleApproval: 'approved', stageDueDates: { inquiry: '2026-04-01', quotation: '2026-04-04', sample: '2026-04-10', sampleApproval: '2026-04-14', production: '2026-05-20', qcInspection: '2026-05-24', packing: '2026-05-27', shipment: '2026-05-29', delivered: '2026-06-15', supplierEvaluation: '2026-06-20' }, activityTimeline: ['Booking confirmed', 'Forwarder requested revised packing list'], lastUpdated: '2026-05-25T07:45:00Z' },
        { id: 'ORD-24022', factoryId: 'SUP-05', importerId: 'CLI-01', skuSummary: 'Control module / dual relay PCB', skus: [{ code: 'CM-2R-PCB', name: 'Dual Relay Control Module', quantity: 3500, unitPrice: 28.4 }], quantity: 3500, value: 99400, deadline: '2026-06-03', stage: 'production', riskLevel: 'high', progress: 49, blockers: ['Solder bridging found on pilot batch', 'Supplier on restricted watchlist'], qcStatus: 'scheduled', shipmentStatus: 'notReady', owner: 'Daniel Reed', sampleApproval: 'approved', stageDueDates: { inquiry: '2026-04-11', quotation: '2026-04-15', sample: '2026-04-21', sampleApproval: '2026-04-26', production: '2026-05-25', qcInspection: '2026-05-30', packing: '2026-06-01', shipment: '2026-06-03', delivered: '2026-06-19', supplierEvaluation: '2026-06-24' }, activityTimeline: ['Engineering signoff closed', 'Pilot batch defect rate above threshold'], lastUpdated: '2026-05-25T15:20:00Z' }
      ],
      qcInspections: [
        { id: 'QC-1001', orderId: 'ORD-24019', inspector: 'Amina Saleh', date: '2026-05-24', status: 'fail', severitySummary: 'major', sampleSize: 315, passRate: 91, defects: [{ id: 'DEF-01', label: 'Seal trim tear', severity: 'critical', x: 24, y: 38, zone: 'Valve seat' }, { id: 'DEF-02', label: 'Surface burr', severity: 'major', x: 66, y: 46, zone: 'Housing' }, { id: 'DEF-03', label: 'Thread roughness', severity: 'minor', x: 48, y: 70, zone: 'Thread outlet' }], notes: 'Critical defect rate exceeded AQL threshold.', approval: 'reject', noteHistory: [{ time: '2026-05-24T15:40:00Z', author: 'Amina Saleh', note: 'Seal trim cluster isolated to valve seat cavity 3.' }, { time: '2026-05-24T16:05:00Z', author: 'FactoryOS', note: 'Rework gate opened for containment review.' }], approvalHistory: [{ time: '2026-05-24T15:20:00Z', label: 'Inspection opened' }, { time: '2026-05-24T16:10:00Z', label: 'Rejected for rework' }], evidence: [{ id: 'EV-101', title: 'Valve seat tear close-up', zone: 'Valve seat' }, { id: 'EV-102', title: 'Housing burr cluster', zone: 'Housing' }, { id: 'EV-103', title: 'Thread roughness macro', zone: 'Thread outlet' }] },
        { id: 'QC-1002', orderId: 'ORD-24020', inspector: 'Nour El Din', date: '2026-05-23', status: 'pass', severitySummary: 'minor', sampleSize: 200, passRate: 98, defects: [{ id: 'DEF-04', label: 'Loose stitch', severity: 'minor', x: 31, y: 44, zone: 'Front seam' }], notes: 'Shipment can proceed after carton retest note is attached.', approval: 'approve', noteHistory: [{ time: '2026-05-23T10:12:00Z', author: 'Nour El Din', note: 'Minor stitch drift only, corrected in line.' }, { time: '2026-05-23T12:30:00Z', author: 'FactoryOS', note: 'Approved with carton retest note attached.' }], approvalHistory: [{ time: '2026-05-23T09:15:00Z', label: 'Inspection opened' }, { time: '2026-05-23T12:35:00Z', label: 'Approved for release' }], evidence: [{ id: 'EV-201', title: 'Reference front seam sample', zone: 'Front seam' }, { id: 'EV-202', title: 'Post-correction seam photo', zone: 'Front seam' }] },
        { id: 'QC-1003', orderId: 'ORD-24022', inspector: 'Felix Tran', date: '2026-05-26', status: 'pending', severitySummary: 'major', sampleSize: 180, passRate: 0, defects: [{ id: 'DEF-05', label: 'Solder bridge cluster', severity: 'major', x: 58, y: 29, zone: 'Relay channel A' }, { id: 'DEF-06', label: 'Flux residue', severity: 'minor', x: 42, y: 61, zone: 'Main board edge' }], notes: 'Awaiting final rework verification.', approval: 'hold', noteHistory: [{ time: '2026-05-26T08:15:00Z', author: 'Felix Tran', note: 'Bridge density highest around relay channel A pads.' }, { time: '2026-05-26T09:40:00Z', author: 'FactoryOS', note: 'Hold maintained until rework verification closes.' }], approvalHistory: [{ time: '2026-05-26T07:55:00Z', label: 'Inspection opened' }, { time: '2026-05-26T09:45:00Z', label: 'Hold pending rework check' }], evidence: [{ id: 'EV-301', title: 'Relay channel bridge map', zone: 'Relay channel A' }, { id: 'EV-302', title: 'Flux residue edge detail', zone: 'Main board edge' }] }
      ],
      shipments: [
        { id: 'SHP-881', orderId: 'ORD-24021', container: 'OOLU5421903', port: 'Yantian', forwarder: 'Seabridge Global', eta: '2026-06-15', customsStatus: 'documentsReview', delayRisk: 'medium', stage: 'inTransit', checklist: { invoice: true, packingList: true, coo: false, blDraft: true }, deliveryStatus: 'onWater', routeHistory: [{ stage: 'Factory release', location: 'Shenzhen consolidation yard', status: 'complete' }, { stage: 'Port handoff', location: 'Yantian', status: 'complete' }, { stage: 'Ocean transit', location: 'South China Sea', status: 'active' }, { stage: 'Destination warehouse', location: 'Rotterdam DC', status: 'upcoming' }] },
        { id: 'SHP-882', orderId: 'ORD-24020', container: 'TGHU1087645', port: 'Alexandria', forwarder: 'Lotus Freight', eta: '2026-06-04', customsStatus: 'awaitingDocs', delayRisk: 'high', stage: 'docsHold', checklist: { invoice: true, packingList: true, coo: false, blDraft: false }, deliveryStatus: 'notDispatched', routeHistory: [{ stage: 'Factory release', location: 'Cairo packout floor', status: 'complete' }, { stage: 'Export customs', location: 'Alexandria export gate', status: 'active' }, { stage: 'Ocean transit', location: 'Mediterranean lane', status: 'blocked' }, { stage: 'Destination warehouse', location: 'Cartagena inbound hub', status: 'upcoming' }] },
        { id: 'SHP-883', orderId: 'ORD-24017', container: 'Pending booking', port: 'Nansha', forwarder: 'Blue Harbor', eta: '2026-06-28', customsStatus: 'notFiled', delayRisk: 'medium', stage: 'booking', checklist: { invoice: false, packingList: false, coo: false, blDraft: false }, deliveryStatus: 'planning', routeHistory: [{ stage: 'Factory release', location: 'Guangzhou staging zone', status: 'active' }, { stage: 'Port booking', location: 'Nansha', status: 'active' }, { stage: 'Ocean transit', location: 'Pacific lane pending', status: 'upcoming' }, { stage: 'Destination warehouse', location: 'Los Angeles cross-dock', status: 'upcoming' }] }
      ],
      documents: [
        { id: 'DOC-01', orderId: 'ORD-24017', type: 'PO', name: 'PO_ORD-24017.pdf', uploadedAt: '2026-04-20T08:50:00Z', owner: 'Lina Zhao' },
        { id: 'DOC-02', orderId: 'ORD-24017', type: 'Packaging', name: 'Kettle_Packaging_Dieline.ai', uploadedAt: '2026-05-11T10:22:00Z', owner: 'Lina Zhao' },
        { id: 'DOC-03', orderId: 'ORD-24020', type: 'QC', name: 'QC_ORD-24020.html', uploadedAt: '2026-05-23T17:15:00Z', owner: 'Nour El Din' },
        { id: 'DOC-04', orderId: 'ORD-24021', type: 'Shipment', name: 'PackingList_ORD-24021.xlsx', uploadedAt: '2026-05-25T06:40:00Z', owner: 'Helene Dubois' },
        { id: 'DOC-05', orderId: 'ORD-24019', type: 'Defect', name: 'Leak_Defect_Cluster.jpg', uploadedAt: '2026-05-24T15:02:00Z', owner: 'Amina Saleh' }
      ],
      activityLogs: [
        { id: 'ACT-01', orderId: 'ORD-24017', time: '2026-05-25T13:10:00Z', actor: 'Lina Zhao', message: 'Raised blocker: heating element batch delay.' },
        { id: 'ACT-02', orderId: 'ORD-24018', time: '2026-05-25T09:40:00Z', actor: 'Marco Bellini', message: 'Sample approval is overdue pending customs release.' },
        { id: 'ACT-03', orderId: 'ORD-24019', time: '2026-05-24T16:10:00Z', actor: 'Amina Saleh', message: 'QC failed due to seal trim tear cluster.' },
        { id: 'ACT-04', orderId: 'ORD-24020', time: '2026-05-25T11:55:00Z', actor: 'Sofia Ramirez', message: 'Packing delayed by carton drop test rerun.' },
        { id: 'ACT-05', orderId: 'ORD-24021', time: '2026-05-25T07:45:00Z', actor: 'Helene Dubois', message: 'Shipment entered in-transit stage with medium port congestion risk.' },
        { id: 'ACT-06', orderId: 'ORD-24022', time: '2026-05-25T15:20:00Z', actor: 'Daniel Reed', message: 'Pilot batch defect rate triggered restricted supplier review.' }
      ],
      alerts: [
        { id: 'ALT-01', type: 'shipment', level: 'high', title: 'Export document gap on ORD-24020', detail: 'Certificate of origin and B/L draft are still missing.' },
        { id: 'ALT-02', type: 'sample', level: 'high', title: 'Sample approval overdue on ORD-24018', detail: 'Approval gate is now 19 days behind target.' },
        { id: 'ALT-03', type: 'supplier', level: 'medium', title: 'Supplier watchlist escalation', detail: 'Blue Circuit Assembly remains blocked after pilot defects.' },
        { id: 'ALT-04', type: 'qc', level: 'high', title: 'QC rejection on ORD-24019', detail: 'Critical trim tear defect exceeded AQL.' }
      ]
    };
  };
})(window.FactoryOS);
