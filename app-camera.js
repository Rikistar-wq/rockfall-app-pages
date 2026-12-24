// アプリ内カメラ画面。写真画面の撮影ボタンと音量＋から、app.js の startPhotoCapture が開く。
// 落石写真(全景・縦横・奥行・全景の複数枚)と状況写真は別々に開き、ここでは混ぜない。
// 写真名・保存先・容量不足時の扱いは app.js の保存処理(saveCameraPhoto)に任せる。
;(() => {
  const kinds = [
    { id: "full", label: "全景" },
    { id: "shape", label: "縦横" },
    { id: "depth", label: "奥行" },
    { id: "multi", label: "全景(複数)" }
  ];
  const kindLabel = (id) => kinds.find((item) => item.id === id)?.label || "";

  let root = null;
  let ui = {};
  let isOpen = false;
  let stream = null;
  let startToken = 0;
  // 状況写真を撮るときの依頼(記号・コメント・関連No.)。落石写真のときは null
  let situation = null;
  // 落石写真で今撮る種類。必須3枚がそろったら "" にして、うっかり撮り直すのを防ぐ
  let kind = "full";
  // 確認表示中の写真
  let pending = null;
  let saving = Promise.resolve();
  let savingCount = 0;
  // 同じ名前で撮り直した写真も、今撮ったほうを一覧に出す
  let taken = new Map();
  let reviewPhotos = [];
  let confirmTimer = 0;
  let noticeTimer = 0;
  let zoom = 1;
  let zoomByLens = false;

  const rockPhotos = () => currentRecord().photos || [];
  const has = (id) => rockPhotos().some((photo) => photo.kind === (id === "multi" ? "full_composite_source" : id));
  const situationSequence = () => situation?.continuousMode === "situation";
  // 続けて何枚も撮る間は、確認を出さずに撮った順に保存する
  const continuous = () => situation ? situationSequence() : kind === "multi";

  function confirmSeconds() {
    return appSettings.cameraConfirmSeconds;
  }

  function build() {
    root = document.createElement("div");
    root.className = "app-camera";
    root.id = "app-camera";
    root.hidden = true;
    root.innerHTML = `
      <div class="app-camera-title"><strong data-ct="title"></strong><small data-ct="progress"></small></div>
      <button class="app-camera-close" data-ct="close" type="button">終了</button>
      <div class="app-camera-view" data-ct="view">
        <video data-ct="video" playsinline muted autoplay></video>
        <img data-ct="frozen" alt="撮った写真" hidden>
        <p class="app-camera-notice" data-ct="notice" role="status" hidden></p>
        <div class="app-camera-error" data-ct="error" hidden><p data-ct="errorText"></p><button data-ct="retry" type="button">もう一度開く</button><button data-ct="standard" type="button">標準カメラで撮る</button></div>
        <div class="app-camera-zoom" data-ct="zoom"></div>
        <div class="app-camera-count" data-ct="count" hidden><strong data-ct="countText"></strong><div><i data-ct="countBar"></i></div></div>
      </div>
      <div class="app-camera-kinds" data-ct="kinds"></div>
      <div class="app-camera-foot">
        <button class="app-camera-list-button" data-ct="list" type="button">写真を見る<small data-ct="listCount"></small></button>
        <button class="app-camera-shutter" data-ct="shutter" type="button" aria-label="撮影"></button>
        <button class="app-camera-list-button app-camera-multiple" data-ct="multiple" type="button"><span data-ct="multipleText"></span><small>音量－</small></button>
        <button class="app-camera-retake" data-ct="retake" type="button">撮り直す</button>
        <button class="app-camera-next" data-ct="next" type="button">すぐ次へ</button>
      </div>
      <div class="app-camera-review" data-ct="review" hidden>
        <div><small data-ct="reviewText"></small><button data-ct="reviewClose" type="button">戻る</button></div>
        <div class="app-camera-review-list" data-ct="reviewList"></div>
        <div class="app-camera-review-image" data-ct="reviewDetail" hidden><img data-ct="reviewImage" alt="撮った写真"></div>
        <small data-ct="reviewHint"></small>
      </div>`;
    document.body.append(root);
    ui = Object.fromEntries([...root.querySelectorAll("[data-ct]")].map((element) => [element.dataset.ct, element]));
    ui.close.addEventListener("click", close);
    ui.retry.addEventListener("click", startCamera);
    ui.standard.addEventListener("click", useStandardCamera);
    ui.shutter.addEventListener("click", shoot);
    ui.multiple.addEventListener("click", toggleMultiple);
    ui.retake.addEventListener("click", retake);
    ui.next.addEventListener("click", commit);
    ui.list.addEventListener("click", showList);
    ui.reviewClose.addEventListener("click", () => {
      if (ui.reviewDetail.hidden) ui.review.hidden = true;
      else showList();
    });
    ui.reviewList.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button) showPhoto(reviewPhotos[Number(button.dataset.index)]);
    });
    ui.reviewImage.addEventListener("click", () => ui.reviewImage.classList.toggle("actual"));
    ui.kinds.addEventListener("click", (event) => {
      const id = event.target.closest("button")?.dataset.kind;
      if (!id || pending || savingCount) return;
      kind = id;
      render();
    });
    ui.zoom.addEventListener("click", (event) => {
      const value = Number(event.target.closest("button")?.dataset.zoom);
      if (value && !pending) setZoom(value);
    });
  }

  // request は従来の撮影依頼と同じ形。kind と、複数枚なら continuousMode を見る
  function open(request) {
    if (isOpen) return;
    if (!root) build();
    isOpen = true;
    situation = request?.kind === "situation" ? request : null;
    kind = request?.continuousMode === "full" || request?.kind === "full_composite_source" ? "multi" : startingKind(request?.kind || "full");
    pending = null;
    taken = new Map();
    root.hidden = false;
    ui.review.hidden = true;
    ui.notice.hidden = true;
    document.body.classList.add("app-camera-open");
    render();
    syncHardwareKeyMode();
    startCamera();
  }

  // 確認表示中に終了しても、撮った写真は保存する。やめるのは「撮り直す」だけ
  async function close() {
    if (!isOpen) return;
    if (pending) commit();
    stopCamera();
    await saving;
    if (!isOpen) return;
    clearTimeout(noticeTimer);
    isOpen = false;
    situation = null;
    taken = new Map();
    reviewPhotos = [];
    ui.frozen.removeAttribute("src");
    ui.reviewImage.removeAttribute("src");
    ui.reviewList.innerHTML = "";
    root.hidden = true;
    document.body.classList.remove("app-camera-open");
    syncHardwareKeyMode();
  }

  // アプリ内カメラを開けない端末でも撮影できるように、これまでの標準カメラへ切り替える
  async function useStandardCamera() {
    await saving;
    const request = situation ? { ...situation, letter: situationSequence() ? nextSituationBranchLetter(situation.letter) : situation.letter } : (kind === "multi"
      ? { kind: has("full") ? "full_composite_source" : "full", continuousMode: "full" }
      : { kind });
    await close();
    startStandardCamera(request);
  }

  function stopCamera() {
    startToken += 1;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    if (ui.video) ui.video.srcObject = null;
  }

  function showError(message) {
    ui.errorText.textContent = message;
    ui.error.hidden = false;
    render();
  }

  async function startCamera() {
    stopCamera();
    const token = startToken;
    ui.error.hidden = true;
    if (!navigator.mediaDevices?.getUserMedia) {
      showError("この端末・開き方ではアプリ内カメラを使えません。");
      return;
    }
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1920 } }
      });
      // 開いている途中で閉じられたら、カメラをつかんだままにしない
      if (token !== startToken || !isOpen) {
        next.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = next;
      const track = stream.getVideoTracks()[0];
      track.addEventListener("ended", () => {
        if (stream !== next) return;
        stopCamera();
        showError("カメラが止まりました。ほかのアプリがカメラを使っていないか確認してください。");
      });
      ui.video.srcObject = stream;
      await ui.video.play().catch(() => {});
      if (token !== startToken) return;
      await setZoom(1);
      render();
    } catch (error) {
      if (token !== startToken) return;
      showError(error?.name === "NotAllowedError"
        ? "カメラの使用が許可されていません。端末の設定で「落石調査」にカメラを許可してください。"
        : "カメラを開けませんでした。ほかのアプリがカメラを使っていないか確認してください。");
    }
  }

  function zoomRange() {
    return stream?.getVideoTracks()[0]?.getCapabilities?.().zoom || null;
  }

  // 端末がレンズ側のズームに対応していればそれを使い、だめなら画面の中央を切り出す
  async function setZoom(value) {
    const range = zoomRange();
    let byLens = false;
    if (range && value >= range.min && value <= range.max) {
      try {
        await stream.getVideoTracks()[0].applyConstraints({ advanced: [{ zoom: value }] });
        byLens = true;
      } catch {}
    }
    zoom = value;
    zoomByLens = byLens;
    render();
  }

  // スマホを縦に持っても横長(4:3)で撮る。画面に見えている範囲だけを切り出し、本番と同じ規格・圧縮で写真にする
  function captureFrame() {
    const video = ui.video;
    if (!stream || !video.videoWidth) return null;
    const ratio = 4 / 3;
    let width = Math.min(video.videoWidth, video.videoHeight * ratio);
    let height = width / ratio;
    if (!zoomByLens && zoom > 1) {
      width /= zoom;
      height /= zoom;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
    canvas.getContext("2d").drawImage(video, (video.videoWidth - width) / 2, (video.videoHeight - height) / 2, width, height, 0, 0, canvas.width, canvas.height);
    canvas.naturalWidth = canvas.width;
    canvas.naturalHeight = canvas.height;
    return { ...createStandardPhoto(canvas), source: `${video.videoWidth}x${video.videoHeight}` };
  }

  function shoot() {
    if (!isOpen || pending || !ui.review.hidden) return;
    if (!situation && !kind) {
      showNotice("必須写真3枚は撮影完了です");
      return;
    }
    // 複数枚は保存を待たずに次を撮れる。それ以外は保存が済んでから
    if (savingCount && !continuous()) return;
    const photo = captureFrame();
    if (!photo) return;
    ui.notice.hidden = true;
    pending = photo;
    const seconds = confirmSeconds();
    if (continuous() || seconds <= 0) {
      commit();
      return;
    }
    ui.frozen.src = photo.dataUrl;
    ui.countBar.style.animation = "none";
    void ui.countBar.offsetWidth;
    ui.countBar.style.animation = `app-camera-count ${seconds}s linear forwards`;
    const deadline = Date.now() + seconds * 1000;
    const tick = () => {
      const left = deadline - Date.now();
      if (left <= 0) {
        commit();
        return;
      }
      ui.countText.textContent = `あと${Math.ceil(left / 1000)}秒で保存 → ${afterSaveText()}`;
      confirmTimer = setTimeout(tick, Math.min(left, 100));
    };
    tick();
    render();
  }

  // 次に撮る必須写真。そろっていれば ""
  function nextKind(savedKind = "") {
    return requiredRockPhotoKinds.find((id) => id !== savedKind && !has(id)) || "";
  }

  // 設定が「最初から複数枚」なら、全景は複数枚で始める
  const startingKind = (id) => id === "full" && appSettings.cameraFullMultiple ? "multi" : id;

  function afterSaveText() {
    if (situation) return "写真画面へ戻る";
    const next = nextKind(kind);
    return next ? `次は${kindLabel(next)}` : "必須写真 完了";
  }

  function retake() {
    if (!pending) return;
    clearTimeout(confirmTimer);
    pending = null;
    render();
  }

  // 1枚ずつ順に保存する。合成用や状況の番号は保存済みの写真から決まるため、同時に保存すると同じ名前になる
  function commit() {
    if (!pending) return saving;
    clearTimeout(confirmTimer);
    const photo = pending;
    const shotKind = kind;
    const shotSituation = situation;
    pending = null;
    savingCount += 1;
    saving = saving.then(async () => {
      let saved = null;
      try {
        saved = await saveCameraPhoto(photoRequest(shotKind, shotSituation), photo);
      } finally {
        savingCount -= 1;
      }
      if (!isOpen) return;
      if (!saved) {
        showNotice("保存できませんでした");
        return;
      }
      taken.set(saved.relativePath, photo);
      showNotice(`✓ ${photoLabel(saved)}を保存しました`);
      if (!shotSituation && shotKind !== "multi" && kind === shotKind) kind = startingKind(nextKind());
      render();
      // 状況写真の1枚撮りは、これまでと同じく写真画面へ戻る
      if (shotSituation && !situationSequence()) setTimeout(close, 0);
    }).catch(() => showNotice("保存できませんでした"));
    render();
    return saving;
  }

  function photoRequest(shotKind, shotSituation) {
    if (shotSituation) {
      const { kind: situationKind, letter, memo, relatedRecordNo } = shotSituation;
      return { kind: situationKind, letter: situationSequence() ? nextSituationBranchLetter(letter) : letter, memo, relatedRecordNo };
    }
    // 複数枚の1枚目は、代表の全景がなければ 1_全景.jpg にする(従来の「全景 複数撮影」と同じ)
    if (shotKind === "multi") return { kind: has("full") ? "full_composite_source" : "full" };
    return { kind: shotKind };
  }

  // 全景の1枚撮りと複数枚を切り替える。確認表示中の全景は保存してから複数枚に入る
  async function toggleMultiple() {
    if (!isOpen || situation || !ui.review.hidden) return;
    if (pending && kind !== "full") return;
    if (pending) commit();
    const toMultiple = kind !== "multi";
    if (savingCount) await saving;
    if (!isOpen || pending) return;
    kind = toMultiple ? "multi" : nextKind();
    showNotice(toMultiple ? "全景を複数枚撮れます" : kind ? `${kindLabel(kind)}を撮ります` : "必須写真 完了");
    render();
  }

  function showNotice(text) {
    ui.notice.textContent = text;
    ui.notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { ui.notice.hidden = true; }, 1500);
  }

  function photoLabel(photo) {
    if (photo.kind === "situation") return `状況 ${photo.letter}`;
    if (photo.kind !== "full_composite_source") return kindLabel(photo.kind);
    return `合成用 ${photo.fileName?.match(/-(\d+)\.jpg$/)?.[1] || ""}`.trim();
  }

  // 落石写真ならこの落石の写真、状況写真なら今の記号の写真だけを出す
  function listPhotos() {
    if (situation) return situationPhotos.filter((photo) => situationBaseLetter(photo.letter) === situationBaseLetter(situation.letter));
    const order = [...requiredRockPhotoKinds, "full_composite_source"];
    return [...rockPhotos()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  }

  const photoSource = (photo) => taken.get(photo.relativePath)?.dataUrl || photo.previewUrl || photo.dataUrl || photo.fileUri || "";

  function showList() {
    reviewPhotos = listPhotos();
    if (!reviewPhotos.length || pending) return;
    ui.reviewList.innerHTML = reviewPhotos.map((photo, index) => `<button type="button" data-index="${index}"><img src="${escapeHtml(photoSource(photo))}" alt="">${escapeHtml(photoLabel(photo))}</button>`).join("");
    ui.reviewText.textContent = `${situation ? "状況写真" : `No.${currentRecord().no}の写真`} ${reviewPhotos.length}枚`;
    ui.reviewHint.textContent = "写真を押すと大きく表示します。削除は写真画面の一覧からできます";
    ui.reviewList.hidden = false;
    ui.reviewDetail.hidden = true;
    ui.review.hidden = false;
  }

  function showPhoto(photo) {
    if (!photo) return;
    ui.reviewList.hidden = true;
    ui.reviewDetail.hidden = false;
    ui.reviewHint.textContent = "写真を押すと、保存した大きさ(実寸)と全体表示を切り替えます";
    ui.reviewImage.classList.remove("actual");
    ui.reviewImage.src = photoSource(photo);
    ui.reviewText.textContent = `${photoLabel(photo)}${photo.width ? `　${photo.width}x${photo.height}` : ""}${photo.sizeBytes ? ` / ${formatBytes(photo.sizeBytes)}` : ""}${taken.has(photo.relativePath) ? `（カメラ ${taken.get(photo.relativePath).source}）` : ""}`;
  }

  function titleText() {
    if (situation) return `状況写真 ${situationSequence() ? nextSituationBranchLetter(situation.letter) : situation.letter}`;
    return `No.${currentRecord().no}　${kindLabel(kind) || "必須写真 完了"}`;
  }

  function progressText() {
    if (situation) return [situation.memo, situation.relatedRecordNo ? `関連 No.${situation.relatedRecordNo}` : ""].filter(Boolean).join(" / ") || "コメントなし";
    const composites = rockPhotos().filter((photo) => photo.kind === "full_composite_source").length;
    const parts = [`必須写真 ${requiredRockPhotoKinds.filter(has).length} / 3`];
    if (kind === "multi" || composites) parts.push(`合成用 ${composites}枚`);
    if (kind && kind !== "multi" && has(kind)) parts.push("撮ると今の写真と入れ替わります");
    return parts.join(" / ");
  }

  function render() {
    if (!isOpen) return;
    const range = zoomRange();
    const zooms = range && range.min < 1 ? [Math.max(0.5, Math.ceil(range.min * 10) / 10), 1, 2] : [1, 2];
    const count = listPhotos().length;
    const next = nextKind();
    root.classList.toggle("confirming", Boolean(pending));
    root.classList.toggle("situation", Boolean(situation));
    ui.title.textContent = titleText();
    ui.progress.textContent = progressText();
    ui.kinds.hidden = Boolean(situation);
    ui.kinds.innerHTML = kinds.map(({ id, label }) => `<button type="button" data-kind="${id}" class="${id === kind ? "selected" : ""} ${has(id) ? "done" : ""}" ${pending ? "disabled" : ""}>${has(id) ? "✓ " : ""}${label}</button>`).join("");
    ui.standard.hidden = !situation && !kind;
    ui.multipleText.textContent = kind !== "multi" ? "全景を複数枚" : next === "full" ? "1枚に戻す" : next ? `次は${kindLabel(next)}` : "複数枚を終了";
    ui.zoom.innerHTML = zooms.map((value) => `<button type="button" data-zoom="${value}" class="${value === zoom ? "selected" : ""}">${value}倍</button>`).join("");
    ui.video.style.transform = !zoomByLens && zoom > 1 ? `scale(${zoom})` : "";
    ui.frozen.hidden = !pending;
    ui.count.hidden = !pending;
    ui.zoom.hidden = Boolean(pending) || !stream;
    ui.shutter.disabled = !stream || (!situation && !kind);
    ui.list.disabled = !count;
    ui.listCount.textContent = count ? `${count}枚` : "まだなし";
  }

  // 別のアプリへ移った間はカメラを手放し、戻ったら開き直す
  document.addEventListener("visibilitychange", () => {
    if (!isOpen) return;
    if (document.hidden) {
      // 確認表示中にアプリを離れても、撮った写真を失わない
      if (pending) commit();
      stopCamera();
    } else startCamera();
  });

  window.__appCamera = { open, isOpen: () => isOpen, shoot, toggleMultiple };
})();
