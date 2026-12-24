// 記帳のコメント素材(コメントルール_Ver5_261201.xlsx「コメントＡＢ」の着目点)。
// 浮石・転石それぞれ20個から最大2つ選ぶ。1つ目は commentA(転記Excel J列)、2つ目は commentB(K列)に保存する。
// 0個でもよい(PC側のSIでコメントを入れる)。[番号, 一覧の見出し, 着目点の本文]
const commentChoices = {
  floating: [
    ["1", "基岩との分離状況", "浮石と基岩との分離状況(ブロック化している、深い亀裂がある、周縁すべてに亀裂がある、など)"],
    ["2", "亀裂の深さ", "亀裂の深さ(開口している、深部に至っている、岩塊を分断している、など)"],
    ["3", "背面の亀裂・空隙", "対象岩塊の背面に亀裂があり、空隙を生じている(写真では確認できない場合もある)"],
    ["4", "開口亀裂・底部の空隙", "開口亀裂や岩塊底部の空隙が顕著"],
    ["5", "ずれだし・オーバーハング", "岩塊のずれだし・オーバーハングがある。"],
    ["6", "抜け落ち・空洞化", "岩塊の抜け落ちが生じている。抜け落ちにより空洞化を生じている。"],
    ["7", "岩塊の分離で岩盤が緩む", "複数の岩塊が完全に分離することで岩盤が緩んだ状態になっている。"],
    ["8", "風化侵食", "風化侵食状態。肌落ちや小片の剥落を生じている場合など。"],
    ["9", "規則性のある亀裂・節理", "規則性のある亀裂、節理がある。柱状節理、板状節理など。"],
    ["10", "立木の根の影響", "立木下や立木脇、倒木周辺などにある、立木の根の影響を受けている場合。"],
    ["11", "表土から浮きだし", "表土から浮きだした浮石の場合"],
    ["12", "切り立った露岩部", "浮石が切り立った露岩部にある"],
    ["13", "落下時に甚大な被害", "岩塊規模が大きいうえ落下する可能性が高いなど、落下した場合、甚大な被害が想定される場合。"],
    ["14", "まとまった落下・岩盤崩壊", "まとまった落下、岩塊が大規模な場合は岩盤崩壊が想定される。"],
    ["15", "浮石群が広範囲に分布", "写真で納まりきらない場合もあるが、浮石群が広範囲に分布している"],
    ["16", "周辺や下方に転石", "写真では確認できない場合もあるが、周辺や下方に当該浮石から落下した転石が分布している"],
    ["17", "沢部・集水部・谷部", "沢部、集水部、石が集まりやすい谷部などにある場合。"],
    ["18", "道路際にある", "道路際にある浮石。"],
    ["19", "崩壊跡にある", "崩壊跡にある浮石。"],
    ["20", "既設ネット・法面・法枠の中", "既設ロックネット、法面、法枠の中にある場合。"]
  ],
  rolling: [
    ["1", "停止状況_浮き出し", "表土からの浮きだした転石の停止状況。どの程度の傾斜やどんな位置で停止しているかに着目。しばらく動いていない、埋没した岩塊が多い。"],
    ["2", "停止状況_滑落", "上方から滑落してきた転石の停止状況。どの程度の傾斜やどんな位置で停止しているかに着目。近年上方から落下してそこで停止している岩塊が多い。"],
    ["3", "露出状況_浮き出し", "表土から浮き出した転石の露出状況。どの程度露出しているかが安定度に影響しており、しばらく動いていない、埋没した岩塊が多い。"],
    ["4", "露出状況_滑落", "上方から滑落してきた転石の露出状況。どの程度露出しているかが安定度に影響しており、近年上方から落下してそこで停止している岩塊が多い。"],
    ["5", "直立・前傾して静止", "岩塊が直立、前傾して静止しているなど、重心が前方にあるため滑落に影響がある場合。"],
    ["6", "基部・側部・背面に空隙", "岩塊基部、側部、背面などに空隙がある場合。"],
    ["7", "重なって静止", "複数の転石が重なって静止しており、まとまって動き出す可能性がある"],
    ["8", "不安定な石・崖錐部で停止", "不安定な石の上や滑動しやすい崖錐部などで停止した転石"],
    ["9", "倒木で掘り起こし・停止", "倒木により掘り起こされたり、停止した転石"],
    ["10", "立木・木の根の影響", "立木下や立木脇、倒木上に岩塊があり、立木や木の根の影響を受ける転石"],
    ["11", "表土変化で動きだし懸念", "表土変化による動きだしが懸念される場合"],
    ["12", "露岩上部で静止", "露岩の中で分離、移動したと考えられ、基岩との関連が認められない岩塊や露岩上部で静止した岩塊"],
    ["13", "落下時に甚大な被害", "岩塊規模が大きいうえ落下する可能性が高いなど、落下した場合、甚大な被害が想定される場合。"],
    ["14", "石積みの崩壊", "人為的に積まれた石積みが崩壊している場合。"],
    ["15", "広範囲に分布", "広範囲に分布しているなど、分布状況(写真に写っていない場合もある)"],
    ["16", "上方に発生源", "対象岩塊の上方に崩壊跡や露岩帯などの発生源がある場合(写真に写っていない場合もある)"],
    ["17", "沢部・集水部・谷部", "沢部、集水部、石が集まりやすい谷部などにある転石。"],
    ["18", "道路際にある", "道路際にある転石。"],
    ["19", "崩壊跡にある", "崩壊跡にある転石。"],
    ["20", "既設ネット・法面・法枠の中", "既設ロックネット、法面、法枠の中にある転石。"]
  ]
};

const fields = [
  { id: "height", label: "高さ", unit: "m", type: "decimal1", excel: "B" },
  { id: "width", label: "幅", unit: "m", type: "decimal1", excel: "C" },
  { id: "depth", label: "奥行", unit: "m", type: "decimal1", excel: "D" },
  { id: "count", label: "石個数", unit: "個", type: "integer", excel: "E" },
  { id: "rockSlope", label: "石勾配", unit: "°", type: "integer", min: 0, max: 90, excel: "F", output: "decimalTenth" },
  { id: "slope", label: "斜面勾配", unit: "°", type: "integer", min: 0, max: 90, excel: "G", output: "decimalTenth" },
  {
    id: "stoneType",
    label: "落石区分",
    unit: "",
    type: "choice",
    choices: [
      { value: "rolling", label: "転石" },
      { value: "floating", label: "浮石" }
    ]
  },
  { id: "stability", label: "安定度", unit: "", type: "choice", choices: ["1", "2", "3", "4", "5"] },
  // コメントは1項目で最大2つ選ぶ。値は commentA(1つ目)・commentB(2つ目)に入る(Excel J・K列)。
  { id: "commentA", label: "コメント", unit: "", type: "comment", excel: "J", requiresStoneType: true },
  {
    id: "workType",
    label: "予防工",
    unit: "",
    type: "choice",
    choices: [
      { value: "1", label: "除去工" },
      { value: "2", label: "ロープ掛工" },
      { value: "3", label: "ロープ伏工" },
      { value: "4", label: "その他" }
    ],
    excel: "L"
  },
  { id: "workRangeA", label: "予防工 縦", unit: "m", type: "rangeChoice", excel: "M", quickValues: ["2", "4", "6", "8", "10", "12", "14", "16", "18", "20"], onlyWhen: { id: "workType", value: "3" } },
  { id: "workRangeB", label: "予防工 横", unit: "m", type: "rangeChoice", excel: "N", quickValues: ["2", "4", "6", "8", "10", "12", "14", "16", "18", "20"], onlyWhen: { id: "workType", value: "3" } }
];

const exportFields = [
  ["NO", (record) => record.no],
  ["高さ", (record) => excelTenthLength(record.values.height)],
  ["幅", (record) => excelTenthLength(record.values.width)],
  ["奥行", (record) => excelTenthLength(record.values.depth)],
  ["石個数", (record) => record.values.count || ""],
  ["石勾配", (record) => slopeLength(record.values.rockSlope)],
  ["斜面勾配", (record) => slopeLength(record.values.slope)],
  ["転石", (record) => (record.values.stoneType === "rolling" ? record.values.stability || "" : "")],
  ["浮石", (record) => (record.values.stoneType === "floating" ? record.values.stability || "" : "")],
  ["A", (record) => record.values.commentA || ""],
  ["B", (record) => record.values.commentB || ""],
  ["予防工", (record) => record.values.workType || ""],
  ["予防工寸法A", (record) => (record.values.workType === "3" ? decimalLength(record.values.workRangeA) : "")],
  ["予防工寸法B", (record) => (record.values.workType === "3" ? decimalLength(record.values.workRangeB) : "")],
  ["その他", () => ""],
  ["写真ファイル名", (record) => (record.photos || []).map((photo) => photo.name).join(" / ")]
];

const requiredRockPhotoKinds = ["full", "shape", "depth"];
const photoStandardProfile = {
  name: "JPEG 1200x900",
  jpegQuality: 0.82,
  targetBytes: 300 * 1024,
  targetNote: "JPEG / 横1200x900枠内・縦900x1200枠内 / 300KB前後"
};
const photoSaveProfiles = [
  photoStandardProfile,
  { name: "JPEG 1200x900 q78", jpegQuality: 0.78, targetBytes: 300 * 1024 },
  { name: "JPEG 1200x900 q72", jpegQuality: 0.72, targetBytes: 300 * 1024 },
  { name: "JPEG 1200x900 q66", jpegQuality: 0.66, targetBytes: 300 * 1024 }
];

const legacyStorageKey = "rockfall-field-log-v2";
const legacyStorageKeyV1 = "rockfall-field-log-v1";
const legacySituationStorageKey = "rockfall-situation-photos-v1";
const sitesIndexKey = "rockfall-sites-index-v1";
const activeSiteKey = "rockfall-active-site-v1";
const uiStateKey = "rockfall-ui-state-v1";
const appBackupVersion = 2;
const appSettingsKey = "rockfall-app-settings-v1";
const cameraConfirmSecondsChoices = [0, 1, 2, 3, 5, 10];
const appSettings = loadAppSettings();
const excelTemplateRecordLimit = 500;
const storageAdapter = {
  getItem(key) {
    return localStorage.getItem(key);
  },
  setItem(key, value) {
    localStorage.setItem(key, value);
  },
  removeItem(key) {
    localStorage.removeItem(key);
  }
};
let sites = loadSites();
let activeSiteId = storageAdapter.getItem(activeSiteKey) || sites[0]?.id || "";
let activeSite = getActiveSite();
let records = activeSite?.records || [];
let situationPhotos = activeSite?.situationPhotos || [];
let activeRecordIndex = 0;
let activeFieldIndex = 0;
// 写真帳作成画面は廃止済み。前回その画面のまま保存された端末でもホームから開く。
const savedAppView = loadUiState().activeAppView;
let activeAppView = savedAppView && savedAppView !== "book" ? savedAppView : "home";
let pendingPhoto = null;
let pendingPhotoPreview = null;
let hardwareKeysPlugin = null;
let hardwareKeyMode = "";
let hardwareKeyBusy = false;
let hardwareKeyNoticeTimer = 0;
let lastValueState = null;
let photoListMode = "";
// 落石一覧・状況一覧を見るときは右手用撮影パッドをたたんで、写真が隠れないようにする。
let photoPadCollapsed = false;
let mapFileMode = "replace";
let quietStorageSave = false;
let mapImageCache = null;
let mapImageCacheSrc = "";
let mapPlotMode = "rock";
let mapToolMode = "view";
let mapPanNeedsCenter = true;
let mapViewportLocked = true;
let mapLockNoticeLabel = "";
let mapLockNoticeTimer = 0;
window.__mapCrosshairPatchApplied = true;
let activeSituationIndex = 0;
let draggingMapPoint = null;
let scaleDraftPoint = null;
let measureDraftPoint = null;
let mapZoom = 1.1;
let mapPanelCollapsed = true;
let activeMapPointers = new Map();
let mapTouchGesture = null;
let mapPinchGesture = null;
let mapLongPressTimer = 0;
let mapZoomFrame = 0;
let mapDragFrame = 0;
let mapResizeFrame = 0;
let mapReferenceSetupStep = "";
let mapReferenceDraftStart = null;
let pendingMapZoomAnchor = null;
let mapCrosshairPosition = { x: 0.5, y: 0.42 };
let mapCrosshairDrag = null;
let lastMapWorkflowAction = null;
let lastStorageWarningTime = 0;
const expandedEnergyRecords = new Set();
let activeEnergyInput = { scope: "defaults", field: "roadHeight", index: -1 };

if (activeSite && activeSite.id !== activeSiteId) {
  bindActiveSite(activeSite.id);
}

const elements = {
  homeButton: document.querySelector("#home-button"),
  homePanel: document.querySelector("#home-panel"),
  homeSiteName: document.querySelector("#home-site-name"),
  homeLastSaved: document.querySelector("#home-last-saved"),
  homeRecordCount: document.querySelector("#home-record-count"),
  homePhotoCount: document.querySelector("#home-photo-count"),
  homeInputCount: document.querySelector("#home-input-count"),
  homeMap: document.querySelector("#home-map"),
  homeInput: document.querySelector("#home-input"),
  homePhoto: document.querySelector("#home-photo"),
  homeEnergy: document.querySelector("#home-energy"),
  homeOutput: document.querySelector("#home-output"),
  homeSettings: document.querySelector("#home-settings"),
  siteButton: document.querySelector("#site-button"),
  siteName: document.querySelector("#site-name"),
  siteModal: document.querySelector("#site-modal"),
  siteInput: document.querySelector("#site-input"),
  createSite: document.querySelector("#create-site"),
  siteList: document.querySelector("#site-list"),
  siteDangerZone: document.querySelector("#site-danger-zone"),
  clearCurrentSite: document.querySelector("#clear-current-site"),
  deleteCurrentSite: document.querySelector("#delete-current-site"),
  closeSiteModal: document.querySelector("#close-site-modal"),
  backupSite: document.querySelector("#backup-site"),
  restoreSite: document.querySelector("#restore-site"),
  restoreInput: document.querySelector("#restore-input"),
  importCsvSite: document.querySelector("#import-csv-site"),
  importCsvInput: document.querySelector("#import-csv-input"),
  importSiteFolder: document.querySelector("#import-site-folder"),
  importFolderInput: document.querySelector("#import-folder-input"),
  importSiteZip: document.querySelector("#import-site-zip"),
  importZipInput: document.querySelector("#import-zip-input"),
  recordStrip: document.querySelector(".record-strip"),
  activeRecordLabel: document.querySelector("#active-record-label"),
  activeRecordText: document.querySelector("#active-record-label span"),
  recordInputStatus: document.querySelector("#record-input-status"),
  prevRecord: document.querySelector("#prev-record"),
  nextRecord: document.querySelector("#next-record"),
  appViews: Array.from(document.querySelectorAll("[data-app-view]")),
  appNavButtons: Array.from(document.querySelectorAll(".app-nav [data-app-nav]")),
  fieldList: document.querySelector("#field-list"),
  fieldLabel: document.querySelector("#field-label"),
  stepCount: document.querySelector("#step-count"),
  valueText: document.querySelector("#value-text"),
  valueUnit: document.querySelector("#value-unit"),
  quickRow: document.querySelector("#quick-row"),
  summaryCount: document.querySelector("#summary-count"),
  keypad: document.querySelector("#keypad"),
  keypadEnergyPreview: document.querySelector("#keypad-energy-preview"),
  keypadEnergyValue: document.querySelector("#keypad-energy-value"),
  keypadEnergyNote: document.querySelector("#keypad-energy-note"),
  clearField: document.querySelector("#clear-field"),
  undoValue: document.querySelector("#undo-value"),
  newRecord: document.querySelector("#new-record"),
  exportCsv: document.querySelector("#export-csv"),
  exportExcelMain: document.querySelector("#export-excel-main"),
  exportBulkZip: document.querySelector("#export-bulk-zip"),
  exportBulkFolder: document.querySelector("#export-bulk-folder"),
  exportZipMain: document.querySelector("#export-zip-main"),
  setMapReference: document.querySelector("#set-map-reference"),
  exportMapReferenceCsv: document.querySelector("#export-map-reference-csv"),
  exportSituationMapReferenceCsv: document.querySelector("#export-situation-map-reference-csv"),
  exportMapImageMain: document.querySelector("#export-map-image-main"),
  exportMapPdfMain: document.querySelector("#export-map-pdf-main"),
  mapReferenceStatus: document.querySelector("#map-reference-status"),
  exportPhotoDate: document.querySelector("#export-photo-date"),
  exportPhotoDateCount: document.querySelector("#export-photo-date-count"),
  backupMain: document.querySelector("#backup-main"),
  restoreMain: document.querySelector("#restore-main"),
  outputPanel: document.querySelector("#output-panel"),
  settingsPanel: document.querySelector("#settings-panel"),
  energyPanel: document.querySelector("#energy-panel"),
  energyRoadHeight: document.querySelector("#energy-road-height"),
  energyAngle: document.querySelector("#energy-angle"),
  energyFrictionChoices: document.querySelector("#energy-friction-choices"),
  energyDetailSettings: document.querySelector("#energy-detail-settings"),
  energyEstimateNote: document.querySelector("#energy-estimate-note"),
  energyListTitle: document.querySelector("#energy-list-title"),
  energyList: document.querySelector("#energy-list"),
  refreshInternalFiles: document.querySelector("#refresh-internal-files"),
  clearInternalFiles: document.querySelector("#clear-internal-files"),
  changeMap: document.querySelector("#change-map"),
  settingBackupStep: document.querySelector("#setting-backup-step"),
  settingZipBatchSize: document.querySelector("#setting-zip-batch-size"),
  settingImportConcurrency: document.querySelector("#setting-import-concurrency"),
  settingMapScaleDisplay: document.querySelector("#setting-map-scale-display"),
  settingMapGridSpacing: document.querySelector("#setting-map-grid-spacing"),
  settingCameraConfirmSeconds: document.querySelector("#setting-camera-confirm-seconds"),
  settingCameraFullMultiple: document.querySelector("#setting-camera-full-multiple"),
  internalFilesPanel: document.querySelector("#internal-files-panel"),
  internalFilesList: document.querySelector("#internal-files-list"),
  mapButton: document.querySelector("#map-button"),
  mapModal: document.querySelector("#map-modal"),
  mapTitle: document.querySelector("#map-title"),
  mapPanel: document.querySelector("#map-panel"),
  mapControlsToggle: document.querySelector("#map-controls-toggle"),
  closeMap: document.querySelector("#close-map"),
  selectMap: document.querySelector("#select-map"),
  mapInput: document.querySelector("#map-input"),
  mapStageWrap: document.querySelector(".map-stage-wrap"),
  mapEmptyState: document.querySelector("#map-empty-state"),
  mapPanSpace: document.querySelector("#map-pan-space"),
  mapCanvas: document.querySelector("#map-canvas"),
  mapCrosshair: document.querySelector("#map-crosshair"),
  mapStatus: document.querySelector("#map-status"),
  mapPageRow: document.querySelector("#map-page-row"),
  mapPageSelect: document.querySelector("#map-page-select"),
  mapEditToggle: document.querySelector("#map-edit-toggle"),
  mapScaleTool: document.querySelector("#map-scale-tool"),
  mapMeasureTool: document.querySelector("#map-measure-tool"),
  mapRockMode: document.querySelector("#map-rock-mode"),
  mapSituationMode: document.querySelector("#map-situation-mode"),
  mapRockRow: document.querySelector("#map-rock-row"),
  mapRecordPicker: document.querySelector("#map-record-picker"),
  mapRecordSelect: document.querySelector("#map-record-select"),
  mapPrevRecord: document.querySelector("#map-prev-record"),
  mapNextRecord: document.querySelector("#map-next-record"),
  mapAddRecord: document.querySelector("#map-add-record"),
  mapSituationRow: document.querySelector("#map-situation-row"),
  mapSituationSelect: document.querySelector("#map-situation-select"),
  mapPlacePoint: document.querySelector("#map-place-point"),
  mapConfirmPoint: document.querySelector("#map-confirm-point"),
  mapModeView: document.querySelector("#map-mode-view"),
  mapModePlot: document.querySelector("#map-mode-plot"),
  mapModeEdit: document.querySelector("#map-mode-edit"),
  mapModeHint: document.querySelector("#map-mode-hint"),
  mapWorkflowBar: document.querySelector("#map-workflow-bar"),
  mapWorkflowTarget: document.querySelector("#map-workflow-target"),
  mapWorkflowProgress: document.querySelector("#map-workflow-progress"),
  mapWorkflowPrimary: document.querySelector("#map-workflow-primary"),
  mapViewportLock: document.querySelector("#map-viewport-lock"),
  mapRulerCanvas: document.querySelector("#map-ruler-canvas"),
  mapNextUnplaced: document.querySelector("#map-next-unplaced"),
  mapWorkflowUndo: document.querySelector("#map-workflow-undo"),
  mapNavMap: document.querySelector("#map-nav-map"),
  mapNavInput: document.querySelector("#map-nav-input"),
  mapNavPhoto: document.querySelector("#map-nav-photo"),
  clearMapPoint: document.querySelector("#clear-map-point"),
  exportMap: document.querySelector("#export-map"),
  exportMapPdf: document.querySelector("#export-map-pdf"),
  photoButton: document.querySelector("#photo-button"),
  photoMenu: document.querySelector("#photo-menu"),
  photoPanel: document.querySelector("#photo-panel"),
  photoCapturePad: document.querySelector("#photo-capture-pad"),
  photoPadToggle: document.querySelector("#photo-pad-toggle"),
  photoMeta: document.querySelector("#photo-meta"),
  photoStatusGrid: document.querySelector("#photo-status-grid"),
  photoFolderNote: document.querySelector("#photo-folder-note"),
  photoList: document.querySelector("#photo-list"),
  toggleRockList: document.querySelector("#toggle-rock-list"),
  toggleSituationList: document.querySelector("#toggle-situation-list"),
  exportPhotos: document.querySelector("#export-photos"),
  situationPhoto: document.querySelector("#situation-photo"),
  situationPhotoStatus: document.querySelector("#situation-photo-status"),
  situationPhotoMultiple: document.querySelector("#situation-photo-multiple"),
  situationPhotoMultipleStatus: document.querySelector("#situation-photo-multiple-status"),
  fullPhotoMultiple: document.querySelector("#full-photo-multiple"),
  fullPhotoMultipleStatus: document.querySelector("#full-photo-multiple-status"),
  compositePhotoStatus: document.querySelector("#composite-photo-status"),
  photoPreviewModal: document.querySelector("#photo-preview-modal"),
  photoPreviewTitle: document.querySelector("#photo-preview-title"),
  photoPreview: document.querySelector("#photo-preview"),
  photoPreviewMeta: document.querySelector("#photo-preview-meta"),
  cancelPhotoPreview: document.querySelector("#cancel-photo-preview")
};

function loadAppSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(appSettingsKey) || "{}");
    return {
      backupStep: [5, 10, 20].includes(Number(saved.backupStep)) ? Number(saved.backupStep) : 10,
      zipBatchSize: [5, 10, 20].includes(Number(saved.zipBatchSize)) ? Number(saved.zipBatchSize) : 10,
      importConcurrency: [1, 2, 3].includes(Number(saved.importConcurrency)) ? Number(saved.importConcurrency) : 2,
      mapScaleDisplay: ["grid", "gridOnly"].includes(saved.mapScaleDisplay) ? saved.mapScaleDisplay : "ruler",
      mapGridSpacing: saved.mapGridSpacing === "10" ? "10" : "auto",
      cameraConfirmSeconds: cameraConfirmSecondsChoices.includes(saved.cameraConfirmSeconds) ? saved.cameraConfirmSeconds : 2,
      cameraFullMultiple: saved.cameraFullMultiple === true
    };
  } catch {
    return { backupStep: 10, zipBatchSize: 10, importConcurrency: 2, mapScaleDisplay: "ruler", mapGridSpacing: "auto", cameraConfirmSeconds: 2, cameraFullMultiple: false };
  }
}

function saveAppSettings() {
  localStorage.setItem(appSettingsKey, JSON.stringify(appSettings));
}

function loadSites() {
  try {
    const saved = JSON.parse(storageAdapter.getItem(sitesIndexKey) || "[]");
    if (Array.isArray(saved) && saved.length) return saved.map((site) => normalizeSite(site)).filter(Boolean);
  } catch {
    storageAdapter.removeItem(sitesIndexKey);
  }
  return migrateLegacySite();
}

function migrateLegacySite() {
  const legacyRecords = loadLegacyRecords();
  const legacySituations = loadLegacySituationPhotos();
  const hasLegacy =
    storageAdapter.getItem(legacyStorageKey) ||
    storageAdapter.getItem(legacyStorageKeyV1) ||
    storageAdapter.getItem(legacySituationStorageKey);
  if (!hasLegacy) return [];
  const site = normalizeSite({
    id: createSiteId(),
    name: "未設定現場",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    records: legacyRecords,
    situationPhotos: legacySituations
  }, false);
  saveSitesIndex([site]);
  try {
    storageAdapter.setItem(activeSiteKey, site.id);
  } catch {
    showStorageFullWarning();
  }
  saveSiteData(site);
  return [site];
}

function loadLegacyRecords() {
  try {
    const saved = JSON.parse(storageAdapter.getItem(legacyStorageKey) || storageAdapter.getItem(legacyStorageKeyV1));
    if (Array.isArray(saved) && saved.length) return saved.map(normalizeRecord);
  } catch {
    storageAdapter.removeItem(legacyStorageKey);
  }
  return [createRecord(1)];
}

function loadLegacySituationPhotos() {
  try {
    const saved = JSON.parse(storageAdapter.getItem(legacySituationStorageKey));
    if (Array.isArray(saved)) return saved;
  } catch {
    storageAdapter.removeItem(legacySituationStorageKey);
  }
  return [];
}

function loadUiState() {
  try {
    const state = JSON.parse(storageAdapter.getItem(uiStateKey) || "{}");
    return state && typeof state === "object" ? state : {};
  } catch {
    storageAdapter.removeItem(uiStateKey);
    return {};
  }
}

function saveUiState() {
  try {
    storageAdapter.setItem(uiStateKey, JSON.stringify({
      activeAppView,
      mapOpen: !elements?.mapModal?.hidden,
      mapPlotMode,
      activeRecordIndex,
      activeSituationIndex
    }));
  } catch {
    // UI state is a convenience; storage pressure should not block field work.
  }
}

function normalizeSite(site, useStored = true) {
  if (!site || !site.id || !site.name) return null;
  const stored = useStored ? loadSiteData(site.id) : null;
  const recordsSource = stored?.records || site.records || [createRecord(1)];
  const situationSource = stored?.situationPhotos || site.situationPhotos || [];
  const mapSource = stored?.map || site.map || null;
  const mapPagesSource = stored ? stored.mapPages : site.mapPages;
  const mapIndexSource = stored ? stored.mapIndex : site.mapIndex;
  const backupSource = stored?.backup || site.backup || {};
  const energyDefaultsSource = stored?.energyDefaults || site.energyDefaults || {};
  return {
    id: site.id,
    name: site.name,
    createdAt: site.createdAt || new Date().toISOString(),
    updatedAt: site.updatedAt || new Date().toISOString(),
    records: recordsSource.map(normalizeRecord),
    situationPhotos: Array.isArray(situationSource) ? situationSource.map(normalizeSituationPhoto) : [],
    ...normalizeSiteMapPages(normalizeMap(mapSource), mapPagesSource, mapIndexSource),
    energyDefaults: normalizeEnergyDefaults(energyDefaultsSource),
    backup: normalizeBackupState(backupSource)
  };
}

// 図面は複数枚(PDFの複数ページ・複数ファイル)を持てる。site.map は表示中の1枚で、
// site.mapPages[site.mapIndex] と同じもの。保存時は表示中の枠を { current: true } にして二重保存を避ける。
function normalizeSiteMapPages(map, pagesSource, indexSource) {
  if (!map || !Array.isArray(pagesSource) || pagesSource.length < 2) {
    return { map, mapPages: map ? [map] : [], mapIndex: 0 };
  }
  const index = Math.max(0, Math.min(pagesSource.length - 1, Number(indexSource) || 0));
  const pages = pagesSource
    .map((page, pageIndex) => page?.current || pageIndex === index ? map : normalizeMap(page))
    .filter(Boolean);
  const mapIndex = pages.indexOf(map);
  return mapIndex < 0 ? { map, mapPages: [map], mapIndex: 0 } : { map, mapPages: pages, mapIndex };
}

function syncSiteMapPages(site = activeSite) {
  if (!site) return [];
  if (!site.map) {
    site.mapPages = [];
    site.mapIndex = 0;
    return site.mapPages;
  }
  if (!Array.isArray(site.mapPages) || !site.mapPages.length) {
    site.mapPages = [site.map];
    site.mapIndex = 0;
  }
  site.mapIndex = Math.max(0, Math.min(site.mapPages.length - 1, Number(site.mapIndex) || 0));
  site.mapPages[site.mapIndex] = site.map;
  return site.mapPages;
}

function storedMapPages(site) {
  const pages = syncSiteMapPages(site);
  if (pages.length < 2) return {};
  return {
    mapPages: pages.map((page, index) => index === site.mapIndex ? { current: true } : page),
    mapIndex: site.mapIndex
  };
}

function mapSheetNumber(map) {
  return Math.max(1, Number(map?.sheet) || Number(map?.pdfPage) || 1);
}

function currentMapSheet() {
  return mapSheetNumber(activeSite?.map);
}

function mapPageLabel(map, index) {
  return `${index + 1}枚目: ${map.sourceName}${map.pdfPage ? ` ${map.pdfPage}ページ` : ""}`;
}

function siteDataKey(siteId) {
  return `rockfall-site-data-v1:${siteId}`;
}

function loadSiteData(siteId) {
  try {
    return JSON.parse(storageAdapter.getItem(siteDataKey(siteId)) || "null");
  } catch {
    return null;
  }
}

function saveSitesIndex(nextSites = sites) {
  const index = nextSites.map(({ id, name, createdAt, updatedAt }) => ({ id, name, createdAt, updatedAt }));
  try {
    storageAdapter.setItem(sitesIndexKey, JSON.stringify(index));
    return true;
  } catch {
    showStorageFullWarning();
    return false;
  }
}

function saveSiteData(site = activeSite) {
  if (!site) return;
  site.updatedAt = new Date().toISOString();
  const payload = JSON.stringify({
    records: site.records,
    situationPhotos: site.situationPhotos,
    map: site.map || null,
    ...storedMapPages(site),
    energyDefaults: normalizeEnergyDefaults(site.energyDefaults),
    backup: normalizeBackupState(site.backup)
  });
  try {
    storageAdapter.setItem(siteDataKey(site.id), payload);
  } catch {
    showStorageFullWarning();
    return false;
  }
  return saveSitesIndex();
}

function showStorageFullWarning() {
  if (quietStorageSave) return;
  const now = Date.now();
  if (now - lastStorageWarningTime < 10000) return;
  lastStorageWarningTime = now;
  window.alert("【警告: 保存失敗】\nブラウザの保存容量（5MB制限）を超過したため、変更を保存できませんでした。\nすぐにバックアップ（JSON）または写真ZIPを出力してPC等に保存し、不要な写真や現場データを削除してください！");
}

function getActiveSite() {
  return sites.find((site) => site.id === activeSiteId) || sites[0] || null;
}

function bindActiveSite(siteId) {
  activeSiteId = siteId;
  activeSite = getActiveSite();
  records = activeSite?.records || [];
  situationPhotos = activeSite?.situationPhotos || [];
  activeRecordIndex = 0;
  activeFieldIndex = 0;
  if (activeSite) {
    try {
      storageAdapter.setItem(activeSiteKey, activeSite.id);
    } catch {
      showStorageFullWarning();
    }
  }
}

