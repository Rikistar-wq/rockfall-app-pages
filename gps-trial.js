// GPSで歩いたルートを地図と平面図に重ねる画面の試作。ホームの「GPSルート確認」からだけ開く。
// 図面と写真には触れない。落とした番号だけは、平面図を重ねてあれば図面の落石位置(record.mapPoint)にも入れる。
// ルートは専用の IndexedDB に現場ごとに自動保存する。Androidアプリでは RouteRecorder プラグインが
// 画面を消しても記録を続け、1点ごとに端末のファイルへ書く。Web版は画面をつけている間だけ記録できる。
// 平面図の位置合わせと、歩いた場所に落とした落石番号は、専用のキーで端末に残す(バックアップ・出力には入らない)。
;(() => {
  const tileSize = 256;
  const tileBase = "https://cyberjapandata.gsi.go.jp/xyz";
  const layers = {
    std: { path: "std", ext: "png", maxZoom: 18 },
    photo: { path: "seamlessphoto", ext: "jpg", maxZoom: 18 },
    shade: { path: "hillshademap", ext: "png", maxZoom: 16 }
  };
  const styles = [
    { id: "relief", label: "地形", draw: [["std", 1, "source-over"], ["shade", 0.4, "multiply"]] },
    { id: "std", label: "地図", draw: [["std", 1, "source-over"]] },
    { id: "photo", label: "写真", draw: [["photo", 1, "source-over"]] },
    { id: "none", label: "なし", draw: [] }
  ];
  const alignKey = "rockfall-plan-align-trial-v1";
  const pinKey = "rockfall-gps-pins-trial-v1";
  const plotKey = "rockfall-gps-plot-trial-v1";
  const measureMs = 30000;
  const quickMeasureMs = 10000;
  // 方位記号から決めた向きの確からしさ(約3度)。測った場所が離れるほど、測った場所の側を重く見る
  const northWeight = 1 / ((3 * Math.PI) / 180) ** 2;
  const worldZoom = 20;
  const maxZoom = 22;
  const minAlignMeters = 20;
  const gapMs = 60000;
  const maxAccuracy = 50;

  let root = null;
  let ui = {};
  let isOpen = false;
  let style = "relief";
  let view = { lat: 36.2, lon: 138.2, zoom: 5 };
  let follow = true;
  let track = [];
  let current = null;
  let sample = false;
  let recording = false;
  let resumed = false;
  let recordedMs = 0;
  let startedAt = 0;
  let watchId = null;
  let clockTimer = 0;
  // 保存中のルート { id, siteId, siteName }。native はアプリ側で記録中かどうか
  let route = null;
  let starting = false;
  let native = null;
  let lastSavedAt = 0;
  let routesOpen = false;
  let wakeLock = null;
  let drawFrame = 0;
  let pointers = new Map();
  let pinch = null;
  const tiles = new Map();
  // 平面図。align は図面の画素から地図の座標への変換、planView は位置合わせ中の図面の見え方
  let plan = null;
  let align = null;
  let layersShown = { plan: true, route: true, me: true, rocks: true, pins: true };
  let planOpacity = 0.9;
  let layersOpen = false;
  let aligning = null;
  let planView = { x: 0, y: 0, scale: 1 };
  let measure = null;
  let noticeUntil = 0;
  // 歩いた場所に落とした落石番号 [{ no, lat, lon, accuracy, time, placed }]。placed は図面に入れた位置
  let pins = [];
  let pinOpen = false;
  let pinBusy = false;
  let lastPinNo = 0;
  let press = null;
  // GPSプロット(試作)。今のプロット画面とは別の入口から開き、落石を置くだけで図面とGPSを自動で合わせる
  let plotting = false;
  let plotNo = 0;
  let plotBusy = false;
  let plotUndo = null;
  let plotRecordOnPlace = false;
  let plotFit = { count: 0, used: [], gap: 0 };

  const project = (lat, lon, zoom) => {
    const size = tileSize * 2 ** zoom;
    const sin = Math.sin((lat * Math.PI) / 180);
    return { x: ((lon + 180) / 360) * size, y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size };
  };
  const unproject = (x, y, zoom) => {
    const size = tileSize * 2 ** zoom;
    return { lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / size))) * 180) / Math.PI, lon: (x / size) * 360 - 180 };
  };
  const distance = (a, b) => {
    const rad = Math.PI / 180;
    const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
    return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
  };
  const metersPerWorldPixel = (lat) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** worldZoom;

  // ---- ルートの保存 ----
  function routeStore(mode, work) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("rockfall-routes-trial", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("routes", { keyPath: "id" });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction("routes", mode);
        const result = work(transaction.objectStore("routes"));
        transaction.oncomplete = () => { db.close(); resolve(result?.result); };
        transaction.onabort = transaction.onerror = () => { db.close(); reject(transaction.error); };
      };
    });
  }

  async function saveRoute() {
    if (!route || !track.length) return true;
    lastSavedAt = Date.now();
    const entry = {
      ...route, startedAt: track[0].time, updatedAt: Date.now(), ms: elapsedMs(), meters: trackLength(),
      points: track.map((point) => [point.lat, point.lon, point.accuracy, point.time, point.gap ? 1 : 0])
    };
    try {
      await routeStore("readwrite", (store) => store.put(entry));
      return true;
    } catch (error) {
      console.warn("route save failed", error);
      return false;
    }
  }

  function adoptRoute(saved, count = saved.points.length) {
    route = { id: saved.id, siteId: saved.siteId, siteName: saved.siteName };
    track = saved.points.slice(0, count).map(([lat, lon, accuracy, time, gap]) => ({ lat, lon, accuracy, time, gap: Boolean(gap) }));
    recordedMs = saved.ms;
  }

  function resetRoute() {
    route = null;
    track = [];
    recordedMs = 0;
    resumed = false;
  }

  const recorder = () => window.Capacitor?.Plugins?.RouteRecorder || null;

  // アプリ側が書いた行のうち、まだ読んでいない分をルートに足す
  function syncNative() {
    if (!native) return Promise.resolve();
    const session = native;
    session.reading ||= (async () => {
      try {
        const result = await recorder().read({ offset: session.offset });
        session.offset = result.offset;
        session.alive = result.recording;
        session.error = result.error;
        for (const line of result.data.split("\n")) if (line) consumeNative(session, JSON.parse(line));
      } finally {
        session.reading = null;
      }
    })();
    return session.reading;
  }

  function consumeNative(session, line) {
    if (line.k === "seg") {
      closeSegment(session, session.lastAt);
      session.segment = session.lastAt = startedAt = line.t;
      resumed = track.length > 0;
    } else if (line.k === "p") {
      session.lastAt = line.t;
      addTrackPoint({ lat: line.a, lon: line.o, accuracy: line.c, time: line.t });
    } else if (line.k === "end") {
      closeSegment(session, line.t);
    }
  }

  function closeSegment(session, endedAt) {
    if (session.segment) recordedMs += Math.max(0, endedAt - session.segment);
    session.segment = 0;
  }

  // アプリが閉じられた・落ちたあとに、アプリ側のファイルからルートを組み立て直す。記録中なら引き継ぐ
  let recovering = null;
  function recoverNative() {
    recovering ||= readLeftover().finally(() => { recovering = null; });
    return recovering;
  }

  async function readLeftover() {
    if (!recorder() || recording || starting) return;
    const { data } = await recorder().read({ offset: 0 });
    if (!data) return;
    const meta = JSON.parse(data.slice(0, data.indexOf("\n")));
    const saved = await routeStore("readonly", (store) => store.get(meta.routeId)).catch(() => null);
    resetRoute();
    if (saved) adoptRoute(saved, meta.base);
    route = { id: meta.routeId, siteId: meta.siteId, siteName: meta.siteName };
    recordedMs = meta.baseMs;
    native = { offset: 0, segment: 0, lastAt: 0 };
    await syncNative();
    if (native.alive) {
      recording = true;
      startClock();
      saveRoute();
      return;
    }
    closeSegment(native, native.lastAt);
    native = null;
    if (await saveRoute()) await recorder().clear();
    resetRoute();
  }

  function readAlignStore() {
    try {
      return JSON.parse(localStorage.getItem(alignKey)) || {};
    } catch {
      return {};
    }
  }

  function writeAlign(entry) {
    try {
      localStorage.setItem(alignKey, JSON.stringify({ ...readAlignStore(), [plan.key]: { ...readAlignStore()[plan.key], ...entry } }));
      return true;
    } catch {
      return false;
    }
  }

  function readPinStore() {
    try {
      return JSON.parse(localStorage.getItem(pinKey)) || {};
    } catch {
      return {};
    }
  }

  // 保存できなければ画面の印も変えない
  function savePins(next) {
    try {
      localStorage.setItem(pinKey, JSON.stringify({ ...readPinStore(), [activeSiteId]: next }));
    } catch {
      window.alert("端末の空きがなく、番号を保存できませんでした。");
      return false;
    }
    pins = next;
    return true;
  }

  // 図面の10m基準線から、図面1画素が何mかを求める。基準線がなければ 0
  function planMetersPerPixel(map, width, height) {
    const line = map.reference?.start ? [map.reference.start, map.reference.end] : map.reference?.center ? [map.reference.center, map.reference.up] : null;
    const pixels = line ? Math.hypot((line[1].x - line[0].x) * width, (line[1].y - line[0].y) * height) : 0;
    return pixels > 0 ? map.reference.distance / pixels : 0;
  }

  async function loadPlan() {
    plan = null;
    align = null;
    const map = activeSite?.map;
    if (!map?.dataUrl) return;
    const image = await mapImage();
    if (!isOpen || activeSite?.map !== map) return;
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    plan = {
      image, width, height,
      // 図面を差し替えたら前の位置合わせを使わない
      key: [activeSiteId, currentMapSheet(), map.sourceName, width, height, map.dataUrl.length].join("|"),
      metersPerPixel: planMetersPerPixel(map, width, height),
      rocks: []
    };
    readRocks();
    align = storedAlign();
  }

  function readRocks() {
    plan.rocks = records.filter((record) => mapPointMatchesCurrentPage(record.mapPoint)).map((record) => ({ no: record.no, x: record.mapPoint.x * plan.width, y: record.mapPoint.y * plan.height }));
  }

  function storedAlign() {
    if (!plan) return null;
    const saved = readAlignStore()[plan.key];
    const manual = saved ? solveAlign(saved.points, saved.north) : null;
    const automatic = solvePlot();
    return plotting ? automatic || manual : manual || automatic;
  }

  function readPlotStore() {
    try {
      return JSON.parse(localStorage.getItem(plotKey)) || {};
    } catch {
      return {};
    }
  }

  const plotSpots = () => readPlotStore()[plan.key] || [];

  function savePlotSpots(spots) {
    try {
      localStorage.setItem(plotKey, JSON.stringify({ ...readPlotStore(), [plan.key]: spots }));
      return true;
    } catch {
      return false;
    }
  }

  // 落石を置いたときのGPSの位置と、その落石の図面上の位置(あとで手で直したら直した位置)の組から、自動で合わせる。
  // 離れた所から置いた落石や大きく外れたGPSが混ざってもよいよう、2つずつ仮に合わせ、いちばん多くの落石と合うものを採る。
  function solvePlot() {
    const spots = plotSpots().map((spot) => {
      const point = records.find((record) => record.no === spot.no)?.mapPoint;
      return mapPointMatchesCurrentPage(point) ? { ...spot, x: point.x, y: point.y } : null;
    }).filter(Boolean).slice(-30);
    plotFit = { count: spots.length, used: [], gap: 0 };
    const gapOf = (by, spot) => {
      const at = latLonToPlan(spot, by);
      return Math.hypot(at.x - spot.x * plan.width, at.y - spot.y * plan.height) * by.metersPerPixel;
    };
    let best = null;
    for (let i = 0; i < spots.length; i += 1) {
      for (let j = i + 1; j < spots.length; j += 1) {
        const [a, b] = [spots[i], spots[j]];
        const pixels = Math.hypot((a.x - b.x) * plan.width, (a.y - b.y) * plan.height);
        const walked = distance(a, b);
        const planned = plan.metersPerPixel ? pixels * plan.metersPerPixel : walked;
        if (!pixels || planned < minAlignMeters) continue;
        if (Math.abs(planned - walked) > Math.min(planned / 2, Math.max(10, a.accuracy + b.accuracy))) continue;
        const candidate = solveAlign([a, b]);
        if (!candidate) continue;
        const used = spots.filter((spot) => gapOf(candidate, spot) <= Math.max(10, 2 * spot.accuracy));
        const total = used.reduce((sum, spot) => sum + gapOf(candidate, spot), 0);
        if (!best || used.length > best.used.length || (used.length === best.used.length && total < best.total)) best = { used, total };
      }
    }
    // 4つ以上置いても2つしか合わないなら、たまたま合っただけの恐れがある
    if (!best || best.used.length < 2 || (spots.length > 3 && best.used.length < 3)) return null;
    const result = solveAlign(best.used);
    if (result) plotFit = { count: spots.length, used: best.used, gap: best.used.reduce((sum, spot) => sum + gapOf(result, spot), 0) / best.used.length };
    return result;
  }

  // 「図面上の位置」と「GPSの位置」の組から、向き・大きさ・場所を決める。
  // 大きさは10m基準線を信じ、なければ測った場所どうしの距離から求める。
  // 向きは、図面の北(north: 南から北への矢印)と測った場所を、確からしさに応じて合わせる。北と基準線があれば1か所でよい。
  function solveAlign(points, north = null) {
    if (!plan || !points?.length) return null;
    const items = points.map((point) => ({ px: point.x * plan.width, py: point.y * plan.height, world: project(point.lat, point.lon, worldZoom), weight: 1 / Math.max(3, point.accuracy) ** 2 }));
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    const mean = (pick) => items.reduce((sum, item) => sum + item.weight * pick(item), 0) / total;
    const center = { px: mean((item) => item.px), py: mean((item) => item.py), wx: mean((item) => item.world.x), wy: mean((item) => item.world.y) };
    const perWorld = metersPerWorldPixel(points[0].lat);
    let re = 0;
    let im = 0;
    let spread = 0;
    for (const item of items) {
      const dx = item.px - center.px;
      const dy = item.py - center.py;
      const wx = item.world.x - center.wx;
      const wy = item.world.y - center.wy;
      re += item.weight * (dx * wx + dy * wy);
      im += item.weight * (dx * wy - dy * wx);
      spread += item.weight * (dx * dx + dy * dy);
    }
    if (!plan.metersPerPixel && !spread) return null;
    const scale = plan.metersPerPixel ? plan.metersPerPixel / perWorld : Math.hypot(re, im) / spread;
    const strength = Math.hypot(re, im) * scale * perWorld ** 2;
    let angle = Math.atan2(im, re);
    let northConflict = false;
    if (north) {
      const northAngle = -Math.PI / 2 - Math.atan2(north.dy, north.dx);
      const difference = Math.abs(Math.atan2(Math.sin(angle - northAngle), Math.cos(angle - northAngle)));
      northConflict = strength > 0 && difference > Math.max((15 * Math.PI) / 180, 3 / Math.sqrt(strength));
      if (!northConflict) angle = Math.atan2(strength * Math.sin(angle) + northWeight * Math.sin(northAngle), strength * Math.cos(angle) + northWeight * Math.cos(northAngle));
    } else if (!strength) {
      return null;
    }
    const last = items[items.length - 1];
    return {
      ...center, re: scale * Math.cos(angle), im: scale * Math.sin(angle), northConflict,
      metersPerPixel: scale * perWorld,
      planMeters: plan.metersPerPixel * Math.hypot(last.px - items[0].px, last.py - items[0].py),
      gpsMeters: perWorld * Math.hypot(last.world.x - items[0].world.x, last.world.y - items[0].world.y)
    };
  }

  // GPSの位置が、図面のどの画素にあたるか
  function latLonToPlan(point, by = align) {
    const world = project(point.lat, point.lon, worldZoom);
    const dx = world.x - by.wx;
    const dy = world.y - by.wy;
    const size = by.re ** 2 + by.im ** 2;
    return { x: by.px + (dx * by.re + dy * by.im) / size, y: by.py + (dy * by.re - dx * by.im) / size };
  }

  function planToLatLon(px, py, by = align) {
    const dx = px - by.px;
    const dy = py - by.py;
    return unproject(by.wx + dx * by.re - dy * by.im, by.wy + dx * by.im + dy * by.re, worldZoom);
  }

  const trackLength = () => track.reduce((total, point, index) => total + (index ? distance(track[index - 1], point) : 0), 0);
  const elapsedMs = () => recordedMs + (recording && (!native || native.segment) ? Date.now() - startedAt : 0);

  function build() {
    root = document.createElement("div");
    root.className = "gps-trial";
    root.id = "gps-trial";
    root.hidden = true;
    root.innerHTML = `
      <canvas data-gps="canvas"></canvas>
      <div class="gps-trial-head" data-gps="head"><div><strong data-gps="title"></strong><small data-gps="subtitle"></small></div><button data-gps="close" type="button">終了</button></div>
      <div class="gps-trial-styles" data-gps="styles"></div>
      <div class="gps-trial-side">
        <button data-gps="zoomIn" type="button" aria-label="拡大">＋</button>
        <button data-gps="zoomOut" type="button" aria-label="縮小">－</button>
        <button data-gps="locate" type="button">現在地</button>
        <button data-gps="toPlan" type="button">図面へ</button>
        <button data-gps="layersButton" type="button">表示</button>
        <button data-gps="routesButton" type="button">ルート</button>
      </div>
      <div class="gps-trial-layers" data-gps="layers">
        <label><input type="checkbox" data-layer="plan">平面図</label>
        <label class="gps-trial-opacity">図面の濃さ<input data-gps="opacity" type="range" min="20" max="100" step="5"></label>
        <label><input type="checkbox" data-layer="route">歩いたルート</label>
        <label><input type="checkbox" data-layer="me">現在地</label>
        <label><input type="checkbox" data-layer="rocks">図面の落石番号</label>
        <label><input type="checkbox" data-layer="pins">落とした番号</label>
      </div>
      <div class="gps-trial-foot" data-gps="foot">
        <a data-gps="credit" href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイルにルートを追記</a>
        <p data-gps="message" role="status"></p>
        <div class="gps-trial-bar" data-gps="bar"><i></i></div>
        <dl data-gps="stats"><div><dt>距離</dt><dd data-gps="distance"></dd></div><div><dt>時間</dt><dd data-gps="time"></dd></div><div><dt>GPSの誤差</dt><dd data-gps="accuracy"></dd></div></dl>
        <div class="gps-trial-actions" data-gps="mainActions"><button data-gps="record" type="button"></button><button data-gps="here" type="button">今ここ</button><button data-gps="pinStart" type="button">番号を落とす</button><button data-gps="alignStart" type="button"></button><button data-gps="sample" type="button">見本を見る</button></div>
        <div class="gps-trial-pin" data-gps="pinPanel">
          <div><button data-gps="pinMinus" type="button" aria-label="番号を1つ戻す">－</button><label>No.<input data-gps="pinNo" type="number" inputmode="numeric" min="1" max="9999"></label><button data-gps="pinPlus" type="button" aria-label="番号を1つ進める">＋</button></div>
          <div class="gps-trial-actions"><button data-gps="pinCancel" type="button">閉じる</button><button data-gps="pinRemove" type="button">この番号を消す</button><button data-gps="pinDrop" type="button"></button></div>
        </div>
        <div class="gps-trial-pin" data-gps="plotPanel">
          <div><button data-gps="plotMinus" type="button" aria-label="番号を1つ戻す">－</button><label>No.<input data-gps="plotNo" type="number" inputmode="numeric" min="1" max="9999"></label><button data-gps="plotPlus" type="button" aria-label="番号を1つ進める">＋</button></div>
          <div class="gps-trial-actions gps-trial-place"><button data-gps="plotPlace" type="button"></button></div>
          <div class="gps-trial-actions"><button data-gps="plotUndo" type="button">取り消す</button><button data-gps="plotRecord" type="button"></button></div>
        </div>
        <div class="gps-trial-actions gps-trial-choices" data-gps="northChoices"><button data-gps="northUp" type="button">図面の上が北</button><button data-gps="northUnknown" type="button">北が分からない</button></div>
        <div class="gps-trial-actions" data-gps="alignActions"><button data-gps="alignBack" type="button"></button><button data-gps="alignMain" type="button"></button></div>
      </div>`;
    root.insertAdjacentHTML("beforeend", `
      <div class="gps-trial-routes" data-gps="routes">
        <div class="gps-trial-head"><div><strong>保存したルート</strong><small data-gps="routesSite"></small></div><button data-gps="routesClose" type="button">戻る</button></div>
        <div class="gps-trial-route-list" data-gps="routeList"></div>
        <button data-gps="routeNew" type="button">新しいルートにする</button>
      </div>`);
    document.body.append(root);
    ui = Object.fromEntries([...root.querySelectorAll("[data-gps]")].map((element) => [element.dataset.gps, element]));
    ui.close.addEventListener("click", close);
    ui.routesButton.addEventListener("click", showRoutes);
    ui.routesClose.addEventListener("click", closeRoutes);
    ui.routeNew.addEventListener("click", () => {
      if (sample) clearSample();
      resetRoute();
      closeRoutes();
      setMessage("「記録を始める」を押すと、新しいルートを記録します。");
    });
    ui.routeList.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button?.dataset.open) openRoute(button.dataset.open);
      else if (button?.dataset.remove) removeRoute(button.dataset.remove);
    });
    ui.alignStart.addEventListener("click", startAlign);
    ui.here.addEventListener("click", startHere);
    ui.pinStart.addEventListener("click", () => openPin());
    ui.pinCancel.addEventListener("click", closePin);
    ui.pinMinus.addEventListener("click", () => setPinNo(pinNo() - 1));
    ui.pinPlus.addEventListener("click", () => setPinNo(pinNo() + 1));
    ui.pinNo.addEventListener("input", render);
    ui.pinDrop.addEventListener("click", dropPin);
    ui.pinRemove.addEventListener("click", removePin);
    ui.plotMinus.addEventListener("click", () => setPlotNo(plotNo - 1));
    ui.plotPlus.addEventListener("click", () => setPlotNo(plotNo + 1));
    ui.plotNo.addEventListener("input", () => { plotNo = Math.floor(Number(ui.plotNo.value)) || 0; render(); });
    ui.plotPlace.addEventListener("click", placeOnPlot);
    ui.plotUndo.addEventListener("click", undoPlot);
    ui.plotRecord.addEventListener("click", () => {
      plotRecordOnPlace = false;
      if (recording) stopRecording();
      else startRecording();
    });
    ui.northUp.addEventListener("click", () => setNorth({ dx: 0, dy: -1 }));
    ui.northUnknown.addEventListener("click", () => beginAlign("two"));
    ui.alignBack.addEventListener("click", alignBack);
    ui.alignMain.addEventListener("click", alignMain);
    ui.toPlan.addEventListener("click", () => {
      follow = false;
      showWholePlan();
      render();
    });
    ui.layersButton.addEventListener("click", () => {
      layersOpen = !layersOpen;
      render();
    });
    ui.layers.addEventListener("input", (event) => {
      if (event.target === ui.opacity) planOpacity = Number(ui.opacity.value) / 100;
      else layersShown[event.target.dataset.layer] = event.target.checked;
      requestDraw();
    });
    window.addEventListener("offline", render);
    ui.record.addEventListener("click", () => (recording ? stopRecording() : startRecording()));
    ui.sample.addEventListener("click", showSample);
    ui.zoomIn.addEventListener("click", () => zoomBy(1));
    ui.zoomOut.addEventListener("click", () => zoomBy(-1));
    ui.locate.addEventListener("click", () => {
      follow = true;
      if (sample) clearSample();
      if (watchId === null) startWatch();
      if (plotting) centerPlot(true);
      else moveToCurrent();
      render();
    });
    ui.styles.addEventListener("click", (event) => {
      const id = event.target.closest("button")?.dataset.style;
      if (!id) return;
      style = id;
      render();
    });
    ui.canvas.addEventListener("pointerdown", pointerDown);
    ui.canvas.addEventListener("pointermove", pointerMove);
    ui.canvas.addEventListener("pointerup", pointerEnd);
    ui.canvas.addEventListener("pointercancel", pointerEnd);
    ui.canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      zoomBy(event.deltaY < 0 ? 0.5 : -0.5, { x: event.offsetX, y: event.offsetY });
    }, { passive: false });
    window.addEventListener("resize", requestDraw);
    window.addEventListener("online", () => { for (const [key, tile] of tiles) if (tile.failed) tiles.delete(key); render(); });
  }

  async function open(plot = false) {
    if (isOpen) return;
    if (plot && !activeSite?.map?.dataUrl) {
      window.alert("この現場には平面図がありません。先に図面を読み込んでください。");
      return;
    }
    if (!root) build();
    isOpen = true;
    plotting = plot;
    plotUndo = null;
    plotRecordOnPlace = true;
    current = null;
    follow = true;
    layersOpen = false;
    routesOpen = false;
    aligning = null;
    noticeUntil = 0;
    pins = readPinStore()[activeSiteId] || [];
    pinOpen = false;
    lastPinNo = 0;
    if (!recording && !starting) {
      sample = false;
      resetRoute();
    }
    root.hidden = false;
    setMessage("現在地を調べています…");
    if (watchId === null) startWatch();
    render();
    try {
      await recoverNative();
    } catch (error) {
      console.warn("route recovery failed", error);
    }
    try {
      await loadPlan();
    } catch {
      plan = null;
    }
    if (!isOpen) return;
    if (plotting) {
      startPlot();
      return;
    }
    if (align && !current) showWholePlan();
    noticePlaced(placePins(pins));
    render();
  }

  // 記録中に閉じても記録は続ける(記帳や写真に戻れるように)。止めるのは「記録を止める」だけ
  function close() {
    cancelMeasure();
    aligning = null;
    plotting = false;
    isOpen = false;
    if (watchId !== null && (!recording || native)) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    if (!recording && !starting) {
      sample = false;
      resetRoute();
    }
    plan = null;
    align = null;
    current = null;
    pointers.clear();
    pinch = null;
    tiles.clear();
    root.hidden = true;
  }

  function setMessage(text) {
    ui.message.textContent = text;
  }

  function startWatch() {
    if (!navigator.geolocation) {
      setMessage("この端末・開き方ではGPSを使えません。");
      return;
    }
    watchId = navigator.geolocation.watchPosition(onPosition, onPositionError, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  }

  function onPositionError(error) {
    if (sample || (!isOpen && !recording)) return;
    if (error.code === 1) {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      watchId = null;
      if (recording && !native) stopRecording();
      cancelMeasure();
      render();
      setMessage("位置情報の使用が許可されていません。端末の設定で「落石調査」に位置情報を許可してください。");
      return;
    }
    // 一時的な途切れや、止まっていて知らせが来ないだけのときは出さない
    if (aligning || pinOpen || (current && Date.now() - current.time < 30000)) return;
    setMessage("GPSを受信できません。空の開けた場所で少し待ってください。");
  }

  function onPosition(position) {
    if (!isOpen && !recording) return;
    const point = { lat: position.coords.latitude, lon: position.coords.longitude, accuracy: position.coords.accuracy, time: Date.now() };
    const first = !current;
    current = point;
    if (recording && !native) addTrackPoint(point);
    if (!isOpen) return;
    if (measure && point.accuracy <= maxAccuracy) measure.samples.push(point);
    if (sample) return;
    if (aligning) {
      if (first) view = { lat: point.lat, lon: point.lon, zoom: align ? 18 : 16 };
      renderStats();
      return;
    }
    if (plotting) {
      if (follow) centerPlot(first);
      if (Date.now() >= noticeUntil) setMessage(plotMessage());
      render();
      return;
    }
    if (follow) {
      if (first) view.zoom = align ? 18 : 16;
      moveToCurrent();
    }
    if (pinOpen || (point.accuracy <= maxAccuracy && Date.now() < noticeUntil)) {
      render();
      return;
    }
    if (point.accuracy > maxAccuracy) setMessage(`誤差が大きいため、ルートに入れていません（約${Math.round(point.accuracy)}m）。`);
    else setMessage(recording ? recordingMessage() : "「記録を始める」を押すと、歩いたルートを線で出します。");
    render();
  }

  // 立ち止まっている間のふらつきを線にしないよう、誤差に応じた距離を動いたときだけ足す
  function addTrackPoint(point) {
    if (point.accuracy > maxAccuracy) return;
    const last = track[track.length - 1];
    if (last && distance(last, point) < Math.max(3, Math.min(10, point.accuracy / 2))) {
      last.seen = point.time;
      return;
    }
    track.push({ ...point, gap: Boolean(last) && (resumed || point.time - (last.seen || last.time) > gapMs) });
    resumed = false;
  }

  function recordingMessage() {
    if (plotting) return plotMessage();
    const screen = native ? "画面を消しても続きます。" : "画面を消すと止まるので、つけたままにしてください。";
    return `記録中。${screen}${align ? "測点など分かる場所で「今ここ」を押すと、ルートを直します。" : ""}`;
  }

  // しばらく次の案内で上書きしない
  function notice(text) {
    setMessage(text);
    noticeUntil = Date.now() + 10000;
  }

  async function startRecording() {
    if (recording || starting) return;
    if (sample) clearSample();
    if (watchId === null) startWatch();
    route ||= { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, siteId: activeSiteId, siteName: activeSite?.name || "" };
    follow = true;
    let problem = "";
    if (recorder()) {
      starting = true;
      render();
      problem = await startNative();
      starting = false;
      if (problem === "stop") {
        render();
        return;
      }
    }
    if (!native) {
      // 止めていた間は歩いた道が分からないので、つなぎ目を点線にする
      resumed = track.length > 0;
      startedAt = Date.now();
      recording = true;
      if (current && Date.now() - current.time < 10000) addTrackPoint({ ...current, time: Date.now() });
      keepScreenOn();
    }
    startClock();
    if (problem) notice(problem);
    else if (Date.now() >= noticeUntil) setMessage(recordingMessage());
    render();
  }

  // 戻り値: 空=始められた、"stop"=始めない、文=画面をつけている間だけの記録に切り替える理由
  async function startNative() {
    try {
      await recorder().start({ routeId: route.id, siteId: route.siteId, siteName: route.siteName, base: track.length, baseMs: Math.round(recordedMs) });
    } catch (error) {
      if (error?.code === "NO_LOCATION") {
        window.alert("端末の設定で「落石調査」に「正確な位置」を許可してください。");
        return "stop";
      }
      if (error?.code === "GPS_OFF") {
        window.alert("端末の位置情報(GPS)が切れています。オンにしてから記録を始めてください。");
        return "stop";
      }
      return "画面を消したときの記録を使えません。記録中は画面をつけたままにしてください。";
    }
    startedAt = Date.now();
    recording = true;
    native = { offset: 0, segment: 0, lastAt: 0 };
    // 通知の表示まで少しかかるので、動き出したことを確かめる
    for (let i = 0; i < 20; i += 1) {
      await syncNative().catch(() => {});
      if (native.alive) return "";
      if (native.error) break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    await recorder().stop().catch(() => {});
    native = null;
    recording = false;
    return "画面を消したときの記録を始められませんでした。記録中は画面をつけたままにしてください。";
  }

  function startClock() {
    clearInterval(clockTimer);
    clockTimer = setInterval(tickRecording, 1000);
    updateEntry();
  }

  async function tickRecording() {
    if (native) {
      const before = track.length;
      await syncNative().catch(() => {});
      if (!recording) return;
      if (native && !native.alive) {
        // 端末の都合でアプリ側の記録が止まった。そこまでのルートを残して知らせる
        await stopRecording();
        notice("端末の都合で記録が止まりました。ここまでのルートは保存しました。");
        return;
      }
      if (track.length !== before) requestDraw();
    }
    if (isOpen) renderStats();
    if (Date.now() - lastSavedAt > 15000) saveRoute();
  }

  async function stopRecording() {
    if (!recording || starting) return;
    if (native) {
      starting = true;
      render();
      try {
        await recorder().stop();
        await syncNative();
        // 読みかけと重なったときに備え、最後の行まで読む
        await syncNative();
        closeSegment(native, native.lastAt);
      } catch (error) {
        console.warn("route stop failed", error);
      }
      starting = false;
    } else {
      recordedMs = elapsedMs();
    }
    const wasNative = Boolean(native);
    recording = false;
    native = null;
    clearInterval(clockTimer);
    updateEntry();
    wakeLock?.release?.().catch(() => {});
    wakeLock = null;
    if (isOpen) render();
    const kept = track.length > 0;
    const saved = await saveRoute();
    // 保存できなければアプリ側のファイルを残し、次に開いたときに組み立て直す
    if (wasNative && saved) await recorder().clear().catch(() => {});
    setMessage(!kept ? "記録を止めました。GPSを受信できなかったため、ルートはありません。" : saved ? "記録を止め、ルートを保存しました。「ルート」からいつでも見られます。" : "記録を止めましたが、保存できませんでした。端末の空きを確かめてください。");
    if (isOpen) render();
    else resetRoute();
  }

  function updateEntry() {
    const status = document.querySelector("#gps-entry-status");
    if (status) status.textContent = recording ? "ルート記録中" : "地図と平面図に歩いたルートを重ねる";
    const plotStatus = document.querySelector("#gps-plot-status");
    if (plotStatus) plotStatus.textContent = recording ? "ルート記録中" : "落石を置くだけで、今いる場所が図面に出る";
  }

  // ---- ルートの一覧 ----
  async function showRoutes() {
    routesOpen = true;
    layersOpen = false;
    ui.routesSite.textContent = activeSite?.name || "";
    ui.routeList.textContent = "読み込んでいます…";
    render();
    let list = [];
    try {
      list = (await routeStore("readonly", (store) => store.getAll())).filter((item) => item.siteId === activeSiteId).sort((a, b) => b.startedAt - a.startedAt);
    } catch {
      ui.routeList.textContent = "ルートを読み込めませんでした。";
      return;
    }
    if (!list.length) {
      ui.routeList.textContent = "この現場のルートはまだありません。";
      return;
    }
    ui.routeList.innerHTML = list.map((item) => {
      const date = new Date(item.startedAt);
      const label = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
      return `<div class="${item.id === route?.id ? "selected" : ""}"><button type="button" data-open="${item.id}"><strong>${label}</strong><span>${formatMeters(item.meters)}　${formatTime(item.ms)}</span></button><button type="button" data-remove="${item.id}">消す</button></div>`;
    }).join("");
  }

  function closeRoutes() {
    routesOpen = false;
    render();
  }

  async function openRoute(id) {
    const saved = await routeStore("readonly", (store) => store.get(id)).catch(() => null);
    if (!saved || recording) return;
    if (sample) clearSample();
    adoptRoute(saved);
    follow = false;
    showWholeTrack();
    closeRoutes();
    notice("保存したルートです。「続きを記録」で、この先を足せます。");
  }

  async function removeRoute(id) {
    if (!window.confirm("このルートを消しますか？ 元に戻せません。")) return;
    try {
      await routeStore("readwrite", (store) => store.delete(id));
    } catch {
      window.alert("消せませんでした。");
      return;
    }
    if (route?.id === id) resetRoute();
    showRoutes();
  }

  function showWholeTrack() {
    const spots = track.map((point) => project(point.lat, point.lon, worldZoom));
    const left = Math.min(...spots.map((spot) => spot.x));
    const right = Math.max(...spots.map((spot) => spot.x));
    const top = Math.min(...spots.map((spot) => spot.y));
    const bottom = Math.max(...spots.map((spot) => spot.y));
    const fit = Math.min((ui.canvas.clientWidth * 0.7) / Math.max(1, right - left), (ui.canvas.clientHeight * 0.4) / Math.max(1, bottom - top));
    view = { ...unproject((left + right) / 2, (top + bottom) / 2, worldZoom), zoom: Math.max(4, Math.min(19, worldZoom + Math.log2(fit))) };
  }

  async function keepScreenOn() {
    try {
      const lock = await navigator.wakeLock?.request("screen");
      if (recording) wakeLock = lock;
      else lock?.release();
    } catch {}
  }

  // 歩かなくても見え方を確かめられるよう、架空のルートを出す
  function showSample() {
    if (recording) return;
    resetRoute();
    sample = true;
    follow = false;
    const now = Date.now();
    if (plan) {
      // 事務所でも見え方が分かるよう、図面を架空の場所に置く。保存してある位置合わせは変えない
      const scale = (plan.metersPerPixel || 250 / plan.width) / metersPerWorldPixel(35.6293);
      const at = project(35.6293, 139.2415, worldZoom);
      align = { re: scale, im: 0, px: plan.width / 2, py: plan.height / 2, wx: at.x, wy: at.y };
    }
    track = Array.from({ length: 70 }, (_, i) => {
      const t = i / 69;
      if (plan) {
        const spot = planToLatLon(plan.width * (0.66 - t * 0.28 + Math.sin(t * 9) * 0.05), plan.height * (0.85 - t * 0.55 + Math.sin(t * 17) * 0.02));
        return { ...spot, accuracy: 6, time: now + i * 40000, gap: i === 48 };
      }
      return {
        lat: 35.6262 + t * 0.0062 + Math.sin(t * 13) * 0.00055 + Math.sin(t * 31) * 0.00018,
        lon: 139.2462 - t * 0.0098 + Math.cos(t * 11) * 0.0007,
        accuracy: 6,
        time: now + i * 40000,
        gap: i === 48
      };
    }).filter((point, i) => i <= 40 || i >= 48);
    view = { lat: 35.6293, lon: 139.2415, zoom: 15 };
    if (plan) showWholePlan();
    setMessage(plan ? "見本です。図面の場所・ルートは架空です。点線は記録が途切れた区間です。" : "見本のルートです（架空）。点線は、記録が途切れた区間です。");
    render();
  }

  function clearSample() {
    sample = false;
    resetRoute();
    align = storedAlign();
    if (current) view.zoom = align ? 18 : 16;
  }

  function showWholePlan() {
    if (!align) return;
    const zoom = Math.log2((0.95 * Math.min(ui.canvas.clientWidth / plan.width, (ui.canvas.clientHeight * 0.6) / plan.height)) / Math.hypot(align.re, align.im)) + worldZoom;
    view = { ...planToLatLon(plan.width / 2, plan.height / 2), zoom: Math.max(4, Math.min(maxZoom, zoom)) };
  }

  // ---- 落石番号を落とす ----
  const pinNo = () => Math.floor(Number(ui.pinNo.value)) || 0;
  const pinOf = (no) => pins.find((pin) => pin.no === no);

  function setPinNo(no) {
    ui.pinNo.value = Math.max(1, Math.min(9999, no));
    showPinMessage();
    render();
  }

  function showPinMessage() {
    const main = pinOf(pinNo()) ? `No.${pinNo()}は落としてあります。落とし直すと、今いる場所に移ります。` : "落石のそばに立って押すと、今いる場所に番号を落とします。";
    const known = records.some((record) => record.no === pinNo());
    const link = !align ? (plan ? "平面図を重ねると、図面にも入ります。" : "") : known ? "図面（プロット画面）にも入ります。" : "図面に入れ、記帳にもこの番号を追加します。";
    setMessage(main + link);
  }

  const samePlace = (point, placed) => Boolean(point && placed) && point.x === placed.x && point.y === placed.y && Number(point.page || 1) === placed.page;

  // 落とした番号を、図面の落石位置に入れる。
  // 図面で手で配置・修正・取り消しした落石は変えない。番号を落としたとき(dropped)だけ、確かめてから置きかえる。
  // 位置合わせを直したときは、こちらで入れたままの位置だけを引き直す。
  function placePins(targets, dropped = false) {
    if (!align || !plan || sample) return { result: "none", count: 0 };
    const changes = [];
    for (const pin of targets) {
      const at = latLonToPlan(pin);
      const x = at.x / plan.width;
      const y = at.y / plan.height;
      if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) {
        if (dropped) return { result: "outside", count: 0 };
        continue;
      }
      const record = records.find((item) => item.no === pin.no);
      const previous = record?.mapPoint || null;
      const linked = samePlace(previous, pin.placed);
      if (dropped) {
        if (previous && !linked && !window.confirm(`No.${pin.no}は図面に配置済みです。今の場所（GPSの誤差 約${Math.round(pin.accuracy)}m）に置きかえますか？`)) return { result: "kept", count: 0 };
      } else {
        if (!record || (previous ? !linked || !mapPointMatchesCurrentPage(previous) : pin.placed)) continue;
        if (previous && Math.hypot((previous.x - x) * plan.width, (previous.y - y) * plan.height) < 0.01) continue;
      }
      changes.push({ pin, record, previous, point: mapPointForCurrentPage({ x, y }, previous) });
    }
    if (!changes.length) return { result: "none", count: 0 };
    if (!commitPoints(changes)) return { result: "failed", count: 0 };
    const placed = new Map(changes.map(({ pin, point }) => [pin.no, { x: point.x, y: point.y, page: point.page }]));
    savePins(pins.map((pin) => (placed.has(pin.no) ? { ...pin, placed: placed.get(pin.no) } : pin)));
    readRocks();
    window.render();
    return { result: "placed", count: changes.length };
  }

  // 図面の落石位置を保存する。記帳にない番号は記帳に足す。開いている落石は変えない。保存できなければ元に戻す
  function commitPoints(changes) {
    const before = records.slice();
    const active = records[activeRecordIndex];
    for (const change of changes) {
      if (!change.record) {
        change.record = createRecord(change.pin.no);
        const index = records.findIndex((item) => item.no > change.pin.no);
        records.splice(index < 0 ? records.length : index, 0, change.record);
      }
      change.record.mapPoint = change.point;
    }
    activeRecordIndex = Math.max(0, records.indexOf(active));
    if (!saveRecords()) {
      for (const change of changes) change.record.mapPoint = change.previous;
      records.splice(0, records.length, ...before);
      activeRecordIndex = Math.max(0, records.indexOf(active));
      showStorageFullWarning();
      return false;
    }
    return true;
  }

  function noticePlaced({ count }, before = "") {
    if (count) notice(`${before}落とした番号${count}件を図面に反映しました。`);
  }

  // 番号の初めの値は、記帳で開いている落石。続けて落とすときは次の番号
  function openPin(no = 0) {
    if (sample) clearSample();
    if (watchId === null) startWatch();
    let next = no || (lastPinNo ? lastPinNo + 1 : currentRecord()?.no || 1);
    if (!no) while (pinOf(next)) next += 1;
    pinOpen = true;
    layersOpen = false;
    setPinNo(next);
  }

  function closePin() {
    pinOpen = false;
    setMessage(recording ? recordingMessage() : "「記録を始める」を押すと、歩いたルートを線で出します。");
    render();
  }

  // 止まっていると位置の知らせが来ない端末があるので、古ければ取り直す
  function freshPosition() {
    if (current && Date.now() - current.time < 5000) return Promise.resolve(current);
    return new Promise((resolve) => {
      if (!navigator.geolocation) resolve(null);
      else navigator.geolocation.getCurrentPosition((position) => {
        onPosition(position);
        resolve({ lat: position.coords.latitude, lon: position.coords.longitude, accuracy: position.coords.accuracy });
      }, () => resolve(null), { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 });
    });
  }

  async function dropPin() {
    const no = pinNo();
    if (pinBusy || no < 1 || no > 9999) return;
    const siteId = activeSiteId;
    pinBusy = true;
    setMessage("今の場所を調べています…");
    render();
    const spot = await freshPosition();
    pinBusy = false;
    if (!isOpen || siteId !== activeSiteId) return;
    if (!spot || spot.accuracy > maxAccuracy) {
      setMessage(spot ? `GPSの誤差が大きい（約${Math.round(spot.accuracy)}m）ため、落とせませんでした。空の開けた場所で少し待ってください。` : "GPSを受信できず、落とせませんでした。空の開けた場所で少し待ってください。");
      render();
      return;
    }
    const pin = { no, lat: spot.lat, lon: spot.lon, accuracy: spot.accuracy, time: Date.now(), placed: pinOf(no)?.placed };
    if (savePins([...pins.filter((item) => item.no !== no), pin])) {
      lastPinNo = no;
      pinOpen = false;
      const { result } = placePins([pin], true);
      const link = { placed: "図面にも入れました。", outside: "図面の範囲の外なので、図面には入れていません。", kept: "図面の位置は前のままです。", failed: "図面には保存できませんでした。" }[result] || (plan ? "平面図を重ねると、図面にも入ります。" : "");
      notice(`No.${no}を今の場所に落としました（GPSの誤差 約${Math.round(spot.accuracy)}m）。${link}`);
    }
    render();
  }

  function removePin() {
    const no = pinNo();
    const pin = pinOf(no);
    if (!pin) return;
    const record = records.find((item) => item.no === no);
    const linked = samePlace(record?.mapPoint, pin.placed);
    if (!window.confirm(`落としたNo.${no}の印を消しますか？ ${linked ? "図面の位置も消えます。記帳と写真は消えません。" : "記帳と図面の落石は消えません。"}`)) return;
    if (linked) {
      const previous = record.mapPoint;
      record.mapPoint = null;
      if (!saveRecords()) {
        record.mapPoint = previous;
        showStorageFullWarning();
        return;
      }
      if (plan) readRocks();
      window.render();
    }
    if (savePins(pins.filter((pin) => pin.no !== no))) {
      pinOpen = false;
      notice(`No.${no}の印を消しました。`);
    }
    render();
  }

  // 地図の上の印を押したら、その番号の置き直し・削除を出す
  function tapPin(at) {
    if (aligning || plotting || sample || !layersShown.pins) return;
    const center = project(view.lat, view.lon, view.zoom);
    const gap = (pin) => {
      const spot = project(pin.lat, pin.lon, view.zoom);
      return Math.hypot(spot.x - center.x + ui.canvas.clientWidth / 2 - at.x, spot.y - center.y + ui.canvas.clientHeight / 2 - at.y);
    };
    const [near] = pins.map((pin) => ({ no: pin.no, gap: gap(pin) })).sort((a, b) => a.gap - b.gap);
    if (near?.gap <= 24) openPin(near.no);
  }

  // ---- GPSプロット(試作) ----
  const recordOf = (no) => records.find((record) => record.no === no);

  function startPlot() {
    if (!plan) {
      window.alert("平面図を読み込めませんでした。");
      close();
      return;
    }
    wholePlanView();
    const here = currentRecord();
    setPlotNo(here && !here.mapPoint ? here.no : nextPlotNo(here?.no || 0));
    centerPlot(true);
    setMessage(plotMessage());
    render();
  }

  // 次に置く番号。まだ置いていない落石を順に出し、なければ新しい番号
  function nextPlotNo(after) {
    const waiting = records.filter((record) => !record.mapPoint).map((record) => record.no).sort((a, b) => a - b);
    return waiting.find((no) => no > after) || waiting[0] || Math.max(0, ...records.map((record) => record.no)) + 1;
  }

  function setPlotNo(no) {
    plotNo = Math.max(1, Math.min(9999, no));
    ui.plotNo.value = plotNo;
    render();
  }

  // 図面と合っていれば、照準(画面の中央)を今いる場所へ動かす。立っている間のふらつきでは動かさない
  function centerPlot(zoom = false) {
    if (!plan || !align || !current || pointers.size) return;
    const at = latLonToPlan(current);
    if (at.x < 0 || at.x > plan.width || at.y < 0 || at.y > plan.height) return;
    if (!zoom && Math.hypot(at.x - planView.x, at.y - planView.y) * align.metersPerPixel < 3) return;
    planView = { ...at, scale: zoom ? Math.max(planView.scale, (ui.canvas.clientWidth * align.metersPerPixel) / 80) : planView.scale };
    requestDraw();
  }

  function plotMessage() {
    if (align) {
      const at = current && latLonToPlan(current);
      if (at && (at.x < 0 || at.x > plan.width || at.y < 0 || at.y > plan.height)) return "今いる場所は図面の範囲の外です。図面を動かして、手で配置できます。";
      return follow ? "照準は今いる場所です。ずれていれば図面を動かしてから「配置」を押してください。" : "図面を動かしています。「現在地」を押すと、今いる場所に戻ります。";
    }
    if (!plotFit.count) return "落石のそばに立ち、図面を動かして照準をその場所に合わせ、「配置」を押してください。";
    if (plotFit.count === 1) return `次も落石のそばに立って配置してください。${minAlignMeters}m以上離れた2つを置くと、図面とGPSが自動で合います。`;
    return "まだ図面とGPSが合いません。離れた落石のそばに立って、もう1つ配置してください。";
  }

  async function placeOnPlot() {
    const no = plotNo;
    if (plotBusy || !plan || no < 1 || no > 9999) return;
    const x = planView.x / plan.width;
    const y = planView.y / plan.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      window.alert("照準が図面の外にあります。");
      return;
    }
    const record = recordOf(no);
    const previous = record?.mapPoint || null;
    if (previous && !window.confirm(`No.${no}は配置済みです。照準の場所へ移しますか？`)) return;
    const siteId = activeSiteId;
    const change = { pin: { no }, record, previous, point: mapPointForCurrentPage({ x, y }, previous) };
    if (!commitPoints([change])) return;
    plotUndo = { no, previous, created: !record, spots: plotSpots() };
    readRocks();
    window.render();
    plotBusy = true;
    setMessage("配置しました。GPSの位置を調べています…");
    render();
    const spot = await freshPosition();
    plotBusy = false;
    if (!isOpen || !plotting || siteId !== activeSiteId) return;
    const hadAlign = Boolean(align);
    const usable = Boolean(spot) && spot.accuracy <= maxAccuracy;
    if (usable) {
      const spots = plotSpots();
      const old = spots.find((item) => item.no === no);
      // 離れた所から位置だけ直したときは、そばで置いたときのGPSを残す
      if (!old || !align || gapToPoint(spot, change.point) <= gapToPoint(old, change.point)) savePlotSpots([...spots.filter((item) => item.no !== no), { no, lat: spot.lat, lon: spot.lon, accuracy: spot.accuracy, time: Date.now() }]);
    }
    align = storedAlign();
    follow = true;
    centerPlot(!hadAlign);
    setPlotNo(nextPlotNo(no));
    notice(`No.${no}を配置しました。${!usable ? "GPSを受信できていないので、自動で合わせるのには使いません。" : align && !hadAlign ? "図面とGPSが自動で合いました。これからは照準が今いる場所に動きます。" : align ? "" : plotMessage()}`);
    render();
    if (plotRecordOnPlace && !recording) {
      plotRecordOnPlace = false;
      startRecording();
    }
  }

  function gapToPoint(spot, point) {
    const at = latLonToPlan(spot);
    return Math.hypot(at.x - point.x * plan.width, at.y - point.y * plan.height);
  }

  function undoPlot() {
    if (!plotUndo || plotBusy) return;
    const { no, previous, created, spots } = plotUndo;
    const record = recordOf(no);
    if (!record) return;
    const before = records.slice();
    const active = records[activeRecordIndex];
    const point = record.mapPoint;
    record.mapPoint = previous;
    if (created && !record.photos.length && !Object.values(record.values).some(Boolean)) records.splice(records.indexOf(record), 1);
    activeRecordIndex = Math.max(0, records.indexOf(active));
    if (!saveRecords()) {
      record.mapPoint = point;
      records.splice(0, records.length, ...before);
      activeRecordIndex = Math.max(0, records.indexOf(active));
      showStorageFullWarning();
      return;
    }
    savePlotSpots(spots);
    plotUndo = null;
    readRocks();
    align = storedAlign();
    window.render();
    setPlotNo(no);
    notice(`No.${no}の配置を取り消しました。`);
    render();
  }

  function drawPlot(context) {
    const center = targetCenter();
    const at = (point) => ({ x: center.x + (point.x - planView.x) * planView.scale, y: center.y + (point.y - planView.y) * planView.scale });
    const origin = at({ x: 0, y: 0 });
    context.drawImage(plan.image, origin.x, origin.y, plan.width * planView.scale, plan.height * planView.scale);
    if (align) drawTrack(context, (point) => at(latLonToPlan(point)));
    plan.rocks.forEach((rock) => drawRock(context, at(rock), rock.no, ...(rock.no === plotNo ? ["#fff", "#0d6b55"] : [])));
    if (align && current) drawMe(context, at(latLonToPlan(current)), (current.accuracy / align.metersPerPixel) * planView.scale);
    drawCross(context, center);
  }

  function renderPlot() {
    for (const name of ["styles", "credit", "toPlan", "layersButton", "layers", "routesButton", "mainActions", "pinPanel", "alignActions", "northChoices", "bar"]) ui[name].hidden = true;
    ui.title.textContent = "GPSプロット（試作）";
    ui.subtitle.textContent = align
      ? plotFit.used.length ? `落石${plotFit.used.length}つで自動で合わせています（ずれ 約${Math.max(1, Math.round(plotFit.gap))}m）` : "前の位置合わせを使っています"
      : `図面とGPSは、まだ合っていません（配置 ${plotFit.count}）`;
    ui.stats.hidden = false;
    ui.locate.hidden = !align;
    ui.locate.classList.toggle("selected", follow);
    const record = recordOf(plotNo);
    ui.plotPlace.textContent = plotBusy ? "GPSを調べています" : `No.${plotNo || "－"}${record ? (record.mapPoint ? "をここへ移す" : "をここに配置") : "（新規）をここに配置"}`;
    ui.plotPlace.disabled = plotBusy || !plan || plotNo < 1 || plotNo > 9999;
    ui.plotUndo.disabled = !plotUndo || plotBusy;
    ui.plotRecord.textContent = recording ? "ルートの記録を止める" : "ルートを記録";
    ui.plotRecord.disabled = starting;
  }

  // ---- 位置合わせ ----
  // aligning.mode: south/north=方位記号の2か所、start=開始位置、here=歩いた先で直す、two=北を使わず2か所
  function startAlign() {
    if (!plan) {
      window.alert("この現場には平面図がありません。先に図面を読み込んでください。");
      return;
    }
    if (sample) clearSample();
    if (watchId === null) startWatch();
    const saved = readAlignStore()[plan.key];
    layersOpen = false;
    if (!plan.metersPerPixel) {
      window.alert("この図面には10m基準線がないため、離れた2か所で合わせます。設定画面で10m基準線を引くと、開始位置の1か所だけで合わせられます。");
      beginAlign("two");
    } else if (saved?.draft) beginAlign("two");
    else if (!align && saved?.north) beginAlign("start", saved.north);
    else beginAlign("south");
  }

  function beginAlign(mode, north = null) {
    const draft = mode === "two" && readAlignStore()[plan.key]?.draft;
    pinOpen = false;
    aligning = { mode, north, points: draft ? [draft] : [] };
    wholePlanView();
    showAlignMessage();
    render();
  }

  function startHere() {
    if (!align || sample) return;
    if (watchId === null) startWatch();
    layersOpen = false;
    pinOpen = false;
    aligning = { mode: "here", points: readAlignStore()[plan.key]?.points || plotFit.used, north: readAlignStore()[plan.key]?.north };
    wholePlanView();
    const at = current && latLonToPlan(current);
    // 今いるはずの場所を、幅80mほどの大きさで開く
    if (at && at.x >= 0 && at.x <= plan.width && at.y >= 0 && at.y <= plan.height) {
      planView = { ...at, scale: Math.max(planView.scale, (ui.canvas.clientWidth * align.metersPerPixel) / 80) };
    }
    showAlignMessage();
    render();
  }

  function setNorth(north) {
    if (!align) writeAlign({ north });
    beginAlign("start", north);
  }

  function wholePlanView() {
    planView = { x: plan.width / 2, y: plan.height / 2, scale: ui.canvas.clientWidth / plan.width };
  }

  function showAlignMessage() {
    const guide = {
      south: "図面の方位記号で、矢印の根もと（南側）を赤い照準に合わせてください。",
      north: "次に、矢印の先（北側）を照準に合わせてください。",
      start: "図面を動かし、今立っている場所を照準に合わせて「ここから開始」を押してください。",
      here: "今立っている場所（測点など）を照準に合わせてください。青い印は、GPSで見た今の位置です。"
    }[aligning.mode];
    if (guide) {
      setMessage(guide);
      return;
    }
    const count = aligning.points.length;
    if (count === 2) {
      const result = solveAlign(aligning.points);
      const gps = Math.round(result.gpsMeters);
      if (!result.planMeters) {
        setMessage(`2点の間はGPSで約${gps}mです。図面に10m基準線がないため、合っているかは確かめられません。`);
        return;
      }
      const gap = Math.abs(result.planMeters - result.gpsMeters);
      const large = gap > Math.max(10, result.planMeters * 0.1);
      setMessage(`2点の間は、図面で約${Math.round(result.planMeters)}m、GPSで約${gps}m（差 約${Math.round(gap)}m）。${large ? "差が大きいので、やり直しをおすすめします。" : "この位置で重ねられます。"}`);
      return;
    }
    setMessage(count === 0
      ? "図面を動かし、今立っている場所（KBMなど）を赤い照準に合わせて「記録」を押してください。"
      : "1点目を記録しました。離れた2か所目へ移動して、同じように記録してください。遠いほど向きが正確です。");
  }

  function targetCenter() {
    const top = ui.head.offsetHeight;
    return { x: ui.canvas.clientWidth / 2, y: (top + ui.canvas.clientHeight - ui.foot.offsetHeight) / 2 };
  }

  function alignMain() {
    if (aligning.mode === "two" && aligning.points.length === 2) {
      finishAlign();
      return;
    }
    const x = planView.x / plan.width;
    const y = planView.y / plan.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      window.alert("照準が図面の外にあります。");
      return;
    }
    if (aligning.mode === "south") {
      aligning.south = { x, y };
      aligning.mode = "north";
      showAlignMessage();
      render();
      return;
    }
    if (aligning.mode === "north") {
      const dx = (x - aligning.south.x) * plan.width;
      const dy = (y - aligning.south.y) * plan.height;
      const length = Math.hypot(dx, dy);
      if (length * planView.scale < 15) {
        setMessage("根もとと近すぎます。＋で拡大して、矢印の先（北側）を照準に合わせてください。");
        return;
      }
      setNorth({ dx: dx / length, dy: dy / length, south: aligning.south, tip: { x, y } });
      return;
    }
    if (watchId === null) startWatch();
    const recent = current && Date.now() - current.time < 5000 && current.accuracy <= maxAccuracy;
    measure = { x, y, ms: aligning.mode === "two" ? measureMs : quickMeasureMs, startedAt: Date.now(), samples: recent ? [current] : [], timer: setInterval(tickMeasure, 250) };
    askPosition();
    setMessage("GPSを測っています。そのまま動かずに待ってください。");
    render();
  }

  function cancelMeasure() {
    if (measure) clearInterval(measure.timer);
    measure = null;
  }

  function askPosition() {
    measure.askedAt = Date.now();
    navigator.geolocation?.getCurrentPosition(onPosition, () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 });
  }

  function tickMeasure() {
    if (Date.now() - measure.startedAt < measure.ms) {
      // 止まっている間は位置の知らせが来ない端末があるので、こちらから取りにいく
      if (Date.now() - measure.askedAt >= 2000) askPosition();
      renderStats();
      return;
    }
    const { x, y, samples } = measure;
    cancelMeasure();
    if (!samples.length) {
      setMessage("精度のよいGPSを受信できず、記録できませんでした。空の開けた場所でもう一度押してください。");
      render();
      return;
    }
    // 誤差の小さい測定ほど重く見て平均する
    const total = samples.reduce((sum, item) => sum + 1 / Math.max(1, item.accuracy) ** 2, 0);
    const mean = (name) => samples.reduce((sum, item) => sum + item[name] / Math.max(1, item.accuracy) ** 2, 0) / total;
    const point = { x, y, lat: mean("lat"), lon: mean("lon"), accuracy: samples.map((item) => item.accuracy).sort((a, b) => a - b)[Math.floor(samples.length / 2)] };
    if (aligning.mode === "start") {
      finishStart(point);
      return;
    }
    if (aligning.mode === "here") {
      finishHere(point);
      return;
    }
    const first = aligning.points[0];
    if (first) {
      const pixels = Math.hypot((x - first.x) * plan.width, (y - first.y) * plan.height);
      if (distance(first, point) < minAlignMeters || !pixels || (plan.metersPerPixel && pixels * plan.metersPerPixel < minAlignMeters)) {
        setMessage(`1点目と近すぎます。${minAlignMeters}m以上離れた場所で、照準も合わせ直して記録してください。`);
        render();
        return;
      }
    }
    aligning.points.push(point);
    if (!first) writeAlign({ draft: point });
    else wholePlanView();
    showAlignMessage();
    render();
  }

  function finishStart(point) {
    const { north } = aligning;
    const saved = writeAlign({ points: [point], north, draft: null });
    align = solveAlign([point], north);
    aligning = null;
    view.zoom = 19;
    follow = true;
    moveToCurrent();
    if (!recording) startRecording();
    notice(`ここから記録を始めました。測点など分かる場所に着いたら「今ここ」を押すと、向きとルートを直します。${saved ? "" : "（端末の空きがなく、位置合わせは保存できませんでした）"}`);
    noticePlaced(placePins(pins), "ここから記録を始めました。");
    render();
  }

  // 歩いた先で「今ここ」を足す。ルートはGPSの位置で持っているので、合わせ直すだけで引き直される
  function finishHere(point) {
    const at = latLonToPlan(point);
    const gap = Math.hypot(at.x - point.x * plan.width, at.y - point.y * plan.height) * align.metersPerPixel;
    if (gap > Math.max(20, 3 * point.accuracy) && !window.confirm(`GPSで見た位置と約${Math.round(gap)}mずれています。照準の場所は合っていますか？`)) {
      showAlignMessage();
      render();
      return;
    }
    const saved = readAlignStore()[plan.key] || {};
    const points = [...aligning.points, point];
    const next = solveAlign(points, saved.north);
    if (next) {
      align = next;
      writeAlign({ points });
    }
    aligning = null;
    follow = true;
    moveToCurrent();
    const { count } = placePins(pins);
    notice(`ずれは約${Math.round(gap)}mでした。向きとルート${count ? `、落とした番号${count}件の図面の位置` : ""}を直しました。${align.northConflict ? "北の向きと合わないため、押した場所から向きを決めています。" : ""}`);
    render();
  }

  function finishAlign() {
    const saved = writeAlign({ points: aligning.points, north: null, draft: null });
    align = solveAlign(aligning.points);
    aligning = null;
    follow = false;
    showWholePlan();
    setMessage(saved ? "平面図を重ねました。位置合わせはこの端末に残ります。" : "平面図を重ねました。端末の空きがなく、位置合わせは保存できませんでした。");
    noticePlaced(placePins(pins), "平面図を重ねました。");
    render();
  }

  function alignBack() {
    if (measure) {
      cancelMeasure();
      showAlignMessage();
    } else if (aligning.mode === "north") {
      aligning.mode = "south";
      showAlignMessage();
    } else if (aligning.mode === "start") {
      beginAlign("south");
      return;
    } else if (aligning.mode === "two" && aligning.points.length) {
      if (!window.confirm("記録した位置を消して、1点目からやり直しますか？")) return;
      aligning.points = [];
      writeAlign({ draft: null });
      showAlignMessage();
    } else {
      aligning = null;
      moveToCurrent();
      notice(align ? "位置合わせは前のままです。" : "位置合わせをやめました。");
    }
    render();
  }

  function setPlanZoom(scale, anchor) {
    const center = targetCenter();
    const next = Math.max(0.02, Math.min(8, scale));
    planView = {
      x: planView.x + (anchor.x - center.x) * (1 / planView.scale - 1 / next),
      y: planView.y + (anchor.y - center.y) * (1 / planView.scale - 1 / next),
      scale: next
    };
    requestDraw();
  }

  function moveToCurrent() {
    if (current) view = { ...view, lat: current.lat, lon: current.lon };
  }

  function zoomBy(delta, anchor = null) {
    if (aligning || plotting) {
      if (!measure) setPlanZoom(planView.scale * 2 ** delta, anchor || targetCenter());
      return;
    }
    const rect = ui.canvas.getBoundingClientRect();
    setZoom(view.zoom + delta, anchor || { x: rect.width / 2, y: rect.height / 2 });
  }

  function setZoom(nextZoom, anchor) {
    const zoom = Math.max(4, Math.min(maxZoom, nextZoom));
    const rect = ui.canvas.getBoundingClientRect();
    const dx = anchor.x - rect.width / 2;
    const dy = anchor.y - rect.height / 2;
    const center = project(view.lat, view.lon, view.zoom);
    const fixed = unproject(center.x + dx, center.y + dy, view.zoom);
    const moved = project(fixed.lat, fixed.lon, zoom);
    view = { ...unproject(moved.x - dx, moved.y - dy, zoom), zoom };
    requestDraw();
  }

  function pointerDown(event) {
    ui.canvas.setPointerCapture?.(event.pointerId);
    pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
    press = pointers.size === 1 ? { x: event.offsetX, y: event.offsetY } : null;
    pinch = null;
  }

  function pointerMove(event) {
    const before = pointers.get(event.pointerId);
    if (!before) return;
    const next = { x: event.offsetX, y: event.offsetY };
    pointers.set(event.pointerId, next);
    if (press && Math.hypot(next.x - press.x, next.y - press.y) > 8) press = null;
    if (aligning || plotting) {
      if (measure || !plan) return;
      if (pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const gap = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        if (!pinch) pinch = { gap, scale: planView.scale };
        setPlanZoom((pinch.scale * gap) / pinch.gap, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        return;
      }
      planView.x -= (next.x - before.x) / planView.scale;
      planView.y -= (next.y - before.y) / planView.scale;
      if (plotting && !press) follow = false;
      requestDraw();
      return;
    }
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const gap = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      if (!pinch) pinch = { gap, zoom: view.zoom };
      setZoom(pinch.zoom + Math.log2(gap / pinch.gap), { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      return;
    }
    if (follow && Math.hypot(next.x - before.x, next.y - before.y) > 1) follow = false;
    const center = project(view.lat, view.lon, view.zoom);
    view = { ...unproject(center.x - (next.x - before.x), center.y - (next.y - before.y), view.zoom), zoom: view.zoom };
    requestDraw();
  }

  function pointerEnd(event) {
    pointers.delete(event.pointerId);
    pinch = null;
    if (press && event.type === "pointerup") tapPin(press);
    press = null;
    render();
  }

  function tileImage(layer, z, x, y) {
    const key = `${layer}/${z}/${x}/${y}`;
    let tile = tiles.get(key);
    if (!tile) {
      const image = new Image();
      tile = { image, ready: false, failed: false };
      image.onload = () => { tile.ready = true; requestDraw(); };
      image.onerror = () => { tile.failed = true; };
      image.src = `${tileBase}/${layers[layer].path}/${z}/${x}/${y}.${layers[layer].ext}`;
      tiles.set(key, tile);
      if (tiles.size > 400) tiles.delete(tiles.keys().next().value);
    }
    return tile;
  }

  function drawLayer(context, layer, width, height) {
    const z = Math.max(2, Math.min(layers[layer].maxZoom, Math.round(view.zoom)));
    const size = tileSize * 2 ** (view.zoom - z);
    const center = project(view.lat, view.lon, view.zoom);
    const left = center.x - width / 2;
    const top = center.y - height / 2;
    const count = 2 ** z;
    for (let y = Math.floor(top / size); y * size < top + height; y += 1) {
      for (let x = Math.floor(left / size); x * size < left + width; x += 1) {
        if (y < 0 || y >= count) continue;
        const tile = tileImage(layer, z, ((x % count) + count) % count, y);
        // 継ぎ目が出ないよう、隣のタイルと同じ端の座標まで描く
        const x0 = Math.round(x * size - left);
        const y0 = Math.round(y * size - top);
        if (tile.ready) context.drawImage(tile.image, x0, y0, Math.round((x + 1) * size - left) - x0, Math.round((y + 1) * size - top) - y0);
      }
    }
  }

  function requestDraw() {
    if (!isOpen || drawFrame) return;
    drawFrame = requestAnimationFrame(() => {
      drawFrame = 0;
      if (isOpen) draw();
    });
  }

  function draw() {
    const canvas = ui.canvas;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const context = canvas.getContext("2d");
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = aligning || plotting || style === "none" ? "#fff" : "#e4ebe6";
    context.fillRect(0, 0, width, height);
    if (aligning) {
      drawAlign(context);
      return;
    }
    if (plotting) {
      if (plan) drawPlot(context);
      return;
    }
    for (const [layer, alpha, blend] of styles.find((item) => item.id === style).draw) {
      context.globalAlpha = alpha;
      context.globalCompositeOperation = blend;
      drawLayer(context, layer, width, height);
    }
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";

    const center = project(view.lat, view.lon, view.zoom);
    const screen = (point) => {
      const position = project(point.lat, point.lon, view.zoom);
      return { x: position.x - center.x + width / 2, y: position.y - center.y + height / 2 };
    };
    if (align && layersShown.plan) {
      const zoomScale = 2 ** (view.zoom - worldZoom);
      const a = align.re * zoomScale;
      const b = align.im * zoomScale;
      const at = screen(planToLatLon(0, 0));
      context.save();
      context.globalAlpha = planOpacity;
      context.globalCompositeOperation = "multiply";
      context.transform(a, b, -b, a, at.x, at.y);
      context.drawImage(plan.image, 0, 0, plan.width, plan.height);
      context.restore();
    }
    context.lineCap = "round";
    context.lineJoin = "round";
    const north = align && layersShown.plan && !sample ? readAlignStore()[plan.key]?.north : null;
    drawNorth(context, north, (point) => screen(planToLatLon(point.x * plan.width, point.y * plan.height)));
    if (layersShown.route) drawTrack(context, screen);
    if (align && layersShown.rocks) plan.rocks.forEach((rock) => drawRock(context, screen(planToLatLon(rock.x, rock.y)), rock.no));
    if (layersShown.route && track.length) drawMark(context, screen(track[0]), "出発", "#0d6b55");
    if (layersShown.route && track.length > 1 && !recording) drawMark(context, screen(track[track.length - 1]), "最後", "#a94e17");
    if (current && !sample && layersShown.me) {
      const at = screen(current);
      const metersPerPixel = (156543.03392 * Math.cos((current.lat * Math.PI) / 180)) / 2 ** view.zoom;
      drawMe(context, at, current.accuracy / metersPerPixel);
    }
    // 落とした直後に現在地の印で番号が隠れないよう、最後に描く
    if (layersShown.pins && !sample) pins.forEach((pin) => drawRock(context, screen(pin), pin.no, "#fff", "#c2410c"));
  }

  function drawTrack(context, screen) {
    context.lineCap = "round";
    context.lineJoin = "round";
    for (const [color, lineWidth] of [["#fff", 9], ["#d6249f", 5]]) {
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      for (let i = 1; i < track.length; i += 1) {
        const a = screen(track[i - 1]);
        const b = screen(track[i]);
        context.setLineDash(track[i].gap ? [2, 11] : []);
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
    }
    context.setLineDash([]);
  }

  function drawMe(context, at, radius) {
    context.fillStyle = "rgba(32, 110, 220, 0.18)";
    context.beginPath();
    context.arc(at.x, at.y, Math.max(12, radius), 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#1f6edc";
    context.strokeStyle = "#fff";
    context.lineWidth = 3;
    context.beginPath();
    context.arc(at.x, at.y, 8, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }

  function drawAlign(context) {
    const center = targetCenter();
    const at = (point) => ({ x: center.x + (point.x * plan.width - planView.x) * planView.scale, y: center.y + (point.y * plan.height - planView.y) * planView.scale });
    const origin = at({ x: 0, y: 0 });
    context.drawImage(plan.image, origin.x, origin.y, plan.width * planView.scale, plan.height * planView.scale);
    if (aligning.mode === "here") {
      if (current) {
        const spot = latLonToPlan(current);
        drawMark(context, at({ x: spot.x / plan.width, y: spot.y / plan.height }), "GPS", "#1f6edc");
      }
    } else aligning.points.forEach((point, index) => drawMark(context, at(point), `${index + 1}点目`, "#1f6edc"));
    if (aligning.north) {
      drawNorth(context, aligning.north, at);
      drawCompass(context, aligning.north);
    }
    else if (aligning.south) drawMark(context, at(aligning.south), "南側", "#1f6edc");
    if (aligning.mode === "two" && aligning.points.length === 2) return;
    drawCross(context, measure ? at(measure) : center);
  }

  function drawCross(context, cross) {
    for (const [color, lineWidth] of [["#fff", 5], ["#d32f2f", 2]]) {
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.beginPath();
      context.moveTo(cross.x - 30, cross.y);
      context.lineTo(cross.x + 30, cross.y);
      context.moveTo(cross.x, cross.y - 30);
      context.lineTo(cross.x, cross.y + 30);
      context.stroke();
      context.beginPath();
      context.arc(cross.x, cross.y, 16, 0, Math.PI * 2);
      context.stroke();
    }
  }

  // 方位記号で決めた南側・北側の場所。「図面の上が北」で決めたときは場所がないので出さない
  function drawNorth(context, north, at) {
    if (!north?.tip) return;
    const south = at(north.south);
    const tip = at(north.tip);
    for (const [color, lineWidth] of [["#fff", 6], ["#1f6edc", 3]]) {
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.beginPath();
      context.moveTo(south.x, south.y);
      context.lineTo(tip.x, tip.y);
      context.stroke();
    }
    drawMark(context, south, "南側", "#1f6edc");
    drawMark(context, tip, "北側", "#d32f2f");
  }

  // 拡大して南北の印が画面の外に出ても向きが分かるよう、左上に北の向きを出す
  function drawCompass(context, north) {
    const at = { x: 44, y: ui.head.offsetHeight + 48 };
    const angle = Math.atan2(north.dy, north.dx);
    context.fillStyle = "rgba(255, 255, 255, 0.92)";
    context.strokeStyle = "#1f6edc";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(at.x, at.y, 34, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    const along = (length, side = 0) => [at.x + length * Math.cos(angle) - side * Math.sin(angle), at.y + length * Math.sin(angle) + side * Math.cos(angle)];
    context.fillStyle = "#d32f2f";
    context.beginPath();
    context.moveTo(...along(8));
    context.lineTo(...along(-24, 8));
    context.lineTo(...along(-17));
    context.lineTo(...along(-24, -8));
    context.fill();
    context.font = "800 15px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("北", ...along(20));
  }

  function drawRock(context, at, no, color = "#0d6b55", back = "#fff") {
    context.fillStyle = back;
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(at.x, at.y, back === "#fff" ? 10 : 13, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = color;
    context.font = "800 11px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(no), at.x, at.y + 0.5);
  }

  function drawMark(context, at, label, color) {
    context.fillStyle = color;
    context.strokeStyle = "#fff";
    context.lineWidth = 3;
    context.beginPath();
    context.arc(at.x, at.y, 8, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.font = "800 14px system-ui, sans-serif";
    context.textAlign = "left";
    context.textBaseline = "middle";
    context.lineWidth = 4;
    context.strokeText(label, at.x + 13, at.y);
    context.fillText(label, at.x + 13, at.y);
  }

  function formatMeters(length) {
    return length >= 1000 ? `${(length / 1000).toFixed(2)}km` : `${Math.round(length)}m`;
  }

  function formatTime(ms) {
    const minutes = Math.floor(ms / 60000);
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
  }

  function renderStats() {
    if (measure) {
      const seconds = Math.min(measure.ms, Date.now() - measure.startedAt) / 1000;
      ui.bar.firstElementChild.style.width = `${(seconds / (measure.ms / 1000)) * 100}%`;
      ui.alignMain.textContent = `測定中　${Math.floor(seconds)} / ${measure.ms / 1000}秒`;
    }
    ui.distance.parentElement.hidden = ui.time.parentElement.hidden = Boolean(aligning);
    const length = trackLength();
    const ms = sample ? track[track.length - 1].time - track[0].time : elapsedMs();
    ui.distance.textContent = formatMeters(length);
    ui.time.textContent = formatTime(ms);
    ui.accuracy.textContent = sample ? "－" : current ? `約${Math.round(current.accuracy)}m` : "受信中";
  }

  function render() {
    if (!isOpen) return;
    ui.styles.innerHTML = styles.map(({ id, label }) => `<button type="button" data-style="${id}" class="${id === style ? "selected" : ""}">${label}</button>`).join("");
    ui.record.textContent = recording ? "記録を止める" : track.length > 1 && !sample ? "続きを記録" : "記録を始める";
    ui.record.classList.toggle("recording", recording);
    ui.record.disabled = starting;
    ui.close.textContent = recording ? "閉じる" : "終了";
    ui.routes.hidden = !routesOpen;
    ui.routesButton.hidden = Boolean(aligning) || recording || starting;
    ui.sample.hidden = recording || starting;
    ui.locate.classList.toggle("selected", follow && !sample);
    const mode = aligning?.mode;
    const count = mode === "two" ? aligning.points.length : 0;
    const names = { south: "北の向き", north: "北の向き", start: "開始位置", here: "今ここ" };
    ui.title.textContent = aligning ? names[mode] || (count === 2 ? "位置合わせ　確認" : `位置合わせ　${count + 1}点目 / 2点`) : align ? "平面図 + 地図（試作）" : "GPSルート（試作）";
    ui.subtitle.textContent = aligning
      ? (activeSite?.mapPages?.length > 1 ? `${currentMapSheet()}ページの図面` : ["south", "north"].includes(mode) ? "図面1枚につき1回だけです" : "図面の場所に、実際に立って記録します")
      : navigator.onLine ? "ルートは端末に自動で保存します" : `圏外：地図は出ません${align ? "（平面図とGPSは使えます）" : ""}`;
    ui.styles.hidden = Boolean(aligning);
    ui.credit.hidden = Boolean(aligning) || style === "none";
    ui.locate.hidden = Boolean(aligning);
    ui.toPlan.hidden = Boolean(aligning) || !align;
    ui.layersButton.hidden = Boolean(aligning) || !align;
    ui.layersButton.classList.toggle("selected", layersOpen);
    ui.layers.hidden = Boolean(aligning) || !align || !layersOpen;
    ui.layers.querySelectorAll("[data-layer]").forEach((input) => { input.checked = layersShown[input.dataset.layer]; });
    ui.opacity.value = Math.round(planOpacity * 100);
    ui.bar.hidden = !measure;
    ui.stats.hidden = count === 2 || ["south", "north"].includes(mode);
    ui.northChoices.hidden = mode !== "south";
    ui.here.hidden = !align || sample;
    ui.mainActions.hidden = Boolean(aligning) || pinOpen;
    ui.pinPanel.hidden = Boolean(aligning) || !pinOpen;
    ui.pinDrop.textContent = pinBusy ? "調べています" : pinOf(pinNo()) ? "ここに移す" : "ここに落とす";
    ui.pinDrop.disabled = pinBusy || pinNo() < 1 || pinNo() > 9999;
    ui.pinRemove.hidden = !pinOf(pinNo());
    ui.plotPanel.hidden = !plotting;
    if (plotting) renderPlot();
    ui.alignActions.hidden = !aligning;
    ui.alignStart.hidden = recording || starting || !plan;
    ui.alignStart.textContent = align && !sample ? "位置合わせをやり直す" : "平面図を重ねる";
    ui.alignBack.textContent = measure ? "測定をやめる" : count ? "1点目からやり直す" : ["north", "start"].includes(mode) ? "戻る" : "やめる";
    ui.alignMain.textContent = count === 2 ? "この位置で重ねる" : { south: "根もとを決定", north: "矢印の先を決定", start: "ここから開始", here: "今ここ" }[mode] || "この場所で記録";
    ui.alignMain.disabled = Boolean(measure);
    renderStats();
    requestDraw();
  }

  document.addEventListener("visibilitychange", () => {
    if (!recording) return;
    if (document.hidden) saveRoute();
    else if (native) tickRecording();
    else if (isOpen) keepScreenOn();
  });
  // 記録中にアプリの画面だけ閉じられていたら、開き直したときに続きを表示する
  recoverNative().then(() => { if (recording) open(); }).catch((error) => console.warn("route recovery failed", error));
  document.querySelector("#open-gps-trial")?.addEventListener("click", () => open());
  document.querySelector("#open-gps-plot")?.addEventListener("click", () => open(true));
})();
