;(() => {
  if (window.__rockfallSafetyPatchV41) return;
  window.__rockfallSafetyPatchV41 = true;

  let lastStorageWarningPatch = 0;

  function showStorageFullWarningPatch() {
    if (quietStorageSave) return;
    const now = Date.now();
    if (now - lastStorageWarningPatch < 10000) return;
    lastStorageWarningPatch = now;
    window.alert("【警告: 保存失敗】\nブラウザの保存容量を超過したため、変更を保存できませんでした。\nすぐにバックアップ（JSON）または写真ZIPを出力して、不要な写真や現場データを削除してください。");
  }

  const originalSaveSitesIndexPatch = saveSitesIndex;
  saveSitesIndex = function patchedSaveSitesIndex(nextSites = sites) {
    try {
      originalSaveSitesIndexPatch(nextSites);
      return true;
    } catch {
      showStorageFullWarningPatch();
      return false;
    }
  };

  const originalSaveSiteDataPatch = saveSiteData;
  saveSiteData = function patchedSaveSiteData(site = activeSite) {
    const result = originalSaveSiteDataPatch(site);
    if (!result) showStorageFullWarningPatch();
    return result;
  };

  saveRecords = function patchedSaveRecords() {
    if (!activeSite) return false;
    activeSite.records = records;
    return saveSiteData(activeSite);
  };

  saveSituationPhotos = function patchedSaveSituationPhotos() {
    if (!activeSite) return false;
    activeSite.situationPhotos = situationPhotos;
    return saveSiteData(activeSite);
  };

  setCurrentValue = function patchedSetCurrentValue(value) {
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
    record.values[field.id] = value;
    if (["stoneType", "stability", "commentA"].includes(field.id)) record.values.photoBookCommentA = "";
    if (["stoneType", "stability", "commentB"].includes(field.id)) record.values.photoBookCommentB = "";
    if (field.id === "workType") record.values.photoBookPreventionComment = "";
    if (field.id === "stoneType") {
      record.values.stability = "";
      record.values.commentA = "";
      record.values.commentB = "";
    }
    if (field.id === "workType" && value !== "3") {
      record.values.workRangeA = "";
      record.values.workRangeB = "";
    }
    if (!saveRecords()) {
      record.values = beforeValues;
      lastValueState = previousUndoState;
      showStorageFullWarning();
    }
    render();
  };

})();