function createSiteId() {
  return `site-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function createSite(name) {
  const trimmed = sanitizeSiteName(name);
  if (!trimmed) return null;
  const site = normalizeSite({
    id: createSiteId(),
    name: trimmed,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    records: [createRecord(1)],
    situationPhotos: [],
    map: null
  }, false);
  sites.push(site);
  if (!saveSitesIndex() || !saveSiteData(site)) {
    sites.pop();
    return null;
  }
  bindActiveSite(site.id);
  return site;
}

function sanitizeSiteName(value) {
  return String(value || "").trim();
}

function uniqueSiteName(name) {
  const base = sanitizeSiteName(name);
  if (!base) return "";
  const used = new Set(sites.map((site) => site.name));
  if (!used.has(base)) return base;
  let index = 2;
  while (used.has(`${base}(${index})`)) index += 1;
  return `${base}(${index})`;
}

function createRecord(no) {
  return normalizeRecord({ no, values: {} });
}

function normalizeRecord(record) {
  const values = { ...(record.values || {}) };
  for (const field of fields) {
    if (values[field.id] === undefined) values[field.id] = "";
  }
  if (values.rolling && !values.stoneType) {
    values.stoneType = "rolling";
    values.stability = values.rolling;
  }
  if (values.floating && !values.stoneType) {
    values.stoneType = "floating";
    values.stability = values.floating;
  }
  delete values.rolling;
  delete values.floating;
  delete values.other;
  const photos = Array.isArray(record.photos) ? record.photos : record.photo ? [{ ...record.photo, kind: "full" }] : [];
  return {
    no: record.no,
    values,
    photos,
    mapPoint: normalizeMapPoint(record.mapPoint),
    energy: normalizeRecordEnergy(record.energy)
  };
}

function normalizeEnergyDefaults(value = {}) {
  return {
    roadHeight: String(value.roadHeight || ""),
    angle: String(value.angle || ""),
    equivalentFriction: String(value.equivalentFriction || ""),
    mode: value.mode === "estimate" ? "estimate" : "detail"
  };
}

function normalizeRecordEnergy(value = {}) {
  return {
    elevation: String(value.elevation || ""),
    roadHeightOverride: String(value.roadHeightOverride || ""),
    angleOverride: String(value.angleOverride || ""),
    equivalentFrictionOverride: String(value.equivalentFrictionOverride || "")
  };
}

function normalizeSituationPhoto(photo, index = 0) {
  const letter = photo?.letter || situationLetterFromIndex(index);
  const memo = String(photo?.memo || photo?.folder || "").trim();
  const fileName = photo?.fileName || (photo?.name && /^[A-Z]/.test(photo.name) ? photo.name : situationPhotoFileName(letter, memo));
  return {
    ...(photo || {}),
    kind: "situation",
    letter,
    memo,
    relatedRecordNo: normalizeRelatedRecordNo(photo?.relatedRecordNo),
    fileName,
    name: fileName,
    relativePath: photo?.relativePath || `状況写真/${fileName}`
  };
}

function situationLetterFromIndex(index) {
  // A〜Z の次は AA, AB … AZ, BA … と続ける(Excelの列名と同じ並び)
  let number = Math.max(0, Math.floor(Number(index) || 0)) + 1;
  let letter = "";
  while (number > 0) {
    const remainder = (number - 1) % 26;
    letter = String.fromCharCode(65 + remainder) + letter;
    number = Math.floor((number - 1) / 26);
  }
  return letter;
}

function nextSituationLetter() {
  const used = new Set(situationPhotos.map((photo) => situationBaseLetter(photo.letter)).filter(Boolean));
  for (let index = 0; ; index += 1) {
    const letter = situationLetterFromIndex(index);
    if (!used.has(letter)) return letter;
  }
}

function situationBaseLetter(letter) {
  return String(letter || "A").split("-")[0] || "A";
}

function nextSituationBranchLetter(baseLetter) {
  const base = situationBaseLetter(baseLetter);
  const pattern = new RegExp(`^${base}-(\\d+)$`, "i");
  const maxBranch = situationPhotos.reduce((max, photo) => {
    const match = String(photo.letter || "").match(pattern);
    return match ? Math.max(max, Number(match[1]) || 0) : max;
  }, 0);
  return `${base}-${maxBranch + 1}`;
}

function situationPhotoFileName(letter, memo = "") {
  return `${letter}_${sanitizeName(memo || "状況写真")}.jpg`;
}

function normalizeRelatedRecordNo(value) {
  if (value === null || value === undefined || value === "") return null;
  const no = Number(value);
  return Number.isInteger(no) && no > 0 ? no : null;
}

function normalizeMap(map) {
  if (!map || !map.dataUrl) return null;
  return {
    dataUrl: map.dataUrl,
    sourceName: map.sourceName || "等高線図",
    sourceType: map.sourceType || "image",
    width: Number(map.width) || 0,
    height: Number(map.height) || 0,
    pdfPage: map.pdfPage || "",
    ...(Number(map.sheet) > 0 ? { sheet: Math.round(Number(map.sheet)) } : {}),
    scale: normalizeMapScale(map.scale),
    measure: normalizeMapMeasure(map.measure),
    reference: normalizeMapReference(map.reference)
  };
}

function normalizeMapReference(reference) {
  const start = normalizeMapPoint(reference?.start);
  const end = normalizeMapPoint(reference?.end);
  const lineDistance = Number(reference?.distance || 10);
  if (start && end && Number.isFinite(lineDistance) && lineDistance > 0) {
    return {
      type: "horizontal-line",
      start,
      end,
      distance: lineDistance,
      page: Math.max(1, Number(reference?.page) || start.page || 1),
      updatedAt: reference?.updatedAt || ""
    };
  }
  const center = normalizeMapPoint(reference?.center);
  const up = normalizeMapPoint(reference?.up);
  const distance = Number(reference?.distance || 5);
  if (!center || !up || !Number.isFinite(distance) || distance <= 0) return null;
  return {
    type: "legacy-cross",
    center,
    up,
    distance,
    crossTotalLength: Number(reference?.crossTotalLength || 10),
    page: Math.max(1, Number(reference?.page) || center.page || 1),
    updatedAt: reference?.updatedAt || ""
  };
}

function normalizeMapPoint(point) {
  const x = Number(point?.x);
  const y = Number(point?.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const page = Number(point?.page);
  const scale = Number(point?.scale);
  return {
    x: Math.max(0, Math.min(1, x)),
    y: Math.max(0, Math.min(1, y)),
    page: Number.isInteger(page) && page > 0 ? page : 1,
    scale: Number.isFinite(scale) && scale > 0 ? scale : null,
    createdAt: point?.createdAt || "",
    updatedAt: point?.updatedAt || ""
  };
}

function mapPointForCurrentPage(point, previousPoint = null) {
  const normalized = normalizeMapPoint(point);
  if (!normalized) return null;
  const now = new Date().toISOString();
  return {
    ...normalized,
    page: currentMapSheet(),
    scale: mapZoom,
    createdAt: previousPoint?.createdAt || now,
    updatedAt: now
  };
}

function mapPointMatchesCurrentPage(point) {
  if (!point) return false;
  return Number(point.page || 1) === currentMapSheet();
}

function normalizeMapScale(scale) {
  const p1 = normalizeMapPoint(scale?.p1);
  const p2 = normalizeMapPoint(scale?.p2);
  const distance = Number(scale?.distance || 10);
  if (!p1 || !p2 || !Number.isFinite(distance) || distance <= 0) return null;
  return { p1, p2, distance };
}

function normalizeMapMeasure(measure) {
  const p1 = normalizeMapPoint(measure?.p1);
  const p2 = normalizeMapPoint(measure?.p2);
  if (!p1 || !p2) return null;
  return { p1, p2 };
}

function normalizeBackupState(state = {}) {
  return {
    jsonRecordCount: Number(state.jsonRecordCount) || 0,
    photoRecordCount: Number(state.photoRecordCount) || 0,
    dismissedRecordCount: Number(state.dismissedRecordCount) || 0,
    lastManualBackupAt: state.lastManualBackupAt || null,
    lastAutoBackupAt: state.lastAutoBackupAt || null,
    lastExportBackupAt: state.lastExportBackupAt || null,
    lastBackupRecordCount: Number(state.lastBackupRecordCount) || 0,
    updatedAt: state.updatedAt || ""
  };
}

function currentBackupMilestone() {
  const count = records.length;
  return count >= appSettings.backupStep ? Math.floor(count / appSettings.backupStep) * appSettings.backupStep : 0;
}

function markBackupDone(kind) {
  if (!activeSite) return;
  const milestone = currentBackupMilestone();
  if (!milestone) return;
  const previousBackup = normalizeBackupState(activeSite.backup);
  activeSite.backup = normalizeBackupState(activeSite.backup);
  if (kind === "json") activeSite.backup.jsonRecordCount = Math.max(activeSite.backup.jsonRecordCount, milestone);
  if (kind === "photos") activeSite.backup.photoRecordCount = Math.max(activeSite.backup.photoRecordCount, milestone);
  activeSite.backup.updatedAt = new Date().toISOString();
  if (!saveSiteData(activeSite)) {
    activeSite.backup = previousBackup;
  }
}

function markBackupTimestamp(kind, recordCount = records.length) {
  if (!activeSite) return;
  const previousBackup = normalizeBackupState(activeSite.backup);
  activeSite.backup = normalizeBackupState(activeSite.backup);
  const now = new Date().toISOString();
  if (kind === "manual") activeSite.backup.lastManualBackupAt = now;
  if (kind === "auto") activeSite.backup.lastAutoBackupAt = now;
  if (kind === "export") activeSite.backup.lastExportBackupAt = now;
  activeSite.backup.lastBackupRecordCount = Math.max(activeSite.backup.lastBackupRecordCount, recordCount);
  activeSite.backup.updatedAt = now;
  if (!saveSiteData(activeSite)) activeSite.backup = previousBackup;
}

function internalBackupKey(kind, recordCount = records.length) {
  return `rockfall-internal-backup-v1:${activeSite?.id || "none"}:${kind}:${recordCount}`;
}

function saveInternalBackup(kind) {
  if (!activeSite) return false;
  if (capacitorPlugin("Filesystem")) {
    markBackupTimestamp(kind, records.length);
    return true;
  }
  try {
    storageAdapter.setItem(internalBackupKey(kind), JSON.stringify(createBackupPayload()));
    markBackupTimestamp(kind, records.length);
    return true;
  } catch {
    showStorageFullWarning();
    return false;
  }
}

function saveRecords() {
  if (!activeSite) return;
  activeSite.records = records;
  return saveSiteData(activeSite);
}

function saveSituationPhotos() {
  if (!activeSite) return;
  activeSite.situationPhotos = situationPhotos;
  return saveSiteData(activeSite);
}

function currentRecord() {
  if (!records.length) records.push(createRecord(1));
  return records[activeRecordIndex];
}

function visibleFields() {
  return visibleFieldsForRecord(currentRecord());
}

function visibleFieldsForRecord(record) {
  const values = record.values || {};
  return fields.filter((field) => {
    if (field.requiresStoneType && !values.stoneType) return false;
    return !field.onlyWhen || values[field.onlyWhen.id] === field.onlyWhen.value;
  });
}

// 予防工が必須か。安定度4・5は基本不要なので完了とするが、空欄であることは画面で知らせる。
function workTypeRequired(record) {
  const stability = String(record.values?.stability || "");
  return Boolean(stability) && Number(stability) <= 3;
}

// 「入力完了」に足りない項目。コメントは必須ではないので含めない。
function missingInputFields(record) {
  return visibleFieldsForRecord(record).filter((field) => {
    if (field.id === "commentA") return false;
    if (field.id === "workType" && !workTypeRequired(record)) return false;
    return String(record.values?.[field.id] || "").trim() === "";
  });
}

function currentField() {
  const visible = visibleFields();
  if (!visible.some((field) => field.id === fields[activeFieldIndex].id)) {
    activeFieldIndex = fields.indexOf(visible[0]);
  }
  return fields[activeFieldIndex];
}

function currentVisibleIndex() {
  return visibleFields().findIndex((field) => field.id === currentField().id);
}

function currentValue() {
  return currentRecord().values[currentField().id] || "";
}

function setCurrentValue(value) {
  const field = currentField();
  const record = currentRecord();
  const beforeValues = { ...record.values };
  if (String(beforeValues[field.id] || "") === String(value || "")) return;
  const previousUndoState = lastValueState;
  lastValueState = {
    siteId: activeSiteId,
    recordNo: record.no,
    fieldId: field.id,
    values: beforeValues
  };
  currentRecord().values[field.id] = value;
  if (["stoneType", "stability", "commentA"].includes(field.id)) record.values.photoBookCommentA = "";
  if (["stoneType", "stability", "commentB"].includes(field.id)) record.values.photoBookCommentB = "";
  if (field.id === "workType") record.values.photoBookPreventionComment = "";
  if (field.id === "stoneType") {
    currentRecord().values.stability = "";
    currentRecord().values.commentA = "";
    currentRecord().values.commentB = "";
  }
  if (field.id === "workType" && value !== "3") {
    currentRecord().values.workRangeA = "";
    currentRecord().values.workRangeB = "";
  }
  if (!saveRecords()) {
    record.values = beforeValues;
    lastValueState = previousUndoState;
    showStorageFullWarning();
  }
  render();
}

function undoLastValue() {
  if (!lastValueState || lastValueState.siteId !== activeSiteId) return;
  const recordIndex = records.findIndex((record) => record.no === lastValueState.recordNo);
  const fieldIndex = fields.findIndex((field) => field.id === lastValueState.fieldId);
  if (recordIndex < 0 || fieldIndex < 0) {
    lastValueState = null;
    render();
    return;
  }
  const record = records[recordIndex];
  const currentValues = record.values;
  record.values = { ...lastValueState.values };
  if (!saveRecords()) {
    record.values = currentValues;
    showStorageFullWarning();
    return;
  }
  activeRecordIndex = recordIndex;
  activeFieldIndex = fieldIndex;
  lastValueState = null;
  render();
}

function render() {
  renderSite();
  if (!activeSite) {
    openSiteModal(true);
    return;
  }
  renderAppView();
  renderHome();
  renderRecords();
  renderFocus();
  renderFieldList();
  renderSummary();
  renderEnergy();
  renderPhoto();
  renderExportDate();
  renderMapReferenceOutput();
  if (activeAppView === "map" && elements.mapModal.hidden) openMapModal();
  if (!elements.mapModal.hidden) renderMap();
}

function renderHome() {
  if (!elements.homePanel || !activeSite) return;
  const requiredPhotoTotal = records.length * requiredRockPhotoKinds.length;
  const requiredPhotoDone = records.reduce((total, record) => total + requiredRockPhotoKinds
    .filter((kind) => (record.photos || []).some((photo) => photo.kind === kind))
    .length, 0);
  const inputDone = records.filter((record) => !missingInputFields(record).length).length;
  elements.homeSiteName.textContent = activeSite.name || "未設定";
  elements.homeRecordCount.textContent = `${records.length}件`;
  elements.homePhotoCount.textContent = `${requiredPhotoDone} / ${requiredPhotoTotal}`;
  elements.homeInputCount.textContent = `${inputDone} / ${records.length}`;
  const savedAt = activeSite.updatedAt ? new Date(activeSite.updatedAt) : null;
  elements.homeLastSaved.textContent = savedAt && !Number.isNaN(savedAt.getTime())
    ? `最終保存 ${savedAt.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}`
    : "端末内に自動保存";
}

function energyOptionalNumber(value) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function calculateEnergy(record) {
  const value = record.values || {};
  const energy = normalizeRecordEnergy(record.energy);
  const defaults = normalizeEnergyDefaults(activeSite?.energyDefaults);
  const inputs = {
    height: energyOptionalNumber(value.height),
    width: energyOptionalNumber(value.width),
    depth: energyOptionalNumber(value.depth),
    elevation: energyOptionalNumber(energy.elevation),
    roadHeight: energyOptionalNumber(energy.roadHeightOverride || defaults.roadHeight),
    angle: energyOptionalNumber(energy.angleOverride || defaults.angle),
    equivalentFriction: energyOptionalNumber(defaults.equivalentFriction)
  };
  const labels = { height: "高さ", width: "幅", depth: "奥行", elevation: "標高", roadHeight: "道路高", angle: "角度", equivalentFriction: "等価摩擦係数" };
  const missing = Object.entries(inputs).filter(([, number]) => number === null).map(([key]) => labels[key]);
  if (missing.length) return { status: "missing", missing };
  if (inputs.height <= 0 || inputs.width <= 0 || inputs.depth <= 0) return { status: "invalid-size" };
  if (inputs.angle <= 0 || inputs.angle > 90) return { status: "invalid-angle" };
  if (inputs.equivalentFriction < 0) return { status: "invalid-friction" };
  if (![0.1, 0.15, 0.25, 0.35].includes(inputs.equivalentFriction)) return { status: "invalid-friction-choice" };
  const fallHeight = inputs.elevation - inputs.roadHeight;
  if (fallHeight <= 0) return { status: "invalid-fall-height" };
  const radians = inputs.angle * Math.PI / 180;
  const tangent = Math.tan(radians);
  if (inputs.equivalentFriction >= tangent) return { status: "friction-stops-rock" };
  const calculationHeight = Math.min(fallHeight, 40);
  const rawCorrectionFactor = 1.1 * (1 - inputs.equivalentFriction / tangent);
  const correctionFactor = Math.min(1, rawCorrectionFactor);
  return {
    status: "ok",
    energy: correctionFactor * inputs.height * inputs.width * inputs.depth * 26 * calculationHeight,
    fallHeight,
    calculationHeight,
    heightCapped: fallHeight > 40,
    horizontalDistance: inputs.angle === 90 ? 0 : fallHeight / tangent,
    equivalentFriction: inputs.equivalentFriction,
    correctionFactor
  };
}

function calculateEstimatedEnergy(record) {
  const value = record.values || {};
  const dimensions = {
    height: energyOptionalNumber(value.height),
    width: energyOptionalNumber(value.width),
    depth: energyOptionalNumber(value.depth)
  };
  const labels = { height: "高さ", width: "幅", depth: "奥行" };
  const missing = Object.entries(dimensions).filter(([, number]) => number === null).map(([key]) => labels[key]);
  if (missing.length) return { status: "missing", missing };
  if (dimensions.height <= 0 || dimensions.width <= 0 || dimensions.depth <= 0) return { status: "invalid-size" };
  const correctionFactor = 1.1 * (1 - 0.35 / Math.tan(45 * Math.PI / 180));
  return {
    status: "ok",
    energy: correctionFactor * dimensions.height * dimensions.width * dimensions.depth * 26 * 40,
    correctionFactor
  };
}

function energyStatusText(result) {
  if (result.status === "missing") return `${result.missing.join("・")}が未入力です`;
  if (result.status === "invalid-size") return "落石寸法は0より大きい値を入力してください";
  if (result.status === "invalid-angle") return "角度は0より大きく90以下で入力してください";
  if (result.status === "invalid-friction") return "等価摩擦係数は0以上で入力してください";
  if (result.status === "invalid-friction-choice") return "等価摩擦係数を4つの選択肢から選んでください";
  if (result.status === "friction-stops-rock") return "等価摩擦係数が斜面勾配以上のため算出できません";
  if (result.status === "invalid-fall-height") return "標高が道路高以下です";
  return "";
}

function renderEnergy() {
  if (!elements.energyList || !activeSite) return;
  activeSite.energyDefaults = normalizeEnergyDefaults(activeSite.energyDefaults);
  const estimateMode = activeSite.energyDefaults.mode === "estimate";
  elements.energyPanel?.querySelectorAll("[data-energy-mode]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.energyMode === activeSite.energyDefaults.mode);
  });
  if (elements.energyDetailSettings) elements.energyDetailSettings.hidden = estimateMode;
  if (elements.energyEstimateNote) elements.energyEstimateNote.hidden = !estimateMode;
  if (elements.energyListTitle) elements.energyListTitle.textContent = estimateMode ? "落石番号ごとの概算結果" : "落石番号ごとの入力";
  elements.energyRoadHeight.value = activeSite.energyDefaults.roadHeight;
  elements.energyAngle.value = activeSite.energyDefaults.angle;
  elements.energyRoadHeight.closest(".energy-input-wrap")?.classList.toggle("active", energyInputMatches("defaults", "roadHeight", -1));
  elements.energyAngle.closest(".energy-input-wrap")?.classList.toggle("active", energyInputMatches("defaults", "angle", -1));
  elements.energyFrictionChoices?.querySelectorAll("[data-energy-friction]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.energyFriction === activeSite.energyDefaults.equivalentFriction);
  });
  elements.energyList.innerHTML = records.map((record, index) => {
    record.energy = normalizeRecordEnergy(record.energy);
    const result = estimateMode ? calculateEstimatedEnergy(record) : calculateEnergy(record);
    const expanded = expandedEnergyRecords.has(record.no);
    const ok = result.status === "ok";
    return `
      <article class="energy-record${ok ? "" : " warning"}${expanded ? " expanded" : ""}">
        <div class="energy-record-head">
          <strong>No.${record.no}</strong>
          <strong class="energy-result">${ok ? `⚡ ${result.energy.toFixed(1)} kJ` : "未算出"}</strong>
        </div>
        ${ok ? estimateMode
          ? `<p class="energy-metrics">概算 / 落差 40m / 斜面勾配 45° / μ 0.35 / 補正 ${result.correctionFactor.toFixed(3)}</p>`
          : `<p class="energy-metrics">実落差 ${result.fallHeight.toFixed(2)}m${result.heightCapped ? ` / 計算落差 ${result.calculationHeight.toFixed(2)}m（上限40m）` : ""} / 水平距離 ${result.horizontalDistance.toFixed(2)}m / μ ${result.equivalentFriction.toFixed(2)} / 補正 ${result.correctionFactor.toFixed(3)}</p>` : ""}
        ${estimateMode ? "" : `
        <label class="energy-field">
          <span>標高</span>
          <span class="energy-input-wrap${energyInputMatches("record", "elevation", index) ? " active" : ""}"><input type="text" inputmode="none" readonly autocomplete="off" data-energy-scope="record" data-energy-field="elevation" data-energy-index="${index}" value="${escapeHtml(record.energy.elevation)}"><small>m</small></span>
        </label>
        <button class="energy-toggle" type="button" data-energy-toggle="${record.no}">道路高・角度を個別設定する ${expanded ? "▴" : "▾"}</button>
        <div class="energy-overrides"${expanded ? "" : " hidden"}>
          <label class="energy-field">
            <span>道路高（個別）</span>
            <span class="energy-input-wrap${energyInputMatches("record", "roadHeightOverride", index) ? " active" : ""}"><input type="text" inputmode="none" readonly autocomplete="off" data-energy-scope="record" data-energy-field="roadHeightOverride" data-energy-index="${index}" value="${escapeHtml(record.energy.roadHeightOverride)}"><small>m</small></span>
          </label>
          <label class="energy-field">
            <span>角度（個別・水平面から）</span>
            <span class="energy-input-wrap${energyInputMatches("record", "angleOverride", index) ? " active" : ""}"><input type="text" inputmode="none" readonly autocomplete="off" data-energy-scope="record" data-energy-field="angleOverride" data-energy-index="${index}" value="${escapeHtml(record.energy.angleOverride)}"><small>°</small></span>
          </label>
        </div>
        `}
        ${ok ? "" : `<p class="energy-warning">${energyStatusText(result)}</p>`}
      </article>
    `;
  }).join("");
}

function energyInputMatches(scope, field, index) {
  return activeEnergyInput.scope === scope &&
    activeEnergyInput.field === field &&
    activeEnergyInput.index === index;
}

function sanitizeEnergyInput(value, decimals) {
  const text = String(value || "").replace(/[^\d.]/g, "");
  const [whole = "", ...rest] = text.split(".");
  const fraction = rest.join("").slice(0, decimals);
  return `${whole.slice(0, 6)}${rest.length ? `.${fraction}` : ""}`;
}

function saveEnergyDefaults() {
  if (!activeSite) return;
  const previous = normalizeEnergyDefaults(activeSite.energyDefaults);
  activeSite.energyDefaults = {
    roadHeight: sanitizeEnergyInput(elements.energyRoadHeight.value, 2),
    angle: sanitizeEnergyInput(elements.energyAngle.value, 1),
    equivalentFriction: normalizeEnergyDefaults(activeSite.energyDefaults).equivalentFriction,
    mode: normalizeEnergyDefaults(activeSite.energyDefaults).mode
  };
  if (!saveSiteData(activeSite)) activeSite.energyDefaults = previous;
  renderEnergy();
}

function saveRecordEnergyInput(input) {
  const record = records[Number(input.dataset.energyIndex)];
  if (!record) return;
  const previous = normalizeRecordEnergy(record.energy);
  const field = input.dataset.energyField;
  record.energy = normalizeRecordEnergy(record.energy);
  record.energy[field] = sanitizeEnergyInput(input.value, field.includes("angle") ? 1 : 2);
  if (!saveRecords()) record.energy = previous;
  renderEnergy();
}

function energyInputTargets() {
  const targets = [
    { scope: "defaults", field: "roadHeight", index: -1 },
    { scope: "defaults", field: "angle", index: -1 }
  ];
  records.forEach((record, index) => {
    targets.push({ scope: "record", field: "elevation", index });
    if (expandedEnergyRecords.has(record.no)) {
      targets.push({ scope: "record", field: "roadHeightOverride", index });
      targets.push({ scope: "record", field: "angleOverride", index });
    }
  });
  return targets;
}

function currentEnergyValue() {
  if (activeEnergyInput.scope === "defaults") {
    return normalizeEnergyDefaults(activeSite?.energyDefaults)[activeEnergyInput.field] || "";
  }
  const record = records[activeEnergyInput.index];
  return normalizeRecordEnergy(record?.energy)[activeEnergyInput.field] || "";
}

function setEnergyValue(value) {
  if (!activeSite) return;
  const decimals = activeEnergyInput.field.includes("angle") ? 1 : 2;
  const normalized = sanitizeEnergyInput(value, decimals);
  if (activeEnergyInput.scope === "defaults") {
    const previous = normalizeEnergyDefaults(activeSite.energyDefaults);
    activeSite.energyDefaults = normalizeEnergyDefaults(activeSite.energyDefaults);
    activeSite.energyDefaults[activeEnergyInput.field] = normalized;
    if (!saveSiteData(activeSite)) activeSite.energyDefaults = previous;
  } else {
    const record = records[activeEnergyInput.index];
    if (!record) return;
    const previous = normalizeRecordEnergy(record.energy);
    record.energy = normalizeRecordEnergy(record.energy);
    record.energy[activeEnergyInput.field] = normalized;
    if (!saveRecords()) record.energy = previous;
  }
  renderEnergy();
}

function appendEnergyKey(key) {
  const value = currentEnergyValue();
  if (key === ".") {
    if (!value.includes(".")) setEnergyValue(`${value || "0"}.`);
    return;
  }
  if (!/^\d$/.test(key)) return;
  const decimals = activeEnergyInput.field.includes("angle") ? 1 : 2;
  const [whole, fraction = ""] = value.split(".");
  if (value.includes(".")) {
    if (fraction.length < decimals) setEnergyValue(`${whole}.${fraction}${key}`);
    return;
  }
  if (whole.length < 6) setEnergyValue(whole === "0" ? key : `${whole}${key}`);
}

function backspaceEnergyValue() {
  setEnergyValue(currentEnergyValue().slice(0, -1));
}

function moveEnergyInput(delta) {
  const targets = energyInputTargets();
  let index = targets.findIndex((target) => energyInputMatches(target.scope, target.field, target.index));
  if (index < 0) index = 0;
  activeEnergyInput = targets[Math.max(0, Math.min(targets.length - 1, index + delta))];
  renderEnergy();
  requestAnimationFrame(() => {
    const selector = activeEnergyInput.scope === "defaults"
      ? `[data-energy-scope="defaults"][data-energy-field="${activeEnergyInput.field}"]`
      : `[data-energy-scope="record"][data-energy-field="${activeEnergyInput.field}"][data-energy-index="${activeEnergyInput.index}"]`;
    elements.energyPanel?.querySelector(selector)?.scrollIntoView({ block: "center", behavior: "smooth" });
  });
}

function renderAppView() {
  elements.appViews.forEach((view) => {
    view.hidden = view.dataset.appView !== activeAppView;
  });
  elements.appNavButtons.forEach((button) => {
    button.classList.toggle("selected", button.dataset.appNav === activeAppView);
  });
  const showKeypad = (activeAppView === "energy" && normalizeEnergyDefaults(activeSite?.energyDefaults).mode === "detail") ||
    (activeAppView === "input" && isNumericField(currentField()));
  document.body.classList.toggle("keypad-hidden", !showKeypad);
  document.body.classList.toggle("home-mode", activeAppView === "home");
  document.body.classList.toggle("utility-mode", ["output", "energy", "settings"].includes(activeAppView));
  document.body.classList.toggle("record-create-mode", ["input", "photo"].includes(activeAppView));
  if (elements.homeButton) {
    elements.homeButton.textContent = ["input", "photo"].includes(activeAppView) ? "閉じる" : "ホーム";
  }
  syncHardwareKeyMode();
}

function localDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function photoDateKey(photo) {
  return localDateKey(photo?.takenAt || photo?.createdAt || photo?.updatedAt || "");
}

function allPhotos() {
  return [
    ...records.flatMap((record) => record.photos || []),
    ...situationPhotos
  ];
}

function renderExportDate() {
  if (!elements.exportPhotoDate) return;
  const previous = elements.exportPhotoDate.value;
  const dates = [...new Set(allPhotos().map(photoDateKey).filter(Boolean))]
    .sort((a, b) => b.localeCompare(a));
  elements.exportPhotoDate.innerHTML = [
    '<option value="all">全期間</option>',
    ...dates.map((date) => `<option value="${date}">${date.replaceAll("-", "/")}</option>`)
  ].join("");
  elements.exportPhotoDate.value = dates.includes(previous) || previous === "all" ? previous : "all";
  updateExportDateCount();
}

function updateExportDateCount() {
  if (!elements.exportPhotoDateCount) return;
  const selectedDate = elements.exportPhotoDate?.value || "all";
  const photos = allPhotos();
  const count = selectedDate === "all"
    ? photos.length
    : photos.filter((photo) => photoDateKey(photo) === selectedDate).length;
  elements.exportPhotoDateCount.textContent = `対象写真 ${count}枚`;
}

function renderMapReferenceOutput() {
  if (!elements.mapReferenceStatus) return;
  const referencedPages = referencedMapPages();
  const pageCount = activeSite?.map ? syncSiteMapPages(activeSite).length : 0;
  const reference = activeSite?.map?.reference || referencedPages[0]?.reference;
  const plotted = records.filter((record) => record.mapPoint).length;
  const situationPlotted = situationPhotos.filter((photo) => photo.mapPoint).length;
  elements.mapReferenceStatus.textContent = reference
    ? `${reference.type === "legacy-cross" ? "旧十字基準" : "10m水平線設定済み"}${pageCount > 1 ? `（${referencedPages.length}/${pageCount}枚）` : ""} / プロット ${plotted}件`
    : activeSite?.map
      ? "未設定（10m水平線の左端と右端を指定してください）"
      : "先に図面を読み込んでください";
  elements.setMapReference.disabled = !activeSite?.map;
  elements.exportMapReferenceCsv.disabled = !reference || !plotted;
  elements.exportSituationMapReferenceCsv.disabled = !reference || !situationPlotted;
  elements.exportMapImageMain.disabled = !activeSite?.map;
  elements.exportMapPdfMain.disabled = !activeSite?.map;
}

function renderSite() {
  elements.siteName.textContent = activeSite?.name || "未設定";
  elements.siteList.innerHTML = sites
    .map((site) => {
      const active = site.id === activeSiteId ? " / 選択中" : "";
      const count = site.records?.length || 0;
      return `
        <button class="site-option" type="button" data-site-id="${site.id}">
          <strong>${escapeHtml(site.name)}</strong>
          <span>${count}件${active}</span>
        </button>
      `;
    })
    .join("");
  elements.closeSiteModal.hidden = !activeSite;
  elements.siteDangerZone.hidden = !activeSite;
  elements.clearCurrentSite.disabled = !activeSite;
  elements.deleteCurrentSite.disabled = !activeSite;
}

function renderRecords() {
  elements.activeRecordText.textContent = `現在入力中: No.${currentRecord().no}`;
  // 記帳画面では入力の状況、写真画面では従来どおり撮影の状況を番号ごとに出す
  const showInputStatus = activeAppView === "input";
  renderRecordInputStatus(showInputStatus);
  elements.prevRecord.disabled = activeRecordIndex <= 0;
  elements.nextRecord.disabled = activeRecordIndex >= records.length - 1;
  elements.recordStrip.innerHTML = records
    .map((record, index) => {
      const active = index === activeRecordIndex ? " active" : "";
      if (showInputStatus) {
        const missing = missingInputFields(record).length;
        const started = Object.values(record.values || {}).some((value) => String(value || "").trim());
        const [state, text] = !missing ? ["input-done", "入力完了"] : started ? ["input-part", `あと${missing}項目`] : ["", "未入力"];
        return `<button class="record-pill input-pill ${state}${active}" type="button" data-record-index="${index}"><span>${missing ? "" : "✓ "}No.${record.no}</span><small>${text}</small></button>`;
      }
      return `<button class="record-pill${active}" type="button" data-record-index="${index}">No.${record.no} 写真 ${photoStatusSymbols(record)}</button>`;
    })
    .join("");
}

function renderRecordInputStatus(visible) {
  if (!elements.recordInputStatus) return;
  const record = currentRecord();
  const missing = missingInputFields(record);
  elements.recordInputStatus.hidden = !visible;
  elements.activeRecordLabel.classList.toggle("input-done", visible && !missing.length);
  if (missing.length) {
    elements.recordInputStatus.textContent = `あと${missing.length}項目：${missing.map((field) => field.label).join("・")}`;
    return;
  }
  // 必須ではない項目も、空欄なら入れ忘れに気づけるよう知らせる
  const blanks = [
    !record.values.commentA && !record.values.commentB ? "コメント" : "",
    !record.values.workType ? "予防工" : ""
  ].filter(Boolean);
  elements.recordInputStatus.textContent = blanks.length ? `✓ 完了（${blanks.join("・")}は未入力）` : "✓ 入力完了";
}

function renderFocus() {
  const field = currentField();
  const visible = visibleFields();
  const value = currentValue();
  const showKeypad = (activeAppView === "energy" && normalizeEnergyDefaults(activeSite?.energyDefaults).mode === "detail") ||
    (activeAppView === "input" && isNumericField(field));
  document.body.classList.toggle("keypad-hidden", !showKeypad);
  elements.fieldLabel.textContent = field.label;
  // 横を入力するときに、先に入れた縦の長さを見えるようにする。
  if (field.id === "workRangeB") {
    const vertical = currentRecord().values.workRangeA;
    const hint = document.createElement("span");
    hint.className = "field-label-hint";
    hint.textContent = vertical ? `縦は ${vertical}m` : "縦は未入力";
    elements.fieldLabel.append(hint);
  }
  elements.stepCount.textContent = `${currentVisibleIndex() + 1} / ${visible.length}`;
  elements.valueText.textContent = displayValue(field, value, true);
  elements.valueText.classList.toggle("empty", !value);
  elements.valueText.classList.toggle("long-value", field.type === "comment");
  elements.valueUnit.textContent = value && field.unit ? field.unit : "";
  elements.undoValue.disabled = !lastValueState || lastValueState.siteId !== activeSiteId;
  elements.quickRow.className = "quick-row";
  elements.quickRow.innerHTML = "";
  renderKeypadEnergyPreview(field);

  if (field.type === "choice") renderChoiceButtons(field, value);
  if (field.type === "comment") renderCommentButtons(field, value);
  if (field.quickValues) renderQuickValues(field, value);
}

function renderKeypadEnergyPreview(field) {
  if (!elements.keypadEnergyPreview) return;
  // 記帳中は数字キーパッドを出す項目すべて(寸法・石個数・勾配)で、キーパッド左に表示する。
  const showPreview = activeAppView === "input";
  elements.keypadEnergyPreview.hidden = !showPreview;
  if (!showPreview) return;

  const result = calculateEstimatedEnergy(currentRecord());
  if (result.status === "ok") {
    const values = currentRecord().values || {};
    elements.keypadEnergyValue.textContent = `⚡ ${result.energy.toFixed(1)} kJ`;
    elements.keypadEnergyNote.textContent = `${values.height}×${values.width}×${values.depth} m`;
    return;
  }

  elements.keypadEnergyValue.textContent = "未算出";
  elements.keypadEnergyNote.textContent = result.status === "missing"
    ? `${result.missing.join("・")}を入力`
    : "寸法は0より大きく入力";
}

function photoStatusSymbols(record) {
  const photos = record.photos || [];
  return requiredRockPhotoKinds.map((kind) => {
    if (kind === "full" && !photos.some((photo) => photo.kind === "full") && photos.some((photo) => photo.kind === "full_composite_source")) return "△";
    return photos.some((photo) => photo.kind === kind) ? "○" : "×";
  }).join("");
}

function missingPhotoLabels(record = currentRecord()) {
  const photos = record.photos || [];
  return requiredRockPhotoKinds
    .filter((kind) => !photos.some((photo) => photo.kind === kind))
    .map(photoKindLabel);
}

function renderChoiceButtons(field, value) {
  elements.quickRow.innerHTML = field.choices
    .map((choice) => {
      const option = typeof choice === "string" ? { value: choice, label: choice } : choice;
      const selected = option.value === value ? " selected" : "";
      return `<button class="${selected}" type="button" data-choice="${option.value}">${option.label}</button>`;
    })
    .join("");
}

// コメント: 浮石・転石それぞれの一覧から最大2つ。押すたびに選択/解除し、「次へ」で次の項目へ進む。
function renderCommentButtons(field) {
  const choices = commentChoicesForField(field);
  const selectedCodes = selectedCommentCodes();
  elements.quickRow.classList.add("comment-options");
  const head = `
    <div class="comment-head">
      <span class="comment-guide">最大2つ・できるだけ1つは選択(${selectedCodes.length}/${maxCommentSelections})<br><small>選ばない場合はSIでコメントを入力</small></span>
      <button class="comment-next" type="button" data-comment-next="1">次へ</button>
    </div>
  `;
  elements.quickRow.innerHTML = head + choices
    .map(([code, title, detail]) => {
      const order = selectedCodes.indexOf(code);
      const selected = order >= 0 ? " selected" : "";
      const full = order < 0 && selectedCodes.length >= maxCommentSelections ? " full" : "";
      const badge = order >= 0 ? `<span class="comment-order">${order + 1}つ目</span>` : "";
      return `
        <button class="comment-choice${selected}${full}" type="button" data-comment-toggle="${code}" aria-pressed="${order >= 0}">
          <span class="comment-code">${code}</span>
          <span class="comment-text"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small></span>
          ${badge}
        </button>
      `;
    })
    .join("");
}

function renderQuickValues(field, value) {
  elements.quickRow.innerHTML = field.quickValues
    .map((choice) => {
      const normalized = Number(choice).toFixed(1);
      const selected = normalized === value ? " selected" : "";
      return `<button class="${selected}" type="button" data-quick-value="${normalized}">${normalized}</button>`;
    })
    .join("");
}

function renderFieldList() {
  elements.fieldList.innerHTML = visibleFields()
    .map((field, index) => {
      const value = currentRecord().values[field.id] || "";
      const active = field.id === currentField().id ? " active" : "";
      return `
        <button class="field-row${active}" type="button" data-field-id="${field.id}">
          <span class="field-number">${String(index + 1).padStart(2, "0")}</span>
          <span class="field-name">${field.label}</span>
          <span class="field-value">${displayValue(field, value, false)}</span>
        </button>
      `;
    })
    .join("");
}

function renderSummary() {
  const values = currentRecord().values;
  const visible = visibleFields();
  const filled = visible.filter((field) => values[field.id]).length;
  elements.summaryCount.textContent = `${filled} / ${visible.length}`;
}

function renderPhoto() {
  const recordPhotos = currentRecord().photos || [];
  const rockTotal = records.reduce((sum, record) => sum + (record.photos?.length || 0), 0);
  const total = rockTotal + situationPhotos.length;
  const missing = requiredRockPhotoKinds.filter((kind) => !recordPhotos.some((photo) => photo.kind === kind));
  const hardwarePhotoGuide = missing.length ? `${photoKindLabel(missing[0])}を撮影` : "必須写真完了";
  elements.photoMeta.textContent = `このNo: ${recordPhotos.length}枚 / 未撮影: ${missing.length ? missing.map(photoKindLabel).join("・") : "なし"} / 状況: ${situationPhotos.length}枚 / 全体: ${total}枚 / 音量＋: ${hardwarePhotoGuide}`;
  elements.photoStatusGrid.innerHTML = requiredRockPhotoKinds
    .map((kind) => {
      const photos = recordPhotos.filter((photo) => photo.kind === kind);
      const done = photos.length > 0;
      const statusText = done ? `撮影済 ${photos.length}枚` : "未撮影";
      return `
        <button class="photo-status ${done ? "done" : (kind === "full_composite_source" ? "optional" : "missing")}" type="button" data-photo-status-kind="${kind}">
          <span>基本撮影</span>
          <strong>${photoKindLabel(kind)}</strong>
          <small>${statusText}</small>
        </button>
      `;
    })
    .join("");
  const compositeCount = recordPhotos.filter((photo) => photo.kind === "full_composite_source").length;
  const nextSituation = nextSituationLetter();
  elements.fullPhotoMultipleStatus.textContent = recordPhotos.some((photo) => photo.kind === "full")
    ? `合成用 ${compositeCount}枚`
    : "代表から開始";
  elements.compositePhotoStatus.textContent = compositeCount ? `${compositeCount}枚・追加可` : "未撮影";
  elements.situationPhotoStatus.textContent = `次: ${nextSituation}`;
  elements.situationPhotoMultipleStatus.textContent = `次: ${nextSituation}-1`;
  elements.photoFolderNote.textContent = `保存先: ${photoZipRootName()}/落石写真/${currentRecord().no}/（合成用は 合成用/） / ${photoStandardProfile.targetNote}`;
  elements.toggleRockList.textContent = photoListMode === "rock" ? "落石閉じる" : "落石一覧";
  elements.toggleSituationList.textContent = photoListMode === "situation" ? "状況閉じる" : "状況一覧";
  elements.photoList.hidden = !photoListMode;
  elements.photoCapturePad?.classList.toggle("collapsed", photoPadCollapsed);
  if (elements.photoPadToggle) {
    elements.photoPadToggle.textContent = photoPadCollapsed ? "パッドを開く" : "たたむ";
    elements.photoPadToggle.setAttribute("aria-expanded", String(!photoPadCollapsed));
  }
  if (photoListMode === "rock") {
    elements.photoList.innerHTML =
      recordPhotos.map((photo, index) => photoListItem(photo, index, "rock")).join("") ||
      `<p class="empty-photo">このNoの写真は未撮影</p>`;
    return;
  }
  if (photoListMode === "situation") {
    elements.photoList.innerHTML =
      situationPhotos.map((photo, index) => photoListItem(photo, index, "situation")).join("") ||
      `<p class="empty-photo">状況写真は未撮影</p>`;
    return;
  }
  elements.photoList.innerHTML = "";
}

async function renderMap() {
  if (elements.mapModal.hidden) return;
  const map = activeSite?.map;
  elements.mapEmptyState.hidden = Boolean(map);
  normalizeActiveSituationIndex();
  renderMapModeControls();
  const rockPlaced = records.filter((record) => record.mapPoint).length;
  const situationPlaced = situationPhotos.filter((photo) => photo.mapPoint).length;
  const targetText = mapPlotMode === "rock"
    ? `落石番号: ${currentRecord().no}`
    : `状況写真: ${situationLabel(currentSituationPhoto(), activeSituationIndex)}`;
  const helperText = mapHelperStatus();
  const modeLabel = mapToolMode === "plot" ? "プロット" : mapToolMode === "edit" ? "編集" : "表示";
  const mapTargetTitle = mapPlotMode === "situation"
    ? currentSituationPhoto() ? `状況${currentSituationPhoto().letter}` : "状況写真なし"
    : `No.${currentRecord().no}`;
  elements.mapTitle.textContent = !map
    ? "図面未選択"
    : mapReferenceSetupStep
      ? `10m基準線 / ${mapReferenceSetupStep === "lineStart" ? "左端" : "右端"}`
      : `${mapTargetTitle} / ${modeLabel}`;
  elements.mapStatus.textContent = map
    ? `${targetText} / 落石 ${rockPlaced}件 / 状況 ${situationPlaced}件 / ${helperText} / ${mapPageLabel(map, activeSite.mapIndex || 0)}`
    : "図面を選択してください。";
  elements.clearMapPoint.disabled = !currentMapTarget()?.mapPoint;
  elements.exportMap.disabled = !map;
  renderMapPageSelect();
  elements.mapPanel.classList.toggle("collapsed", mapPanelCollapsed);
  elements.mapControlsToggle.textContent = mapPanelCollapsed ? "操作" : "隠す";
  elements.mapModal.classList.toggle("map-editing", mapToolMode === "edit");
  elements.mapModal.classList.toggle("map-viewport-locked", mapViewportLocked);
  await drawMapCanvas();
}

function renderMapModeControls() {
  const isReferenceSetup = Boolean(mapReferenceSetupStep);
  const modeSwitch = document.querySelector(".map-mode-switch");
  const hasMap = Boolean(activeSite?.map);
  if (modeSwitch) modeSwitch.hidden = isReferenceSetup || !hasMap;
  if (elements.mapWorkflowBar) elements.mapWorkflowBar.hidden = isReferenceSetup || !hasMap;
  if (elements.mapModeHint) elements.mapModeHint.hidden = !hasMap;
  if (elements.mapRecordPicker) {
    elements.mapRecordPicker.hidden = isReferenceSetup || !hasMap || mapViewportLocked;
  }
  if (isReferenceSetup) {
    setMapActionTarget(elements.mapConfirmPoint, null);
    setMapActionTarget(elements.mapWorkflowPrimary, null);
    elements.mapCrosshair.hidden = false;
    elements.mapConfirmPoint.hidden = false;
    elements.mapConfirmPoint.disabled = !activeSite?.map;
    elements.mapConfirmPoint.textContent = mapReferenceSetupStep === "lineStart"
      ? "10m線の左端を設定"
      : "10m線の右端を設定";
    if (elements.mapModeHint) {
      elements.mapModeHint.textContent = mapReferenceSetupStep === "lineStart"
        ? "基準となる10m水平線の左端を中央照準へ合わせます"
        : "同じ10m水平線の右端を中央照準へ合わせます";
    }
    updateMapCrosshairPosition();
    return;
  }
  const isPlot = mapToolMode === "plot";
  const isEdit = mapToolMode === "edit";
  const actionTargetRef = currentMapTargetRef();
  setMapActionTarget(elements.mapConfirmPoint, actionTargetRef);
  setMapActionTarget(elements.mapWorkflowPrimary, actionTargetRef);
  elements.mapModeView?.classList.toggle("selected", mapToolMode === "view");
  elements.mapModePlot?.classList.toggle("selected", isPlot);
  elements.mapModeEdit?.classList.toggle("selected", isEdit);
  if (elements.mapModeHint) {
    const showLockNotice = mapViewportLocked && Boolean(mapLockNoticeLabel);
    elements.mapModeHint.classList.toggle("notice", showLockNotice);
    // 操作バーは文字の折り返しで高さが変わるため、案内は実際の上端のすぐ上に出す。
    const barTop = showLockNotice ? elements.mapWorkflowBar?.getBoundingClientRect().top : 0;
    elements.mapModeHint.style.bottom = barTop ? `${Math.round(window.innerHeight - barTop + 8)}px` : "";
    elements.mapModeHint.textContent = showLockNotice
      ? `固定中のため${mapLockNoticeLabel}を選べません。「🔒 固定中」を押して「🔓 移動可」にしてから、もう一度タップしてください`
      : mapViewportLocked
      ? "固定中 / 音量＋で移動可・編集バー表示"
      : mapToolMode === "view"
        ? "移動可・編集バー表示中 / 音量－で固定"
        : isPlot
          ? "中央の照準へ合わせて配置します"
          : "選択中の番号を固定したまま位置を修正できます";
  }
  if (elements.mapConfirmPoint) {
    const target = currentMapTarget();
    const hasPoint = Boolean(target?.mapPoint);
    const targetLabel = mapPlotMode === "situation"
      ? target ? `状況${target.letter || situationLetterFromIndex(activeSituationIndex)}` : "状況写真なし"
      : `No.${currentRecord().no}`;
    elements.mapConfirmPoint.hidden = !isPlot && !isEdit;
    elements.mapConfirmPoint.disabled = !activeSite?.map || !target || (isPlot ? hasPoint : !hasPoint);
    elements.mapConfirmPoint.textContent = isPlot
      ? hasPoint ? `${targetLabel}は配置済み` : `ここに${targetLabel}を配置`
      : `${targetLabel}の位置を確定`;
  }
  elements.mapEditToggle.classList.toggle("selected", mapToolMode === "edit");
  elements.mapEditToggle.textContent = mapToolMode === "edit" ? "編集ON" : "編集OFF";
  elements.mapPlacePoint.classList.toggle("selected", mapToolMode === "edit");
  elements.mapPlacePoint.disabled = mapToolMode !== "edit";
  elements.mapPlacePoint.textContent = currentMapTarget()?.mapPoint ? "十字へ移動" : "十字に配置";
  elements.mapScaleTool.classList.toggle("selected", mapToolMode === "scale");
  elements.mapMeasureTool.classList.toggle("selected", mapToolMode === "measure");
  elements.mapRockMode.classList.toggle("selected", mapPlotMode === "rock");
  elements.mapSituationMode.classList.toggle("selected", mapPlotMode === "situation");
  elements.mapRockRow.hidden = mapPlotMode !== "rock";
  elements.mapSituationRow.hidden = mapPlotMode !== "situation";
  elements.mapCrosshair.hidden = !isPlot && !isEdit;
  updateMapCrosshairPosition();
  elements.mapRecordSelect.innerHTML = records
    .map((record) => `<option value="${record.no}">${record.no}${record.mapPoint ? " *" : ""}</option>`)
    .join("");
  elements.mapRecordSelect.value = String(currentRecord().no);
  elements.mapPrevRecord.disabled = activeRecordIndex <= 0;
  elements.mapNextRecord.disabled = activeRecordIndex >= records.length - 1;
  elements.mapSituationSelect.innerHTML = situationPhotos
    .map((photo, index) => `<option value="${index}">${escapeHtml(situationLabel(photo, index))}</option>`)
    .join("");
  if (situationPhotos.length) elements.mapSituationSelect.value = String(activeSituationIndex);
  renderMapWorkflow();
}

function renderMapWorkflow() {
  if (!elements.mapWorkflowBar) return;
  const target = currentMapTarget();
  const hasPoint = Boolean(target?.mapPoint);
  const targets = mapPlotMode === "situation" ? situationPhotos : records;
  const placed = targets.filter((item) => item.mapPoint).length;
  const targetLabel = mapPlotMode === "situation"
    ? target ? `状況${target.letter || situationLetterFromIndex(activeSituationIndex)}` : "状況写真なし"
    : `No.${currentRecord().no}`;
  const pointStatus = hasPoint && mapToolMode === "edit" ? "位置修正中" : hasPoint ? "配置済み" : "未配置";
  const viewportStatus = mapViewportLocked ? "🔒 図面固定" : "🔓 図面移動可";
  elements.mapWorkflowTarget.textContent = `${targetLabel}　${pointStatus} / ${viewportStatus}`;
  elements.mapWorkflowProgress.textContent = `配置 ${placed} / ${targets.length}`;
  elements.mapNextUnplaced.disabled = !targets.some((item) => !item.mapPoint);
  elements.mapWorkflowUndo.hidden = !lastMapWorkflowAction;
  elements.mapWorkflowPrimary.hidden = false;
  elements.mapWorkflowPrimary.textContent = mapToolMode === "edit"
    ? "この位置で更新"
    : hasPoint ? "位置を修正" : "この位置に配置";
  elements.mapWorkflowPrimary.disabled = !activeSite?.map || !target;
  elements.mapViewportLock.textContent = mapViewportLocked ? "🔒 固定中" : "🔓 移動可";
  elements.mapViewportLock.classList.toggle("locked", mapViewportLocked);
  elements.mapViewportLock.setAttribute("aria-pressed", String(mapViewportLocked));
}

function setMapViewportLocked(locked) {
  mapViewportLocked = Boolean(locked);
  if (mapViewportLocked) resetMapTouchState();
  renderMap();
}

function toggleMapViewportLock() {
  setMapViewportLocked(!mapViewportLocked);
}

function selectNextUnplacedMapTarget() {
  const targets = mapPlotMode === "situation" ? situationPhotos : records;
  if (!targets.length) return;
  const currentIndex = mapPlotMode === "situation" ? activeSituationIndex : activeRecordIndex;
  let nextIndex = targets.findIndex((target, index) => index > currentIndex && !target.mapPoint);
  if (nextIndex < 0) nextIndex = targets.findIndex((target) => !target.mapPoint);
  if (nextIndex < 0) return;
  if (mapPlotMode === "situation") activeSituationIndex = nextIndex;
  else {
    activeRecordIndex = nextIndex;
    activeFieldIndex = 0;
  }
  mapToolMode = "plot";
  mapViewportLocked = false;
  saveUiState();
  renderMap();
}

function runMapWorkflowPrimary(event) {
  const ref = mapActionTarget(event?.currentTarget);
  const resolved = activateMapTargetRef(ref);
  if (!resolved) {
    window.alert("操作対象の番号が見つかりません。番号を選び直してください。");
    renderMap();
    return;
  }
  if (resolved.target.mapPoint && mapToolMode !== "edit") {
    setMapToolMode("edit");
    return;
  }
  if (!resolved.target.mapPoint && mapToolMode !== "plot") mapToolMode = "plot";
  confirmMapPointAction(null, ref);
}

function undoLastMapWorkflowAction() {
  if (!lastMapWorkflowAction) return;
  const action = lastMapWorkflowAction;
  const ref = action.targetRef || {
    plotMode: action.plotMode,
    key: action.plotMode === "situation"
      ? String(situationPhotos[action.index]?.letter || situationLetterFromIndex(action.index))
      : String(records[action.index]?.no)
  };
  const resolved = activateMapTargetRef(ref);
  if (!resolved) return;
  resolved.target.mapPoint = action.previousPoint;
  mapToolMode = action.previousPoint ? "view" : "plot";
  mapViewportLocked = Boolean(action.previousPoint);
  lastMapWorkflowAction = null;
  saveMapTargetRef(ref);
  saveUiState();
  renderMap();
}

function mapHelperStatus() {
  if (!activeSite?.map) return "";
  if (mapViewportLocked) return "固定中: 図面・プロット・対象番号は変更されません";
  if (mapToolMode === "plot") return "プロット: 図面を照準へ合わせて確定";
  if (mapToolMode === "edit") return "編集: 選択中の番号を固定して位置修正";
  if (mapToolMode === "scale") return scaleDraftPoint ? "10m基準: 終点をタップ" : "10m基準: 始点をタップ";
  if (mapToolMode === "measure") {
    if (measureDraftPoint) return "距離確認: 終点をタップ";
    const distance = mapDistanceMeters(activeSite.map.measure);
    return distance ? `距離確認: 約${distance.toFixed(1)}m` : "距離確認: 始点をタップ";
  }
  const scaleDistance = mapPointPixelDistance(activeSite.map.scale);
  return scaleDistance ? "移動可: 1本指で移動 / 2本指で拡大縮小 / 10m基準: 登録済" : "移動可: 1本指で移動 / 2本指で拡大縮小 / 10m基準: 未設定";
}

async function drawMapCanvas() {
  const canvas = elements.mapCanvas;
  const context = canvas.getContext("2d");
  const wrap = elements.mapStageWrap;
  const map = activeSite?.map;
  const width = Math.max(1, wrap.clientWidth || 320);
  const height = Math.max(1, wrap.clientHeight || 220);
  const pixelRatio = window.devicePixelRatio || 1;

  if (!map) {
    renderMapRuler(0, 0);
    updateMapPanBounds(false);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#f7faf8";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#65726c";
    context.font = "800 18px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("図面を選択してください", width / 2, height / 2);
    return;
  }

  const image = await mapImage();
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight) * mapZoom;
  const displayWidth = Math.max(1, Math.round(image.naturalWidth * scale));
  const displayHeight = Math.max(1, Math.round(image.naturalHeight * scale));
  const renderPixelRatio = cappedMapPixelRatio(displayWidth, displayHeight, pixelRatio);
  canvas.style.width = `${displayWidth}px`;
  canvas.style.height = `${displayHeight}px`;
  updateMapPanBounds(true);
  canvas.width = Math.round(displayWidth * renderPixelRatio);
  canvas.height = Math.round(displayHeight * renderPixelRatio);
  context.setTransform(renderPixelRatio, 0, 0, renderPixelRatio, 0, 0);
  context.clearRect(0, 0, displayWidth, displayHeight);
  context.drawImage(image, 0, 0, displayWidth, displayHeight);
  drawMapHelpers(context, displayWidth, displayHeight);
  drawMapPoints(context, displayWidth, displayHeight, renderPixelRatio);
  renderMapRuler(displayWidth, displayHeight);
  if (mapPanNeedsCenter) {
    mapPanNeedsCenter = false;
    requestAnimationFrame(centerMapInViewport);
  }
}

// 10m基準線から計算した定規を、図面画面の左下(横)と右側(縦)に常に表示する。
// 設定で「方眼+定規」を選ぶと、定規の目盛りにそろえたうすい方眼も重ねる。
// 定規と方眼は画面に固定(透明な方眼紙を図面に重ねるイメージ)。拡大・縮小で目盛りの間隔が変わる。
// 画面に出すだけで、出力するプロット図には入れない。
const mapRulerThickness = 24;

// 図面の下にある操作バー・案内文・画面切替の中で、いちばん上にあるものの上端。
// 操作バーは文字の折り返しで高さが端末ごとに変わる(iPhoneの縦画面で2行になる)ので、固定値ではなく実際に測る。
function mapRulerAreaBottom(height) {
  const selectors = ["#map-workflow-bar", "#map-mode-hint", ".map-field-nav"];
  let bottom = height;
  selectors.forEach((selector) => {
    const element = elements.mapModal.querySelector(selector);
    if (!element || element.hidden) return;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height || getComputedStyle(element).display === "none") return;
    bottom = Math.min(bottom, rect.top);
  });
  return Math.round(bottom - 6);
}

// 文字を白いふちどり付きで書く(半透明の地でも図面の線に埋もれない)。
function drawRulerText(context, text, x, y) {
  context.save();
  context.lineJoin = "round";
  context.lineWidth = 3;
  context.strokeStyle = "rgba(255, 255, 255, 0.95)";
  context.strokeText(text, x, y);
  context.fillStyle = "#7d2a24";
  context.fillText(text, x, y);
  context.restore();
}

function mapRulerTicks(pixelsPerMeter) {
  const steps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  const major = steps.find((step) => step * pixelsPerMeter >= 60) || steps[steps.length - 1];
  const minor = [major / 10, major / 5, major / 2].find((step) => step * pixelsPerMeter >= 5) || major;
  return { major, minor };
}

function formatRulerMeters(value) {
  return `${Number(value.toFixed(2))}m`;
}

function renderMapRuler(displayWidth, displayHeight) {
  const canvas = elements.mapRulerCanvas;
  if (!canvas) return;
  const reference = activeSite?.map?.reference;
  const pixelsPer10m = reference?.start && reference?.end
    ? Math.hypot((reference.end.x - reference.start.x) * displayWidth, (reference.end.y - reference.start.y) * displayHeight)
    : 0;
  if (!pixelsPer10m || elements.mapModal.hidden) {
    canvas.hidden = true;
    return;
  }
  canvas.hidden = false;
  const pixelsPerMeter = pixelsPer10m / 10;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  // 見出し(閉じるボタン)の高さは端末で違うので実際に測る。
  const toolbar = elements.mapModal.querySelector(".map-toolbar");
  const areaTop = Math.round((toolbar ? toolbar.getBoundingClientRect().bottom : 56) + 6);
  const areaBottom = mapRulerAreaBottom(height);
  const showRuler = appSettings.mapScaleDisplay !== "gridOnly";
  const showGrid = appSettings.mapScaleDisplay !== "ruler";
  const horizontalY = areaBottom - mapRulerThickness; // 横の定規の線(上端)
  const originX = 10;
  const verticalX = width - 12; // 縦の定規の線(右端)
  const originY = areaTop + 8;
  const horizontalEnd = verticalX - 44;
  const verticalEnd = horizontalY - 6;
  if (horizontalEnd <= originX || verticalEnd <= originY) return;
  const { major, minor } = mapRulerTicks(pixelsPerMeter);
  const color = "#a33a32";

  // 方眼のマス: 「10m固定」なら拡大・縮小しても常に1マス10m。「拡大に合わせて変える」なら定規の太い目盛りと同じ。
  // どちらも定規の0mから引くので、方眼の線は定規の目盛りと重なる。縮小しすぎて4pxより細かいときは引かない。
  const gridSpacing = (appSettings.mapGridSpacing === "10" ? 10 : major) * pixelsPerMeter;
  if (showGrid && gridSpacing >= 4) {
    context.save();
    context.beginPath();
    context.rect(0, areaTop, width, areaBottom - areaTop);
    context.clip();
    context.strokeStyle = "rgba(163, 58, 50, 0.32)";
    context.lineWidth = 1;
    const firstX = originX - Math.ceil(originX / gridSpacing) * gridSpacing;
    for (let x = firstX; x <= width; x += gridSpacing) {
      context.beginPath();
      context.moveTo(Math.round(x) + 0.5, areaTop);
      context.lineTo(Math.round(x) + 0.5, areaBottom);
      context.stroke();
    }
    const firstY = originY - Math.ceil((originY - areaTop) / gridSpacing) * gridSpacing;
    for (let y = firstY; y <= areaBottom; y += gridSpacing) {
      context.beginPath();
      context.moveTo(0, Math.round(y) + 0.5);
      context.lineTo(width, Math.round(y) + 0.5);
      context.stroke();
    }
    context.restore();
  }

  context.font = "800 12px system-ui, sans-serif";
  if (!showRuler) {
    // 方眼のみのときは、1マスが何mかだけ左下に小さく出す。
    if (gridSpacing >= 4) {
      context.textAlign = "left";
      context.textBaseline = "alphabetic";
      drawRulerText(context, `方眼 1マス ${formatRulerMeters(appSettings.mapGridSpacing === "10" ? 10 : major)}`, originX, areaBottom - 4);
    }
    return;
  }

  // 定規の地は半透明にして、下の図面が透けて見えるようにする(数字は白ふちで読めるようにする)。
  context.fillStyle = "rgba(255, 255, 255, 0.5)";
  roundedRect(context, originX - 6, horizontalY, horizontalEnd - originX + 26, mapRulerThickness, 4);
  context.fill();
  roundedRect(context, verticalX - 40, originY - 8, 44, verticalEnd - originY + 16, 4);
  context.fill();

  context.globalAlpha = 0.85;
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(originX, horizontalY);
  context.lineTo(horizontalEnd, horizontalY);
  context.moveTo(verticalX, originY);
  context.lineTo(verticalX, verticalEnd);
  context.stroke();

  const count = (length) => Math.floor(length / (minor * pixelsPerMeter) + 1e-6);
  const tickSize = (meters) => {
    const isMajor = Math.abs(meters / major - Math.round(meters / major)) < 1e-6;
    const isMid = Math.abs(meters / (major / 2) - Math.round(meters / (major / 2))) < 1e-6;
    return { isMajor, size: isMajor ? 8 : isMid ? 5 : 3 };
  };
  context.textBaseline = "alphabetic";
  for (let i = 0; i <= count(horizontalEnd - originX); i += 1) {
    const meters = i * minor;
    const x = originX + meters * pixelsPerMeter;
    const { isMajor, size } = tickSize(meters);
    context.lineWidth = isMajor ? 2 : 1;
    context.beginPath();
    context.moveTo(x, horizontalY);
    context.lineTo(x, horizontalY + size);
    context.stroke();
    if (isMajor) {
      // 数字は目盛りの真下に。0mだけは左端からはみ出さないよう左寄せ。
      context.textAlign = meters === 0 ? "left" : "center";
      drawRulerText(context, formatRulerMeters(meters), meters === 0 ? x - 2 : x, horizontalY + 21);
    }
  }
  for (let i = 0; i <= count(verticalEnd - originY); i += 1) {
    const meters = i * minor;
    const y = originY + meters * pixelsPerMeter;
    const { isMajor, size } = tickSize(meters);
    context.lineWidth = isMajor ? 2 : 1;
    context.beginPath();
    context.moveTo(verticalX - size, y);
    context.lineTo(verticalX, y);
    context.stroke();
    if (isMajor) {
      context.textAlign = "right";
      drawRulerText(context, formatRulerMeters(meters), verticalX - 10, meters === 0 ? y + 11 : y + 4);
    }
  }
  context.globalAlpha = 1;
}

function cappedMapPixelRatio(width, height, deviceRatio = 1) {
  const maxBackingPixels = 16000000;
  const safeRatio = Math.sqrt(maxBackingPixels / Math.max(1, width * height));
  return Math.max(0.25, Math.min(Number(deviceRatio) || 1, safeRatio));
}

async function mapImage() {
  const dataUrl = activeSite?.map?.dataUrl || "";
  if (mapImageCache && mapImageCacheSrc === dataUrl) return mapImageCache;
  mapImageCache = await loadImage(dataUrl);
  mapImageCacheSrc = dataUrl;
  return mapImageCache;
}

function drawMapPoints(context, width, height, options = {}) {
  const labels = [];
  records.forEach((record, index) => {
    if (!mapPointMatchesCurrentPage(record.mapPoint)) return;
    labels.push({
      x: record.mapPoint.x * width,
      y: record.mapPoint.y * height,
      label: String(record.no),
      active: mapPlotMode === "rock" && index === activeRecordIndex,
      color: "#0d6b55"
    });
  });
  situationPhotos.forEach((photo, index) => {
    if (!mapPointMatchesCurrentPage(photo.mapPoint)) return;
    labels.push({
      x: photo.mapPoint.x * width,
      y: photo.mapPoint.y * height,
      label: `状${photo.letter || situationLetterFromIndex(index)}`,
      active: mapPlotMode === "situation" && index === activeSituationIndex,
      color: "#315f9c"
    });
  });
  layoutMapLabels(labels, width, height, options).forEach((point) => drawMapLabel(context, point, options));
}

function drawMapHelpers(context, width, height) {
  const map = activeSite?.map;
  if (!map) return;
  if (map.reference?.start && map.reference?.end) {
    drawMapLine(context, map.reference.start, map.reference.end, width, height, "#a33a32", "10m基準線");
  }
  if (mapReferenceDraftStart) {
    drawMapHelperPoint(context, mapReferenceDraftStart, width, height, "#a33a32");
  }
  if (map.scale) {
    drawMapLine(context, map.scale.p1, map.scale.p2, width, height, "#a94e17", "10m");
  }
  if (scaleDraftPoint) {
    drawMapHelperPoint(context, scaleDraftPoint, width, height, "#a94e17");
  }
  if (map.measure) {
    const distance = mapDistanceMeters(map.measure);
    drawMapLine(context, map.measure.p1, map.measure.p2, width, height, "#315f9c", distance ? `約${distance.toFixed(1)}m` : "測距");
  }
  if (measureDraftPoint) {
    drawMapHelperPoint(context, measureDraftPoint, width, height, "#315f9c");
  }
}

function drawMapLine(context, p1, p2, width, height, color, label) {
  const x1 = p1.x * width;
  const y1 = p1.y * height;
  const x2 = p2.x * width;
  const y2 = p2.y * height;
  context.save();
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.setLineDash([7, 5]);
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
  context.setLineDash([]);
  drawMapHelperPoint(context, p1, width, height, color);
  drawMapHelperPoint(context, p2, width, height, color);
  context.font = "900 13px system-ui, sans-serif";
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const textWidth = context.measureText(label).width + 12;
  context.fillStyle = "rgba(255, 255, 255, 0.7)";
  roundedRect(context, midX - textWidth / 2, midY - 11, textWidth, 22, 5);
  context.fill();
  context.fillStyle = color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, midX, midY);
  context.restore();
}

function drawMapHelperPoint(context, point, width, height, color) {
  context.save();
  context.fillStyle = "rgba(255, 255, 255, 0.72)";
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(point.x * width, point.y * height, 5, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}

function layoutMapLabels(points, width, height, options = {}) {
  const placed = [];
  const isExport = options.mode === "export";
  const fontSize = isExport ? Math.max(28, Math.min(44, Math.round(Math.min(width, height) * 0.018))) : 12;
  const gap = isExport ? fontSize * 0.8 : 8;
  const offsets = [
    { x: 0, y: 0 },
    { x: gap, y: -gap },
    { x: gap, y: gap },
    { x: -gap, y: -gap },
    { x: -gap, y: gap },
    { x: gap * 1.8, y: 0 },
    { x: -gap * 1.8, y: 0 },
    { x: 0, y: -gap * 1.8 },
    { x: 0, y: gap * 1.8 }
  ];

  return points.map((point) => {
    const pointFontSize = fontSize + (point.active ? 2 : 0);
    const boxWidth = Math.max(pointFontSize + 8, point.label.length * pointFontSize * 0.7 + 8);
    const boxHeight = pointFontSize + 8;
    let best = null;

    offsets.forEach((offset, offsetIndex) => {
      const x = Math.max(boxWidth / 2, Math.min(width - boxWidth / 2, point.x + offset.x));
      const y = Math.max(boxHeight / 2, Math.min(height - boxHeight / 2, point.y + offset.y));
      const box = {
        left: x - boxWidth / 2,
        right: x + boxWidth / 2,
        top: y - boxHeight / 2,
        bottom: y + boxHeight / 2
      };
      const overlap = placed.reduce((sum, other) => sum + overlapArea(box, other.box), 0);
      const distance = Math.hypot(x - point.x, y - point.y);
      const score = overlap * 100 + distance + offsetIndex * 0.1;
      if (!best || score < best.score) best = { x, y, box, score };
    });

    const result = {
      ...point,
      labelX: best.x,
      labelY: best.y,
      fontSize: pointFontSize,
      haloSize: isExport ? pointFontSize + 11 : pointFontSize + 4
    };
    placed.push({ box: best.box });
    return result;
  });
}

function overlapArea(a, b) {
  const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return width * height;
}

function drawMapLabel(context, point, options = {}) {
  const fontSize = point.fontSize || (point.active ? 14 : 12);
  const haloSize = point.haloSize || (point.active ? 18 : 16);
  const labelX = point.labelX ?? point.x;
  const labelY = point.labelY ?? point.y;
  const moved = Math.hypot(labelX - point.x, labelY - point.y) > 1;
  context.save();

  if (moved) {
    context.strokeStyle = "rgba(23, 33, 29, 0.34)";
    context.lineWidth = options.mode === "export" ? 1.6 : 1.1;
    context.beginPath();
    context.moveTo(point.x, point.y);
    context.lineTo(labelX, labelY);
    context.stroke();
  }

  context.fillStyle = point.active ? `${point.color}cc` : `${point.color}aa`;
  context.beginPath();
  context.arc(point.x, point.y, options.mode === "export" ? Math.max(4, fontSize * 0.18) : 2.4, 0, Math.PI * 2);
  context.fill();

  context.font = `900 ${fontSize}px system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = point.active ? "rgba(255, 255, 255, 0.62)" : "rgba(255, 255, 255, 0.38)";
  context.beginPath();
  context.arc(labelX, labelY, haloSize / 2, 0, Math.PI * 2);
  context.fill();
  context.lineWidth = options.mode === "export" ? 3.2 : point.active ? 2.3 : 1.8;
  context.strokeStyle = point.active ? "rgba(255, 255, 255, 0.88)" : "rgba(255, 255, 255, 0.7)";
  context.strokeText(point.label, labelX, labelY + 0.5);
  context.fillStyle = point.active ? point.color : `${point.color}cc`;
  context.fillText(point.label, labelX, labelY + 0.5);
  context.restore();
}

function roundedRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function openMapModal() {
  normalizeFieldBeforeMove();
  closePhotoMenu();
  if (activeSite?.map && !activeSite.map.reference && !mapReferenceSetupStep) {
    mapReferenceSetupStep = "lineStart";
    mapReferenceDraftStart = null;
    mapToolMode = "view";
  }
  activeAppView = "map";
  if (!mapReferenceSetupStep) mapToolMode = currentMapTarget()?.mapPoint ? "view" : "plot";
  saveUiState();
  renderAppView();
  mapPanelCollapsed = true;
  mapViewportLocked = !mapReferenceSetupStep;
  resetMapTouchState();
  elements.mapModal.hidden = false;
  document.body.classList.add("map-open");
  syncHardwareKeyMode();
  requestAnimationFrame(() => renderMap());
}

function closeMapModal() {
  mapReferenceSetupStep = "";
  mapReferenceDraftStart = null;
  resetMapTouchState();
  mapViewportLocked = true;
  elements.mapModal.hidden = true;
  document.body.classList.remove("map-open");
  activeAppView = "home";
  saveUiState();
  render();
}

function leaveMapForFieldView(view) {
  mapReferenceSetupStep = "";
  mapReferenceDraftStart = null;
  resetMapTouchState();
  mapViewportLocked = true;
  elements.mapModal.hidden = true;
  document.body.classList.remove("map-open");
  activeAppView = view;
  saveUiState();
  render();
}

