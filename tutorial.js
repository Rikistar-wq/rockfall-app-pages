// 使い方チュートリアル: 練習現場を作り、本物の画面の上に枠・矢印・吹き出しで操作を案内する。
// 本物の現場には書き込まない。終了・中断時は練習現場を削除して元の現場へ戻す。
;(() => {
  if (window.__rockfallTutorial) return;

  const stateKey = "rockfall-tutorial-v1";
  const stepsVersion = 4;
  const practiceSiteName = "練習現場(使い方)";
  const practicePhotoRoot = "RockfallPhotos/練習";

  const loadState = () => {
    try {
      return JSON.parse(storageAdapter.getItem(stateKey) || "{}") || {};
    } catch {
      return {};
    }
  };
  let state = loadState();
  const saveState = () => {
    try {
      storageAdapter.setItem(stateKey, JSON.stringify(state));
    } catch {
      // 進行位置の保存失敗で現場作業は止めない。
    }
  };

  const screenNames = { home: "ホーム", input: "記帳", photo: "写真", settings: "設定", output: "出力", map: "図面" };
  const values = () => currentRecord()?.values || {};
  const has = (id) => String(values()[id] || "") !== "";
  const onField = (id) => currentField().id === id;
  const hasPhoto = (kind) => (currentRecord()?.photos || []).some((photo) => photo.kind === kind);
  const keySelector = (key) => (key === "next" ? '#keypad [data-action="next"]' : `#keypad [data-key="${key}"]`);
  const keyLabel = (key) => (key === "next" ? "次へ" : key);

  // 以下は練習現場の値だけを操作する(update で練習現場以外では止めている)。
  function setPracticeValue(id, value) {
    values()[id] = value;
    saveRecords();
  }
  function focusField(id) {
    if (["stability", "commentA"].includes(id) && !has("stoneType")) setPracticeValue("stoneType", "rolling");
    if (["workRangeA", "workRangeB"].includes(id) && values().workType !== "3") setPracticeValue("workType", "3");
    const index = fields.findIndex((field) => field.id === id);
    if (index < 0) return;
    normalizeFieldBeforeMove();
    activeFieldIndex = index;
    render();
  }
  function showRecord(index) {
    if (activeRecordIndex === index) return;
    activeRecordIndex = index;
    activeFieldIndex = 0;
    render();
  }
  const firstRecord = () => showRecord(0);

  // 手順:
  //   screen  表示する画面(手順に入ると自動で切り替える)
  //   targets 枠で囲む部分(複数可)
  //   keys    数値入力で押す順番(矢印で1つずつ示す)
  //   press   押してほしいボタン(矢印で示す)。keys・press がある手順は、それ以外の画面操作を受け付けない
  //   done    手順の中で操作して満たしたら自動で次へ(入った時点で満たしている場合は進まない)
  //   pressAdvances  press を押したら次へ
  const tour = (chapter, screen, items, prepare) => items.map(([targets, text], index) => ({
    chapter, screen, targets, text, prepare, tour: `画面の見方 ${index + 1}/${items.length}`
  }));
  const numberStep = (id, keys, text) => ({
    chapter: "記帳",
    screen: "input",
    targets: [".focus-panel", "#keypad"],
    keys,
    text,
    prepare: () => { firstRecord(); focusField(id); if (has(id)) { setPracticeValue(id, ""); render(); } },
    done: () => has(id) && !onField(id)
  });
  const choiceStep = (id, press, text) => ({
    chapter: "記帳",
    screen: "input",
    targets: [".focus-panel"],
    press,
    text,
    prepare: () => { firstRecord(); focusField(id); if (has(id)) { setPracticeValue(id, ""); render(); } },
    done: () => has(id)
  });

  // 画面: home/input/photo/settings/output は通常画面、map は図面画面(開いているとき)。
  const onScreen = (name) => (name === "map"
    ? activeAppView === "map" && !elements.mapModal.hidden
    : activeAppView === name && elements.mapModal.hidden);
  // 画面の切り替えは利用者に押してもらう(切り替え方を覚えるため)。
  const moveStep = (chapter, from, to, press, targets, text) => ({ chapter, screen: from, targets, press, text, done: () => onScreen(to) });

  // 写真: 練習現場の記録から指定の種類の写真を外す(戻ったときに撮り直せるようにする)。
  function clearPracticePhotoKinds(...kinds) {
    const record = records[0];
    if (!record?.photos?.some((photo) => kinds.includes(photo.kind))) return;
    record.photos = record.photos.filter((photo) => !kinds.includes(photo.kind));
    saveRecords();
    render();
  }

  // 図面: 練習現場の図面・基準線・配置だけを操作する。
  const practiceMapName = "【調査用】平面図(260908現況).pdf";
  const practiceMap = () => activeSite?.map || null;
  function mapRefresh() {
    renderMap();
  }
  function ensureMapRecords() {
    while (records.length < 2) records.push(createRecord(Math.max(0, ...records.map((record) => record.no)) + 1));
    saveRecords();
  }
  function startReferenceAt(step) {
    const map = practiceMap();
    if (!map) return;
    if (map.reference) {
      map.reference = null;
      saveSiteData(activeSite);
    }
    if (step === "lineStart" && mapReferenceSetupStep !== "lineStart") {
      mapReferenceSetupStep = "lineStart";
      mapReferenceDraftStart = null;
    }
    if (step === "lineEnd" && mapReferenceSetupStep !== "lineEnd") {
      mapReferenceSetupStep = "lineEnd";
      mapReferenceDraftStart = mapReferenceDraftStart || mapPointForCurrentPage({ x: 0.401, y: 0.1452 });
    }
    mapToolMode = "view";
    mapViewportLocked = false;
    mapRefresh();
  }
  function setMapState({ index, mode, locked, clearPoint = false }) {
    ensureMapRecords();
    mapReferenceSetupStep = "";
    mapPlotMode = "rock";
    if (clearPoint && records[index]?.mapPoint) {
      records[index].mapPoint = null;
      saveRecords();
    }
    activeRecordIndex = index;
    activeFieldIndex = 0;
    mapToolMode = mode;
    mapViewportLocked = locked;
    mapRefresh();
  }

  const steps = [
    {
      chapter: "はじめに",
      screen: "home",
      text: "練習現場「練習現場(使い方)」を作りました。ここでの操作は本物の現場に影響しません。終わったら練習現場は自動で削除されます。押す場所は点滅する枠と矢印で示します。"
    },
    ...tour("ホーム", "home", [
      [".home-hero", "いま選んでいる現場の名前と、最後に保存した時刻です。"],
      [".home-progress-grid", "この現場の落石の件数、撮影が必要な写真のうち撮れた枚数、入力が終わった落石の数です。"],
      ["#home-energy", "落石エネルギーの計算結果と、計算に足りない項目を確認します。"],
      [".home-field-actions", "現場での作業はここから。図面(位置の記録)・記帳(寸法などの入力)・写真(撮影)へ移ります。"],
      ["#home-output", "写真ZIPや転記Excelなど、PCへ持ち出すデータを作ります。"],
      ["#home-settings", "現場の選択・バックアップ・図面の設定などを行います。"],
      ["#home-tutorial", "この使い方の練習は、いつでもここから始められます。"]
    ]),
    moveStep("記帳", "home", "input", "#home-input", [".home-field-actions"], "では記帳から始めます。矢印の「記帳」を押して、記帳の画面に進みましょう。"),
    ...tour("記帳", "input", [
      [".site-panel > div:first-child", "これが記帳の画面です。ここは、いま入力している現場の名前です。「練習現場(使い方)」になっていることを確認してください。"],
      ["#new-record", "「新規」は落石を1件追加するボタンです。あとで実際に押します。"],
      [".record-strip", "落石ごとの札が並びます。「写真 ×××」は全景・縦横・奥行きの撮影状況で、×が未撮影、○が撮影済み、△が合成用だけ撮影済みです。札を押すとその落石へ移ります。"],
      ["#active-record-label", "いま入力中の落石の番号です。「前へ」「次へ」で前後の落石へ移ります。"],
      [".focus-head > div:first-child", "いま入力している項目の名前と、全項目のうち何番目かを表しています。"],
      [".focus-actions", "「戻す」は直前の入力を取り消し、「削除」はこの項目の値を消します。"],
      ["#value-display", "キーパッドで押した数字がここに表示されます。"],
      ["#keypad", "キーパッドです。数字を押し、「次へ」「前」で項目を移ります。「削除」は1文字消し、「完了」でキーパッドを閉じます。"],
      ["#keypad-energy-preview", "高さ・幅・奥行きを入れると、ここに落石エネルギーの目安が表示されます。"],
      [".summary-panel", "この落石で入力が済んだ項目の数です。"],
      ["#field-list", "全項目と入力した値の一覧です。行を押すとその項目へ移れます。"],
      [".app-nav", "下のボタンで図面・記帳・写真の画面を切り替えます。右上の「閉じる」でホームへ戻ります。"]
    ], () => { firstRecord(); focusField("height"); }),
    numberStep("height", ["1", "2", "next"], "ここから項目を1つずつ入力します。「高さ」はメートル(小数1桁)で、小数点は押しません。1つ目の数字は小数第一位に入り(1→0.1)、続けて押すと桁が上がります(2→1.2)。光っているキーを順番に押してください。"),
    numberStep("width", ["8", "next"], "「幅」もメートル(小数1桁)です。8を押すと0.8になります。光っているキーを順番に押してください。"),
    numberStep("depth", ["5", "next"], "「奥行」もメートル(小数1桁)です。光っているキーを順番に押してください。"),
    {
      chapter: "記帳",
      screen: "input",
      targets: ["#keypad-energy-preview"],
      text: () => {
        const result = calculateEstimatedEnergy(currentRecord());
        const now = result.status === "ok" ? `いまは ⚡${result.energy.toFixed(1)} kJ` : "高さ・幅・奥行を入れると表示";
        return `高さ・幅・奥行まで入れると、ここに落石エネルギーの目安(${now})が出ます。これは概算値で、落差40m・斜面の勾配45°・μ(等価摩擦係数)0.35と決めて計算しています。正式な値は、ホームの「エネルギーを確認」で標高や道路高などを入れて計算します。`;
      },
      prepare: () => { firstRecord(); focusField("depth"); }
    },
    numberStep("count", ["1", "next"], "「石個数」は個数です。"),
    numberStep("rockSlope", ["4", "next"], "「石勾配」は角度(度、0〜90)で入力します。1つ目の数字は十の位に入るので、4を押すと40になります。"),
    numberStep("slope", ["3", "5", "next"], "「斜面勾配」も角度(度、0〜90)です。3を押すと30、続けて5を押すと35になります。"),
    choiceStep("stoneType", '#quick-row [data-choice="rolling"]', "「落石区分」は転石か浮石をボタンで選びます。選んだ区分によって、このあとのコメントの一覧が変わります。練習では矢印の「転石」を押してください。"),
    choiceStep("stability", '#quick-row [data-choice="3"]', "「安定度」を1〜5のボタンから選びます。練習では矢印の「3」を押してください。"),
    {
      chapter: "記帳",
      screen: "input",
      targets: [".focus-panel"],
      press: '#quick-row [data-comment-toggle="1"]',
      text: "「コメント」は着目点を一覧から選びます(転石と浮石で一覧が違い、それぞれ20個あります)。最大2つまで選べ、できるだけ1つは選びます。選ばなくても、あとでSIでコメントを入力できます。練習では矢印の「1」を押してください。",
      prepare: () => {
        firstRecord();
        focusField("commentA");
        if (has("commentA") || has("commentB")) { setPracticeValue("commentA", ""); setPracticeValue("commentB", ""); render(); }
      },
      done: () => has("commentA")
    },
    {
      chapter: "記帳",
      screen: "input",
      targets: [".focus-panel"],
      press: "#quick-row [data-comment-next]",
      text: "選んだコメントには「1つ目」「2つ目」と付きます。もう一度押すと外せます。選び終わったら、矢印の「次へ」を押してください。",
      prepare: () => {
        firstRecord();
        focusField("commentA");
        if (!has("commentA")) { setPracticeValue("commentA", "1"); render(); }
      },
      done: () => !onField("commentA")
    },
    choiceStep("workType", '#quick-row [data-choice="3"]', "「予防工」は除去工・ロープ掛工・ロープ伏工・その他から選びます。ロープ伏工を選んだときだけ「縦」「横」の入力が増えます。練習では矢印の「ロープ伏工」を押してください。"),
    choiceStep("workRangeA", "#quick-row button[data-quick-value]", "ロープ伏工の「縦」をメートルのボタンから選びます。練習では矢印のボタンを押してください。"),
    choiceStep("workRangeB", "#quick-row button[data-quick-value]", "「横」も同じように選びます。上に先ほど選んだ縦の長さが出ます。"),
    {
      chapter: "記帳",
      screen: "input",
      targets: ["#field-list"],
      press: '[data-field-id="height"]',
      text: "入力した値を直すときは、一覧の行を押してその項目へ移ります。矢印の「高さ」の行を押してください。",
      prepare: () => { firstRecord(); focusField("count"); },
      done: () => onField("height")
    },
    {
      chapter: "記帳",
      screen: "input",
      targets: [".focus-actions"],
      text: "「削除」を押すとこの項目の値が消え、「戻す」を押すと直前の変更を取り消せます。入力を間違えたときに使います。",
      prepare: firstRecord
    },
    {
      chapter: "記帳",
      screen: "input",
      targets: [".site-panel"],
      press: "#new-record",
      text: "矢印の「新規」を押して、次の落石を追加します。写真がまだないという確認が出たら「OK」を押してください(写真は次の章で練習します)。",
      done: (start) => records.length > start.recordCount
    },
    {
      chapter: "記帳",
      screen: "input",
      targets: ["#active-record-label"],
      press: "#prev-record",
      text: "「前へ」「次へ」で落石を切り替えます。いまはNo.2です。矢印の「前へ」でNo.1に戻ってください。",
      prepare: () => {
        ensureMapRecords();
        showRecord(records.length - 1);
      },
      done: (start) => start.recordIndex > 0 && activeRecordIndex === 0
    },
    moveStep("写真", "input", "photo", '.app-nav [data-app-nav="photo"]', [".app-nav"], "記帳はここまでです。次は写真を撮ります。下の切替の、矢印の「写真」を押して写真の画面に進みましょう。"),
    ...tour("写真", "photo", [
      [".photo-head", "これが写真の画面です。上には、この落石の写真の枚数・未撮影の写真・状況写真の枚数が表示されます。"],
      [".photo-actions", "「落石一覧」「状況一覧」で撮った写真の一覧を開きます。写真の確認や削除ができます。"],
      ["#photo-status-grid", "基本撮影です。全景・縦横・奥行きのボタンを押すとカメラが起動し、撮影するとすぐ保存されます。撮り直すと同じ種類の写真が置き換わります。"],
      ["#situation-photo", "状況写真は落石とは別に、A・B・C…の記号で保存します。ボタンには次の記号が表示されます。"],
      [".photo-capture-column.secondary", "左の列は複数・追加の撮影です。全景を何枚も撮る(合成用として保存)、合成用を1枚追加、状況写真をA-1・A-2のように続けて撮る、ができます。"],
      ["#photo-folder-note", "写真の保存先とファイル名の決まりです。写真の名前は自動で付きます。"]
    ], firstRecord),
    {
      chapter: "写真",
      screen: "photo",
      targets: ["#photo-status-grid"],
      press: '[data-photo-status-kind="full"]',
      text: "No.1の写真を3枚撮ります。まず矢印の「全景」を押して、カメラで撮影してください。練習の写真は練習用の場所に保存され、終了時に消えます。(PCでは撮影できないので「次へ」を押してください)",
      prepare: () => { firstRecord(); clearPracticePhotoKinds("full", "shape", "depth"); },
      done: () => hasPhoto("full")
    },
    {
      chapter: "写真",
      screen: "photo",
      targets: ["#photo-status-grid"],
      allow: ['[data-photo-status-kind="shape"]'],
      text: "次は、スマホ側面の【音量＋】ボタンを押してください。まだ撮っていない「縦横」のカメラが起動するので、そのまま撮影します。",
      prepare: () => { firstRecord(); clearPracticePhotoKinds("shape", "depth"); },
      done: () => hasPhoto("shape")
    },
    {
      chapter: "写真",
      screen: "photo",
      targets: ["#photo-status-grid"],
      allow: ['[data-photo-status-kind="depth"]'],
      text: "もう一度【音量＋】を押してください。次は「奥行き」のカメラが起動します。このように、音量＋を押すたびに次の写真が撮れます。",
      prepare: () => { firstRecord(); clearPracticePhotoKinds("depth"); },
      done: () => hasPhoto("depth")
    },
    {
      chapter: "写真",
      screen: "photo",
      targets: ["#photo-status-grid", ".record-strip"],
      text: "全景・縦横・奥行きの3枚がそろうと、すべて「撮影済」になり、上の落石の札も「○○○」になります。",
      prepare: firstRecord
    },
    {
      chapter: "写真",
      screen: "photo",
      targets: [".photo-actions"],
      press: "#toggle-rock-list",
      text: "矢印の「落石一覧」を押すと、撮った写真の一覧が開きます。押してみてください。",
      prepare: firstRecord,
      pressAdvances: true
    },
    moveStep("図面", "photo", "home", "#home-button", ["#home-button"], "写真はここまでです。次は図面です。図面の準備は設定画面で行います。右上の矢印の「閉じる」を押して、ホームへ戻りましょう。"),
    moveStep("図面", "home", "settings", "#home-settings", ["#home-settings"], "矢印の「設定・バックアップ」を押して、設定画面に進みましょう。"),
    {
      chapter: "図面",
      screen: "settings",
      targets: ["#change-map"],
      text: "図面はここ(「図面を設定・変更」)で選びます。図面はCADなどからPDFに印刷(保存)して用意し、スマホに入れておきます。練習では「平面図(260908現況).pdf」を読み込んであります。"
    },
    {
      chapter: "図面",
      screen: "settings",
      targets: [".settings-map-reference"],
      text: "図面には、10mの長さが分かる線(「10.000」などと書いた10mの線)を必ず入れておいてください。アプリはこの線を基準に、落石の位置や距離を計算します。線がない図面では位置を計算できません。"
    },
    {
      chapter: "図面",
      screen: "settings",
      targets: [".settings-map-reference"],
      press: "#set-map-reference",
      text: "図面の10mの線を「10m基準線」としてアプリに教えます。矢印の「10m基準線を設定・変更」を押してください。",
      prepare: () => { if (practiceMap()?.reference) { practiceMap().reference = null; saveSiteData(activeSite); render(); } },
      done: () => onScreen("map") && mapReferenceSetupStep === "lineStart"
    },
    {
      chapter: "図面",
      screen: "map",
      targets: [".map-stage-wrap"],
      press: "#map-confirm-point",
      allowDrag: true,
      text: "上の方にある赤い「10.000」の線を使います。2本指で広げて拡大し、1本指で図面を動かして、線の【左端】を中央の照準に合わせます。合ったら矢印の「10m線の左端を設定」を押してください。",
      mapMark: { x: 0.401, y: 0.1452, label: "左端", alignedText: "ぴったりです! 矢印の「10m線の左端を設定」を押してください。" },
      prepare: () => startReferenceAt("lineStart"),
      done: () => mapReferenceSetupStep === "lineEnd"
    },
    {
      chapter: "図面",
      screen: "map",
      targets: [".map-stage-wrap"],
      press: "#map-confirm-point",
      allowDrag: true,
      text: "同じ線の【右端】を照準に合わせて、矢印の「10m線の右端を設定」を押してください。「設定しました」と出たら「OK」を押します。",
      mapMark: { x: 0.4414, y: 0.1452, label: "右端", alignedText: "ぴったりです! 矢印の「10m線の右端を設定」を押してください。「設定しました」と出たら「OK」を押します。" },
      prepare: () => startReferenceAt("lineEnd"),
      done: () => Boolean(practiceMap()?.reference) && !mapReferenceSetupStep
    },
    moveStep("図面", "output", "home", "#home-button", ["#home-button"], "10m基準線を設定できました。設定すると出力の画面に移ります。右上の矢印の「ホーム」を押して、ホームへ戻りましょう。"),
    moveStep("図面", "home", "map", "#home-map", [".home-field-actions"], "矢印の「図面」を押して、図面の画面を開きましょう。"),
    ...tour("図面", "map", [
      ["#map-title", "これが図面の画面です。配置する落石の番号と、いまの状態(表示・プロット・編集)が出ます。"],
      [".map-stage-wrap", "図面です。動かせる状態のときは、1本指で動かし、2本指で拡大・縮小します。"],
      ["#map-workflow-bar > div:first-child", "配置する番号・配置済みかどうか・図面が固定中かどうかと、配置した数です。"],
      ["#map-viewport-lock", "図面の固定・解除の状態です。開いた直後は「固定中」で、触っても図面は動きません。"],
      ["#map-next-unplaced", "まだ配置していない次の番号へ移ります。"],
      ["#map-workflow-primary", "中央の照準の位置に、いまの番号を配置するボタンです。"],
      [".map-field-nav", "図面の画面から、記帳・写真の画面へ切り替えられます。"],
      ["#close-map", "図面を閉じてホームへ戻ります。"]
    ], () => setMapState({ index: 0, mode: "plot", locked: true })),
    {
      chapter: "図面",
      screen: "map",
      targets: ["#map-viewport-lock"],
      allow: ["#map-viewport-lock"],
      text: "スマホ側面の【音量＋】ボタンを押してください。図面の固定が解除され、指で動かせるようになります。(画面の「固定中」ボタンを押しても解除できます)",
      prepare: () => setMapState({ index: 0, mode: "plot", locked: true }),
      done: () => !mapViewportLocked
    },
    {
      chapter: "図面",
      screen: "map",
      targets: [".map-stage-wrap"],
      press: "#map-workflow-primary",
      allowDrag: true,
      text: "No.1を配置します。図面を動かして、図面上の【①】を中央の照準に合わせ、矢印の「この位置に配置」を押してください。",
      prepare: () => setMapState({ index: 0, mode: "plot", locked: false, clearPoint: true }),
      done: () => Boolean(records[0]?.mapPoint)
    },
    {
      chapter: "図面",
      screen: "map",
      targets: [".map-stage-wrap"],
      press: "#map-workflow-primary",
      allowDrag: true,
      text: "配置すると、自動で次の未配置の番号(No.2)に移ります。同じように【②】を照準に合わせて、矢印の「この位置に配置」を押してください。",
      prepare: () => setMapState({ index: 1, mode: "plot", locked: false, clearPoint: true }),
      done: () => Boolean(records[1]?.mapPoint)
    },
    {
      chapter: "図面",
      screen: "map",
      targets: ["#map-viewport-lock"],
      text: "全部配置すると、図面は自動で「固定中」になります。固定中は図面に触れても、図面も点も動きません。",
      prepare: () => setMapState({ index: 1, mode: "view", locked: true })
    },
    {
      chapter: "図面",
      screen: "map",
      targets: ["#map-viewport-lock"],
      allow: ["#map-viewport-lock"],
      text: "配置した点を直してみます。まず【音量＋】で固定を解除してください。",
      prepare: () => setMapState({ index: 1, mode: "view", locked: true }),
      done: () => !mapViewportLocked
    },
    {
      chapter: "図面",
      screen: "map",
      targets: ["#map-record-picker"],
      press: "#map-prev-record",
      text: "直したい番号を選びます。矢印の「前」を押して、No.1を選んでください。",
      prepare: () => setMapState({ index: 1, mode: "view", locked: false }),
      done: (start) => start.recordIndex === 1 && activeRecordIndex === 0
    },
    {
      chapter: "図面",
      screen: "map",
      targets: ["#map-workflow-bar"],
      press: "#map-workflow-primary",
      text: "矢印の「位置を修正」を押すと、No.1の位置を直せる状態になります。",
      prepare: () => setMapState({ index: 0, mode: "view", locked: false }),
      done: () => mapToolMode === "edit"
    },
    {
      chapter: "図面",
      screen: "map",
      targets: [".map-stage-wrap"],
      press: "#map-workflow-primary",
      allowDrag: true,
      text: "図面を少し動かして、新しい位置を照準に合わせ、矢印の「この位置で更新」を押してください。",
      prepare: () => setMapState({ index: 0, mode: "edit", locked: false }),
      done: () => mapToolMode !== "edit"
    },
    {
      chapter: "図面",
      screen: "map",
      targets: ["#map-viewport-lock"],
      allow: ["#map-viewport-lock"],
      text: "最後に、スマホ側面の【音量－】ボタンを押して図面を固定してください。音量＋で解除、音量－で固定です。",
      prepare: () => setMapState({ index: 0, mode: "view", locked: false }),
      done: () => mapViewportLocked
    },
    moveStep("図面", "map", "home", "#close-map", ["#close-map"], "図面はここまでです。右上の矢印の「閉じる」を押して、ホームへ戻りましょう。"),
    {
      chapter: "おわり",
      screen: "home",
      text: "使い方の練習は以上です(出力の練習は今後追加します)。「終了」を押すと練習現場と練習の写真を削除して、元の現場に戻ります。",
      last: true
    }
  ];

  const ui = {};
  function buildUi() {
    if (ui.root) return;
    const root = document.createElement("div");
    root.id = "tutorial-layer";
    root.className = "tutorial-layer";
    root.hidden = true;
    root.innerHTML = `
      <svg class="tutorial-dim" aria-hidden="true"><path fill-rule="evenodd"></path></svg>
      <div class="tutorial-rings"></div>
      <div class="tutorial-press" aria-hidden="true" hidden></div>
      <div class="tutorial-arrow" aria-hidden="true" hidden>▼</div>
      <div class="tutorial-mark" aria-hidden="true" hidden><span></span></div>
      <div class="tutorial-bubble" role="dialog" aria-live="polite">
        <p class="tutorial-chapter"></p>
        <p class="tutorial-text"></p>
        <p class="tutorial-keys" hidden></p>
        <div class="tutorial-actions">
          <button type="button" class="tutorial-back">戻る</button>
          <button type="button" class="tutorial-next">次へ</button>
          <button type="button" class="tutorial-quit">やめる</button>
        </div>
      </div>`;
    document.body.append(root);
    Object.assign(ui, {
      root,
      dim: root.querySelector(".tutorial-dim path"),
      rings: root.querySelector(".tutorial-rings"),
      press: root.querySelector(".tutorial-press"),
      arrow: root.querySelector(".tutorial-arrow"),
      mark: root.querySelector(".tutorial-mark"),
      markLabel: root.querySelector(".tutorial-mark span"),
      bubble: root.querySelector(".tutorial-bubble"),
      chapter: root.querySelector(".tutorial-chapter"),
      text: root.querySelector(".tutorial-text"),
      keys: root.querySelector(".tutorial-keys"),
      back: root.querySelector(".tutorial-back"),
      next: root.querySelector(".tutorial-next"),
      quit: root.querySelector(".tutorial-quit")
    });
    ui.back.addEventListener("click", () => {
      if (pauseMode || confirmingQuit) return;
      goTo(state.active.step - 1);
    });
    ui.next.addEventListener("click", onNextButton);
    ui.quit.addEventListener("click", () => {
      if (confirmingQuit) {
        finish();
        return;
      }
      confirmingQuit = true;
      update();
    });
  }

  let pauseMode = "";
  let confirmingQuit = false;
  let stepStart = {};

  const currentStep = () => (state.active ? steps[state.active.step] || null : null);

  function visible(element) {
    return Boolean(element && !element.hidden && element.getClientRects().length);
  }
  const targetsOf = (step) => [].concat(step?.targets || []).map((selector) => document.querySelector(selector)).filter(visible);
  function pressElement(step) {
    if (!step) return null;
    if (step.keys) {
      const key = step.keys[stepStart.keyIndex || 0];
      return key ? document.querySelector(keySelector(key)) : null;
    }
    return step.press ? document.querySelector(step.press) : null;
  }

  function showStepScreen(step) {
    if (step.screen === "map") {
      if (elements.mapModal.hidden) openMapModal();
      else renderMap();
    } else if (step.screen) {
      if (!elements.mapModal.hidden) closeMapModal();
      if (activeAppView !== step.screen) setAppView(step.screen);
      else render();
    }
    step.prepare?.();
  }

  function goTo(stepIndex) {
    const active = state.active;
    if (!active) return;
    confirmingQuit = false;
    active.step = Math.max(0, Math.min(stepIndex, steps.length - 1));
    saveState();
    const step = currentStep();
    showStepScreen(step);
    stepStart = { recordCount: records.length, recordIndex: activeRecordIndex, keyIndex: 0 };
    // 入った時点で条件を満たしている手順(戻ったときなど)は、自動では次へ進めない。
    stepStart.alreadyDone = Boolean(step.done?.(stepStart));
    const first = targetsOf(step)[0];
    if (first && getComputedStyle(first).position !== "fixed") first.scrollIntoView({ block: "center" });
    const press = pressElement(step);
    if (press && getComputedStyle(press).position !== "fixed" && !press.closest("#keypad")) press.scrollIntoView({ block: "nearest" });
    update();
  }

  function onNextButton() {
    if (confirmingQuit) {
      confirmingQuit = false;
      update();
      return;
    }
    if (pauseMode === "resume" || pauseMode === "otherSite") {
      pauseMode = "";
      bindActiveSite(state.active.siteId);
      closeSiteModal();
      goTo(state.active.step);
      return;
    }
    if (pauseMode === "otherScreen") {
      pauseMode = "";
      goTo(state.active.step);
      return;
    }
    if (currentStep()?.last) {
      finish();
      return;
    }
    goTo(state.active.step + 1);
  }

  function drawFrames(targets) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pad = 6;
    const boxes = targets.map((element) => {
      const rect = element.getBoundingClientRect();
      const left = Math.max(2, rect.left - pad);
      const top = Math.max(2, rect.top - pad);
      const right = Math.min(width - 2, rect.right + pad);
      const bottom = Math.min(height - 2, rect.bottom + pad);
      return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
    });
    ui.dim.ownerSVGElement.setAttribute("viewBox", `0 0 ${width} ${height}`);
    ui.dim.setAttribute("d", [`M0 0H${width}V${height}H0Z`, ...boxes.map((b) => `M${b.left} ${b.top}h${b.width}v${b.height}h${-b.width}Z`)].join(" "));
    while (ui.rings.children.length < boxes.length) ui.rings.append(Object.assign(document.createElement("div"), { className: "tutorial-ring" }));
    [...ui.rings.children].forEach((ring, index) => {
      const box = boxes[index];
      ring.hidden = !box;
      if (box) Object.assign(ring.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    });
    return boxes;
  }

  // 押すボタンは点滅する枠で示す。キーパッドの中は矢印が隣のキーに重なるため、枠と吹き出しの「押す順番」で示す。
  function drawArrow(press) {
    if (!press) {
      ui.arrow.hidden = true;
      ui.press.hidden = true;
      return null;
    }
    const rect = press.getBoundingClientRect();
    Object.assign(ui.press.style, { left: `${rect.left - 3}px`, top: `${rect.top - 3}px`, width: `${rect.width + 6}px`, height: `${rect.height + 6}px` });
    ui.press.hidden = false;
    if (press.closest("#keypad")) {
      ui.arrow.hidden = true;
      return { top: rect.top, bottom: rect.bottom };
    }
    // 上に置くと別のボタンに重なる場合は下に置く。
    const aboveY = rect.top - 24;
    const coversOther = document.elementsFromPoint(rect.left + rect.width / 2, Math.max(0, aboveY)).some((element) => element.closest("button") && !press.contains(element) && !ui.root.contains(element));
    const below = rect.top < 70 || coversOther;
    ui.arrow.hidden = false;
    ui.arrow.textContent = below ? "▲" : "▼";
    ui.arrow.classList.toggle("below", below);
    ui.arrow.style.left = `${rect.left + rect.width / 2}px`;
    ui.arrow.style.top = below ? `${rect.bottom + 4}px` : `${rect.top - 4}px`;
    const arrowRect = ui.arrow.getBoundingClientRect();
    return {
      top: Math.min(rect.top, arrowRect.top),
      bottom: Math.max(rect.bottom, arrowRect.bottom)
    };
  }

  // 図面上の指定位置(図面の幅・高さに対する割合)に「ここ」の丸を出す。照準が重なったら緑にする。
  function drawMark(step) {
    const mark = step?.mapMark;
    const canvas = elements.mapCanvas;
    if (!mark || !onScreen("map") || !visible(canvas)) {
      ui.mark.hidden = true;
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + mark.x * rect.width;
    const y = rect.top + mark.y * rect.height;
    const stage = elements.mapStageWrap.getBoundingClientRect();
    const inside = x >= stage.left && x <= stage.right && y >= stage.top && y <= stage.bottom;
    const crosshair = mapCrosshairClientPoint();
    const aligned = inside && Math.hypot(crosshair.clientX - x, crosshair.clientY - y) <= 8;
    ui.mark.hidden = !inside;
    ui.mark.classList.toggle("aligned", aligned);
    ui.mark.style.left = `${x}px`;
    ui.mark.style.top = `${y}px`;
    ui.markLabel.textContent = aligned ? "ぴったり!" : `ここ(${mark.label})`;
    return { x, y, inside, aligned, top: y - 52, bottom: y + 22 };
  }

  function placeBubble(anchor, avoid) {
    const bubble = ui.bubble;
    if (!anchor) {
      bubble.classList.add("centered");
      bubble.style.top = "";
      return;
    }
    bubble.classList.remove("centered");
    // キーパッドが開いているときは、その上だけを吹き出しの置き場にする(キーを隠さないため)。
    const keypad = document.querySelector(".bottom-keypad");
    const keypadOpen = visible(keypad) && !document.body.classList.contains("keypad-hidden");
    const limit = keypadOpen ? Math.min(window.innerHeight, keypad.getBoundingClientRect().top) : window.innerHeight;
    const height = bubble.offsetHeight || 160;
    const overlaps = (top) => avoid.some((range) => top < range.bottom && top + height > range.top);
    const candidates = [anchor.top + anchor.height + 8, 8, anchor.top - height - 8, limit - height - 8];
    const fits = (top) => top >= 8 && top + height <= limit - 4;
    const chosen = candidates.find((top) => fits(top) && !overlaps(top)) ?? candidates.find(fits) ?? 8;
    bubble.style.top = `${chosen}px`;
  }

  function showMessage(chapterText, text, buttons) {
    ui.chapter.textContent = chapterText;
    ui.text.textContent = text;
    ui.back.hidden = !buttons.back;
    ui.next.hidden = !buttons.next;
    ui.next.textContent = buttons.next || "";
    ui.quit.textContent = buttons.quit || "やめる";
    ui.quit.classList.toggle("danger", Boolean(buttons.danger));
  }

  function showKeys(step) {
    if (!step.keys) {
      ui.keys.hidden = true;
      return;
    }
    ui.keys.hidden = false;
    ui.keys.innerHTML = `押す順番: ${step.keys.map((key, index) => {
      const status = index < stepStart.keyIndex ? "done" : index === stepStart.keyIndex ? "now" : "";
      return `<span class="${status}">${keyLabel(key)}</span>`;
    }).join(" → ")}`;
  }

  function centeredMessage(chapterText, text, buttons) {
    showMessage(chapterText, text, buttons);
    ui.keys.hidden = true;
    drawFrames([]);
    drawArrow(null);
    ui.mark.hidden = true;
    placeBubble(null, []);
  }

  function update() {
    if (!state.active) {
      if (ui.root) ui.root.hidden = true;
      return;
    }
    buildUi();
    ui.root.hidden = false;
    if (confirmingQuit) {
      centeredMessage("使い方", "本当にやめますか?\n練習現場と練習の写真を削除して、元の現場に戻ります。", { next: "続ける", quit: "やめる", danger: true });
      return;
    }
    if (pauseMode === "resume") {
      centeredMessage("使い方", "使い方の練習が途中です。続けますか?", { next: "続きから", quit: "やめて片付ける" });
      return;
    }
    if (activeSiteId !== state.active.siteId) {
      pauseMode = "otherSite";
      centeredMessage("使い方", "いまは練習現場以外が選ばれています。練習を続けるには練習現場に戻ってください。", { next: "練習現場に戻る" });
      return;
    }
    const step = currentStep();
    if (!step) return;
    // 画面を切り替える手順は、切り替えた先の画面で完了になるため、画面の確認より先に判定する。
    if (!pauseMode && !stepStart.alreadyDone && step.done?.(stepStart)) {
      goTo(state.active.step + 1);
      return;
    }
    if (step.screen && !onScreen(step.screen)) {
      pauseMode = "otherScreen";
      centeredMessage("使い方", `いまは説明中の画面と違う画面です。「${screenNames[step.screen]}」の画面に戻って説明を続けます。`, { next: "説明中の画面に戻る" });
      return;
    }
    if (pauseMode === "otherSite" || pauseMode === "otherScreen") pauseMode = "";
    const mark = drawMark(step);
    const text = mark?.aligned && step.mapMark.alignedText ? step.mapMark.alignedText : typeof step.text === "function" ? step.text() : step.text;
    // キー入力の手順は、キーを押して進めてもらうため「次へ」を出さない。
    showMessage(`${step.chapter}  ${state.active.step + 1} / ${steps.length}${step.tour ? `(${step.tour})` : ""}`, text, {
      back: state.active.step > 0,
      next: step.last ? "終了" : step.keys ? "" : "次へ"
    });
    showKeys(step);
    const targets = targetsOf(step);
    const boxes = drawFrames(targets);
    const press = pressElement(step);
    const arrowRange = drawArrow(press && visible(press) ? press : null);
    const anchor = boxes[0] || null;
    const avoid = arrowRange ? [arrowRange] : [];
    if (mark?.inside) avoid.push(mark);
    const crosshair = elements.mapCrosshair;
    if (step.allowDrag && visible(crosshair)) {
      const rect = crosshair.getBoundingClientRect();
      avoid.push({ top: rect.top - 10, bottom: rect.bottom + 10 });
    }
    placeBubble(step.allowDrag ? { top: -1000, height: 0 } : anchor, avoid);
  }

  // 練習中は、矢印のボタンと吹き出しのボタン以外を押しても反応しないようにする(画面のスクロールはできる)。
  function guardClick(event) {
    if (!state.active || !ui.root || ui.root.hidden) return;
    if (ui.bubble.contains(event.target)) return;
    const step = currentStep();
    const press = !pauseMode && !confirmingQuit ? pressElement(step) : null;
    if (press && press.contains(event.target)) {
      // アプリ側の処理が終わった直後に進み具合を反映する(定期更新を待たない)。
      // 押した時点の手順にだけ反映する(定期更新で先に次の手順へ進んでいた場合に、次の手順の1キー目を飛ばさないため)。
      const clickedStep = state.active.step;
      const clickedStart = stepStart;
      if (step.keys) setTimeout(() => { if (state.active?.step === clickedStep && stepStart === clickedStart) { stepStart.keyIndex += 1; update(); } }, 0);
      else if (step.pressAdvances) setTimeout(() => { if (state.active?.step === clickedStep) goTo(clickedStep + 1); }, 0);
      else setTimeout(update, 0);
      return;
    }
    if (!pauseMode && !confirmingQuit && step && isAllowedExtra(step, event.target)) {
      setTimeout(update, 0);
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  // 指示した場所以外の操作として、図面のドラッグ・拡大は図面を動かす手順でだけ受け付ける。
  function isAllowedExtra(step, element) {
    if ((step.allow || []).some((selector) => document.querySelector(selector)?.contains(element))) return true;
    return Boolean(step.allowDrag && element.closest?.(".map-stage-wrap"));
  }
  function guardPointer(event) {
    if (!state.active || !ui.root || ui.root.hidden) return;
    if (!event.target.closest?.(".map-stage-wrap")) return;
    const step = currentStep();
    if (!pauseMode && !confirmingQuit && step) {
      const press = pressElement(step);
      if ((press && press.contains(event.target)) || isAllowedExtra(step, event.target)) return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  async function removePracticePhotos() {
    const filesystem = capacitorPlugin("Filesystem");
    if (!filesystem?.rmdir) return;
    try {
      await filesystem.rmdir({ path: practicePhotoRoot, directory: "DATA", recursive: true });
    } catch {
      // 練習で写真を撮っていなければフォルダはない。
    }
  }

  // 練習用の図面(依頼者の平面図PDF)を、アプリの図面読込と同じ方法で練習現場にだけ読み込む。
  let practiceMapLoading = null;
  function loadPracticeMap() {
    const siteId = state.active?.siteId;
    const site = sites.find((item) => item.id === siteId);
    if (!site || site.map) return Promise.resolve();
    if (practiceMapLoading) return practiceMapLoading;
    practiceMapLoading = (async () => {
      try {
        const blob = await (await fetch("tutorial/practice-map.pdf")).blob();
        const pdf = await getPdfDocument(new File([blob], practiceMapName, { type: "application/pdf" }));
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 2.2 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        const map = await compressedMap(normalizeMap({
          dataUrl: canvas.toDataURL("image/png"),
          sourceName: practiceMapName,
          sourceType: "pdf",
          width: canvas.width,
          height: canvas.height,
          pdfPage: "1"
        }));
        if (state.active?.siteId !== siteId) return;
        site.map = map;
        if (!saveSiteData(site)) {
          site.map = null;
          window.alert("練習用の図面を保存できませんでした。保存容量を確認してください。");
          return;
        }
        mapImageCache = null;
        mapImageCacheSrc = "";
        render();
      } catch {
        window.alert("練習用の図面を読み込めませんでした。");
      } finally {
        practiceMapLoading = null;
      }
    })();
    return practiceMapLoading;
  }

  function removePracticeSite(siteId) {
    if (!siteId) return;
    sites = sites.filter((site) => site.id !== siteId);
    storageAdapter.removeItem(siteDataKey(siteId));
    saveSitesIndex();
  }

  function start() {
    if (state.active) {
      pauseMode = "";
      bindActiveSite(state.active.siteId);
      goTo(state.active.step);
      return;
    }
    const previousSiteId = activeSiteId;
    const site = createSite(uniqueSiteName(practiceSiteName));
    if (!site) {
      window.alert("練習現場を作れませんでした。保存容量を確認してください。");
      return;
    }
    state.offered = true;
    state.active = { version: stepsVersion, siteId: site.id, previousSiteId, step: 0 };
    saveState();
    closeSiteModal();
    goTo(0);
    loadPracticeMap();
  }

  async function finish() {
    const active = state.active;
    if (!active) return;
    state.active = null;
    pauseMode = "";
    confirmingQuit = false;
    saveState();
    if (!elements.mapModal.hidden) closeMapModal();
    mapReferenceSetupStep = "";
    mapReferenceDraftStart = null;
    mapImageCache = null;
    mapImageCacheSrc = "";
    removePracticeSite(active.siteId);
    await removePracticePhotos();
    const back = sites.find((site) => site.id === active.previousSiteId) || sites[0] || null;
    if (back) {
      bindActiveSite(back.id);
    } else {
      activeSiteId = "";
      activeSite = null;
      records = [];
      situationPhotos = [];
      storageAdapter.removeItem(activeSiteKey);
    }
    // 練習で開いた写真一覧を閉じ、たたんだ右手用撮影パッドを元に戻す。
    photoListMode = "";
    photoPadCollapsed = false;
    activeAppView = "home";
    saveUiState();
    render();
    update();
  }

  function onStartup() {
    if (state.active) {
      if (!sites.some((site) => site.id === state.active.siteId)) {
        state.active = null;
        saveState();
        return;
      }
      // 手順の構成が変わった版からの再開は最初から(練習現場はそのまま使う)。
      if (state.active.version !== stepsVersion) {
        state.active.version = stepsVersion;
        state.active.step = 0;
        saveState();
      }
      pauseMode = "resume";
      update();
      loadPracticeMap();
      return;
    }
    if (!state.offered && !sites.length) {
      state.offered = true;
      saveState();
      if (window.confirm("落石調査アプリへようこそ。\n練習用の現場で使い方を体験しますか?\n(あとからホームの「使い方」でも始められます)")) start();
    }
  }

  window.__rockfallTutorial = {
    start,
    finish,
    state: () => state,
    stepCount: () => steps.length,
    currentStep: () => {
      const step = currentStep();
      if (!step) return null;
      const press = pressElement(step);
      return {
        index: state.active.step,
        chapter: step.chapter,
        screen: step.screen,
        targets: [].concat(step.targets || []),
        keys: step.keys || null,
        keyIndex: stepStart.keyIndex || 0,
        press: press ? (step.keys ? keySelector(step.keys[stepStart.keyIndex]) : step.press) : "",
        tour: step.tour || ""
      };
    },
    practicePhotoRoot,
    isPracticeSite: () => Boolean(state.active && activeSiteId === state.active.siteId)
  };

  document.querySelector("#home-tutorial")?.addEventListener("click", start);
  document.addEventListener("click", guardClick, true);
  document.addEventListener("pointerdown", guardPointer, true);
  let redrawQueued = false;
  const queueRedraw = () => {
    if (redrawQueued || !state.active) return;
    redrawQueued = true;
    requestAnimationFrame(() => { redrawQueued = false; update(); });
  };
  elements.mapStageWrap.addEventListener("scroll", queueRedraw, { passive: true });
  elements.mapStageWrap.addEventListener("pointermove", queueRedraw, { passive: true });
  setInterval(update, 300);
  window.addEventListener("resize", update);
  onStartup();
})();
