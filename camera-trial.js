// アプリ内カメラ画面の試作。設定画面の「カメラ試作を試す」からだけ開く。
// 撮った写真はメモリ上にだけ置き、閉じると消す。本番の記録・写真・保存処理には触れない。
;(() => {
  const requiredKinds = ["full", "shape", "depth"];
  const kinds = [
    { id: "full", label: "全景" },
    { id: "shape", label: "縦横" },
    { id: "depth", label: "奥行" },
    { id: "multi", label: "全景(複数)" },
    { id: "situation", label: "状況" }
  ];
  const kindLabel = (id) => kinds.find((kind) => kind.id === id)?.label || "";

  let root = null;
  let ui = {};
  let isOpen = false;
  let stream = null;
  let startToken = 0;
  let kind = "full";
  let shots = [];
  let pending = null;
  let confirmTimer = 0;
  let noticeTimer = 0;
  let zoom = 1;
  let zoomByLens = false;

  function confirmSeconds() {
    return appSettings.cameraConfirmSeconds;
  }

  function build() {
    root = document.createElement("div");
    root.className = "camera-trial";
    root.id = "camera-trial";
    root.hidden = true;
    root.innerHTML = `
      <div class="camera-trial-title"><strong data-ct="title"></strong><small data-ct="progress"></small></div>
      <button class="camera-trial-close" data-ct="close" type="button">終了</button>
      <div class="camera-trial-view" data-ct="view">
        <video data-ct="video" playsinline muted autoplay></video>
        <img data-ct="frozen" alt="撮った写真" hidden>
        <p class="camera-trial-notice" data-ct="notice" role="status" hidden></p>
        <div class="camera-trial-error" data-ct="error" hidden><p data-ct="errorText"></p><button data-ct="retry" type="button">もう一度開く</button></div>
        <div class="camera-trial-zoom" data-ct="zoom"></div>
        <div class="camera-trial-count" data-ct="count" hidden><strong data-ct="countText"></strong><div><i data-ct="countBar"></i></div></div>
      </div>
      <div class="camera-trial-kinds" data-ct="kinds"></div>
      <div class="camera-trial-foot">
        <button class="camera-trial-list-button" data-ct="list" type="button">写真を見る<small data-ct="listCount"></small></button>
        <button class="camera-trial-shutter" data-ct="shutter" type="button" aria-label="撮影"></button>
        <small class="camera-trial-info">試作<br>写真は<br>残りません</small>
        <button class="camera-trial-retake" data-ct="retake" type="button">撮り直す</button>
        <button class="camera-trial-next" data-ct="next" type="button">すぐ次へ</button>
      </div>
      <div class="camera-trial-review" data-ct="review" hidden>
        <div><small data-ct="reviewText"></small><button data-ct="reviewClose" type="button">戻る</button></div>
        <div class="camera-trial-review-list" data-ct="reviewList"></div>
        <div class="camera-trial-review-image" data-ct="reviewDetail" hidden><img data-ct="reviewImage" alt="撮った写真"></div>
        <small data-ct="reviewHint"></small>
      </div>`;
    document.body.append(root);
    ui = Object.fromEntries([...root.querySelectorAll("[data-ct]")].map((element) => [element.dataset.ct, element]));
    ui.close.addEventListener("click", close);
    ui.retry.addEventListener("click", startCamera);
    ui.shutter.addEventListener("click", shoot);
    ui.retake.addEventListener("click", retake);
    ui.next.addEventListener("click", commit);
    ui.list.addEventListener("click", showList);
    ui.reviewClose.addEventListener("click", () => {
      if (ui.reviewDetail.hidden) ui.review.hidden = true;
      else showList();
    });
    ui.reviewList.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button) showPhoto(shots[Number(button.dataset.index)]);
    });
    ui.reviewImage.addEventListener("click", () => ui.reviewImage.classList.toggle("actual"));
    ui.kinds.addEventListener("click", (event) => {
      const id = event.target.closest("button")?.dataset.kind;
      if (!id || pending) return;
      kind = id;
      render();
    });
    ui.zoom.addEventListener("click", (event) => {
      const value = Number(event.target.closest("button")?.dataset.zoom);
      if (value && !pending) setZoom(value);
    });
  }

  function open() {
    if (isOpen) return;
    if (!root) build();
    isOpen = true;
    kind = "full";
    shots = [];
    pending = null;
    root.hidden = false;
    ui.review.hidden = true;
    ui.notice.hidden = true;
    document.body.classList.add("camera-trial-open");
    render();
    syncHardwareKeyMode();
    startCamera();
  }

  function close() {
    clearTimeout(confirmTimer);
    clearTimeout(noticeTimer);
    stopCamera();
    isOpen = false;
    pending = null;
    shots = [];
    ui.frozen.removeAttribute("src");
    ui.reviewImage.removeAttribute("src");
    ui.reviewList.innerHTML = "";
    root.hidden = true;
    document.body.classList.remove("camera-trial-open");
    syncHardwareKeyMode();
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
    return { ...createStandardPhoto(canvas), kind, source: `${video.videoWidth}x${video.videoHeight}` };
  }

  function shoot() {
    if (!isOpen || pending || !ui.review.hidden) return;
    const photo = captureFrame();
    if (!photo) return;
    ui.notice.hidden = true;
    pending = photo;
    const seconds = confirmSeconds();
    if (kind === "multi" || seconds <= 0) {
      commit();
      return;
    }
    ui.frozen.src = photo.dataUrl;
    ui.countBar.style.animation = "none";
    void ui.countBar.offsetWidth;
    ui.countBar.style.animation = `camera-trial-count ${seconds}s linear forwards`;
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

  function nextKind(savedKind) {
    if (!requiredKinds.includes(savedKind)) return savedKind;
    const has = (id) => id === savedKind || shots.some((shot) => shot.kind === id);
    return requiredKinds.find((id) => !has(id)) || "multi";
  }

  function afterSaveText() {
    const next = nextKind(pending.kind);
    return next === pending.kind ? "続けて撮影" : `次は${kindLabel(next)}`;
  }

  function retake() {
    if (!pending) return;
    clearTimeout(confirmTimer);
    pending = null;
    render();
  }

  function commit() {
    if (!pending) return;
    clearTimeout(confirmTimer);
    const photo = pending;
    pending = null;
    kind = nextKind(photo.kind);
    // 必須写真の撮り直しは本番と同じく置き換える
    if (requiredKinds.includes(photo.kind)) shots = shots.filter((shot) => shot.kind !== photo.kind);
    shots.push(photo);
    const count = shots.filter((shot) => shot.kind === photo.kind).length;
    ui.notice.textContent = photo.kind === "multi" ? `✓ ${count}枚目を撮りました` : `✓ ${kindLabel(photo.kind)}を撮りました`;
    ui.notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { ui.notice.hidden = true; }, 1500);
    render();
  }

  function photoLabel(photo) {
    const same = shots.filter((shot) => shot.kind === photo.kind);
    return requiredKinds.includes(photo.kind) ? kindLabel(photo.kind) : `${kindLabel(photo.kind)} ${same.indexOf(photo) + 1}枚目`;
  }

  function showList() {
    if (!shots.length || pending) return;
    ui.reviewList.innerHTML = shots.map((photo, index) => `<button type="button" data-index="${index}"><img src="${photo.dataUrl}" alt="">${photoLabel(photo)}</button>`).join("");
    ui.reviewText.textContent = `撮った写真 ${shots.length}枚`;
    ui.reviewHint.textContent = "写真を押すと大きく表示します";
    ui.reviewList.hidden = false;
    ui.reviewDetail.hidden = true;
    ui.review.hidden = false;
  }

  function showPhoto(photo) {
    if (!photo) return;
    ui.reviewList.hidden = true;
    ui.reviewDetail.hidden = false;
    ui.reviewHint.textContent = "写真を押すと、保存される大きさ(実寸)と全体表示を切り替えます";
    ui.reviewImage.classList.remove("actual");
    ui.reviewImage.src = photo.dataUrl;
    ui.reviewText.textContent = `${photoLabel(photo)}　${photo.width}x${photo.height} / ${formatBytes(estimateDataUrlBytes(photo.dataUrl))}（カメラ ${photo.source}）`;
  }

  function render() {
    if (!isOpen) return;
    const has = (id) => shots.some((shot) => shot.kind === id);
    const range = zoomRange();
    const zooms = range && range.min < 1 ? [Math.max(0.5, Math.ceil(range.min * 10) / 10), 1, 2] : [1, 2];
    root.classList.toggle("confirming", Boolean(pending));
    ui.title.textContent = `No.${currentRecord().no}　${kindLabel(kind)}`;
    ui.progress.textContent = `試作 / 必須写真 ${requiredKinds.filter(has).length} / 3`;
    ui.kinds.innerHTML = kinds.map(({ id, label }) => `<button type="button" data-kind="${id}" class="${id === kind ? "selected" : ""} ${has(id) ? "done" : ""}" ${pending ? "disabled" : ""}>${has(id) ? "✓ " : ""}${label}</button>`).join("");
    ui.zoom.innerHTML = zooms.map((value) => `<button type="button" data-zoom="${value}" class="${value === zoom ? "selected" : ""}">${value}倍</button>`).join("");
    ui.video.style.transform = !zoomByLens && zoom > 1 ? `scale(${zoom})` : "";
    ui.frozen.hidden = !pending;
    ui.count.hidden = !pending;
    ui.zoom.hidden = Boolean(pending) || !stream;
    ui.shutter.disabled = !stream;
    ui.list.disabled = !shots.length;
    ui.listCount.textContent = shots.length ? `${shots.length}枚` : "まだなし";
  }

  // 別のアプリへ移った間はカメラを手放し、戻ったら開き直す
  document.addEventListener("visibilitychange", () => {
    if (!isOpen) return;
    if (document.hidden) stopCamera();
    else startCamera();
  });

  document.querySelector("#open-camera-trial")?.addEventListener("click", open);
  window.__cameraTrial = { isOpen: () => isOpen, shoot };
})();