function currentSituationPhoto() {
  normalizeActiveSituationIndex();
  return situationPhotos[activeSituationIndex] || null;
}

function normalizeActiveSituationIndex() {
  if (!situationPhotos.length) {
    activeSituationIndex = 0;
    return;
  }
  activeSituationIndex = Math.max(0, Math.min(activeSituationIndex, situationPhotos.length - 1));
}

function situationLabel(photo, index) {
  if (!photo) return "未選択";
  return `${photo.letter || situationLetterFromIndex(index)}: ${photo.memo || "状況写真"}`;
}

function currentMapTarget() {
  return mapPlotMode === "situation" ? currentSituationPhoto() : currentRecord();
}

function currentMapTargetRef() {
  const target = currentMapTarget();
  if (!target) return null;
  return mapPlotMode === "situation"
    ? { plotMode: "situation", key: String(target.letter || situationLetterFromIndex(activeSituationIndex)) }
    : { plotMode: "rock", key: String(target.no) };
}

function resolveMapTargetRef(ref) {
  if (!ref?.plotMode || ref.key === undefined || ref.key === null) return null;
  const key = String(ref.key);
  if (ref.plotMode === "situation") {
    const index = situationPhotos.findIndex((photo, itemIndex) => (
      String(photo.letter || situationLetterFromIndex(itemIndex)) === key
    ));
    return index >= 0 ? { plotMode: "situation", index, target: situationPhotos[index] } : null;
  }
  const index = records.findIndex((record) => String(record.no) === key);
  return index >= 0 ? { plotMode: "rock", index, target: records[index] } : null;
}

function activateMapTargetRef(ref) {
  const resolved = resolveMapTargetRef(ref);
  if (!resolved) return null;
  mapPlotMode = resolved.plotMode;
  if (resolved.plotMode === "situation") activeSituationIndex = resolved.index;
  else {
    activeRecordIndex = resolved.index;
    activeFieldIndex = 0;
  }
  return resolved;
}

function mapTargetRefFromHit(hit) {
  if (!hit) return null;
  const target = hit.type === "situation" ? situationPhotos[hit.index] : records[hit.index];
  if (!target) return null;
  return hit.type === "situation"
    ? { plotMode: "situation", key: String(target.letter || situationLetterFromIndex(hit.index)) }
    : { plotMode: "rock", key: String(target.no) };
}

function sameMapTargetRef(left, right) {
  return Boolean(left && right && left.plotMode === right.plotMode && String(left.key) === String(right.key));
}

function setMapActionTarget(element, ref) {
  if (!element) return;
  if (!ref) {
    delete element.dataset.mapTargetMode;
    delete element.dataset.mapTargetKey;
    return;
  }
  element.dataset.mapTargetMode = ref.plotMode;
  element.dataset.mapTargetKey = String(ref.key);
}

function mapActionTarget(element) {
  const plotMode = element?.dataset?.mapTargetMode;
  const key = element?.dataset?.mapTargetKey;
  return plotMode && key !== undefined ? { plotMode, key } : currentMapTargetRef();
}

function saveMapTargetRef(ref) {
  return ref?.plotMode === "situation" ? saveSituationPhotos() : saveRecords();
}

function saveCurrentMapTarget() {
  return mapPlotMode === "situation" ? saveSituationPhotos() : saveRecords();
}

function setMapPlotMode(mode) {
  mapPlotMode = mode;
  if (mapToolMode === "edit") mapToolMode = "view";
  renderMap();
}

function setMapToolMode(mode) {
  mapToolMode = ["view", "plot", "edit"].includes(mode) ? mode : "view";
  if (["plot", "edit"].includes(mapToolMode)) mapViewportLocked = false;
  if (mapToolMode === "plot" && currentMapTarget()?.mapPoint) {
    const targets = mapPlotMode === "situation" ? situationPhotos : records;
    const activeIndex = mapPlotMode === "situation" ? activeSituationIndex : activeRecordIndex;
    const nextUnplaced = targets.findIndex((target, index) => index > activeIndex && !target.mapPoint);
    const firstUnplaced = targets.findIndex((target) => !target.mapPoint);
    const targetIndex = nextUnplaced >= 0 ? nextUnplaced : firstUnplaced;
    if (targetIndex >= 0) {
      if (mapPlotMode === "situation") activeSituationIndex = targetIndex;
      else {
        activeRecordIndex = targetIndex;
        activeFieldIndex = 0;
      }
    }
  }
  scaleDraftPoint = null;
  measureDraftPoint = null;
  mapPanelCollapsed = true;
  if (mapToolMode === "edit") showMapPageOfPoint(currentMapTarget()?.mapPoint);
  renderMap();
  if (mapToolMode === "edit" && currentMapTarget()?.mapPoint) {
    requestAnimationFrame(centerCurrentMapPointAtCrosshair);
  }
}

function toggleMapEdit() {
  mapToolMode = mapToolMode === "edit" ? "view" : "edit";
  if (mapToolMode === "edit") mapViewportLocked = false;
  scaleDraftPoint = null;
  measureDraftPoint = null;
  mapPanelCollapsed = true;
  renderMap();
}

function toggleMapPanel() {
  mapPanelCollapsed = !mapPanelCollapsed;
  renderMap();
}

function changeMapZoom(delta) {
  const anchorClient = mapViewportClientPoint();
  const anchorPoint = normalizeMapPoint(mapCanvasPoint(anchorClient));
  setMapZoomValue(mapZoom + delta, anchorPoint, anchorClient);
}

function fitMapZoom() {
  const anchorClient = mapViewportClientPoint();
  const anchorPoint = normalizeMapPoint(mapCanvasPoint(anchorClient));
  setMapZoomValue(1, anchorPoint, anchorClient);
}

function selectMapRecordIndex(index) {
  activeRecordIndex = Math.max(0, Math.min(Number(index) || 0, records.length - 1));
  activeFieldIndex = 0;
  mapPlotMode = "rock";
  mapToolMode = currentRecord().mapPoint ? "edit" : "plot";
  mapViewportLocked = false;
  scaleDraftPoint = null;
  measureDraftPoint = null;
  mapPanelCollapsed = true;
  showMapPageOfPoint(currentRecord().mapPoint);
  saveUiState();
  renderMap();
  if (currentRecord().mapPoint) {
    requestAnimationFrame(() => requestAnimationFrame(centerCurrentMapPointAtCrosshair));
  }
}

function selectMapRecord(recordNo) {
  const index = records.findIndex((record) => String(record.no) === String(recordNo));
  if (index < 0) return;
  selectMapRecordIndex(index);
}

function addRecordFromMap() {
  const previousCount = records.length;
  addRecord();
  if (records.length === previousCount) return;
  mapPlotMode = "rock";
  mapToolMode = "plot";
  mapViewportLocked = false;
  saveUiState();
  renderMap();
}

function mapViewportClientPoint() {
  const rect = elements.mapStageWrap.getBoundingClientRect();
  return {
    clientX: rect.left + rect.width / 2,
    clientY: rect.top + rect.height / 2
  };
}

function mapCrosshairClientPoint() {
  const crosshairRect = elements.mapCrosshair.getBoundingClientRect();
  if (!crosshairRect.width || !crosshairRect.height) return mapViewportClientPoint();
  return {
    clientX: crosshairRect.left + crosshairRect.width / 2,
    clientY: crosshairRect.top + crosshairRect.height / 2
  };
}

function updateMapCrosshairPosition() {
  if (!elements.mapCrosshair) return;
  const rect = elements.mapStageWrap?.getBoundingClientRect();
  if (!rect?.width || !rect?.height) return;
  elements.mapCrosshair.style.left = `${rect.left + rect.width / 2}px`;
  elements.mapCrosshair.style.top = `${rect.top + rect.height / 2}px`;
}

function updateMapPanBounds(hasMap = Boolean(activeSite?.map)) {
  const stage = elements.mapStageWrap;
  const panSpace = elements.mapPanSpace;
  if (!stage || !panSpace) return;
  const panX = hasMap ? Math.max(0, stage.clientWidth / 2) : 0;
  const panY = hasMap ? Math.max(0, stage.clientHeight / 2) : 0;
  panSpace.style.setProperty("--map-pan-x", `${panX}px`);
  panSpace.style.setProperty("--map-pan-y", `${panY}px`);
}

function centerMapInViewport() {
  const stage = elements.mapStageWrap;
  const canvas = elements.mapCanvas;
  if (!stage || !canvas?.clientWidth || !canvas?.clientHeight) return;
  stage.scrollLeft = Math.max(0, canvas.offsetLeft + canvas.clientWidth / 2 - stage.clientWidth / 2);
  stage.scrollTop = Math.max(0, canvas.offsetTop + canvas.clientHeight / 2 - stage.clientHeight / 2);
  updateMapCrosshairPosition();
}

function refreshMapViewportForResize() {
  if (elements.mapModal.hidden || !activeSite?.map || mapResizeFrame) return;
  const anchorClient = mapViewportClientPoint();
  const anchorPoint = normalizeMapPoint(mapCanvasPoint(anchorClient));
  mapResizeFrame = requestAnimationFrame(async () => {
    mapResizeFrame = 0;
    await renderMap();
    preserveMapViewport(anchorPoint, mapViewportClientPoint());
    updateMapCrosshairPosition();
  });
}

function centerCurrentMapPointAtCrosshair() {
  const point = currentMapTarget()?.mapPoint;
  if (!point) return;
  preserveMapViewport(point, mapViewportClientPoint());
  updateMapCrosshairPosition();
}

function setMapCrosshairFromClientPoint(clientX, clientY) {
  const rect = elements.mapStageWrap.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const padding = 0.05;
  mapCrosshairPosition = {
    x: Math.max(padding, Math.min(1 - padding, (clientX - rect.left) / rect.width)),
    y: Math.max(padding, Math.min(1 - padding, (clientY - rect.top) / rect.height))
  };
  updateMapCrosshairPosition();
}

function preserveMapViewport(anchorPoint, anchorClient) {
  if (!anchorPoint || !anchorClient) return;
  const stage = elements.mapStageWrap;
  const canvas = elements.mapCanvas;
  if (!stage || !canvas.clientWidth || !canvas.clientHeight) return;
  const stageRect = stage.getBoundingClientRect();
  const offsetX = anchorClient.clientX - stageRect.left;
  const offsetY = anchorClient.clientY - stageRect.top;
  const contentX = canvas.offsetLeft + anchorPoint.x * canvas.clientWidth;
  const contentY = canvas.offsetTop + anchorPoint.y * canvas.clientHeight;
  stage.scrollLeft = Math.max(0, contentX - offsetX);
  stage.scrollTop = Math.max(0, contentY - offsetY);
}

function queueMapZoomRender() {
  if (mapZoomFrame) return;
  mapZoomFrame = requestAnimationFrame(async () => {
    mapZoomFrame = 0;
    const anchor = pendingMapZoomAnchor;
    pendingMapZoomAnchor = null;
    await renderMap();
    if (anchor) preserveMapViewport(anchor.point, anchor.client);
  });
}

function setMapZoomValue(nextZoom, anchorPoint, anchorClient) {
  const clamped = Math.max(0.8, Math.min(20, Number(nextZoom.toFixed(2))));
  if (Math.abs(clamped - mapZoom) < 0.01) return;
  mapZoom = clamped;
  pendingMapZoomAnchor = anchorPoint && anchorClient ? { point: anchorPoint, client: anchorClient } : null;
  queueMapZoomRender();
}

function mapPointPixelDistance(line) {
  if (!line?.p1 || !line?.p2) return 0;
  const map = activeSite?.map;
  if (!map?.width || !map?.height) return 0;
  const dx = (line.p2.x - line.p1.x) * map.width;
  const dy = (line.p2.y - line.p1.y) * map.height;
  return Math.hypot(dx, dy);
}

function mapDistanceMeters(line) {
  const scalePixels = mapPointPixelDistance(activeSite?.map?.scale);
  const measurePixels = mapPointPixelDistance(line);
  const scaleMeters = Number(activeSite?.map?.scale?.distance || 10);
  if (!scalePixels || !measurePixels || !Number.isFinite(scaleMeters)) return 0;
  return measurePixels / scalePixels * scaleMeters;
}

async function handleMapFile(file, mode = "replace") {
  if (!file || !activeSite) return;
  try {
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    const maps = isPdf ? await loadPdfMaps(file) : [await loadImageMap(file)];
    if (!maps.length) return;
    await setSiteMaps(maps, mode);
  } catch {
    window.alert("図面を読み込めませんでした。");
  }
}

async function loadImageMap(file) {
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);
  return {
    dataUrl,
    sourceName: file.name || "等高線図",
    sourceType: "image",
    width: image.naturalWidth,
    height: image.naturalHeight,
    pdfPage: ""
  };
}

function requestMapFileSelection() {
  if (!activeSite?.map) {
    mapFileMode = "replace";
    elements.mapInput.click();
    return;
  }
  const pageCount = syncSiteMapPages(activeSite).length;
  const confirmed = window.confirm(
    `現在の図面${pageCount > 1 ? `（${pageCount}枚）` : ""}を変更しますか？\n\n10m基準線は新しい図面で再設定します。既存のプロット位置は保持されます。\n\n今の図面に別の図面を足す場合は、キャンセルして図面画面の「図面」欄から「＋ 図面を追加」を選んでください。`
  );
  if (!confirmed) return;
  mapFileMode = "replace";
  elements.mapInput.click();
}

function requestMapFileAddition() {
  mapFileMode = "add";
  elements.mapInput.click();
}

async function setSiteMaps(newMaps, mode = "replace") {
  const previous = { map: activeSite.map, mapPages: syncSiteMapPages(activeSite).slice(), mapIndex: activeSite.mapIndex };
  const adding = mode === "add" && previous.mapPages.length > 0;
  let nextSheet = adding ? Math.max(...previous.mapPages.map(mapSheetNumber)) + 1 : 1;
  const added = newMaps.map((map) => {
    const sheet = adding ? nextSheet++ : map.sourceType === "pdf" ? mapSheetNumber(map) : 1;
    return normalizeMap({ ...map, sheet });
  });
  const pages = adding ? [...previous.mapPages, ...added] : added;
  const applyPages = (list) => {
    activeSite.mapPages = list;
    activeSite.mapIndex = adding ? previous.mapPages.length : 0;
    activeSite.map = list[activeSite.mapIndex];
  };
  applyPages(pages);
  // 端末内の保存容量(全現場で約5MB)に収まらなければ、圧縮してから保存する。
  // 1回目の失敗は想定内なので警告を出さない(以前は圧縮で保存できても「保存失敗」が出ていた)。
  // 保存できても残りがほとんどないと、そのあとの記帳・プロットが保存できなくなるため、余裕も確かめる。
  quietStorageSave = true;
  let saved = false;
  try {
    saved = saveSiteData(activeSite) && hasStorageHeadroom();
    if (!saved) {
      applyPages(await Promise.all(pages.map((map) => needsMapCompression(map) ? compressedMap(map) : map)));
      saved = saveSiteData(activeSite) && hasStorageHeadroom();
    }
  } finally {
    quietStorageSave = false;
  }
  if (!saved) {
    activeSite.map = previous.map;
    activeSite.mapPages = previous.mapPages;
    activeSite.mapIndex = previous.mapIndex;
    saveSiteData(activeSite);
    window.alert(
      `端末内の保存容量が足りないため、図面を${adding ? "追加" : "設定"}できませんでした。\n` +
      "（入れると、このあと記帳やプロットを保存できなくなるおそれがあります）\n" +
      "使わない現場をバックアップしてから削除すると、入れられる場合があります。"
    );
    renderMap();
    return;
  }
  showSiteMapPage();
}

// 図面を入れたあとも、記帳・プロットを保存できる余裕(約30万文字)が端末内の保存容量に残っているか
const storageHeadroomChars = 300000;
function hasStorageHeadroom() {
  const probeKey = "rockfall-storage-headroom-probe";
  try {
    localStorage.setItem(probeKey, "0".repeat(storageHeadroomChars));
    return true;
  } catch {
    return false;
  } finally {
    try {
      localStorage.removeItem(probeKey);
    } catch {
      // 消せなくても次の確認で上書きされる
    }
  }
}

function needsMapCompression(map) {
  return /^data:image\/png/i.test(map.dataUrl) || Math.max(map.width, map.height) > 2000;
}

function switchMapPage(index) {
  const pages = syncSiteMapPages(activeSite);
  if (!pages[index] || index === activeSite.mapIndex) return;
  const previousIndex = activeSite.mapIndex;
  activeSite.mapIndex = index;
  activeSite.map = pages[index];
  if (!saveSiteData(activeSite)) {
    activeSite.mapIndex = previousIndex;
    activeSite.map = pages[previousIndex];
    renderMap();
    return;
  }
  showSiteMapPage();
}

// 選んだ番号が別の図面に配置済みなら、その図面を表示する(別の図面のまま位置修正すると点が図面をまたいで動くため)
function showMapPageOfPoint(point) {
  if (!point || !activeSite?.map || mapPointMatchesCurrentPage(point)) return false;
  const pages = syncSiteMapPages(activeSite);
  const index = pages.findIndex((map) => mapSheetNumber(map) === Number(point.page || 1));
  if (index < 0) return false;
  activeSite.mapIndex = index;
  activeSite.map = pages[index];
  mapImageCache = null;
  mapImageCacheSrc = "";
  mapPanNeedsCenter = true;
  saveSiteData(activeSite);
  return true;
}

function showSiteMapPage() {
  mapImageCache = null;
  mapImageCacheSrc = "";
  mapZoom = activeSite.map.sourceType === "pdf" ? 1.1 : 1.05;
  mapPanNeedsCenter = true;
  mapReferenceDraftStart = null;
  if (!activeSite.map.reference) {
    mapReferenceSetupStep = "lineStart";
    mapToolMode = "view";
    mapViewportLocked = false;
  } else if (mapReferenceSetupStep) {
    mapReferenceSetupStep = "";
    mapToolMode = currentMapTarget()?.mapPoint ? "view" : "plot";
  }
  if (elements.mapModal.hidden) openMapModal();
  else renderMap();
}

function renderMapPageSelect() {
  const pages = activeSite?.map ? syncSiteMapPages(activeSite) : [];
  elements.mapPageRow.hidden = !pages.length;
  if (!pages.length) return;
  elements.mapPageSelect.innerHTML = [
    ...pages.map((map, index) => `<option value="${index}">${escapeHtml(mapPageLabel(map, index))}${map.reference ? "" : "（10m線未設定）"}</option>`),
    `<option value="add">＋ 図面を追加</option>`
  ].join("");
  elements.mapPageSelect.value = String(activeSite.mapIndex || 0);
}

function handleMapPageSelect(value) {
  if (value === "add") {
    elements.mapPageSelect.value = String(activeSite?.mapIndex || 0);
    requestMapFileAddition();
    return;
  }
  switchMapPage(Number(value));
}

async function compressedMap(map) {
  const image = await loadImage(map.dataUrl);
  const maxSide = 2000;
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return normalizeMap({
    ...map,
    dataUrl: canvas.toDataURL("image/jpeg", 0.82),
    width: canvas.width,
    height: canvas.height
  });
}

async function loadPdfMaps(file) {
  const pdf = await getPdfDocument(file);
  const sourceName = file.name || "等高線図.pdf";
  let pageNumbers = [1];
  if (pdf.numPages > 1) {
    const answer = window.prompt(
      `このPDFは${pdf.numPages}ページあります。図面として使うページを入力してください。\n（例: 1,2 または 1-${pdf.numPages}）`,
      `1-${pdf.numPages}`
    );
    if (answer === null) return [];
    pageNumbers = parsePdfPageNumbers(answer, pdf.numPages);
    if (!pageNumbers.length) {
      window.alert("ページ番号を読み取れませんでした。");
      return [];
    }
  }
  const maps = [];
  for (const pageNumber of pageNumbers) maps.push(await renderPdfPageMap(pdf, pageNumber, sourceName));
  return maps;
}

function parsePdfPageNumbers(text, pageCount) {
  const numbers = [];
  String(text || "")
    .replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/[～〜ー－]/g, "-")
    .split(/[,、，\s]+/)
    .forEach((part) => {
      const range = part.match(/^(\d+)(?:-(\d+))?$/);
      if (!range) return;
      const first = Number(range[1]);
      const last = Number(range[2] || range[1]);
      for (let page = Math.min(first, last); page <= Math.max(first, last); page += 1) {
        if (page >= 1 && page <= pageCount && !numbers.includes(page)) numbers.push(page);
      }
    });
  return numbers;
}

async function getPdfDocument(file) {
  await ensurePdfJs();
  const data = await file.arrayBuffer();
  return window.pdfjsLib.getDocument({ data }).promise;
}

async function ensurePdfJs() {
  const localWorker = "pdf.worker.min.js";
  const localScript = "pdf.min.js";
  const cdnBase = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build";
  const cdnWorker = `${cdnBase}/pdf.worker.min.js`;

  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = window.pdfjsLib.GlobalWorkerOptions.workerSrc || localWorker;
    return;
  }

  try {
    await loadScript(localScript);
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = localWorker;
  } catch {
    await loadScript(`${cdnBase}/pdf.min.js`, true);
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = cdnWorker;
  }
}

function loadScript(src, quiet = false) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => {
      if (!quiet) {
        window.alert("PDFライブラリを読み込めませんでした。通信状況を確認して、もう一度試してください。");
      }
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.append(script);
  });
}

async function renderPdfPageMap(pdf, pageNumber, sourceName) {
  const page = await pdf.getPage(Number(pageNumber));
  const viewport = page.getViewport({ scale: 2.2 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const context = canvas.getContext("2d");
  await page.render({ canvasContext: context, viewport }).promise;
  return {
    dataUrl: canvas.toDataURL("image/png"),
    sourceName,
    sourceType: "pdf",
    width: canvas.width,
    height: canvas.height,
    pdfPage: String(pageNumber)
  };
}

function mapCanvasPoint(event) {
  const rect = elements.mapCanvas.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
    y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    width: rect.width,
    height: rect.height
  };
}

function hitMapPoint(event) {
  const canvasPoint = mapCanvasPoint(event);
  const hitRange = 28;
  const points = [];
  records.forEach((record, index) => {
    if (!mapPointMatchesCurrentPage(record.mapPoint)) return;
    points.push({
      type: "rock",
      index,
      point: record.mapPoint,
      x: record.mapPoint.x * canvasPoint.width,
      y: record.mapPoint.y * canvasPoint.height,
      label: String(record.no),
      active: mapPlotMode === "rock" && index === activeRecordIndex
    });
  });
  situationPhotos.forEach((photo, index) => {
    if (!mapPointMatchesCurrentPage(photo.mapPoint)) return;
    points.push({
      type: "situation",
      index,
      point: photo.mapPoint,
      x: photo.mapPoint.x * canvasPoint.width,
      y: photo.mapPoint.y * canvasPoint.height,
      label: `状${photo.letter || situationLetterFromIndex(index)}`,
      active: mapPlotMode === "situation" && index === activeSituationIndex
    });
  });
  const tapX = canvasPoint.x * canvasPoint.width;
  const tapY = canvasPoint.y * canvasPoint.height;
  return layoutMapLabels(points, canvasPoint.width, canvasPoint.height)
    .map((candidate) => {
      const labelDistance = Math.hypot(candidate.labelX - tapX, candidate.labelY - tapY);
      const pointDistance = Math.hypot(candidate.x - tapX, candidate.y - tapY);
      return { ...candidate, distance: Math.min(labelDistance, pointDistance) };
    })
    .filter((candidate) => candidate.distance <= hitRange)
    .sort((a, b) => a.distance - b.distance)[0] || null;
}

function mapTargetRefLabel(ref) {
  if (!ref) return "";
  return ref.plotMode === "situation" ? `状況${ref.key}` : `No.${ref.key}`;
}

function showMapLockNotice(hit) {
  const ref = mapTargetRefFromHit(hit);
  if (!ref) return;
  mapLockNoticeLabel = mapTargetRefLabel(ref);
  clearTimeout(mapLockNoticeTimer);
  mapLockNoticeTimer = setTimeout(() => {
    mapLockNoticeLabel = "";
    if (!elements.mapModal.hidden) renderMapModeControls();
  }, 4000);
  renderMapModeControls();
}

// 図面上の点をタップしたとき。固定中は理由を案内し、配置中・別番号の位置修正中は確認してから切り替える。
function tapMapPoint(hit) {
  if (!hit) return;
  if (mapViewportLocked) {
    showMapLockNotice(hit);
    return;
  }
  if (selectHitMapPoint(hit)) {
    renderMap();
    return;
  }
  const hitRef = mapTargetRefFromHit(hit);
  const currentRef = currentMapTargetRef();
  if (!hitRef || sameMapTargetRef(hitRef, currentRef)) return;
  const currentLabel = mapTargetRefLabel(currentRef);
  const situation = !currentLabel ? "" : mapToolMode === "edit"
    ? `いまは${currentLabel}の位置を修正中です。\n`
    : `いまは${currentLabel}を配置中です。\n`;
  if (!window.confirm(`${situation}${mapTargetRefLabel(hitRef)}の位置修正に切り替えますか？`)) return;
  if (selectHitMapPoint(hit, true)) renderMap();
}

function selectHitMapPoint(hit, confirmed = false) {
  if (!hit || mapViewportLocked) return false;
  // 未配置番号の配置中に密集した既存番号へ誤って切り替わり、配置済みの点を動かしてしまうのを防ぐ。
  // 切り替えるのは tapMapPoint で確認を取ったとき(confirmed)だけ。
  if (!confirmed && mapToolMode === "plot" && !currentMapTarget()?.mapPoint) return false;
  const hitRef = mapTargetRefFromHit(hit);
  if (!confirmed && mapToolMode === "edit" && !sameMapTargetRef(hitRef, currentMapTargetRef())) return false;
  if (hit.type === "rock") {
    mapPlotMode = "rock";
    activeRecordIndex = hit.index;
    activeFieldIndex = 0;
  } else {
    mapPlotMode = "situation";
    activeSituationIndex = hit.index;
  }
  mapToolMode = "edit";
  mapViewportLocked = false;
  scaleDraftPoint = null;
  measureDraftPoint = null;
  mapPanelCollapsed = true;
  saveUiState();
  return true;
}

function setCurrentMapPoint(event) {
  if (!activeSite?.map) {
    window.alert("先に図面を選択してください。");
    return;
  }
  if (mapToolMode === "scale") {
    setMapScalePoint(event);
    return;
  }
  if (mapToolMode === "measure") {
    setMapMeasurePoint(event);
    return;
  }
  if (mapToolMode !== "edit") return;
  const target = currentMapTarget();
  if (!target) {
    window.alert("配置する状況写真がありません。先に状況写真を撮影してください。");
    return;
  }
  const point = mapCanvasPoint(event);
  if (!point.width || !point.height) return;
  const previousPoint = target.mapPoint;
  target.mapPoint = mapPointForCurrentPage(point, previousPoint);
  if (!saveCurrentMapTarget()) target.mapPoint = previousPoint;
  saveUiState();
  renderMap();
}

function placeCurrentMapPointAtCrosshair(requestedRef = null) {
  if (!activeSite?.map) {
    window.alert("先に図面を選択してください。");
    return;
  }
  const ref = requestedRef || currentMapTargetRef();
  const resolved = activateMapTargetRef(ref);
  if (!resolved) {
    window.alert(ref?.plotMode === "situation"
      ? "配置する状況写真がありません。先に状況写真を撮影してください。"
      : "配置する落石が見つかりません。番号を選び直してください。");
    return;
  }
  const target = resolved.target;
  const point = normalizeMapPoint(mapCanvasPoint(mapCrosshairClientPoint()));
  if (mapToolMode === "plot" && target.mapPoint) {
    window.alert(`${resolved.plotMode === "situation" ? "この状況写真" : `No.${target.no}`}は配置済みです。位置を直す場合は番号を選んでください。`);
    return;
  }
  if (mapToolMode === "edit" && !target.mapPoint) {
    window.alert("編集する点を図面上で選択してください。");
    return;
  }
  if (!mapCrosshairIsOnMap()) {
    window.alert(mapCrosshairOutsideMessage);
    return;
  }
  if (target.mapPoint && !mapPointMatchesCurrentPage(target.mapPoint)) {
    const label = resolved.plotMode === "situation" ? `状況${target.letter || ""}` : `No.${target.no}`;
    const placedPage = syncSiteMapPages(activeSite).findIndex((map) => mapSheetNumber(map) === Number(target.mapPoint.page || 1));
    const placedText = placedPage >= 0 ? `${placedPage + 1}枚目の図面` : "別の図面";
    if (!window.confirm(`${label}は${placedText}に配置されています。\n表示中の図面（${(activeSite.mapIndex || 0) + 1}枚目）のこの位置へ移しますか？`)) return;
  }
  const previousPoint = target.mapPoint;
  target.mapPoint = mapPointForCurrentPage(point, previousPoint);
  const saved = saveMapTargetRef(ref);
  if (!saved) target.mapPoint = previousPoint;
  if (saved) {
    lastMapWorkflowAction = {
      targetRef: ref,
      previousPoint
    };
    mapViewportLocked = true;
  }
  if (saved && mapToolMode === "plot") {
    const remainingTargets = mapPlotMode === "situation" ? situationPhotos : records;
    if (remainingTargets.some((item) => !item.mapPoint)) {
      selectNextUnplacedMapTarget();
      return;
    }
  }
  if (saved) mapToolMode = "view";
  saveUiState();
  renderMap();
}

function startMapReferenceSetup() {
  if (!activeSite?.map) {
    window.alert("先に図面を読み込んでください。");
    return;
  }
  mapReferenceSetupStep = "lineStart";
  mapReferenceDraftStart = null;
  mapToolMode = "view";
  mapViewportLocked = false;
  openMapModal();
}

function confirmMapPointAction(event, requestedRef = null) {
  if (mapReferenceSetupStep) {
    confirmMapReferencePoint();
    return;
  }
  placeCurrentMapPointAtCrosshair(requestedRef || mapActionTarget(event?.currentTarget));
}

// 照準が図面の外にあると、位置が図面の端に寄せられて誤った場所に記録されるため、確かめてから使う
function mapCrosshairIsOnMap() {
  const rect = elements.mapCanvas.getBoundingClientRect();
  const { clientX, clientY } = mapCrosshairClientPoint();
  return rect.width > 0 && rect.height > 0 &&
    clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
}

const mapCrosshairOutsideMessage = "照準が図面の外にあります。図面を動かして、照準を図面の上に合わせてください。";

function confirmMapReferencePoint() {
  const map = activeSite?.map;
  if (!map) return;
  if (!mapCrosshairIsOnMap()) {
    window.alert(mapCrosshairOutsideMessage);
    return;
  }
  const point = mapPointForCurrentPage(normalizeMapPoint(mapCanvasPoint(mapCrosshairClientPoint())));
  if (mapReferenceSetupStep === "lineStart") {
    mapReferenceDraftStart = point;
    mapReferenceSetupStep = "lineEnd";
    renderMap();
    return;
  }
  const start = mapReferenceDraftStart;
  const pixelDistance = Math.hypot(
    (point.x - start.x) * map.width,
    (point.y - start.y) * map.height
  );
  if (pixelDistance < 12) {
    window.alert("左端と右端が近すぎます。10m線の右端へ照準を移動してください。");
    return;
  }
  const previous = map.reference;
  map.reference = normalizeMapReference({
    type: "horizontal-line",
    start,
    end: point,
    distance: 10,
    page: mapSheetNumber(map),
    updatedAt: new Date().toISOString()
  });
  if (!saveSiteData(activeSite)) {
    map.reference = previous;
    return;
  }
  mapReferenceSetupStep = "";
  mapReferenceDraftStart = null;
  elements.mapModal.hidden = true;
  document.body.classList.remove("map-open");
  activeAppView = "output";
  saveUiState();
  render();
  window.alert("10m基準線を設定しました。左端を原点、右端を右方向として計算します。");
}

// 10m基準線を設定済みの図面ごとに、その図面上の点を基準線から測って並べる
function referencedMapPages() {
  const used = new Set();
  return (activeSite?.map ? syncSiteMapPages(activeSite) : []).filter((map) => {
    const page = Number(map.reference?.page || 1);
    if (!map.reference || used.has(page)) return false;
    used.add(page);
    return true;
  });
}

async function buildMapReferenceCsvFile() {
  const pages = referencedMapPages();
  if (!pages.length) return { error: "no-reference", message: "先に10m基準線を設定してください。" };
  const { mapPointToReferenceMeters } = await import("./src/services/map-reference.js");
  const rows = [["落石番号", "右方向(m)", "上方向(m)", "PDFページ"]];
  for (const map of pages) {
    const reference = map.reference;
    for (const record of records) {
      if (!record.mapPoint || Number(record.mapPoint.page || 1) !== Number(reference.page || 1)) continue;
      const relative = mapPointToReferenceMeters(record.mapPoint, reference, {
        width: map.width,
        height: map.height
      });
      rows.push([record.no, relative.right.toFixed(3), relative.up.toFixed(3), reference.page]);
    }
  }
  if (rows.length === 1) return { error: "no-points", message: "10m基準線を設定した図面に出力できる落石点がありません。" };
  return {
    file: {
      blob: new Blob([`\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }),
      fileName: `${fileSafeName(activeSite?.name || "未設定現場")}_図面プロット座標.csv`,
      mimeType: "text/csv;charset=utf-8"
    }
  };
}

async function exportMapReferenceCsv() {
  const result = await buildMapReferenceCsvFile();
  if (result.error) {
    window.alert(result.message);
    return;
  }
  await saveOrDownloadFile(result.file.blob, result.file.fileName, result.file.mimeType);
}

async function buildSituationMapReferenceCsvFile() {
  const pages = referencedMapPages();
  if (!pages.length) return { error: "no-reference", message: "先に10m基準線を設定してください。" };
  const { mapPointToReferenceMeters } = await import("./src/services/map-reference.js");
  const rows = [["状況写真記号", "ファイル名", "メモ", "関連落石番号", "右方向(m)", "上方向(m)", "PDFページ"]];
  for (const map of pages) {
    const reference = map.reference;
    for (const photo of situationPhotos) {
      if (!photo.mapPoint || Number(photo.mapPoint.page || 1) !== Number(reference.page || 1)) continue;
      const relative = mapPointToReferenceMeters(photo.mapPoint, reference, {
        width: map.width,
        height: map.height
      });
      rows.push([
        photo.letter || "",
        photo.fileName || photo.name || "",
        photo.memo || "",
        photo.relatedRecordNo || "",
        relative.right.toFixed(3),
        relative.up.toFixed(3),
        reference.page
      ]);
    }
  }
  if (rows.length === 1) return { error: "no-points", message: "10m基準線を設定した図面に出力できる状況写真点がありません。" };
  return {
    file: {
      blob: new Blob([`\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }),
      fileName: `${fileSafeName(activeSite?.name || "未設定現場")}_状況写真_図面プロット座標.csv`,
      mimeType: "text/csv;charset=utf-8"
    }
  };
}

async function exportSituationMapReferenceCsv() {
  const result = await buildSituationMapReferenceCsvFile();
  if (result.error) {
    window.alert(result.message);
    return;
  }
  await saveOrDownloadFile(result.file.blob, result.file.fileName, result.file.mimeType);
}

function setMapScalePoint(event) {
  const point = normalizeMapPoint(mapCanvasPoint(event));
  if (!scaleDraftPoint) {
    scaleDraftPoint = point;
    renderMap();
    return;
  }
  const previousScale = activeSite.map.scale;
  activeSite.map.scale = { p1: scaleDraftPoint, p2: point, distance: 10 };
  scaleDraftPoint = null;
  if (!saveSiteData(activeSite)) activeSite.map.scale = previousScale;
  renderMap();
}

function setMapMeasurePoint(event) {
  const point = normalizeMapPoint(mapCanvasPoint(event));
  if (!measureDraftPoint) {
    measureDraftPoint = point;
    renderMap();
    return;
  }
  const previousMeasure = activeSite.map.measure;
  activeSite.map.measure = { p1: measureDraftPoint, p2: point };
  measureDraftPoint = null;
  if (!saveSiteData(activeSite)) activeSite.map.measure = previousMeasure;
  renderMap();
}

function resetMapTouchState() {
  if (mapLongPressTimer) clearTimeout(mapLongPressTimer);
  if (mapZoomFrame) cancelAnimationFrame(mapZoomFrame);
  if (mapDragFrame) cancelAnimationFrame(mapDragFrame);
  if (mapResizeFrame) cancelAnimationFrame(mapResizeFrame);
  if (draggingMapPoint?.moved) {
    const resolved = resolveMapTargetRef(draggingMapPoint.targetRef);
    if (resolved) resolved.target.mapPoint = draggingMapPoint.previousPoint;
  }
  mapLongPressTimer = 0;
  mapZoomFrame = 0;
  mapDragFrame = 0;
  mapResizeFrame = 0;
  pendingMapZoomAnchor = null;
  activeMapPointers = new Map();
  mapTouchGesture = null;
  mapPinchGesture = null;
  draggingMapPoint = null;
  mapCrosshairDrag = null;
  elements.mapCrosshair.classList.remove("dragging");
}

function clearMapLongPress() {
  if (!mapLongPressTimer) return;
  clearTimeout(mapLongPressTimer);
  mapLongPressTimer = 0;
}

function mapTouchPoint(event) {
  return { clientX: event.clientX, clientY: event.clientY };
}

function mapTouchDistance(points) {
  return Math.hypot(points[0].clientX - points[1].clientX, points[0].clientY - points[1].clientY);
}

function mapTouchMidpoint(points) {
  return {
    clientX: (points[0].clientX + points[1].clientX) / 2,
    clientY: (points[0].clientY + points[1].clientY) / 2
  };
}

// 図面画面の操作ボタンは、指を離した時点で実行する。図面を指ではじいた直後などに、
// 端末によってタップが click にならず「配置を押しても反応しない」ことがあるため。
// 続けて届く click は二重に実行しない。練習中(チュートリアル)は従来どおり click で動かす。
function bindMapTapButton(button, handler) {
  if (!button) return;
  let touchStart = null;
  let handledAt = 0;
  button.addEventListener("pointerdown", (event) => {
    touchStart = event.pointerType === "touch" ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
  });
  button.addEventListener("pointercancel", () => {
    touchStart = null;
  });
  button.addEventListener("pointerup", (event) => {
    const start = touchStart;
    touchStart = null;
    if (!start || start.id !== event.pointerId || button.disabled || button.hidden) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 16) return;
    if (window.__rockfallTutorial?.isPracticeSite?.()) return;
    handledAt = Date.now();
    handler(event);
  });
  button.addEventListener("click", (event) => {
    if (Date.now() - handledAt < 800) return;
    handler(event);
  });
}

function canHandleTouchMap(event) {
  return event.pointerType === "touch";
}

function requestMapDragDraw() {
  if (mapDragFrame) return;
  mapDragFrame = requestAnimationFrame(() => {
    mapDragFrame = 0;
    drawMapCanvas();
  });
}

function cancelMapPointDrag() {
  if (!draggingMapPoint) return;
  if (draggingMapPoint.moved) {
    const resolved = resolveMapTargetRef(draggingMapPoint.targetRef);
    if (resolved) resolved.target.mapPoint = draggingMapPoint.previousPoint;
    requestMapDragDraw();
  }
  draggingMapPoint = null;
}

function startMapCrosshairDrag(event) {
  if (mapToolMode !== "edit" || mapViewportLocked) return;
  event.preventDefault();
  event.stopPropagation();
  elements.mapCrosshair.setPointerCapture?.(event.pointerId);
  mapCrosshairDrag = { pointerId: event.pointerId };
  elements.mapCrosshair.classList.add("dragging");
  setMapCrosshairFromClientPoint(event.clientX, event.clientY);
}

function moveMapCrosshairDrag(event) {
  if (!mapCrosshairDrag || mapCrosshairDrag.pointerId !== event.pointerId) return;
  event.preventDefault();
  setMapCrosshairFromClientPoint(event.clientX, event.clientY);
}

function endMapCrosshairDrag(event) {
  if (!mapCrosshairDrag || mapCrosshairDrag.pointerId !== event.pointerId) return;
  event.preventDefault();
  elements.mapCrosshair.releasePointerCapture?.(event.pointerId);
  mapCrosshairDrag = null;
  elements.mapCrosshair.classList.remove("dragging");
}

function startMapTouchPointer(event) {
  if (!activeSite?.map) return;
  elements.mapStageWrap.setPointerCapture?.(event.pointerId);
  activeMapPointers.set(event.pointerId, mapTouchPoint(event));
  if (mapViewportLocked) {
    const point = mapTouchPoint(event);
    mapTouchGesture = {
      pointerId: event.pointerId,
      point,
      startPoint: point,
      startScrollLeft: elements.mapStageWrap.scrollLeft,
      startScrollTop: elements.mapStageWrap.scrollTop,
      hit: event.target === elements.mapCanvas ? hitMapPoint(event) : null,
      moved: false,
      locked: true
    };
    return;
  }
  if (activeMapPointers.size >= 2) {
    clearMapLongPress();
    cancelMapPointDrag();
    mapTouchGesture = null;
    const points = Array.from(activeMapPointers.values()).slice(0, 2);
    mapPinchGesture = {
      startZoom: mapZoom,
      startDistance: Math.max(1, mapTouchDistance(points))
    };
    return;
  }
  const hit = event.target === elements.mapCanvas ? hitMapPoint(event) : null;
  const hitRef = mapTargetRefFromHit(hit);
  if (mapToolMode === "edit" && hit?.point && sameMapTargetRef(hitRef, currentMapTargetRef())) {
    draggingMapPoint = {
      pointerId: event.pointerId,
      targetRef: hitRef,
      startPoint: mapTouchPoint(event),
      startCanvasPoint: mapCanvasPoint(event),
      previousPoint: { ...hit.point },
      moved: false
    };
    mapTouchGesture = null;
    return;
  }
  mapTouchGesture = {
    pointerId: event.pointerId,
    point: mapTouchPoint(event),
    startPoint: mapTouchPoint(event),
    startScrollLeft: elements.mapStageWrap.scrollLeft,
    startScrollTop: elements.mapStageWrap.scrollTop,
    hit,
    moved: false,
    longPressTriggered: false
  };
}

function moveMapTouchPointer(event) {
  if (!activeMapPointers.has(event.pointerId)) return;
  activeMapPointers.set(event.pointerId, mapTouchPoint(event));
  if (mapViewportLocked) {
    event.preventDefault();
    if (mapTouchGesture?.pointerId === event.pointerId) {
      const dx = event.clientX - mapTouchGesture.startPoint.clientX;
      const dy = event.clientY - mapTouchGesture.startPoint.clientY;
      if (Math.hypot(dx, dy) > 10) mapTouchGesture.moved = true;
    }
    return;
  }
  if (mapPinchGesture && activeMapPointers.size >= 2) {
    clearMapLongPress();
    const points = Array.from(activeMapPointers.values()).slice(0, 2);
    const midpoint = mapTouchMidpoint(points);
    const anchorPoint = normalizeMapPoint(mapCanvasPoint(midpoint));
    const distance = Math.max(1, mapTouchDistance(points));
    setMapZoomValue(mapPinchGesture.startZoom * (distance / mapPinchGesture.startDistance), anchorPoint, midpoint);
    return;
  }
  if (draggingMapPoint?.pointerId === event.pointerId) {
    const dxClient = event.clientX - draggingMapPoint.startPoint.clientX;
    const dyClient = event.clientY - draggingMapPoint.startPoint.clientY;
    if (!draggingMapPoint.moved && Math.hypot(dxClient, dyClient) <= 6) return;
    event.preventDefault();
    draggingMapPoint.moved = true;
    const resolved = resolveMapTargetRef(draggingMapPoint.targetRef);
    const currentPoint = mapCanvasPoint(event);
    if (!resolved || !currentPoint.width || !currentPoint.height) return;
    resolved.target.mapPoint = mapPointForCurrentPage({
      ...draggingMapPoint.previousPoint,
      x: draggingMapPoint.previousPoint.x + currentPoint.x - draggingMapPoint.startCanvasPoint.x,
      y: draggingMapPoint.previousPoint.y + currentPoint.y - draggingMapPoint.startCanvasPoint.y
    }, draggingMapPoint.previousPoint);
    requestMapDragDraw();
    return;
  }
  if (!mapTouchGesture || mapTouchGesture.pointerId !== event.pointerId) return;
  mapTouchGesture.point = mapTouchPoint(event);
  const dx = event.clientX - mapTouchGesture.startPoint.clientX;
  const dy = event.clientY - mapTouchGesture.startPoint.clientY;
  const movedEnough = Math.hypot(dx, dy) > 10;
  if (!movedEnough) return;
  clearMapLongPress();
  mapTouchGesture.moved = true;
  elements.mapStageWrap.scrollLeft = mapTouchGesture.startScrollLeft - dx;
  elements.mapStageWrap.scrollTop = mapTouchGesture.startScrollTop - dy;
}

function endMapTouchPointer(event) {
  if (activeMapPointers.has(event.pointerId)) {
    activeMapPointers.delete(event.pointerId);
    elements.mapStageWrap.releasePointerCapture?.(event.pointerId);
  }
  clearMapLongPress();
  if (draggingMapPoint?.pointerId === event.pointerId) {
    const drag = draggingMapPoint;
    draggingMapPoint = null;
    const resolved = resolveMapTargetRef(drag.targetRef);
    if (resolved && drag.moved && event.type !== "pointercancel") {
      const saved = saveMapTargetRef(drag.targetRef);
      if (saved) {
        lastMapWorkflowAction = { targetRef: drag.targetRef, previousPoint: drag.previousPoint };
        mapToolMode = "view";
        mapViewportLocked = true;
        saveUiState();
      } else {
        resolved.target.mapPoint = drag.previousPoint;
      }
      renderMap();
    } else if (resolved && drag.moved) {
      resolved.target.mapPoint = drag.previousPoint;
      renderMap();
    }
    if (activeMapPointers.size < 2) mapPinchGesture = null;
    if (!activeMapPointers.size) mapTouchGesture = null;
    return;
  }
  const isTap = mapTouchGesture &&
    mapTouchGesture.pointerId === event.pointerId &&
    !mapTouchGesture.moved &&
    event.type !== "pointercancel" &&
    !["scale", "measure"].includes(mapToolMode);
  const tappedHit = isTap ? mapTouchGesture.hit || hitMapPoint(event) : null;
  if (activeMapPointers.size < 2) mapPinchGesture = null;
  if (!activeMapPointers.size) mapTouchGesture = null;
  // 確認画面が出ている間に指の状態が残らないよう、片付けてから処理する。
  tapMapPoint(tappedHit);
}

function startMapPointer(event) {
  // 図面の上に重ねたボタン(10m線の設定・配置など)を押した指は、図面の移動として扱わない
  // (図面側が指を捕まえると、ボタンに click が届かないことがあるため)。
  if (event.target.closest?.("button")) return;
  if (canHandleTouchMap(event)) {
    startMapTouchPointer(event);
    return;
  }
  if (!activeSite?.map) return;
  if (["scale", "measure"].includes(mapToolMode)) return;
  tapMapPoint(hitMapPoint(event));
}

function moveMapPointer(event) {
  if (canHandleTouchMap(event)) {
    moveMapTouchPointer(event);
    return;
  }
}

function endMapPointer(event) {
  if (canHandleTouchMap(event)) {
    endMapTouchPointer(event);
    return;
  }
}

function clearCurrentMapPoint() {
  const target = currentMapTarget();
  if (!target) return;
  const previousPoint = target.mapPoint;
  target.mapPoint = null;
  if (!saveCurrentMapTarget()) target.mapPoint = previousPoint;
  renderMap();
}

async function exportMapImage() {
  if (!activeSite?.map) {
    window.alert("出力する図面がありません。");
    return;
  }
  const pages = syncSiteMapPages(activeSite);
  const currentMap = activeSite.map;
  try {
    for (const [index, map] of pages.entries()) {
      activeSite.map = map;
      const canvas = await createMapExportCanvas();
      const blob = await canvasBlob(canvas, "image/png");
      const suffix = pages.length > 1 ? `_${index + 1}枚目` : "";
      await saveOrDownloadFile(blob, `${fileSafeName(activeSite?.name || "未設定現場")}_プロット図${suffix}.png`, "image/png");
    }
  } finally {
    activeSite.map = currentMap;
  }
}

async function buildMapPdfFile() {
  if (!activeSite?.map) return { error: "no-map", message: "出力する図面がありません。" };
  const images = [];
  const currentMap = activeSite.map;
  try {
    for (const map of syncSiteMapPages(activeSite)) {
      activeSite.map = map;
      const canvas = await createMapExportCanvas();
      const jpegBlob = await canvasBlob(canvas, "image/jpeg", 0.92);
      images.push({ jpegBytes: new Uint8Array(await jpegBlob.arrayBuffer()), width: canvas.width, height: canvas.height });
    }
  } finally {
    activeSite.map = currentMap;
  }
  const { makeJpegImagesPdf } = await import("./src/services/pdf-export.js");
  const pdfBytes = makeJpegImagesPdf(images);
  return {
    file: {
      blob: new Blob([pdfBytes], { type: "application/pdf" }),
      fileName: `${fileSafeName(activeSite?.name || "未設定現場")}_プロット図.pdf`,
      mimeType: "application/pdf"
    }
  };
}

async function exportMapPdf() {
  const result = await buildMapPdfFile();
  if (result.error) {
    window.alert(result.message);
    return;
  }
  await saveOrDownloadFile(result.file.blob, result.file.fileName, result.file.mimeType);
}

async function createMapExportCanvas() {
  const image = await mapImage();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);
  drawMapHelpers(context, canvas.width, canvas.height);
  drawMapPoints(context, canvas.width, canvas.height, { mode: "export" });
  return canvas;
}

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Canvas export failed")), type, quality);
  });
}

function photoListItem(photo, index, group) {
  const size = photo.compressedSize ? ` / ${formatBytes(photo.compressedSize)}` : "";
  const dimensions = photo.width && photo.height ? ` / ${photo.width}x${photo.height}` : "";
  const label = group === "rock" ? photoKindLabel(photo.kind) : `状況: ${situationLabel(photo, index)}`;
  const outputPath = photoOutputPath(photo, group, index);
  const src = photo.previewUrl || photo.dataUrl || "";
  return `
    <article class="photo-item">
      <button class="photo-thumb" type="button" data-photo-view="${group}:${index}" aria-label="${escapeHtml(label)}を拡大表示">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(label)}">
      </button>
      <div>
        <strong>${label}</strong>
        <span>${photo.name}${size}${dimensions}</span>
        <span class="photo-path">ZIP: ${escapeHtml(outputPath)}</span>
        <div class="photo-item-actions">
          <button class="photo-delete" type="button" data-photo-delete="${group}:${index}">削除...</button>
        </div>
      </div>
    </article>
  `;
}

function displayValue(field, value, focus) {
  if (field.type === "comment" && !value) return focus ? "未選択(SIでコメント入力)" : "未選択";
  if (!value) return "未入力";
  if (field.type === "comment") return commentDisplayValue(field, focus);
  if (field.id === "stoneType") return value === "rolling" ? "転石" : "浮石";
  if (field.id === "workType") {
    const match = field.choices.find((choice) => choice.value === value);
    return match ? match.label : value;
  }
  return !focus && field.unit ? `${value}${field.unit}` : value;
}

function commentChoicesForField(field) {
  if (field.type !== "comment") return field.choices || [];
  return commentChoices[currentRecord().values.stoneType] || [];
}

const maxCommentSelections = 2;

// 選んだコメント番号(選んだ順)。1つ目は commentA、2つ目は commentB。
function selectedCommentCodes(record = currentRecord()) {
  const values = record.values || {};
  return [values.commentA, values.commentB].map((code) => String(code || "")).filter(Boolean);
}

function commentDisplayValue(field, focus) {
  const codes = selectedCommentCodes();
  if (!focus) return codes.join("・");
  const choices = commentChoicesForField(field);
  return codes
    .map((code) => {
      const match = choices.find(([choiceCode]) => choiceCode === code);
      return match ? `${code} ${match[1]}` : code;
    })
    .join(" / ");
}

// コメントの選択を保存する(戻すボタンで1操作ずつ戻せるようにする)。
function setCommentSelection(codes) {
  const record = currentRecord();
  const beforeValues = { ...record.values };
  const nextA = codes[0] || "";
  const nextB = codes[1] || "";
  if (String(beforeValues.commentA || "") === nextA && String(beforeValues.commentB || "") === nextB) return;
  const previousUndoState = lastValueState;
  lastValueState = { siteId: activeSiteId, recordNo: record.no, fieldId: "commentA", values: beforeValues };
  record.values.commentA = nextA;
  record.values.commentB = nextB;
  record.values.photoBookCommentA = "";
  record.values.photoBookCommentB = "";
  if (!saveRecords()) {
    record.values = beforeValues;
    lastValueState = previousUndoState;
    showStorageFullWarning();
  }
  render();
}

function toggleCommentSelection(code) {
  const codes = selectedCommentCodes();
  if (codes.includes(code)) {
    setCommentSelection(codes.filter((selected) => selected !== code));
    return;
  }
  if (codes.length >= maxCommentSelections) {
    // 3つ目は選ばない。案内を赤く光らせて、先に外すよう知らせる。
    const guide = elements.quickRow.querySelector(".comment-guide");
    if (guide) {
      guide.textContent = `${maxCommentSelections}つまでです。選び直すときは先に外してください`;
      guide.classList.add("warn");
    }
    return;
  }
  setCommentSelection([...codes, code]);
}

function appendKey(key) {
  const field = currentField();
  if (field.type === "comment") {
    toggleCommentSelection(String(key));
    return;
  }
  if (field.type === "choice") {
    setCurrentValue(key);
    moveField(1);
    return;
  }

  if (field.type === "decimal1") {
    setCurrentValue(appendDecimalKey(currentValue(), key));
    return;
  }

  if (field.id === "rockSlope" || field.id === "slope") {
    const nextSlope = appendSlopeKey(currentValue(), key, field);
    if (nextSlope !== currentValue()) setCurrentValue(nextSlope);
    return;
  }

  const nextValue = appendIntegerKey(currentValue(), key, field);
  if (nextValue !== currentValue()) setCurrentValue(nextValue);
}

// 勾配は1つ目の数字を十の位、2つ目を一の位として入れる(4→40、続けて5→45)。
function appendSlopeKey(value, key, field = {}) {
  if (!/^\d$/.test(key)) return value;
  const digit = Number(key);
  let next;
  if (!value) next = digit * 10;
  else if (/^\d+$/.test(value) && Number(value) % 10 === 0) next = Number(value) + digit;
  else return value;
  if (Number.isFinite(field.max) && next > field.max) return value;
  return String(next);
}

function backspaceSlopeValue(value) {
  if (!/^\d+$/.test(value)) return value.slice(0, -1);
  const number = Number(value);
  if (number % 10 !== 0) return String(number - (number % 10));
  return "";
}

function appendIntegerKey(value, key, field = {}) {
  if (key === "." || !/^\d$/.test(key) || value.length >= 4) return value;
  const nextValue = value === "0" ? key : value + key;
  if (Number.isFinite(field.max) && Number(nextValue) > field.max) return value;
  if (Number.isFinite(field.min) && Number(nextValue) < field.min) return value;
  return nextValue;
}

function isNumericField(field) {
  return field.type === "decimal1" || field.type === "integer";
}

// 寸法は小数第一位から入れる(1→0.1、続けて2→1.2、5→12.5)。小数点キーは使わない。
const DECIMAL1_MAX_TENTHS = 9999;

function decimalTenths(value) {
  const number = Number(String(value || "").replace(/\.$/, ""));
  return Number.isFinite(number) ? Math.round(number * 10) : 0;
}

function appendDecimalKey(value, key) {
  if (!/^\d$/.test(key)) return value;
  const next = (value ? decimalTenths(value) * 10 : 0) + Number(key);
  if (next > DECIMAL1_MAX_TENTHS) return value;
  return (next / 10).toFixed(1);
}

function backspaceDecimalValue(value) {
  const next = Math.floor(decimalTenths(value) / 10);
  return next > 0 ? (next / 10).toFixed(1) : "";
}

function normalizeFieldBeforeMove() {
  const field = currentField();
  const value = currentValue();
  if (field.type === "decimal1" && value) {
    const normalized = value.endsWith(".") ? `${value}0` : value;
    const before = currentRecord().values[field.id];
    currentRecord().values[field.id] = normalized;
    if (!saveRecords()) currentRecord().values[field.id] = before;
  }
}

function backspace() {
  const value = currentValue();
  const field = currentField();
  if (field.type === "decimal1") {
    setCurrentValue(backspaceDecimalValue(value));
    return;
  }
  if (field.id === "rockSlope" || field.id === "slope") {
    setCurrentValue(backspaceSlopeValue(value));
    return;
  }
  setCurrentValue(value.slice(0, -1));
}

function moveField(delta) {
  normalizeFieldBeforeMove();
  const visible = visibleFields();
  const nextVisibleIndex = Math.max(0, Math.min(visible.length - 1, currentVisibleIndex() + delta));
  activeFieldIndex = fields.indexOf(visible[nextVisibleIndex]);
  render();
}

function setAppView(view) {
  if (view === "map") {
    openMapModal();
    return;
  }
  activeAppView = view || "input";
  saveUiState();
  closePhotoMenu();
  render();
}

window.rockfallNavigate = setAppView;

function selectRecord(index) {
  normalizeFieldBeforeMove();
  closePhotoMenu();
  activeRecordIndex = Math.max(0, Math.min(Number(index) || 0, records.length - 1));
  activeFieldIndex = 0;
  saveUiState();
  render();
}

function moveRecord(delta) {
  selectRecord(activeRecordIndex + delta);
}

function addRecord() {
  normalizeFieldBeforeMove();
  const missing = missingPhotoLabels();
  if (missing.length && !window.confirm(`未撮影の写真があります: ${missing.join("・")}\n新規落石へ進みますか？`)) return;
  const nextNo = records.length ? Math.max(...records.map((record) => record.no)) + 1 : 1;
  const previousIndex = activeRecordIndex;
  const previousFieldIndex = activeFieldIndex;
  records.push(createRecord(nextNo));
  activeRecordIndex = records.length - 1;
  activeFieldIndex = 0;
  if (!saveRecords()) {
    records.pop();
    activeRecordIndex = previousIndex;
    activeFieldIndex = previousFieldIndex;
    showStorageFullWarning();
    render();
    return;
  }
  render();
  requestAnimationFrame(() => {
    elements.recordStrip.scrollLeft = elements.recordStrip.scrollWidth;
  });
  maybeSaveInternalBackup();
}

function maybeSaveInternalBackup() {
  if (records.length % appSettings.backupStep !== 0) return;
  saveInternalBackup("auto");
}

async function exportCsv() {
  normalizeFieldBeforeMove();
  const headers = exportFields.map(([label]) => label);
  const rows = records.map((record, index) => exportFields.map(([, getter]) => getter(record, index)));
  const csv = [headers, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  await saveOrDownloadFile(blob, `${fileSafeName(activeSite?.name || "未設定現場")}_落石入力シート.csv`, "text/csv;charset=utf-8");
}

async function exportListCsv() {
  normalizeFieldBeforeMove();
  const headers = [
    "ブロック",
    "番号",
    "種別",
    "評価点",
    "安定度",
    "個数",
    "石の形状",
    "高さ",
    "幅",
    "奥行き",
    "石勾配",
    "斜面勾配",
    "写真帳コメントA",
    "写真帳コメントB",
    "予防工種類",
    "予防工範囲A",
    "予防工範囲B",
    "その他",
    "写真ファイル名"
  ];
  const rows = records.map((record) => listCsvRow(record));
  const csv = [headers, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  await saveOrDownloadFile(blob, `${fileSafeName(activeSite?.name || "未設定現場")}_落石一覧.csv`, "text/csv;charset=utf-8");
}

function listCsvRow(record) {
  const values = record.values || {};
  const count = Number(values.count || 0);
  const typeLabel = values.stoneType === "floating" ? "浮石" : values.stoneType === "rolling" ? "転石" : "";
  const groupLabel = count && count !== 1 ? "群" : "";
  return [
    "－",
    record.no,
    `${typeLabel}${groupLabel}`,
    "",
    values.stability || "",
    values.count || "",
    "角状体",
    decimalLength(values.height),
    decimalLength(values.width),
    decimalLength(values.depth),
    values.rockSlope || "",
    values.slope || "",
    values.commentA || "",
    values.commentB || "",
    values.workType || "",
    values.workType === "3" ? decimalLength(values.workRangeA) : "",
    values.workType === "3" ? decimalLength(values.workRangeB) : "",
    "",
    (record.photos || []).map((photo) => photo.name || photo.fileName || "").filter(Boolean).join(" / ")
  ];
}

// 転記Excelを作る。保存はしない。テンプレート読込などの失敗は例外として呼び出し元へ返す。
async function buildExcelWorkbookFile() {
  normalizeFieldBeforeMove();
  if (records.length > excelTemplateRecordLimit) {
    return { error: "too-many", message: `転記Excelはテンプレートの一覧行数に合わせて${excelTemplateRecordLimit}件まで出力します。501件以上は現場を分けるか、テンプレートの行数拡張が必要です。` };
  }
  const response = await fetch("templates/template-tousa-tenki.xlsx");
  if (!response.ok) throw new Error("template not found");
  const templateBytes = new Uint8Array(await response.arrayBuffer());
  const entries = await unzipEntries(templateBytes);
  const updatedEntries = [];
  for (const entry of entries) {
    if (entry.path === "xl/calcChain.xml") continue;
    if (entry.path === "xl/worksheets/sheet1.xml") {
      updatedEntries.push({ path: entry.path, bytes: textToUtf8Bytes(updateInputSheetXml(utf8Text(entry.bytes))) });
      continue;
    }
    if (entry.path === "xl/worksheets/sheet2.xml") {
      updatedEntries.push({ path: entry.path, bytes: textToUtf8Bytes(trimListSheetXml(utf8Text(entry.bytes))) });
      continue;
    }
    if (entry.path === "xl/workbook.xml") {
      updatedEntries.push({ path: entry.path, bytes: textToUtf8Bytes(updateWorkbookForExcelExport(utf8Text(entry.bytes))) });
      continue;
    }
    if (entry.path === "[Content_Types].xml") {
      updatedEntries.push({ path: entry.path, bytes: textToUtf8Bytes(removeCalcChainContentType(utf8Text(entry.bytes))) });
      continue;
    }
    updatedEntries.push(entry);
  }
  const xlsxBytes = await makeZip(updatedEntries).arrayBuffer();
  return {
    file: {
      blob: new Blob([xlsxBytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      fileName: `${fileSafeName(activeSite?.name || "未設定現場")}_踏査転記.xlsx`,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }
  };
}

async function exportExcelWorkbook() {
  try {
    const result = await buildExcelWorkbookFile();
    if (result.error) {
      window.alert(result.message);
      return;
    }
    await saveOrDownloadFile(result.file.blob, result.file.fileName, result.file.mimeType);
  } catch {
    window.alert("転記Excelを作成できませんでした。テンプレートまたは保存先を確認してください。");
  }
}

function excelInputRow(record) {
  const values = record.values || {};
  return [
    record.no,
    excelTenthLength(values.height),
    excelTenthLength(values.width),
    excelTenthLength(values.depth),
    values.count || "",
    slopeLength(values.rockSlope),
    slopeLength(values.slope),
    values.stoneType === "rolling" ? values.stability || "" : "",
    values.stoneType === "floating" ? values.stability || "" : "",
    values.commentA || "",
    values.commentB || "",
    values.workType || "",
    values.workType === "3" ? decimalLength(values.workRangeA) : "",
    values.workType === "3" ? decimalLength(values.workRangeB) : "",
    ""
  ];
}

function updateInputSheetXml(xml) {
  let updated = xml;
  const rows = records.map((record) => excelInputRow(record));
  for (let index = 0; index < excelTemplateRecordLimit; index += 1) {
    const rowNumber = index + 9;
    const rowValues = rows[index] || [index + 1, "", "", "", "", "", "", "", "", "", "", "", "", "", ""];
    updated = replaceWorksheetRow(updated, rowNumber, rowValues);
  }
  return updated;
}

function trimListSheetXml(xml) {
  let updated = xml;
  const firstUnusedRow = 9 + records.length;
  for (let rowNumber = firstUnusedRow; rowNumber <= 508; rowNumber += 1) {
    updated = updated.replace(new RegExp(`<row r="${rowNumber}"[\\s\\S]*?<\\/row>`), "");
  }
  return updated;
}

function replaceWorksheetRow(xml, rowNumber, values) {
  const rowPattern = new RegExp(`<row r="${rowNumber}"[\\s\\S]*?<\\/row>`);
  const match = xml.match(rowPattern);
  if (!match) return xml;
  let rowXml = match[0];
  "ABCDEFGHIJKLMNO".split("").forEach((column, index) => {
    rowXml = replaceWorksheetCell(rowXml, column, rowNumber, values[index]);
  });
  return xml.replace(match[0], rowXml);
}

function replaceWorksheetCell(rowXml, column, rowNumber, value) {
  const ref = `${column}${rowNumber}`;
  const cellPattern = new RegExp(`<c r="${ref}"[^>]*(?:\\/>|>[\\s\\S]*?<\\/c>)`);
  const match = rowXml.match(cellPattern);
  if (!match) return rowXml;
  const openTag = match[0].match(/^<c\b[^>]*>/)?.[0] || match[0].replace(/\/>$/, ">");
  const attrs = openTag
    .replace(/^<c\b/, "")
    .replace(/\/?>$/, "")
    .replace(/\s+t="[^"]*"/g, "");
  return rowXml.replace(match[0], worksheetCellXml(attrs, value));
}

function worksheetCellXml(attrs, value) {
  if (value === "" || value === null || value === undefined) return `<c${attrs}/>`;
  const text = String(value);
  if (isNumericCellValue(text)) return `<c${attrs}><v>${text}</v></c>`;
  return `<c${attrs} t="inlineStr"><is><t>${escapeXml(text)}</t></is></c>`;
}

function isNumericCellValue(value) {
  return /^-?\d+(?:\.\d+)?$/.test(String(value));
}

function updateWorkbookForExcelExport(xml) {
  return forceWorkbookRecalc(updateListPrintArea(xml));
}

function updateListPrintArea(xml) {
  const endRow = Math.max(8, 16 + records.length);
  return xml.replace(
    /<definedName name="_xlnm\.Print_Area" localSheetId="1">[^<]*<\/definedName>/,
    `<definedName name="_xlnm.Print_Area" localSheetId="1">一覧!$B$2:$M$${endRow}</definedName>`
  );
}

function forceWorkbookRecalc(xml) {
  if (/<calcPr\b[^>]*\/>/.test(xml)) {
    return xml.replace(/<calcPr\b[^>]*\/>/, '<calcPr calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>');
  }
  if (/<calcPr\b[^>]*>[\s\S]*?<\/calcPr>/.test(xml)) {
    return xml.replace(/<calcPr\b[^>]*>[\s\S]*?<\/calcPr>/, '<calcPr calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/>');
  }
  return xml.replace("</workbook>", '<calcPr calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"/></workbook>');
}

function removeCalcChainContentType(xml) {
  return xml.replace(/<Override PartName="\/xl\/calcChain\.xml"[^>]*\/>/, "");
}

async function exportBackup() {
  if (!activeSite) return false;
  normalizeFieldBeforeMove();
  const backup = createBackupPayload();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
  const saved = await saveOrDownloadFile(blob, `${fileSafeName(activeSite.name)}_落石バックアップ.json`, "application/json;charset=utf-8");
  if (!saved && capacitorPlugin("Filesystem")) return false;
  markBackupTimestamp("manual");
  markBackupDone("json");
  return true;
}

function createBackupPayload() {
  const exportedAt = new Date().toISOString();
  return {
    app: "rockfall-field-log",
    version: appBackupVersion,
    exportedAt,
    site: {
      id: activeSite.id,
      name: activeSite.name,
      createdAt: activeSite.createdAt,
      updatedAt: activeSite.updatedAt,
      records,
      energyDefaults: normalizeEnergyDefaults(activeSite.energyDefaults),
      situationPhotos,
      map: activeSite.map || null,
      ...storedMapPages(activeSite),
      plot: activeSite.plot || null,
      backup: normalizeBackupState(activeSite.backup)
    }
  };
}

async function restoreBackup(file) {
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    const restoredSite = normalizeBackupSite(backup);
    sites.push(restoredSite);
    if (!saveSitesIndex() || !saveSiteData(restoredSite)) {
      sites.pop();
      render();
      return;
    }
    bindActiveSite(restoredSite.id);
    closeSiteModal();
    render();
  } catch {
    window.alert("バックアップファイルを読み込めませんでした。");
  }
}

async function importCsvSite(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const recordsFromCsv = recordsFromInputCsv(text);
    if (!recordsFromCsv.length) throw new Error("empty csv");
    const now = new Date().toISOString();
    const baseName = String(file.name || "CSV取込現場").replace(/\.[^.]+$/, "");
    const importedSite = normalizeSite({
      id: createSiteId(),
      name: uniqueSiteName(baseName),
      createdAt: now,
      updatedAt: now,
      records: recordsFromCsv,
      situationPhotos: [],
      map: null,
      backup: normalizeBackupState({})
    }, false);
    sites.push(importedSite);
    if (!saveSitesIndex() || !saveSiteData(importedSite)) {
      sites.pop();
      render();
      return;
    }
    bindActiveSite(importedSite.id);
    closeSiteModal();
    render();
    window.alert(`CSVから${recordsFromCsv.length}件を新しい現場として取り込みました。`);
  } catch {
    window.alert("CSVを読み込めませんでした。入力CSV形式か、文字コードを確認してください。");
  }
}

async function importSiteFolder(fileList, options = {}) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  try {
    const csvFile = findImportCsvFile(files);
    const { pickImportRockPhotos: classifyImportRockPhotos } = await import("./src/services/import-photos.js");
    const photoGroups = groupImportPhotoFiles(files);
    const recordsFromCsv = csvFile ? recordsFromInputCsv(await csvFile.text()) : [];
    const recordsFromFolders = [...photoGroups.keys()]
      .sort((a, b) => a - b)
      .map((no) => normalizeRecord({ no, values: {}, photos: [] }));
    if (!recordsFromCsv.length && !recordsFromFolders.length) {
      window.alert("現場一式内に落石写真または落石情報CSVが見つかりませんでした。");
      return;
    }
    const hasPhotos = photoGroups.size > 0;
    const filesystem = capacitorPlugin("Filesystem");
    if (hasPhotos && !filesystem?.writeFile) {
      window.alert("写真込みの現場一式取込はPixelアプリ版で実行してください。CSVだけならCSV取込を使えます。");
      return;
    }
    const now = new Date().toISOString();
    const siteId = createSiteId();
    let failedPhotoCount = 0;
    const importedRecords = (recordsFromCsv.length ? recordsFromCsv : recordsFromFolders)
      .map((record) => normalizeRecord({ ...record, photos: [] }));
    const rockPhotoTasks = [];
    for (const record of importedRecords) {
      const group = photoGroups.get(Number(record.no));
      if (!group?.length) continue;
      const picked = classifyImportRockPhotos(group);
      for (const { kind, file, fileName, relativePath } of picked) {
        rockPhotoTasks.push(async () => {
          const photo = await createImportedRockPhoto({ siteId, recordNo: record.no, kind, file, fileName, relativePath, now });
          return { record, photo };
        });
      }
    }
    const importedRockPhotos = await mapWithConcurrency(rockPhotoTasks, appSettings.importConcurrency, async (task) => {
      try {
        return await task();
      } catch {
        failedPhotoCount += 1;
        return null;
      }
    });
    for (const result of importedRockPhotos) {
      if (result) result.record.photos.push(result.photo);
    }
    const situationFiles = findImportSituationPhotos(files);
    const importedSituationPhotos = (await mapWithConcurrency(situationFiles, appSettings.importConcurrency, async (file) => {
        try {
          return await createImportedSituationPhoto({ siteId, file, now });
        } catch {
          failedPhotoCount += 1;
          return null;
        }
      })).filter(Boolean);
    const importedSite = normalizeSite({
      id: siteId,
      name: uniqueSiteName(options.siteName || importSiteName(csvFile || files[0])),
      createdAt: now,
      updatedAt: now,
      records: importedRecords,
      situationPhotos: importedSituationPhotos,
      map: null,
      backup: normalizeBackupState({})
    }, false);
    sites.push(importedSite);
    if (!saveSitesIndex() || !saveSiteData(importedSite)) {
      sites.pop();
      render();
      return;
    }
    bindActiveSite(importedSite.id);
    closeSiteModal();
    render();
    const importedPhotoCount = importedRecords.reduce((sum, record) => sum + (record.photos?.length || 0), 0);
    const failedText = failedPhotoCount ? `\n読込失敗: ${failedPhotoCount}枚` : "";
    const dataNote = recordsFromCsv.length ? "" : "\n落石入力値: 写真フォルダからの取込のため空欄";
    window.alert(`現場一式を取り込みました。\n落石: ${importedRecords.length}件\n落石写真: ${importedPhotoCount}枚\n状況写真: ${importedSituationPhotos.length}枚${dataNote}${failedText}`);
  } catch {
    window.alert("現場一式を読み込めませんでした。CSVと数字フォルダの構成を確認してください。");
  }
}

async function mapWithConcurrency(items, concurrency, worker) {
  const input = Array.from(items || []);
  const results = new Array(input.length);
  let nextIndex = 0;
  async function run() {
    while (nextIndex < input.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await worker(input[index], index);
    }
  }
  const workerCount = Math.min(Math.max(1, Number(concurrency) || 1), input.length);
  await Promise.all(Array.from({ length: workerCount }, () => run()));
  return results;
}

async function importSiteZips(fileList) {
  const zipFiles = Array.from(fileList || []);
  if (!zipFiles.length) return;
  try {
    const files = [];
    for (const zipFile of zipFiles) {
      const bytes = new Uint8Array(await zipFile.arrayBuffer());
      const entries = await unzipEntries(bytes);
      files.push(...entries
        .filter((entry) => !entry.path.endsWith("/"))
        .map((entry) => zipEntryToImportFile(entry)));
    }
    const siteNames = new Set(zipFiles.map((file) => importSiteNameFromZipName(file.name)).filter(Boolean));
    if (siteNames.size > 1) {
      window.alert("異なる現場名のZIPが混在しています。同じ現場の分割ZIPだけを選択してください。");
      return;
    }
    await importSiteFolder(files, { siteName: [...siteNames][0] || "" });
  } catch {
    window.alert("現場ZIP一式を読み込めませんでした。同じ現場の写真ZIPとCSV ZIPをまとめて選択してください。");
  }
}

function importSiteNameFromZipName(name) {
  return String(name || "")
    .replace(/\.zip$/i, "")
    .replace(/_(?:\d{8}_)?(?:写真\d+-\d+|写真|CSV)$/i, "")
    .trim();
}

function zipEntryToImportFile(entry) {
  const name = entry.path.split(/[\\/]/).filter(Boolean).pop() || "file";
  const type = /\.csv$/i.test(name) ? "text/csv" : /^.+\.jpe?g$/i.test(name) ? "image/jpeg" : "application/octet-stream";
  const blob = new Blob([entry.bytes], { type });
  blob.name = name;
  blob.importPath = entry.path;
  blob.lastModified = Date.now();
  return blob;
}

function findImportCsvFile(files) {
  const csvFiles = files
    .filter((file) => /\.csv$/i.test(file.name || ""))
    .filter((file) => !/写真ログ|状況写真ログ/i.test(file.name || importRelativePath(file)));
  if (!csvFiles.length) return null;
  return csvFiles.sort((a, b) => {
    const scoreDiff = importCsvScore(b) - importCsvScore(a);
    if (scoreDiff) return scoreDiff;
    return importPathDepth(a) - importPathDepth(b);
  })[0];
}

function importCsvScore(file) {
  const path = importRelativePath(file);
  const name = file.name || path;
  if (/写真ログ|状況写真ログ/i.test(name)) return -10;
  if (/落石情報|入力|input/i.test(name)) return 10;
  return 0;
}

function importSiteName(file) {
  const path = importRelativePath(file);
  const root = path.split(/[\\/]/).filter(Boolean)[0] || "";
  return String(root || file.name || "現場一式取込").replace(/\.[^.]+$/, "");
}

function importRelativePath(file) {
  return file.importPath || file.webkitRelativePath || file.relativePath || file.name || "";
}

function importPathDepth(file) {
  return importRelativePath(file).split(/[\\/]/).filter(Boolean).length;
}

function groupImportPhotoFiles(files) {
  const groups = new Map();
  for (const file of files) {
    if (!/^image\/|\.jpe?g$/i.test(file.type || file.name || "")) continue;
    const segments = importRelativePath(file).split(/[\\/]/).filter(Boolean);
    const folder = [...segments].reverse().slice(1).find((segment) => /^\d+$/.test(segment));
    if (!folder) continue;
    const no = Number(folder);
    if (!Number.isInteger(no) || no < 1) continue;
    if (!groups.has(no)) groups.set(no, []);
    groups.get(no).push(file);
  }
  return groups;
}

function findImportSituationPhotos(files) {
  return files.filter((file) => /^image\/|\.jpe?g$/i.test(file.type || file.name || ""))
    .filter((file) => importRelativePath(file).split(/[\\/]/).includes("状況写真"));
}

async function createImportedRockPhoto({ siteId, recordNo, kind, file, fileName, relativePath, now }) {
  const outputFileName = fileName || standardImportRockPhotoFileName(kind);
  const outputRelativePath = relativePath || standardImportRockPhotoRelativePath(recordNo, kind);
  const sourceUrl = await readFileAsDataUrl(file);
  const image = await loadImage(sourceUrl);
  const standardPhoto = createStandardPhoto(image, photoStandardProfile);
  const compressedSize = estimateDataUrlBytes(standardPhoto.dataUrl);
  const deviceFile = await saveImportedPhotoFileToDevice(sitePhotoStoragePath(siteId, outputRelativePath), standardPhoto.dataUrl);
  return {
    id: `photo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    siteId,
    recordNo: Number(recordNo),
    kind,
    fileName: outputFileName,
    name: outputFileName,
    relativePath: outputRelativePath,
    filePath: deviceFile?.path || "",
    uri: deviceFile?.uri || "",
    previewUrl: deviceFile?.previewUrl || "",
    dataUrl: "",
    width: standardPhoto.width,
    height: standardPhoto.height,
    sizeBytes: Number(file.size || 0),
    compressedSize,
    takenAt: now,
    createdAt: now,
    updatedAt: now,
    format: "image/jpeg",
    standardProfile: photoStandardProfile.name,
    quality: standardPhoto.quality,
    importedFrom: file.name || ""
  };
}

async function createImportedSituationPhoto({ siteId, file, now }) {
  const fileName = file.name || "A_状況写真.jpg";
  const match = fileName.match(/^([A-Z][A-Z0-9]*(?:-\d+)?)_(.*)\.jpe?g$/i);
  const letter = match?.[1]?.toUpperCase() || "A";
  const memo = match?.[2] === "状況写真" ? "" : (match?.[2] || "");
  const relativePath = `状況写真/${fileName}`;
  const photo = await createImportedRockPhoto({
    siteId,
    recordNo: 0,
    kind: "situation",
    file,
    fileName,
    relativePath,
    now
  });
  return normalizeSituationPhoto({ ...photo, letter, memo, relatedRecordNo: null });
}

function importRockPhotoFileName(kind) {
  if (kind === "shape") return "2_縦横.jpg";
  if (kind === "depth") return "3_奥行き.jpg";
  return "1_全景.jpg";
}

function importRockPhotoRelativePath(recordNo, kind) {
  return `落石写真/${Number(recordNo) || 1}/${importRockPhotoFileName(kind)}`;
}

async function saveImportedPhotoFileToDevice(relativePath, dataUrl) {
  const filesystem = capacitorPlugin("Filesystem");
  if (!filesystem?.writeFile) return null;
  const path = `RockfallPhotos/${relativePath}`;
  const base64 = String(dataUrl || "").split(",")[1] || "";
  if (!base64) return null;
  const saved = await filesystem.writeFile({
    path,
    data: base64,
    directory: "DATA",
    recursive: true
  });
  return {
    path,
    uri: saved.uri,
    previewUrl: window.Capacitor?.convertFileSrc && saved.uri ? window.Capacitor.convertFileSrc(saved.uri) : ""
  };
}

function imageFileInfo(file) {
  return new Promise((resolve) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth || 0, height: image.naturalHeight || 0 });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ width: 0, height: 0 });
    };
    image.src = url;
  });
}

function standardImportRockPhotoFileName(kind) {
  if (kind === "shape") return "2_縦横.jpg";
  if (kind === "depth") return "3_奥行き.jpg";
  return "1_全景.jpg";
}

function standardImportRockPhotoRelativePath(recordNo, kind) {
  return `落石写真/${Number(recordNo) || 1}/${standardImportRockPhotoFileName(kind)}`;
}

function recordsFromInputCsv(text) {
  const table = parseCsv(text);
  if (table.length < 2) return [];
  const headers = table[0].map(normalizeCsvHeader);
  return table.slice(1)
    .map((row, index) => recordFromCsvRow(headers, row, index))
    .filter(Boolean);
}

function recordFromCsvRow(headers, row, index) {
  const get = (...names) => {
    for (const name of names) {
      const columnIndex = headers.indexOf(normalizeCsvHeader(name));
      if (columnIndex >= 0) return String(row[columnIndex] ?? "").trim();
    }
    return "";
  };
  const no = Number(get("NO", "No", "番号")) || index + 1;
  const rolling = get("転石");
  const floating = get("浮石");
  const values = {
    height: importDimensionLength(get("高さ")),
    width: importDimensionLength(get("幅")),
    depth: importDimensionLength(get("奥行", "奥行き")),
    count: get("石個数", "個数"),
    rockSlope: importSlopeLength(get("石勾配")),
    slope: importSlopeLength(get("斜面勾配")),
    stoneType: rolling ? "rolling" : floating ? "floating" : "",
    stability: rolling || floating || "",
    commentA: get("A", "写真帳コメントA"),
    commentB: get("B", "写真帳コメントB"),
    workType: importWorkType(get("予防工", "予防工種類")),
    workRangeA: decimalLength(get("予防工寸法A", "予防工範囲A")),
    workRangeB: decimalLength(get("予防工寸法B", "予防工範囲B"))
  };
  if (!Object.values(values).some(Boolean)) return null;
  return normalizeRecord({ no, values, photos: [] });
}

function parseCsv(text) {
  const source = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (quoted) {
      if (char === '"' && next === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\r" || char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      if (char === "\r" && next === "\n") index += 1;
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value !== "") || rows.length === 0) rows.push(row);
  return rows.filter((items) => items.some((value) => String(value).trim() !== ""));
}

function normalizeCsvHeader(value) {
  return String(value || "").replace(/\s+/g, "").trim();
}

function importDimensionLength(value) {
  if (!value) return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return formatCompactNumber(numeric);
}

function importSlopeLength(value) {
  if (!value) return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return formatCompactNumber(numeric * 10);
}

function importWorkType(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const normalized = text.replace(/\s+/g, "");
  const options = {
    "1": "1",
    "2": "2",
    "3": "3",
    "4": "4",
    "除去工": "1",
    "ロープ掛工": "2",
    "ロープ伏工": "3",
    "その他": "4"
  };
  return options[normalized] || text;
}

function normalizeBackupSite(backup) {
  const source = backup?.site || backup;
  if (!source || !source.name || !Array.isArray(source.records)) throw new Error("Invalid backup");
  const now = new Date().toISOString();
  return normalizeSite({
    id: createSiteId(),
    name: uniqueSiteName(source.name),
    createdAt: now,
    updatedAt: now,
    records: source.records,
    energyDefaults: normalizeEnergyDefaults(source.energyDefaults),
    situationPhotos: source.situationPhotos || [],
    map: source.map || null,
    mapPages: source.mapPages,
    mapIndex: source.mapIndex,
    plot: source.plot || null,
    backup: normalizeBackupState(source.backup)
  }, false);
}

function decimalLength(value) {
  if (!value) return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return numeric.toFixed(1);
}

function excelTenthLength(value) {
  if (!value) return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return formatCompactNumber(numeric * 10);
}

function slopeLength(value) {
  if (!value) return "";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return (numeric / 10).toFixed(1);
}

function formatCompactNumber(value) {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toFixed(3)));
}

async function handlePhoto(file) {
  if (!file) return;
  const sourceUrl = await readFileAsDataUrl(file);
  await handlePhotoDataUrl(sourceUrl, file.size);
}

async function handlePhotoDataUrl(sourceUrl, originalSize = 0) {
  const photoRequest = pendingPhoto || { kind: "full" };
  try {
    const image = await loadImage(sourceUrl);
    const takenAt = new Date().toISOString();
    const standardPhoto = createStandardPhoto(image, photoStandardProfile);
    pendingPhotoPreview = {
      request: photoRequest,
      fileSize: originalSize,
      takenAt,
      photo: standardPhoto
    };
    const saved = await saveCapturedPhoto();
    if (!saved) {
      pendingPhotoPreview = null;
      pendingPhoto = null;
      syncHardwareKeyMode();
    }
  } catch {
    window.alert("写真を読み込めませんでした。もう一度撮影してください。");
    pendingPhotoPreview = null;
    pendingPhoto = null;
    syncHardwareKeyMode();
  }
}

function createStandardPhoto(image, profile = photoStandardProfile) {
  const target = targetPhotoBox(image.naturalWidth, image.naturalHeight);
  const scale = Math.min(1, target.maxWidth / image.naturalWidth, target.maxHeight / image.naturalHeight);
  const width = Math.round(image.naturalWidth * scale);
  const height = Math.round(image.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, width, height);
  let dataUrl = "";
  let quality = profile.jpegQuality;
  for (const candidate of photoSaveProfiles) {
    dataUrl = canvas.toDataURL("image/jpeg", candidate.jpegQuality);
    quality = candidate.jpegQuality;
    if (estimateDataUrlBytes(dataUrl) <= (candidate.targetBytes || profile.targetBytes)) break;
  }
  return { dataUrl, width, height, quality };
}

function targetPhotoBox(width, height) {
  return width >= height
    ? { maxWidth: 1200, maxHeight: 900 }
    : { maxWidth: 900, maxHeight: 1200 };
}

function showPhotoViewer(photo, label) {
  const src = photo?.previewUrl || photo?.dataUrl || photo?.fileUri || "";
  if (!src) {
    window.alert("この写真のプレビューを読み込めませんでした。内部保存一覧を確認してください。");
    return;
  }
  pendingPhotoPreview = null;
  pendingPhoto = null;
  elements.photoPreviewTitle.textContent = label;
  elements.photoPreview.src = src;
  elements.photoPreviewMeta.textContent = `${photo.fileName || photo.name || "写真"}${photo.width && photo.height ? ` / ${photo.width}x${photo.height}px` : ""}`;
  elements.photoPreviewModal.dataset.previewMode = "view";
  elements.photoPreviewModal.hidden = false;
}

function closePhotoPreview() {
  elements.photoPreviewModal.hidden = true;
  elements.photoPreview.removeAttribute("src");
  elements.photoPreviewMeta.textContent = "";
  delete elements.photoPreviewModal.dataset.previewMode;
  syncHardwareKeyMode();
}

function cancelPhotoPreview() {
  pendingPhotoPreview = null;
  pendingPhoto = null;
  closePhotoPreview();
  render();
}

async function saveCapturedPhoto() {
  if (!pendingPhotoPreview) return false;
  const request = pendingPhotoPreview.request;
  const photoData = pendingPhotoPreview.photo;
  const takenAt = pendingPhotoPreview.takenAt;
  const isSituation = request.kind === "situation";
  const relativePath = photoRelativePath(request);
  let deviceFile = null;
  try {
    // 使い方の練習中は、本物の同番号の写真を上書きしないよう練習用フォルダへ保存する(終了時に削除)。
    deviceFile = await savePhotoDataUrlToDevice(window.__rockfallTutorial?.isPracticeSite?.() ? `練習/${relativePath}` : sitePhotoStoragePath(activeSiteId, relativePath), photoData.dataUrl);
  } catch {
    window.alert("写真を端末へ保存できませんでした。空き容量と権限を確認してください。");
    return false;
  }
  const photo = {
    kind: request.kind || "full",
    name: photoFileName(request),
    fileName: photoFileName(request),
    relativePath,
    dataUrl: deviceFile ? "" : photoData.dataUrl,
    filePath: deviceFile?.path || "",
    fileUri: deviceFile?.uri || "",
    previewUrl: deviceFile?.previewUrl || photoData.dataUrl,
    takenAt,
    originalSize: pendingPhotoPreview.fileSize,
    compressedSize: estimateDataUrlBytes(photoData.dataUrl),
    sizeBytes: estimateDataUrlBytes(photoData.dataUrl),
    width: photoData.width,
    height: photoData.height,
    format: "image/jpeg",
    standardProfile: photoStandardProfile.name,
    quality: photoData.quality,
    createdAt: takenAt,
    updatedAt: takenAt
  };
  const targetPhotos = isSituation ? situationPhotos : currentRecord().photos;
  const previousPhotos = targetPhotos.slice();
  if (isSituation) {
    situationPhotos.push({
      ...photo,
      letter: request.letter,
      memo: request.memo || "",
      relatedRecordNo: normalizeRelatedRecordNo(request.relatedRecordNo)
    });
  } else if (request.kind === "full_composite_source") {
    currentRecord().photos.push(photo);
  } else {
    currentRecord().photos = currentRecord().photos.filter((item) => item.kind !== request.kind);
    currentRecord().photos.push(photo);
  }
  const saved = isSituation ? saveSituationPhotos() : saveRecords();
  if (!saved) {
    if (isSituation) {
      situationPhotos = previousPhotos;
      activeSite.situationPhotos = situationPhotos;
    } else {
      currentRecord().photos = previousPhotos;
    }
    showStorageFullWarning();
    return false;
  }
  pendingPhotoPreview = null;
  pendingPhoto = null;
  closePhotoPreview();
  render();
  const nextRequest = nextContinuousPhotoRequest(request);
  if (nextRequest) {
    pendingPhoto = nextRequest;
    await captureWithStandardCamera();
  }
  return true;
}

function nextContinuousPhotoRequest(request) {
  if (request.continuousMode === "situation") {
    const baseLetter = situationBaseLetter(request.baseLetter || request.letter);
    const shouldContinue = window.confirm(
      `状況写真 ${request.letter} を保存しました。\n同じ調査番号 ${baseLetter} で続けて撮影しますか？`
    );
    if (!shouldContinue) return null;
    return {
      kind: "situation",
      letter: nextSituationBranchLetter(baseLetter),
      baseLetter,
      memo: request.memo || "",
      relatedRecordNo: request.relatedRecordNo,
      continuousMode: "situation"
    };
  }
  if (request.continuousMode === "full") {
    const compositeCount = currentRecord().photos.filter((photo) => photo.kind === "full_composite_source").length;
    const savedLabel = request.kind === "full"
      ? "全景"
      : `全景（合成用）${compositeCount}枚目`;
    const shouldContinue = window.confirm(
      `${savedLabel}を保存しました。\n合成用の全景を続けて撮影しますか？`
    );
    if (!shouldContinue) return null;
    return { kind: "full_composite_source", continuousMode: "full" };
  }
  return null;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function formatDateTime(value) {
  const date = new Date(value);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function photoFileName(photo, takenAt) {
  if (photo?.kind === "situation") {
    return situationPhotoFileName(photo.letter || nextSituationLetter(), photo.memo || "");
  }
  if (photo?.kind === "shape") return "2_縦横.jpg";
  if (photo?.kind === "depth") return "3_奥行き.jpg";
  if (photo?.kind === "full_composite_source") {
    // 途中の写真を削除したあとでも、残っている写真と同じ番号にしない(端末内のファイルを上書きしてしまうため)
    const index = Math.max(0, ...currentRecord().photos
      .filter((item) => item.kind === "full_composite_source")
      .map((item) => Number(String(item.fileName || item.name || "").match(/-(\d+)\.jpe?g$/i)?.[1]) || 0)) + 1;
    return `1_合成用-${index}.jpg`;
  }
  return "1_全景.jpg";
}

function photoRelativePath(photo) {
  if (photo?.kind === "situation") return `状況写真/${photoFileName(photo)}`;
  const no = currentRecord().no;
  const name = photoFileName(photo);
  if (photo?.kind === "full_composite_source") return `落石写真/${no}/合成用/${name}`;
  return `落石写真/${no}/${name}`;
}

// 端末内の写真の保存先(RockfallPhotos/ 以下)。現場IDのフォルダに分け、別の現場の同じ落石番号・記号の写真を上書きしないようにする。
// relativePath(写真名・番号フォルダ・ZIP出力内のパス)は変えない。現場IDを含まない旧パスの写真は、記録の filePath からそのまま読む。
function sitePhotoStoragePath(siteId, relativePath) {
  return siteId ? `${fileSafeName(siteId)}/${relativePath}` : relativePath;
}

function photoKindLabel(kind) {
  if (kind === "full_composite_source") return "全景（合成用）";
  if (kind === "shape") return "縦横";
  if (kind === "depth") return "奥行";
  if (kind === "situation") return "状況";
  return "全景";
}

function photoZipRootName() {
  return fileSafeName(activeSite?.name || "未設定現場");
}

function photoOutputName(photo) {
  if (photo.kind === "situation") return photo.name;
  return photo.fileName || photo.name;
}

function photoOutputPath(photo, group, index, record = currentRecord(), root = photoZipRootName()) {
  if (group === "situation") {
    return `${root}/${photo.relativePath || `状況写真/${photoOutputName(photo)}`}`;
  }
  return `${root}/${photo.relativePath || `落石写真/${record.no}/${photoOutputName(photo)}`}`;
}

function sanitizeName(value) {
  return String(value || "状況写真").replace(/[\\/:*?"<>|]/g, "_").trim() || "状況写真";
}

function fileSafeName(value) {
  return String(value || "未設定現場").replace(/[\\/:*?"<>|]/g, "_").trim() || "未設定現場";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function escapeXml(value) {
  return String(value).replace(/[&<>]/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;"
  })[char]);
}

function estimateDataUrlBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.round(base64.length * 0.75);
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

function capacitorPlugin(name) {
  return window.Capacitor?.Plugins?.[name] || null;
}

function requestedHardwareKeyMode() {
  if (window.__appCamera?.isOpen()) return "photo";
  if (activeAppView === "map" && elements.mapModal && !elements.mapModal.hidden && !mapReferenceSetupStep) return "map";
  if (activeAppView === "photo" && elements.photoPreviewModal?.hidden && !pendingPhotoPreview) return "photo";
  return "";
}

async function syncHardwareKeyMode() {
  if (!hardwareKeysPlugin) return;
  const nextMode = requestedHardwareKeyMode();
  if (nextMode === hardwareKeyMode) return;
  hardwareKeyMode = nextMode;
  try {
    await hardwareKeysPlugin.setMode({ mode: nextMode });
  } catch {
    hardwareKeyMode = "";
  }
}

function showHardwareKeyNotice(message) {
  window.clearTimeout(hardwareKeyNoticeTimer);
  const target = activeAppView === "map" ? elements.mapWorkflowTarget : elements.photoMeta;
  if (!target) return;
  target.textContent = message;
  hardwareKeyNoticeTimer = window.setTimeout(() => {
    if (activeAppView === "map") renderMap();
    else if (activeAppView === "photo") renderPhoto();
  }, 1400);
}

function nextRequiredRockPhotoKind(record = currentRecord()) {
  const photos = record?.photos || [];
  return requiredRockPhotoKinds.find((kind) => !photos.some((photo) => photo.kind === kind)) || "";
}

async function handleHardwareVolumeKey(event) {
  // アプリ内カメラを開いている間は、音量＋で撮影、音量－で全景の1枚撮りと複数枚を切り替える
  if (window.__appCamera?.isOpen()) {
    if (event?.key === "up") window.__appCamera.shoot();
    if (event?.key === "down") window.__appCamera.toggleMultiple();
    return;
  }
  if (hardwareKeyBusy) return;
  const key = event?.key;
  const mode = event?.mode;

  if (mode === "map" && activeAppView === "map" && !elements.mapModal.hidden) {
    if (!activeSite?.map || mapReferenceSetupStep) return;
    if (key === "up") {
      setMapViewportLocked(false);
      return;
    }
    if (key === "down") {
      setMapViewportLocked(true);
    }
    return;
  }

  if (mode === "photo" && activeAppView === "photo" && key === "up") {
    if (!elements.photoPreviewModal.hidden || pendingPhoto || pendingPhotoPreview) return;
    const kind = nextRequiredRockPhotoKind();
    if (!kind) {
      showHardwareKeyNotice(`No.${currentRecord().no}　必須写真3枚は撮影完了です`);
      return;
    }
    hardwareKeyBusy = true;
    try {
      await startRockPhoto(kind);
    } finally {
      hardwareKeyBusy = false;
      syncHardwareKeyMode();
    }
  }
}

async function initializeHardwareKeys() {
  hardwareKeysPlugin = capacitorPlugin("HardwareKeys");
  if (!hardwareKeysPlugin?.addListener || !hardwareKeysPlugin?.setMode) return;
  await hardwareKeysPlugin.addListener("volumeKey", handleHardwareVolumeKey);
  await syncHardwareKeyMode();
}

// 撮影はアプリ内カメラで行う。開けないときだけ、利用者が画面で標準カメラを選ぶ(startStandardCamera)。
async function startPhotoCapture() {
  if (capacitorPlugin("Camera")?.getPhoto && window.__appCamera) {
    const request = pendingPhoto;
    pendingPhoto = null;
    window.__appCamera.open(request);
    return;
  }
  await captureWithStandardCamera();
}

function startStandardCamera(request) {
  pendingPhoto = request;
  return captureWithStandardCamera();
}

// アプリ内カメラの写真を、これまでと同じ保存処理に通す。保存した写真の記録を返し、失敗なら null
async function saveCameraPhoto(request, photo) {
  pendingPhotoPreview = {
    request,
    fileSize: estimateDataUrlBytes(photo.dataUrl),
    takenAt: new Date().toISOString(),
    photo
  };
  try {
    const saved = await saveCapturedPhoto();
    return saved ? (request.kind === "situation" ? situationPhotos : currentRecord().photos).at(-1) : null;
  } finally {
    pendingPhotoPreview = null;
    pendingPhoto = null;
    syncHardwareKeyMode();
  }
}

async function captureWithStandardCamera() {
  const camera = capacitorPlugin("Camera");
  if (camera?.getPhoto) {
    try {
      const result = await camera.getPhoto({
        quality: 90,
        resultType: "dataUrl",
        source: "CAMERA",
        correctOrientation: true,
        saveToGallery: false
      });
      const dataUrl = await cameraPhotoDataUrl(result);
      if (!dataUrl) throw new Error("empty camera result");
      await handlePhotoDataUrl(dataUrl, estimateDataUrlBytes(dataUrl));
      return;
    } catch (error) {
      if (error?.message && /cancel|cancelled|canceled/i.test(error.message)) {
        pendingPhoto = null;
        syncHardwareKeyMode();
        return;
      }
      pendingPhoto = null;
      syncHardwareKeyMode();
      window.alert("写真を読み込めませんでした。写真の権限を確認して、もう一度試してください。");
      return;
    }
  }
  window.alert("カメラ撮影はPixelアプリ版で利用できます。");
}

async function cameraPhotoDataUrl(result) {
  if (result?.dataUrl) return result.dataUrl;
  if (result?.base64String) {
    const format = String(result.format || "jpeg").toLowerCase().replace("jpg", "jpeg");
    return `data:image/${format};base64,${result.base64String}`;
  }
  if (result?.webPath) {
    const response = await fetch(result.webPath);
    if (!response.ok) throw new Error("camera webPath read failed");
    return readFileAsDataUrl(await response.blob());
  }
  return "";
}

async function saveOrDownloadFile(blob, fileName, mimeType = blob?.type || "application/octet-stream") {
  const filesystem = capacitorPlugin("Filesystem");
  const share = capacitorPlugin("Share");
  if (filesystem?.writeFile) {
    const path = `RockfallExports/${fileName}`;
    let saved = null;
    let base64 = "";
    let shareUrl = "";
    try {
      base64 = await blobToBase64(blob);
      saved = await filesystem.writeFile({
        path,
        data: base64,
        directory: "DATA",
        recursive: true
      });
      const sharePath = `RockfallShare/${fileName}`;
      await filesystem.writeFile({
        path: sharePath,
        data: base64,
        directory: "CACHE",
        recursive: true
      });
      const uriResult = filesystem.getUri
        ? await filesystem.getUri({ path: sharePath, directory: "CACHE" })
        : saved;
      shareUrl = uriResult?.uri || "";
      if (!shareUrl && filesystem.getUri) {
        const dataUriResult = await filesystem.getUri({ path, directory: "DATA" });
        shareUrl = dataUriResult?.uri || saved?.uri || "";
      }
    } catch {
      window.alert("端末内への保存に失敗しました。空き容量を確認してください。");
      return false;
    }

    if (share?.share && shareUrl) {
      try {
        await share.share({
          title: fileName,
          files: [shareUrl],
          dialogTitle: "出力ファイルを共有"
        });
      } catch {
        window.alert(`端末内には保存しました。\n共有をキャンセル、または共有先で失敗しました。\n${path}`);
      }
    } else {
      window.alert(`端末内に保存しました。\n${path}`);
    }
    return true;
  }
  const url = URL.createObjectURL(new Blob([blob], { type: mimeType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  // iPhoneのSafariはクリック直後にURLを破棄すると保存に失敗するため、画面に置いてから押し、破棄は後で行う。
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return false;
}

async function saveOrDownloadFiles(files) {
  const items = files.filter((item) => item?.blob && item?.fileName);
  if (!items.length) return false;
  if (items.length === 1) {
    const item = items[0];
    return saveOrDownloadFile(item.blob, item.fileName, item.mimeType || item.blob.type);
  }
  const filesystem = capacitorPlugin("Filesystem");
  const share = capacitorPlugin("Share");
  if (filesystem?.writeFile) {
    const shareUrls = [];
    const savedPaths = [];
    try {
      for (const item of items) {
        const base64 = await blobToBase64(item.blob);
        const dataPath = `RockfallExports/${item.fileName}`;
        const sharePath = `RockfallShare/${item.fileName}`;
        await filesystem.writeFile({
          path: dataPath,
          data: base64,
          directory: "DATA",
          recursive: true
        });
        await filesystem.writeFile({
          path: sharePath,
          data: base64,
          directory: "CACHE",
          recursive: true
        });
        savedPaths.push(dataPath);
        const uriResult = filesystem.getUri
          ? await filesystem.getUri({ path: sharePath, directory: "CACHE" })
          : null;
        if (uriResult?.uri) shareUrls.push(uriResult.uri);
      }
    } catch {
      window.alert("分割ZIPの端末内保存に失敗しました。空き容量を確認してください。");
      return false;
    }
    if (share?.share && shareUrls.length) {
      try {
        await share.share({
          title: "落石調査 写真ZIP",
          files: shareUrls,
          dialogTitle: "写真ZIPを共有"
        });
      } catch {
        window.alert(`端末内には保存しました。\n共有をキャンセル、または共有先で失敗しました。\n${savedPaths.join("\n")}`);
      }
    } else {
      window.alert(`端末内に保存しました。\n${savedPaths.join("\n")}`);
    }
    return true;
  }
  for (const item of items) {
    const url = URL.createObjectURL(new Blob([item.blob], { type: item.mimeType || item.blob.type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = item.fileName;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  return false;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function savePhotoDataUrlToDevice(relativePath, dataUrl) {
  const filesystem = capacitorPlugin("Filesystem");
  if (!filesystem?.writeFile) return null;
  const path = `RockfallPhotos/${relativePath}`;
  const base64 = String(dataUrl || "").split(",")[1] || "";
  if (!base64) return null;
  const saved = await filesystem.writeFile({
    path,
    data: base64,
    directory: "DATA",
    recursive: true
  });
  return {
    path,
    uri: saved.uri,
    previewUrl: window.Capacitor?.convertFileSrc ? window.Capacitor.convertFileSrc(saved.uri) : dataUrl
  };
}

async function refreshInternalFilesList() {
  if (!elements.internalFilesPanel || !elements.internalFilesList) return;
  elements.internalFilesPanel.hidden = false;
  const filesystem = capacitorPlugin("Filesystem");
  if (!filesystem?.readdir) {
    elements.internalFilesList.innerHTML = `<p class="internal-files-empty">内部保存一覧はPixelアプリ版で確認できます。</p>`;
    return;
  }
  elements.internalFilesList.innerHTML = `<p class="internal-files-empty">読み込み中...</p>`;
  try {
    const exports = await collectInternalFiles("RockfallExports");
    const photos = await collectInternalFiles("RockfallPhotos");
    const totalSize = [...exports, ...photos].reduce((sum, file) => sum + (file.size || 0), 0);
    elements.internalFilesList.innerHTML = `
      <div class="internal-files-summary">
        <span>出力 ${exports.length}件</span>
        <span>写真 ${photos.length}件</span>
        <span>合計 ${formatBytes(totalSize)}</span>
      </div>
      ${internalFilesSection("出力ファイル", exports)}
      ${internalFilesSection("写真ファイル", photos)}
    `;
  } catch {
    elements.internalFilesList.innerHTML = `<p class="internal-files-empty">内部保存を読み込めませんでした。</p>`;
  }
}

async function collectInternalFiles(rootPath) {
  const filesystem = capacitorPlugin("Filesystem");
  const result = [];
  async function walk(path) {
    let listing;
    try {
      listing = await filesystem.readdir({ path, directory: "DATA" });
    } catch {
      return;
    }
    for (const entry of listing.files || []) {
      const name = typeof entry === "string" ? entry : entry.name;
      if (!name) continue;
      const itemPath = `${path}/${name}`;
      const type = typeof entry === "string" ? "" : entry.type || "";
      if (type === "directory") {
        await walk(itemPath);
        continue;
      }
      result.push({
        path: itemPath,
        name,
        size: typeof entry === "string" ? 0 : Number(entry.size || 0),
        mtime: typeof entry === "string" ? 0 : Number(entry.mtime || 0)
      });
    }
  }
  await walk(rootPath);
  return result.sort((a, b) => a.path.localeCompare(b.path, "ja"));
}

function internalFilesSection(title, files) {
  if (!files.length) {
    return `<section class="internal-files-section"><h3>${title}</h3><p class="internal-files-empty">保存なし</p></section>`;
  }
  return `
    <section class="internal-files-section">
      <h3>${title}</h3>
      <ul>
        ${files.slice(0, 80).map((file) => `
          <li>
            <span>${escapeHtml(file.path)}</span>
            <small>${formatBytes(file.size)}</small>
          </li>
        `).join("")}
      </ul>
      ${files.length > 80 ? `<p class="internal-files-empty">ほか ${files.length - 80}件</p>` : ""}
    </section>
  `;
}

async function clearInternalFiles() {
  const filesystem = capacitorPlugin("Filesystem");
  if (!filesystem?.readdir) {
    window.alert("内部保存削除はPixelアプリ版で実行してください。");
    return;
  }
  const ok = window.confirm("内部保存を全削除します。\n対象: RockfallExports と RockfallPhotos\n写真を削除するため、アプリ内の写真紐付けも全現場から削除します。\n続行しますか？");
  if (!ok) return;
  const secondOk = window.confirm("この操作は元に戻せません。先に必要なZIPやバックアップを出力済みですか？");
  if (!secondOk) return;
  try {
    await removeInternalRoot("RockfallExports");
    await removeInternalRoot("RockfallPhotos");
    clearAllPhotoReferences();
    if (activeSite) bindActiveSite(activeSite.id);
    render();
    await refreshInternalFilesList();
    window.alert("内部保存を削除しました。");
  } catch {
    window.alert("内部保存を削除できませんでした。アプリを再起動してからもう一度試してください。");
  }
}

async function removeInternalRoot(rootPath) {
  const filesystem = capacitorPlugin("Filesystem");
  await removeInternalPath(rootPath);
  try {
    await filesystem.rmdir({ path: rootPath, directory: "DATA", recursive: true });
  } catch {
    // Already removed or not present.
  }
}

async function removeInternalPath(path) {
  const filesystem = capacitorPlugin("Filesystem");
  let listing;
  try {
    listing = await filesystem.readdir({ path, directory: "DATA" });
  } catch {
    return;
  }
  for (const entry of listing.files || []) {
    const name = typeof entry === "string" ? entry : entry.name;
    if (!name) continue;
    const itemPath = `${path}/${name}`;
    const type = typeof entry === "string" ? "" : entry.type || "";
    if (type === "directory") {
      await removeInternalPath(itemPath);
      try {
        await filesystem.rmdir({ path: itemPath, directory: "DATA", recursive: true });
      } catch {
        // Continue deleting siblings.
      }
    } else {
      try {
        await filesystem.deleteFile({ path: itemPath, directory: "DATA" });
      } catch {
        // Continue deleting siblings.
      }
    }
  }
}

function clearAllPhotoReferences() {
  for (const site of sites) {
    site.records = (site.records || []).map((record) => normalizeRecord({ ...record, photos: [] }));
    site.situationPhotos = [];
    site.updatedAt = new Date().toISOString();
    saveSiteData(site);
  }
  saveSitesIndex();
}

async function photoBytes(photo) {
  if (photo?.dataUrl) return standardizeLargePhotoBytes(dataUrlToBytes(photo.dataUrl));
  const filesystem = capacitorPlugin("Filesystem");
  if (filesystem?.readFile) {
    for (const path of photoReadPaths(photo)) {
      try {
        const result = await filesystem.readFile({
          path,
          directory: "DATA"
        });
        const bytes = await bytesFromFilesystemData(result.data);
        if (bytes.length) return standardizeLargePhotoBytes(bytes);
      } catch {
        // Try the next known internal photo path.
      }
    }
    for (const uri of [photo?.uri, photo?.fileUri].filter(Boolean)) {
      try {
        const result = await filesystem.readFile({ path: uri });
        const bytes = await bytesFromFilesystemData(result.data);
        if (bytes.length) return standardizeLargePhotoBytes(bytes);
      } catch {
        // Some saved URI values are not readable via Filesystem.readFile.
      }
    }
  }
  return new Uint8Array();
}

async function standardizeLargePhotoBytes(bytes) {
  if (!bytes?.length || bytes.length <= photoStandardProfile.targetBytes * 1.5) return bytes;
  const url = URL.createObjectURL(new Blob([bytes], { type: "image/jpeg" }));
  try {
    const image = await loadImage(url);
    const standardPhoto = createStandardPhoto(image, photoStandardProfile);
    return dataUrlToBytes(standardPhoto.dataUrl);
  } catch {
    return bytes;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function photoReadPaths(photo) {
  const paths = [];
  if (photo?.filePath) paths.push(photo.filePath);
  if (photo?.relativePath) paths.push(`RockfallPhotos/${photo.relativePath}`);
  return [...new Set(paths.filter(Boolean))];
}

async function bytesFromFilesystemData(data) {
  if (!data) return new Uint8Array();
  if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
  const text = String(data);
  if (text.startsWith("data:")) return dataUrlToBytes(text);
  return base64ToBytes(text);
}

function base64ToBytes(base64) {
  const binary = atob(String(base64 || ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function exportPhotoZip() {
  const entries = [];
  const root = photoZipRootName();
  let missingPhotoBytes = 0;
  let photoEntryCount = 0;
  let photoBytesTotal = 0;
  const hasNativeFilesystem = Boolean(capacitorPlugin("Filesystem"));
  if (!hasNativeFilesystem) saveInternalBackup("export");
  else markBackupTimestamp("export");
  for (const record of records) {
    for (const photo of record.photos || []) {
      const bytes = await photoBytes(photo);
      if (!bytes.length) missingPhotoBytes += 1;
      else photoBytesTotal += bytes.length;
      photoEntryCount += 1;
      entries.push({
        path: photoOutputPath(photo, "rock", 0, record),
        bytes
      });
    }
  }
  situationPhotos.forEach((photo, index) => {
    entries.push({
      path: photoOutputPath(photo, "situation", index),
      bytes: null,
      photo,
      index
    });
  });
  for (const entry of entries) {
    if (entry.bytes === null && entry.photo) entry.bytes = await photoBytes(entry.photo);
    if (entry.photo && !entry.bytes?.length) missingPhotoBytes += 1;
    else if (entry.photo) photoBytesTotal += entry.bytes.length;
  }
  if (!photoEntryCount && !situationPhotos.length) {
    window.alert("出力する写真がありません。");
    return;
  }
  entries.push({
    path: `${root}/CSV/写真ログ.csv`,
    bytes: textToUtf8Bytes(`\uFEFF${photoLogCsvText()}`)
  });
  entries.push({
    path: `${root}/CSV/状況写真ログ.csv`,
    bytes: textToUtf8Bytes(`\uFEFF${situationPhotoLogCsvText()}`)
  });
  if (missingPhotoBytes) {
    window.alert(`写真本体を読み込めない項目が ${missingPhotoBytes} 枚あります。\n内部保存一覧で写真が残っているか確認してください。`);
    return;
  }
  try {
    const blob = makeZip(entries);
    if (photoBytesTotal > 0 && blob.size < photoBytesTotal) {
      window.alert("写真ZIPの作成結果が写真容量より小さいため、出力を中止しました。写真を再取り込みしてから再度出力してください。");
      return;
    }
    const saved = await saveOrDownloadFile(blob, `${fileSafeName(activeSite?.name || "未設定現場")}_落石調査_出力.zip`, "application/zip");
    if (!saved && capacitorPlugin("Filesystem")) return;
    markBackupDone("photos");
  } catch {
    window.alert("写真ZIPを作成できませんでした。写真枚数が多い場合は、現場を分けるか不要な写真を削除してから再度出力してください。");
  }
}

// 写真ZIP(設定の件数ごとに分割)を作る。保存はしない。一括出力でも同じものを使う。
async function buildPhotoZipFiles({ selectedDate = "all", includeLogs = true, onProgress = () => {} } = {}) {
  const root = photoZipRootName();
  const isAllDates = selectedDate === "all";
  const dateToken = isAllDates ? "" : selectedDate.replaceAll("-", "");
  const photoRecords = records
    .map((record) => ({
      ...record,
      photos: (record.photos || []).filter((photo) => isAllDates || photoDateKey(photo) === selectedDate)
    }))
    .filter((record) => record.photos.length);
  const selectedSituationPhotos = situationPhotos
    .filter((photo) => isAllDates || photoDateKey(photo) === selectedDate);
  if (!photoRecords.length && !selectedSituationPhotos.length) {
    return { error: "empty", message: `${isAllDates ? "全期間" : selectedDate.replaceAll("-", "/")}に出力する写真がありません。` };
  }

  onProgress("準備中...");
  const batchSize = appSettings.zipBatchSize;
  const batches = [];
  for (let index = 0; index < photoRecords.length; index += batchSize) {
    batches.push(photoRecords.slice(index, index + batchSize));
  }
  if (!batches.length) batches.push([]);

  const files = [];
  let missingPhotoBytes = 0;
  for (let batchIndex = 0; batchIndex < batches.length; batchIndex += 1) {
    onProgress(`処理中 ${batchIndex + 1}/${batches.length}`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const batch = batches[batchIndex];
    const entries = [];
    let photoBytesTotal = 0;

    for (const record of batch) {
      for (const photo of record.photos || []) {
        const bytes = await photoBytes(photo);
        if (!bytes.length) missingPhotoBytes += 1;
        else photoBytesTotal += bytes.length;
        entries.push({
          path: photoOutputPath(photo, "rock", 0, record),
          bytes
        });
      }
    }

    if (batchIndex === 0) {
      for (let index = 0; index < selectedSituationPhotos.length; index += 1) {
        const photo = selectedSituationPhotos[index];
        const bytes = await photoBytes(photo);
        if (!bytes.length) missingPhotoBytes += 1;
        else photoBytesTotal += bytes.length;
        entries.push({
          path: photoOutputPath(photo, "situation", index),
          bytes
        });
      }
    }

    if (missingPhotoBytes) break;
    const firstNo = batch[0]?.no || 1;
    const lastNo = batch[batch.length - 1]?.no || firstNo;
    const rangeSuffix = `_写真${firstNo}-${lastNo}`;
    const suffix = dateToken ? `_${dateToken}${rangeSuffix}` : rangeSuffix;
    const batchRoot = `${root}${suffix}`;
    for (const entry of entries) {
      entry.path = entry.path.replace(`${root}/`, `${batchRoot}/`);
    }
    const blob = makeZip(entries);
    if (photoBytesTotal > 0 && blob.size < photoBytesTotal) {
      return { error: "size", message: "写真ZIPの作成結果が写真容量より小さいため、出力を中止しました。写真を再取り込みしてから再度出力してください。" };
    }
    files.push({
      blob,
      fileName: `${fileSafeName(activeSite?.name || "未設定現場")}${suffix}.zip`,
      mimeType: "application/zip"
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  if (missingPhotoBytes) {
    return { error: "missing", message: `写真本体を読み込めない項目が ${missingPhotoBytes} 枚あります。
内部保存一覧で写真が残っているか確認してください。` };
  }
  if (includeLogs) {
    files.push({
      blob: makeZip([
        {
          path: `${root}_CSV/CSV/写真ログ.csv`,
          bytes: textToUtf8Bytes(`﻿${photoLogCsvText()}`)
        },
        {
          path: `${root}_CSV/CSV/状況写真ログ.csv`,
          bytes: textToUtf8Bytes(`﻿${situationPhotoLogCsvText()}`)
        }
      ]),
      fileName: `${fileSafeName(activeSite?.name || "未設定現場")}_CSV.zip`,
      mimeType: "application/zip"
    });
  }
  return { files };
}

async function exportPhotoZipSafe() {
  const selectedDate = elements.exportPhotoDate?.value || "all";
  const hasNativeFilesystem = Boolean(capacitorPlugin("Filesystem"));
  if (!hasNativeFilesystem) saveInternalBackup("export");
  else markBackupTimestamp("export");

  try {
    const result = await buildPhotoZipFiles({ selectedDate, onProgress: (label) => setPhotoExportProgress(true, label) });
    if (result.error) {
      window.alert(result.message);
      return;
    }
    setPhotoExportProgress(true, "保存・共有中...");
    await new Promise((resolve) => setTimeout(resolve, 0));
    const saved = await saveOrDownloadFiles(result.files);
    if (!saved && capacitorPlugin("Filesystem")) return;
    markBackupDone("photos");
  } catch {
    window.alert("写真ZIPを作成できませんでした。写真枚数が多い場合は、現場を分けるか不要な写真を削除してから再度出力してください。");
  } finally {
    setPhotoExportProgress(false);
  }
}

// 一括出力: 見本フォルダ「YYMMDD現在(現場名)」と同じ中身(写真ZIP全期間・プロット図PDF・座標CSV2点・転記Excel)を作る。
// 中身は各ボタンの個別出力と同じ build… 関数で作るため、名前・構成も同じになる。
const bulkZipWarnBytes = 100 * 1024 * 1024;

function bulkExportFolderName(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}${mm}${dd}現在(${fileSafeName(activeSite?.name || "未設定現場")})`;
}

function canSaveBulkFolder() {
  return Boolean(capacitorPlugin("PublicStorage")?.saveFile);
}

async function buildBulkExportFiles(onProgress) {
  const files = [];
  const skipped = [];
  const photos = await buildPhotoZipFiles({ selectedDate: "all", includeLogs: false, onProgress: (label) => onProgress(`写真ZIP ${label}`) });
  // 写真が1枚もないときだけ飛ばす。写真本体が読めない等は、欠けたまま出さないよう中止する。
  if (photos.error === "empty") skipped.push({ label: "写真ZIP", reason: photos.message });
  else if (photos.error) return { error: photos.message };
  else files.push(...photos.files);
  const builders = [
    ["プロット図PDF", buildMapPdfFile],
    ["図面プロット座標CSV", buildMapReferenceCsvFile],
    ["状況写真の図面プロット座標CSV", buildSituationMapReferenceCsvFile],
    ["転記Excel", buildExcelWorkbookFile]
  ];
  for (const [label, build] of builders) {
    onProgress(`${label}を作成中...`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    try {
      const result = await build();
      if (result.error) skipped.push({ label, reason: result.message });
      else files.push(result.file);
    } catch {
      skipped.push({ label, reason: "作成できませんでした。" });
    }
  }
  return { files, skipped };
}

function bulkExportSummary(place, files, skipped) {
  const lines = [`${place}に${files.length}件を出力しました。`, "", ...files.map((file) => `・${file.fileName}`)];
  if (skipped.length) lines.push("", "出力しなかったもの:", ...skipped.map((item) => `・${item.label}: ${item.reason}`));
  return lines.join("\n");
}

function setBulkExportProgress(busy, label = "") {
  for (const button of [elements.exportBulkZip, elements.exportBulkFolder].filter(Boolean)) {
    if (!button.dataset.defaultLabel) button.dataset.defaultLabel = button.textContent;
    button.disabled = busy;
    button.textContent = busy ? label : button.dataset.defaultLabel;
  }
}

function markBulkExportBackup(files) {
  if (files.some((file) => /_写真\d+-\d+\.zip$/.test(file.fileName))) markBackupDone("photos");
}

async function exportBulkZip() {
  normalizeFieldBeforeMove();
  if (!capacitorPlugin("Filesystem")) saveInternalBackup("export");
  else markBackupTimestamp("export");
  setBulkExportProgress(true, "準備中...");
  try {
    const folder = bulkExportFolderName();
    const result = await buildBulkExportFiles((label) => setBulkExportProgress(true, label));
    if (result.error) {
      window.alert(result.error);
      return;
    }
    if (!result.files.length) {
      window.alert(bulkExportSummary("一括出力", [], result.skipped));
      return;
    }
    const entries = [];
    let totalBytes = 0;
    for (const file of result.files) {
      const bytes = new Uint8Array(await file.blob.arrayBuffer());
      totalBytes += bytes.length;
      entries.push({ path: `${folder}/${file.fileName}`, bytes });
    }
    if (totalBytes > bulkZipWarnBytes) {
      const advice = canSaveBulkFolder() ? "「ダウンロードにフォルダで保存」をおすすめします。\n" : "";
      if (!window.confirm(`一括出力のZIPが約${Math.round(totalBytes / 1048576)}MBになります。容量が大きいと保存・共有に失敗することがあります。\n${advice}このままZIPで出力しますか？`)) return;
    }
    setBulkExportProgress(true, "ZIPを作成中...");
    await new Promise((resolve) => setTimeout(resolve, 0));
    const zip = makeZip(entries);
    entries.length = 0;
    setBulkExportProgress(true, "保存・共有中...");
    const saved = await saveOrDownloadFile(zip, `${folder}.zip`, "application/zip");
    if (!saved && capacitorPlugin("Filesystem")) return;
    markBulkExportBackup(result.files);
    window.alert(bulkExportSummary(`「${folder}.zip」(展開すると「${folder}」フォルダ)`, result.files, result.skipped));
  } catch {
    window.alert("一括出力を作成できませんでした。写真枚数が多い場合は「ダウンロードにフォルダで保存」を使うか、不要な写真を削除してから再度出力してください。");
  } finally {
    setBulkExportProgress(false);
  }
}

async function exportBulkFolder() {
  const publicStorage = capacitorPlugin("PublicStorage");
  if (!publicStorage?.saveFile) {
    window.alert("フォルダでの保存はスマホのアプリでのみ使えます。");
    return;
  }
  normalizeFieldBeforeMove();
  markBackupTimestamp("export");
  setBulkExportProgress(true, "準備中...");
  try {
    const folder = bulkExportFolderName();
    const result = await buildBulkExportFiles((label) => setBulkExportProgress(true, label));
    if (result.error) {
      window.alert(result.error);
      return;
    }
    if (!result.files.length) {
      window.alert(bulkExportSummary("一括出力", [], result.skipped));
      return;
    }
    // 大きな1ファイルを作らず、1つずつ保存する。
    for (let index = 0; index < result.files.length; index += 1) {
      const file = result.files[index];
      setBulkExportProgress(true, `保存中 ${index + 1}/${result.files.length}`);
      try {
        await publicStorage.saveFile({
          fileName: file.fileName,
          base64: await blobToBase64(file.blob),
          mimeType: file.mimeType || file.blob.type || "application/octet-stream",
          collection: "downloads",
          subfolder: folder
        });
      } catch {
        window.alert(`「${file.fileName}」を保存できませんでした。空き容量を確認してください。\n(それより前のファイルは「ダウンロード/落石調査/${folder}」に保存済みです)`);
        return;
      }
    }
    markBulkExportBackup(result.files);
    window.alert(bulkExportSummary(`「ダウンロード/落石調査/${folder}」`, result.files, result.skipped));
  } catch {
    window.alert("一括出力を作成できませんでした。空き容量を確認してから、もう一度出力してください。");
  } finally {
    setBulkExportProgress(false);
  }
}

function setPhotoExportProgress(busy, label = "") {
  for (const button of [elements.exportZipMain].filter(Boolean)) {
    if (!button.dataset.defaultLabel) button.dataset.defaultLabel = button.textContent;
    button.disabled = busy;
    button.textContent = busy ? label : button.dataset.defaultLabel;
  }
}

function rockCsvText() {
  const headers = exportFields.map(([label]) => label);
  const rows = records.map((record, index) => exportFields.map(([, getter]) => getter(record, index)));
  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function photoLogCsvText() {
  const rows = [["落石番号", "種別", "ファイル名", "相対パス", "撮影日時", "幅", "高さ", "容量"]];
  for (const record of records) {
    for (const photo of record.photos || []) {
      rows.push([
        record.no,
        photoKindLabel(photo.kind),
        photo.fileName || photo.name || "",
        photo.relativePath || "",
        photo.takenAt || "",
        photo.width || "",
        photo.height || "",
        photo.sizeBytes || photo.compressedSize || ""
      ]);
    }
  }
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function situationPhotoLogCsvText() {
  const rows = [["記号", "ファイル名", "撮影日時", "関連落石番号", "メモ"]];
  situationPhotos.forEach((photo, index) => {
    rows.push([
      photo.letter || situationLetterFromIndex(index),
      photo.fileName || photo.name || "",
      photo.takenAt || "",
      photo.relatedRecordNo || "",
      photo.memo || ""
    ]);
  });
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function textToUtf8Bytes(text) {
  return new TextEncoder().encode(text);
}

function utf8Text(bytes) {
  return new TextDecoder("utf-8").decode(bytes);
}

async function unzipEntries(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocdOffset = findZipEndOfCentralDirectory(bytes);
  if (eocdOffset < 0) throw new Error("Invalid zip");
  const entryCount = view.getUint16(eocdOffset + 10, true);
  let centralOffset = view.getUint32(eocdOffset + 16, true);
  const compressedEntries = [];
  for (let index = 0; index < entryCount; index += 1) {
    if (view.getUint32(centralOffset, true) !== 0x02014b50) throw new Error("Invalid central directory");
    const method = view.getUint16(centralOffset + 10, true);
    const compressedSize = view.getUint32(centralOffset + 20, true);
    const fileNameLength = view.getUint16(centralOffset + 28, true);
    const extraLength = view.getUint16(centralOffset + 30, true);
    const commentLength = view.getUint16(centralOffset + 32, true);
    const localOffset = view.getUint32(centralOffset + 42, true);
    const path = utf8Text(bytes.slice(centralOffset + 46, centralOffset + 46 + fileNameLength));
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = bytes.slice(dataOffset, dataOffset + compressedSize);
    if (!path.endsWith("/")) {
      compressedEntries.push({ path, compressed, method });
    }
    centralOffset += 46 + fileNameLength + extraLength + commentLength;
  }
  return mapWithConcurrency(compressedEntries, appSettings.importConcurrency, async (entry) => ({
    path: entry.path,
    bytes: await unzipData(entry.compressed, entry.method)
  }));
}

function findZipEndOfCentralDirectory(bytes) {
  for (let index = bytes.length - 22; index >= 0; index -= 1) {
    if (
      bytes[index] === 0x50 &&
      bytes[index + 1] === 0x4b &&
      bytes[index + 2] === 0x05 &&
      bytes[index + 3] === 0x06
    ) return index;
  }
  return -1;
}

async function unzipData(bytes, method) {
  if (method === 0) return bytes;
  if (method !== 8 || typeof DecompressionStream === "undefined") {
    throw new Error("Unsupported zip compression");
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function makeZip(entries) {
  const files = [];
  const central = [];
  let offset = 0;
  for (const entry of entries) {
    const name = utf8Bytes(entry.path);
    const crc = crc32(entry.bytes);
    const local = concatBytes(
      u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(entry.bytes.length), u32(entry.bytes.length),
      u16(name.length), u16(0), name, entry.bytes
    );
    files.push(local);
    central.push(concatBytes(
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(entry.bytes.length), u32(entry.bytes.length),
      u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), name
    ));
    offset += local.length;
  }
  const centralBytes = concatBytes(...central);
  const end = concatBytes(
    u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length),
    u32(centralBytes.length), u32(offset), u16(0)
  );
  return new Blob([concatBytes(...files, centralBytes, end)], { type: "application/zip" });
}

function utf8Bytes(text) {
  return new TextEncoder().encode(text);
}

function u16(value) {
  return new Uint8Array([value & 255, (value >>> 8) & 255]);
}

function u32(value) {
  return new Uint8Array([value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255]);
}

function concatBytes(...parts) {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  }
  return (crc ^ -1) >>> 0;
}

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function csvCell(value) {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function openSiteModal(force = false) {
  elements.siteModal.hidden = false;
  elements.closeSiteModal.hidden = force || !activeSite;
  elements.siteInput.focus();
  renderSite();
}

function closeSiteModal() {
  if (!activeSite) return;
  elements.siteModal.hidden = true;
}

function handleCreateSite() {
  const site = createSite(elements.siteInput.value);
  if (!site) {
    window.alert("現場名を入力してください。");
    return;
  }
  elements.siteInput.value = "";
  closeSiteModal();
  render();
}

function confirmDangerousSiteAction(actionLabel) {
  if (!activeSite) return false;
  const message = [
    `${activeSite.name} の${actionLabel}を実行します。`,
    "この操作は元に戻せません。",
    "実行前に必要ならバックアップを出してください。",
    "",
    "続けるには現場名を正確に入力してください。"
  ].join("\n");
  const typed = window.prompt(message, "");
  if (typed === null) return false;
  if (typed.trim() !== activeSite.name) {
    window.alert("現場名が一致しないため中止しました。");
    return false;
  }
  return window.confirm(`本当に ${activeSite.name} の${actionLabel}を実行しますか？`);
}

function clearCurrentSiteData() {
  if (!activeSite || !confirmDangerousSiteAction("情報クリア")) return;
  const previous = {
    records: activeSite.records,
    situationPhotos: activeSite.situationPhotos,
    map: activeSite.map,
    mapPages: syncSiteMapPages(activeSite).slice(),
    mapIndex: activeSite.mapIndex,
    energyDefaults: normalizeEnergyDefaults(activeSite.energyDefaults),
    backup: normalizeBackupState(activeSite.backup),
    activeRecordIndex,
    activeFieldIndex,
    photoListMode,
    mapPlotMode,
    mapToolMode,
    activeSituationIndex
  };
  activeSite.records = [createRecord(1)];
  activeSite.situationPhotos = [];
  activeSite.map = null;
  activeSite.energyDefaults = normalizeEnergyDefaults();
  activeSite.backup = normalizeBackupState();
  records = activeSite.records;
  situationPhotos = activeSite.situationPhotos;
  activeRecordIndex = 0;
  activeFieldIndex = 0;
  pendingPhoto = null;
  photoListMode = "";
  photoPadCollapsed = Boolean(photoListMode);
  mapPlotMode = "rock";
  mapToolMode = "view";
  activeSituationIndex = 0;
  if (!saveSiteData(activeSite)) {
    activeSite.records = previous.records;
    activeSite.situationPhotos = previous.situationPhotos;
    activeSite.map = previous.map;
    activeSite.mapPages = previous.mapPages;
    activeSite.mapIndex = previous.mapIndex;
    activeSite.energyDefaults = previous.energyDefaults;
    activeSite.backup = previous.backup;
    records = previous.records;
    situationPhotos = previous.situationPhotos;
    activeRecordIndex = previous.activeRecordIndex;
    activeFieldIndex = previous.activeFieldIndex;
    photoListMode = previous.photoListMode;
    photoPadCollapsed = Boolean(photoListMode);
    mapPlotMode = previous.mapPlotMode;
    mapToolMode = previous.mapToolMode;
    activeSituationIndex = previous.activeSituationIndex;
    render();
    return;
  }
  window.alert("現場情報をクリアしました。");
  closeSiteModal();
  render();
}

async function deleteCurrentSite() {
  if (!activeSite) return;
  const backupChoice = window.confirm(`現場「${activeSite.name}」を削除します。\n削除前にバックアップを作成することを推奨します。\n\n先にバックアップを作成しますか？`);
  if (backupChoice) {
    const backedUp = await exportBackup();
    if (!backedUp && !window.confirm("バックアップを完了できませんでした。削除確認へ進みますか？")) return;
  }
  if (!confirmDangerousSiteAction("削除")) return;
  const deletedSiteId = activeSite.id;
  sites = sites.filter((site) => site.id !== deletedSiteId);
  storageAdapter.removeItem(siteDataKey(deletedSiteId));
  saveSitesIndex();
  const nextSite = sites[0] || null;
  if (nextSite) {
    bindActiveSite(nextSite.id);
  } else {
    activeSiteId = "";
    activeSite = null;
    records = [];
    situationPhotos = [];
    storageAdapter.removeItem(activeSiteKey);
  }
  window.alert("現場を削除しました。");
  if (!activeSite) {
    elements.siteModal.hidden = false;
    openSiteModal(true);
  } else {
    closeSiteModal();
  }
  render();
}

elements.siteButton.addEventListener("click", () => openSiteModal(false));
elements.homeButton?.addEventListener("click", () => setAppView("home"));
elements.homeMap?.addEventListener("click", () => setAppView("map"));
elements.homeInput?.addEventListener("click", () => setAppView("input"));
elements.homePhoto?.addEventListener("click", () => setAppView("photo"));
elements.homeEnergy?.addEventListener("click", () => setAppView("energy"));
elements.homeOutput?.addEventListener("click", () => setAppView("output"));
elements.homeSettings?.addEventListener("click", () => setAppView("settings"));
elements.createSite.addEventListener("click", handleCreateSite);
elements.siteInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") handleCreateSite();
});
elements.closeSiteModal.addEventListener("click", closeSiteModal);
elements.clearCurrentSite.addEventListener("click", clearCurrentSiteData);
elements.deleteCurrentSite.addEventListener("click", deleteCurrentSite);
elements.siteList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-site-id]");
  if (!button) return;
  normalizeFieldBeforeMove();
  bindActiveSite(button.dataset.siteId);
  closeSiteModal();
  render();
});
elements.backupSite.addEventListener("click", exportBackup);
elements.restoreSite?.addEventListener("click", () => elements.restoreInput.click());
elements.restoreInput.addEventListener("change", (event) => {
  restoreBackup(event.target.files[0]);
  event.target.value = "";
});
elements.importCsvSite?.addEventListener("click", () => elements.importCsvInput?.click());
elements.importCsvInput?.addEventListener("change", (event) => {
  importCsvSite(event.target.files[0]);
  event.target.value = "";
});
elements.importSiteFolder?.addEventListener("click", () => elements.importFolderInput?.click());
elements.importFolderInput?.addEventListener("change", (event) => {
  importSiteFolder(event.target.files);
  event.target.value = "";
});
elements.importSiteZip?.addEventListener("click", () => elements.importZipInput?.click());
elements.importZipInput?.addEventListener("change", (event) => {
  importSiteZips(event.target.files);
  event.target.value = "";
});

elements.keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const key = button.dataset.key;
  const action = button.dataset.action;
  if (activeAppView === "energy") {
    if (key) appendEnergyKey(key);
    if (action === "back") backspaceEnergyValue();
    if (action === "prev") moveEnergyInput(-1);
    if (action === "next") moveEnergyInput(1);
    if (action === "done") document.body.classList.add("keypad-hidden");
    return;
  }
  if (key) appendKey(key);
  if (action === "back") backspace();
  if (action === "prev") moveField(-1);
  if (action === "next" || action === "done") moveField(1);
});

elements.quickRow.addEventListener("click", (event) => {
  const quick = event.target.closest("button[data-quick-value]");
  if (quick) {
    setCurrentValue(quick.dataset.quickValue);
    moveField(1);
    return;
  }
  const commentToggle = event.target.closest("button[data-comment-toggle]");
  if (commentToggle) {
    toggleCommentSelection(commentToggle.dataset.commentToggle);
    return;
  }
  if (event.target.closest("button[data-comment-next]")) {
    moveField(1);
    return;
  }
  const button = event.target.closest("button[data-choice]");
  if (!button) return;
  setCurrentValue(button.dataset.choice);
  moveField(1);
});

elements.fieldList.addEventListener("click", (event) => {
  const row = event.target.closest("[data-field-id]");
  if (!row) return;
  normalizeFieldBeforeMove();
  activeFieldIndex = fields.findIndex((field) => field.id === row.dataset.fieldId);
  render();
});

elements.recordStrip.addEventListener("click", (event) => {
  const pill = event.target.closest("[data-record-index]");
  if (!pill) return;
  selectRecord(pill.dataset.recordIndex);
});

elements.clearField.addEventListener("click", () => {
  if (currentField().type === "comment") setCommentSelection([]);
  else setCurrentValue("");
});
elements.undoValue.addEventListener("click", undoLastValue);
elements.newRecord.addEventListener("click", addRecord);
elements.prevRecord.addEventListener("click", () => moveRecord(-1));
elements.nextRecord.addEventListener("click", () => moveRecord(1));
elements.appNavButtons.forEach((button) => {
  button.addEventListener("click", () => setAppView(button.dataset.appNav));
});
elements.energyList?.addEventListener("click", (event) => {
  const input = event.target.closest("[data-energy-field]");
  if (input) {
    activeEnergyInput = {
      scope: input.dataset.energyScope || "record",
      field: input.dataset.energyField,
      index: Number(input.dataset.energyIndex ?? -1)
    };
    document.body.classList.remove("keypad-hidden");
    renderEnergy();
    return;
  }
  const button = event.target.closest("[data-energy-toggle]");
  if (!button) return;
  const recordNo = Number(button.dataset.energyToggle);
  if (expandedEnergyRecords.has(recordNo)) expandedEnergyRecords.delete(recordNo);
  else expandedEnergyRecords.add(recordNo);
  renderEnergy();
});
elements.energyPanel?.addEventListener("click", (event) => {
  const modeButton = event.target.closest("[data-energy-mode]");
  if (modeButton) {
    const previous = normalizeEnergyDefaults(activeSite?.energyDefaults);
    activeSite.energyDefaults = normalizeEnergyDefaults(activeSite.energyDefaults);
    activeSite.energyDefaults.mode = modeButton.dataset.energyMode === "estimate" ? "estimate" : "detail";
    if (!saveSiteData(activeSite)) activeSite.energyDefaults = previous;
    render();
    return;
  }
  const frictionButton = event.target.closest("[data-energy-friction]");
  if (frictionButton) {
    const previous = normalizeEnergyDefaults(activeSite?.energyDefaults);
    activeSite.energyDefaults = normalizeEnergyDefaults(activeSite.energyDefaults);
    activeSite.energyDefaults.equivalentFriction = frictionButton.dataset.energyFriction;
    if (!saveSiteData(activeSite)) activeSite.energyDefaults = previous;
    renderEnergy();
    return;
  }
  const input = event.target.closest('[data-energy-scope="defaults"]');
  if (!input) return;
  activeEnergyInput = { scope: "defaults", field: input.dataset.energyField, index: -1 };
  document.body.classList.remove("keypad-hidden");
  renderEnergy();
});
elements.exportCsv?.addEventListener("click", exportCsv);
elements.exportExcelMain?.addEventListener("click", exportExcelWorkbook);
elements.exportBulkZip?.addEventListener("click", exportBulkZip);
elements.exportBulkFolder?.addEventListener("click", exportBulkFolder);
if (elements.exportBulkFolder) elements.exportBulkFolder.hidden = !canSaveBulkFolder();
elements.exportZipMain.addEventListener("click", exportPhotoZipSafe);
elements.setMapReference?.addEventListener("click", startMapReferenceSetup);
elements.exportMapReferenceCsv?.addEventListener("click", exportMapReferenceCsv);
elements.exportSituationMapReferenceCsv?.addEventListener("click", exportSituationMapReferenceCsv);
elements.exportMapImageMain?.addEventListener("click", exportMapImage);
elements.exportMapPdfMain?.addEventListener("click", exportMapPdf);
elements.exportPhotoDate?.addEventListener("change", updateExportDateCount);
elements.backupMain?.addEventListener("click", exportBackup);
elements.restoreMain?.addEventListener("click", () => elements.restoreInput.click());
elements.refreshInternalFiles?.addEventListener("click", refreshInternalFilesList);
elements.clearInternalFiles?.addEventListener("click", clearInternalFiles);
elements.changeMap?.addEventListener("click", requestMapFileSelection);
elements.settingBackupStep.value = String(appSettings.backupStep);
elements.settingZipBatchSize.value = String(appSettings.zipBatchSize);
elements.settingImportConcurrency.value = String(appSettings.importConcurrency);
// iPhone用のWeb版は記帳だけに使う(依頼者の指示)。機能は止めず、ホームに表記だけ出す
document.querySelector("#web-version-notice").hidden = Boolean(window.Capacitor?.isNativePlatform?.());
if (elements.settingMapScaleDisplay) elements.settingMapScaleDisplay.value = appSettings.mapScaleDisplay;
elements.settingMapScaleDisplay?.addEventListener("change", (event) => {
  appSettings.mapScaleDisplay = ["grid", "gridOnly"].includes(event.target.value) ? event.target.value : "ruler";
  saveAppSettings();
  renderMap();
});
if (elements.settingCameraConfirmSeconds) elements.settingCameraConfirmSeconds.value = String(appSettings.cameraConfirmSeconds);
elements.settingCameraConfirmSeconds?.addEventListener("change", (event) => {
  appSettings.cameraConfirmSeconds = Number(event.target.value);
  saveAppSettings();
});
if (elements.settingCameraFullMultiple) elements.settingCameraFullMultiple.value = appSettings.cameraFullMultiple ? "multiple" : "single";
elements.settingCameraFullMultiple?.addEventListener("change", (event) => {
  appSettings.cameraFullMultiple = event.target.value === "multiple";
  saveAppSettings();
});
if (elements.settingMapGridSpacing) elements.settingMapGridSpacing.value = appSettings.mapGridSpacing;
elements.settingMapGridSpacing?.addEventListener("change", (event) => {
  appSettings.mapGridSpacing = event.target.value === "10" ? "10" : "auto";
  saveAppSettings();
  renderMap();
});
elements.settingBackupStep.addEventListener("change", (event) => {
  appSettings.backupStep = Number(event.target.value);
  saveAppSettings();
});
elements.settingZipBatchSize.addEventListener("change", (event) => {
  appSettings.zipBatchSize = Number(event.target.value);
  saveAppSettings();
});
elements.settingImportConcurrency.addEventListener("change", (event) => {
  appSettings.importConcurrency = Number(event.target.value);
  saveAppSettings();
});
elements.mapButton?.addEventListener("click", openMapModal);
elements.photoButton?.addEventListener("click", () => {
  if (activeAppView === "photo") {
    if (photoPadCollapsed) {
      photoPadCollapsed = false;
      renderPhoto();
    }
    elements.photoCapturePad?.scrollIntoView({ behavior: "smooth", block: "end" });
    return;
  }
  setAppView("photo");
});
elements.mapControlsToggle.addEventListener("click", toggleMapPanel);
elements.closeMap.addEventListener("click", closeMapModal);
elements.mapNavMap?.addEventListener("click", () => {});
elements.mapNavInput?.addEventListener("click", () => leaveMapForFieldView("input"));
elements.mapNavPhoto?.addEventListener("click", () => leaveMapForFieldView("photo"));
elements.selectMap.addEventListener("click", requestMapFileSelection);
elements.mapInput.addEventListener("change", (event) => {
  handleMapFile(event.target.files[0], mapFileMode);
  event.target.value = "";
});
elements.mapPageSelect.addEventListener("change", (event) => handleMapPageSelect(event.target.value));
elements.mapEditToggle.addEventListener("click", toggleMapEdit);
elements.mapModeView?.addEventListener("click", () => setMapToolMode("view"));
elements.mapModePlot?.addEventListener("click", () => setMapToolMode("plot"));
elements.mapModeEdit?.addEventListener("click", () => setMapToolMode("edit"));
bindMapTapButton(elements.mapWorkflowPrimary, runMapWorkflowPrimary);
bindMapTapButton(elements.mapViewportLock, toggleMapViewportLock);
bindMapTapButton(elements.mapNextUnplaced, selectNextUnplacedMapTarget);
bindMapTapButton(elements.mapWorkflowUndo, undoLastMapWorkflowAction);
bindMapTapButton(elements.mapConfirmPoint, confirmMapPointAction);
elements.mapScaleTool.addEventListener("click", () => setMapToolMode("scale"));
elements.mapMeasureTool.addEventListener("click", () => setMapToolMode("measure"));
bindMapTapButton(elements.mapRockMode, () => setMapPlotMode("rock"));
bindMapTapButton(elements.mapSituationMode, () => setMapPlotMode("situation"));
elements.mapRecordSelect.addEventListener("change", (event) => selectMapRecord(event.target.value));
bindMapTapButton(elements.mapPrevRecord, () => selectMapRecordIndex(activeRecordIndex - 1));
bindMapTapButton(elements.mapNextRecord, () => selectMapRecordIndex(activeRecordIndex + 1));
bindMapTapButton(elements.mapAddRecord, addRecordFromMap);
elements.mapSituationSelect.addEventListener("change", (event) => {
  activeSituationIndex = Number(event.target.value) || 0;
  mapToolMode = currentSituationPhoto()?.mapPoint ? "edit" : "plot";
  mapViewportLocked = false;
  showMapPageOfPoint(currentSituationPhoto()?.mapPoint);
  saveUiState();
  renderMap();
});
elements.mapStageWrap.addEventListener("pointerdown", startMapPointer);
elements.mapStageWrap.addEventListener("pointermove", moveMapPointer);
elements.mapStageWrap.addEventListener("pointerup", endMapPointer);
elements.mapStageWrap.addEventListener("pointercancel", endMapPointer);
elements.mapCrosshair.addEventListener("pointerdown", startMapCrosshairDrag);
elements.mapCrosshair.addEventListener("pointermove", moveMapCrosshairDrag);
elements.mapCrosshair.addEventListener("pointerup", endMapCrosshairDrag);
elements.mapCrosshair.addEventListener("pointercancel", endMapCrosshairDrag);
window.addEventListener("resize", updateMapCrosshairPosition);
window.addEventListener("resize", refreshMapViewportForResize);
elements.mapStageWrap.addEventListener("scroll", updateMapCrosshairPosition, { passive: true });
elements.mapPlacePoint.addEventListener("click", () => placeCurrentMapPointAtCrosshair());
elements.clearMapPoint.addEventListener("click", clearCurrentMapPoint);
elements.exportMap.addEventListener("click", exportMapImage);
elements.exportMapPdf.addEventListener("click", exportMapPdf);
window.addEventListener("resize", () => renderMap());
elements.photoStatusGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-photo-status-kind]");
  if (!button) return;
  startRockPhoto(button.dataset.photoStatusKind);
});
document.querySelectorAll("[data-photo-kind]").forEach((button) => {
  button.addEventListener("click", () => startRockPhoto(button.dataset.photoKind));
});
elements.situationPhoto.addEventListener("click", () => startSituationPhotoCapture(false));
elements.situationPhotoMultiple.addEventListener("click", () => startSituationPhotoCapture(true));
elements.fullPhotoMultiple.addEventListener("click", startFullPhotoSequence);
elements.cancelPhotoPreview.addEventListener("click", cancelPhotoPreview);
elements.photoList.addEventListener("click", (event) => {
  const viewer = event.target.closest("[data-photo-view]");
  if (viewer) {
    const [group, indexText] = viewer.dataset.photoView.split(":");
    const index = Number(indexText);
    const photo = group === "rock" ? currentRecord().photos[index] : situationPhotos[index];
    const label = group === "rock" ? photoKindLabel(photo?.kind) : `状況: ${situationLabel(photo, index)}`;
    showPhotoViewer(photo, label);
    return;
  }
  const button = event.target.closest("[data-photo-delete]");
  if (!button) return;
  const [group, indexText] = button.dataset.photoDelete.split(":");
  const index = Number(indexText);
  const photo = group === "rock" ? currentRecord().photos[index] : situationPhotos[index];
  const label = group === "rock" ? photoKindLabel(photo?.kind) : `状況: ${situationLabel(photo, index)}`;
  if (!window.confirm(`${label} ${photo?.name || ""} を削除しますか？\nこの操作は元に戻せません。`)) return;
  if (group === "rock") {
    const removed = currentRecord().photos.splice(index, 1)[0];
    if (!saveRecords()) currentRecord().photos.splice(index, 0, removed);
  } else {
    const removed = situationPhotos.splice(index, 1)[0];
    if (!saveSituationPhotos()) situationPhotos.splice(index, 0, removed);
  }
  render();
});
elements.toggleRockList.addEventListener("click", () => {
  photoListMode = photoListMode === "rock" ? "" : "rock";
  photoPadCollapsed = Boolean(photoListMode);
  renderPhoto();
});
elements.toggleSituationList.addEventListener("click", () => {
  photoListMode = photoListMode === "situation" ? "" : "situation";
  photoPadCollapsed = Boolean(photoListMode);
  renderPhoto();
});
elements.photoPadToggle?.addEventListener("click", () => {
  photoPadCollapsed = !photoPadCollapsed;
  renderPhoto();
});
elements.exportPhotos?.addEventListener("click", exportPhotoZipSafe);

render();
initializeHardwareKeys();

function startSituationPhotoCapture(multiple) {
  const letter = nextSituationLetter();
  const memo = window.prompt(
    `調査番号：${letter}\n\n写真帳に記載するコメントを入力してください（空欄なら「状況写真」）`,
    ""
  );
  if (memo === null) return;
  const relatedRecordNo = window.prompt("関連する落石番号があれば入力してください（任意）", String(currentRecord().no || ""));
  pendingPhoto = {
    kind: "situation",
    letter: multiple ? nextSituationBranchLetter(letter) : letter,
    baseLetter: letter,
    memo: memo.trim(),
    relatedRecordNo: normalizeRelatedRecordNo(relatedRecordNo),
    continuousMode: multiple ? "situation" : ""
  };
  closePhotoMenu();
  return startPhotoCapture();
}

function startFullPhotoSequence() {
  const hasFullPhoto = currentRecord().photos.some((photo) => photo.kind === "full");
  pendingPhoto = {
    kind: hasFullPhoto ? "full_composite_source" : "full",
    continuousMode: "full"
  };
  closePhotoMenu();
  return startPhotoCapture();
}

function startRockPhoto(kind) {
  pendingPhoto = { kind };
  closePhotoMenu();
  return startPhotoCapture();
}

function closePhotoMenu() {
  if (elements.photoMenu) elements.photoMenu.hidden = true;
}

