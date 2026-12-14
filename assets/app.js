/* Dashboard logic. Data arrives as window.DASH_DATA (written by scripts/build_data.py). */
(function () {
  "use strict";
  var D = window.DASH_DATA;
  if (!D) { return; }

  var CATS = [
    { id: "gov", en: "Government investment promotion", zh: "政府招商與投資",
      sen: "Investment climate and incentives; site selection and administrative coordination; policy and local resource referrals",
      szh: "投資環境與獎勵；選址與行政協調；產業政策與在地資源引介" },
    { id: "legal", en: "Legal, accounting and tax", zh: "法律、會計與稅務",
      sen: "Company formation and regulations; tax planning and compliance; M&A, contracts and IP",
      szh: "公司設立與法規；稅務規劃與合規；企業併購、契約與智財服務" },
    { id: "realestate", en: "Industrial real estate and parks", zh: "工業地產與園區開發",
      sen: "Industrial land and factory leasing or sale; park development; build-to-suit facilities",
      szh: "工業用地／廠房租售；園區開發與招商；客製化廠房與土地開發" },
    { id: "engineering", en: "Engineering design and construction", zh: "工程設計與建廠施工",
      sen: "Park planning and engineering design; turnkey plant construction (EPC); civil, MEP, fire protection and project management",
      szh: "園區規劃與工程設計；建廠統包(EPC)；土木、機電、消防及專案管理" },
    { id: "infra", en: "Infrastructure and environmental", zh: "基礎設施與環境合規",
      sen: "Power and energy supply; industrial water and wastewater; environmental assessment and permits; site contamination surveys",
      szh: "電力與能源供應；工業用水與廢水處理；環境評估與許可；土地污染調查" },
    { id: "talent", en: "Talent and manufacturing technology", zh: "人才與製造技術",
      sen: "Recruitment and staffing; manufacturing technical assistance; workforce training and local employment resources",
      szh: "人才招募與派遣；製造技術輔導；產業人才培訓與在地就業資源" },
    { id: "logistics", en: "Logistics, customs and finance", zh: "物流、通關及金融服務",
      sen: "Sea and air freight and port services; Foreign Trade Zone (FTZ); warehousing and supply chain; corporate finance and insurance",
      szh: "海空運與港口服務；自由貿易區(FTZ)；倉儲物流與供應鏈；企業融資與保險" },
    { id: "texas_agencies", en: "Local economic development organizations", zh: "地方經濟發展組織",
      sen: "City and county economic development offices; local incentives and site information; introductions to local partners",
      szh: "市、郡經濟發展單位；地方獎勵與用地資訊；在地夥伴引介" },
    { id: "taiwan_agencies", en: "Taiwan offices and Taiwanese business groups", zh: "台灣駐外單位與台商組織",
      sen: "Taiwan government offices in Texas; trade and investment support; Taiwanese chambers of commerce",
      szh: "台灣駐德州政府單位；貿易與投資協助；台灣商會" }
  ];
  var CAT = {}; CATS.forEach(function (c) { CAT[c.id] = c; });
  function catOf(c) { return CAT[c.category] || { id: c.category, en: c.category || "", zh: c.category || "", sen: "", szh: "" }; }

  var LEVELS = [
    { id: "L1", en: "Initial survey", zh: "初步盤查", bg: "#C9DAF0", dark: false },
    { id: "L2", en: "Contact obtained", zh: "取得聯絡窗口", bg: "#8FB4DE", dark: false },
    { id: "L3", en: "Interview done", zh: "完成訪談", bg: "#4D86C6", dark: true },
    { id: "L4", en: "Referral set up", zh: "建立轉介機制", bg: "#1F5FA8", dark: true },
    { id: "L5", en: "Plant setup facilitated", zh: "促成設廠", bg: "#0F2F5C", dark: true }
  ];

  var TOPICS = {
    all: { en: "All", zh: "全部" }, park: { en: "Park plan", zh: "園區計畫" },
    investment: { en: "Investment", zh: "投資動態" }, policy: { en: "Policy", zh: "政策" },
    partnership: { en: "Taiwan–Texas ties", zh: "台灣—德州合作" }, services: { en: "Local services", zh: "在地服務" }
  };

  var T = {
    eyebrow: { en: "MIRDC · TEEMA · Houston, Texas", zh: "金屬中心 · 電電公會 · 德州休士頓" },
    title: { en: "Taiwan Industrial Park Information Portal", zh: "美國產業園區資訊平台" },
    subtitle: { en: "Local service providers, Taiwanese investments and park news for companies planning a plant or branch in Texas.",
                zh: "彙整在地專業服務機構、台商投資動態與園區新聞，協助規劃赴德州設廠或設立據點的廠商。" },
    updated: { en: "Data built", zh: "資料更新" },
    noteTitle: { en: "About data verification", zh: "關於資料查證" },
    navDash: { en: "Dashboard", zh: "儀表板" },
navMethod: { en: "Methods and Data", zh: "方法與資料" },
navTeam: { en: "Team", zh: "研究團隊" },
navStaff: { en: "Staff", zh: "工作人員" },
    seedNote: { en: "Verified records have been reviewed by our research team using official websites and other relevant sources. Pending records require further confirmation.",
                zh: "「已查證」的資料已由研究團隊對照官方網站及其他相關來源查核；「待查證」的資料仍需進一步確認。" },
    kOrgs: { en: "service organizations listed", zh: "家在地服務機構" },
    kCore: { en: "core", zh: "核心" }, kOther: { en: "other potential", zh: "其他潛在" },
    kVerified: { en: "organizations verified", zh: "已查證機構" },
    kInv: { en: "Taiwanese investments tracked in Texas", zh: "筆德州台商投資追蹤" },
    kInvSum: { en: "announced, where disclosed", zh: "已公布金額合計" },
    kNews: { en: "news items collected", zh: "則相關新聞" },
    kNewsLatest: { en: "latest dated", zh: "最新日期" },
    search: { en: "Search organization, city or service", zh: "搜尋機構、城市或服務" },
    tierAll: { en: "Core and other", zh: "核心與其他" }, tierCore: { en: "Core only", zh: "僅核心機構" }, tierOther: { en: "Other potential only", zh: "僅其他潛在機構" },
    layerProviders: { en: "Service providers", zh: "服務機構" }, layerInvestments: { en: "Taiwanese investments", zh: "台商投資" },
    exportCsv: { en: "Export list (CSV)", zh: "匯出名單 (CSV)" },
    legendProvider: { en: "Service provider", zh: "服務機構" }, legendInvestment: { en: "Taiwanese investment", zh: "台商投資" },
    legendApprox: { en: "Positions are approximate until verified.", zh: "標示「待查證」的機構位置僅為概略。" },
    directory: { en: "Service directory", zh: "服務機構名錄" },
    catsLabel: { en: "Service area", zh: "服務領域" },
    mapLayers: { en: "Map layers", zh: "地圖圖層" },
    selectAll: { en: "Select all", zh: "全選" }, deselectAll: { en: "Clear", zh: "清除" },
    thOrg: { en: "Organization", zh: "機構" }, thCat: { en: "Service area", zh: "服務領域" }, thCity: { en: "City", zh: "城市" },
    thContact: { en: "Contact", zh: "聯絡方式" }, thStatus: { en: "Status", zh: "查證狀態" },
    shown: { en: "shown", zh: "筆" },
    core: { en: "Core", zh: "核心" }, other: { en: "Other potential", zh: "其他潛在" },
    verified: { en: "Verified", zh: "已查證" }, pending: { en: "Pending verification", zh: "待查證" },
    website: { en: "Website", zh: "網站" }, phone: { en: "Phone", zh: "電話" }, email: { en: "Email", zh: "電子郵件" }, address: { en: "Address", zh: "地址" },
    contactPending: { en: "Contact details pending", zh: "聯絡資訊待補" },
    namedContact: { en: "Named contact: members only", zh: "聯絡窗口：限會員" },
    approx: { en: "Approximate location", zh: "概略位置" },
    none: { en: "No organizations match these filters.", zh: "沒有符合條件的機構。" },
    chartCats: { en: "Organizations by service category", zh: "各服務類別機構數" },
    pipeline: { en: "Engagement level (L1 to L5)", zh: "合作進度（L1 至 L5）" },
    chartNews: { en: "News items by month", zh: "每月新聞數" },
    undated: { en: "undated items not shown in the chart.", zh: "則未標日期新聞未列入圖表。" },
    news: { en: "Park and investment news", zh: "園區與投資新聞" },
    undatedTag: { en: "Undated", zh: "未標日期" },
    investments: { en: "Taiwanese investments in Texas", zh: "德州台商投資" },
    thCompany: { en: "Company", zh: "公司" }, thWhere: { en: "Location", zh: "地點" }, thAmount: { en: "Amount", zh: "金額" }, thWhat: { en: "What", zh: "內容" },
    notDisclosed: { en: "n/d", zh: "未公布" }, tbv: { en: "Texas (site to be verified)", zh: "德州（據點待查證）" },
    source: { en: "Source", zh: "來源" },
    membersTitle: { en: "Member area (production phase)", zh: "會員專區（正式版）" },
    membersBody: { en: "This public prototype shows general data only. In-depth data will sit behind member login and is kept out of the public repository.",
                   zh: "此公開原型僅提供一般資料；深度資料將於會員登入後提供，且不存放於公開儲存庫。" },
    members: { en: ["Named contact per organization (name, title, email, phone)", "Interview notes: service scope, track record, cooperation model", "Engagement level history and referral status", "Site and incentive comparisons for shortlisted locations"],
               zh: ["各機構聯絡窗口（姓名、職稱、Email、電話）", "訪談紀錄：服務內容、實績、合作模式", "分級歷程與轉介狀態", "候選地點之用地與獎勵比較"] },
    footer: { en: "Sources: MIRDC preliminary survey list; public news and official pages linked per item. A listing is not a confirmed partnership.",
              zh: "資料來源：金屬中心初版調查名單及各機構官方網站；各則新聞與官方頁面連結。列入名單不代表已確認合作。" }
  };

  var lang = "en";
  try { lang = localStorage.getItem("tstp-lang") || "en"; } catch (e) { /* storage unavailable */ }
  var state = { cats: {}, tier: "all", q: "", prov: true, inv: true, topic: "all", sel: null };
  CATS.forEach(function (c) { state.cats[c.id] = true; });
  state.ver = { yes: true, no: true };

  function t(k) { var v = T[k]; return v ? (v[lang] || v.en) : k; }
  function L2(o, base) { return lang === "zh" ? (o[base + "_zh"] || o[base + "_en"] || o[base] || "") : (o[base + "_en"] || o[base] || ""); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function money(m) {
    if (m == null) { return t("notDisclosed"); }
    return m >= 1000 ? "US$" + (m / 1000).toFixed(1).replace(/\.0$/, "") + "B" : "US$" + Math.round(m) + "M";
  }

  /* ---------- filtering ---------- */
  function activeCats() { return Object.keys(state.cats).filter(function (k) { return state.cats[k]; }); }
  function filtered() {
    var cats = activeCats(), q = state.q.trim().toLowerCase();
    return D.companies.filter(function (c) {
      if (CAT[c.category] && cats.indexOf(c.category) < 0) { return false; }
      if (state.tier !== "all" && c.tier !== state.tier) { return false; }
      if (!state.ver[c.verified === "yes" ? "yes" : "no"]) { return false; }
      if (q) {
        var cat = catOf(c);
        var hay = [c.name, c.city, c.area, cat.en, cat.zh, cat.sen, cat.szh].join(" ").toLowerCase();
        if (hay.indexOf(q) < 0) { return false; }
      }
      return true;
    });
  }

  /* ---------- static text ---------- */
  function renderStatic() {
    document.querySelectorAll("#tstp [data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("#tstp .tp-lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    $("tp-built").textContent = D.built;
    var brand = document.querySelector(".navbar-brand .navbar-title") || document.querySelector(".navbar-brand");
    if (brand) { brand.textContent = t("title"); }
    var navs = document.querySelectorAll(".navbar .nav-link .menu-text");
    if (navs.length >= 2) {
  navs[0].textContent = t("navDash");
  navs[1].textContent = t("navMethod");
}

if (navs.length >= 3) {
  navs[2].textContent = t("navTeam");
}

if (navs.length >= 4) {
  navs[3].textContent = t("navStaff");
}
    $("tp-q").placeholder = t("search");
    $("tp-q").setAttribute("aria-label", t("search"));
    $("tp-tier").innerHTML = ["all", "core", "other"].map(function (v) {
      var key = v === "all" ? "tierAll" : v === "core" ? "tierCore" : "tierOther";
      return '<option value="' + v + '"' + (state.tier === v ? " selected" : "") + ">" + esc(t(key)) + "</option>";
    }).join("");
    $("tp-members-list").innerHTML = T.members[lang].map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
  }

  /* ---------- KPIs ---------- */
  function renderKpis() {
    var n = D.companies.length;
    var core = D.companies.filter(function (c) { return c.tier === "core"; }).length;
    var ver = D.companies.filter(function (c) { return c.verified === "yes"; }).length;
    var target = n;
    var sum = D.investments.reduce(function (a, i) { return a + (i.amount_usd_m || 0); }, 0);
    var dated = D.news.map(function (x) { return x.date; }).filter(Boolean).sort();
    var latest = dated.length ? dated[dated.length - 1] : "–";
    var parts = lang === "zh"
      ? [[n, "家服務機構"], [ver, "筆已查證"], [D.investments.length, "筆台商投資"], [D.news.length, "則新聞"]]
      : [[n, "organizations"], [ver, "verified"], [D.investments.length, "investments"], [D.news.length, "news items"]];
    $("tp-kpis").innerHTML = '<p class="tp-summary">' + parts.map(function (p) { return "<span><b>" + p[0] + "</b> " + esc(p[1]) + "</span>"; }).join("") + "</p>";
  }

  /* ---------- category chips ---------- */
  function renderCats() {
    $("tp-cats").innerHTML =
      '<span class="tp-catactions"><button type="button" class="tp-linkbtn" data-catall="1">' + esc(t("selectAll")) + "</button>" +
      '<button type="button" class="tp-linkbtn" data-catall="0">' + esc(t("deselectAll")) + "</button></span>" +
      CATS.map(function (c) {
        var n = D.companies.filter(function (x) { return x.category === c.id; }).length;
        return '<label class="tp-catrow" title="' + esc(c["s" + lang]) + '"><input type="checkbox" autocomplete="off" data-cat="' + c.id + '"' + (state.cats[c.id] ? " checked" : "") + "> <span>" + esc(c[lang]) + "</span> <b>" + n + "</b></label>";
      }).join("");
  }

  function renderStatus() {
    var box = $("tp-status"); if (!box) { return; }
    var nYes = D.companies.filter(function (x) { return x.verified === "yes"; }).length;
    var rows = [["yes", t("verified"), nYes], ["no", t("pending"), D.companies.length - nYes]];
    box.innerHTML = '<div class="tp-sidelabel">' + esc(t("thStatus")) + "</div>" + rows.map(function (r) {
      return '<label class="tp-catrow"><input type="checkbox" autocomplete="off" data-ver="' + r[0] + '"' + (state.ver[r[0]] ? " checked" : "") + "> <span>" + esc(r[1]) + "</span> <b>" + r[2] + "</b></label>";
    }).join("");
  }

  /* ---------- directory ---------- */
  function orgHtml(c) {
    var cat = catOf(c);
    var web = safeUrl(c.website);
    var ok = c.verified === "yes";
    var sel = state.sel === c.id;
    var sep = lang === "zh" ? "：" : ": ";
    var detail = "";
    if (sel) {
      var d = [];
      if (c.address) { d.push("<div>" + esc(t("address")) + sep + esc(c.address) + "</div>"); }
      if (c.phone) { d.push("<div>" + esc(t("phone")) + sep + esc(c.phone) + "</div>"); }
      if (c.email) { d.push("<div>" + esc(t("email")) + sep + esc(c.email) + "</div>"); }
      if (!c.address && !c.phone && !c.email) { d.push('<div class="tp-muted">' + esc(t("contactPending")) + "</div>"); }
      if (web) { d.push('<div><a href="' + esc(web) + '" target="_blank" rel="noopener">' + esc(t("website")) + " ↗</a></div>"); }
      detail = '<div class="d">' + d.join("") + "</div>";
    }
    return '<div class="tp-org' + (sel ? " sel" : "") + '" data-id="' + esc(c.id) + '" tabindex="0" aria-expanded="' + String(sel) + '">' +
      '<div class="h"><b>' + esc(c.name) + '</b><span class="' + (ok ? "tp-st-ok" : "tp-st-pend") + '">' + esc(ok ? t("verified") : t("pending")) + "</span></div>" +
      '<div class="m">' + esc(cat[lang]) + " · " + esc([c.city, c.state].filter(Boolean).join(", ")) + "</div>" + detail + "</div>";
  }
  function renderList() {
    var rows = filtered();
    $("tp-count").textContent = rows.length + " / " + D.companies.length + " " + t("shown");
    $("tp-list").innerHTML = rows.length ? rows.map(orgHtml).join("") : '<div class="tp-empty">' + esc(t("none")) + "</div>";
  }
  function showSelected() {
    var el = document.querySelector("#tstp .tp-org.sel");
    if (el && el.scrollIntoView) { el.scrollIntoView({ block: "nearest" }); }
  }

  /* ---------- map ---------- */
  var map, layerProv, layerInv, markers = {}, invMarkers = {};
  function icon(kind, sel) {
    return L.divIcon({ className: "", html: '<div class="tp-mk tp-mk-' + kind + (sel ? " sel" : "") + '"></div>', iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -8] });
  }
  function initMap() {
    map = L.map("tp-map", { scrollWheelZoom: true }).setView([30.6, -96.4], 7);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    layerProv = L.layerGroup().addTo(map);
    layerInv = L.layerGroup().addTo(map);
  }
  function renderMap(fit) {
    layerProv.clearLayers(); layerInv.clearLayers(); markers = {}; invMarkers = {};
    var pts = [];
    if (state.prov) {
      filtered().forEach(function (c) {
        if (c.lat == null || c.lon == null) { return; }
        var cat = catOf(c), web = safeUrl(c.website);
        var m = L.marker([c.lat, c.lon], { icon: icon("prov", state.sel === c.id), title: c.name, keyboard: true });
        m.bindPopup("<b>" + esc(c.name) + "</b><br>" + esc(cat[lang]) + "<br>" + esc([c.area, c.city, c.state].filter(Boolean).join(", ")) +
          "<br><span style='color:#55627A'>" + esc(c.verified === "yes" ? t("verified") : t("approx") + " · " + t("pending")) + "</span>" +
          (web ? '<br><a href="' + esc(web) + '" target="_blank" rel="noopener">' + esc(t("website")) + " ↗</a>" : ""));
        m.on("click", function () { state.sel = c.id; renderList(); showSelected(); });
        m.addTo(layerProv); markers[c.id] = m; pts.push([c.lat, c.lon]);
      });
    }
    if (state.inv) {
      D.investments.forEach(function (i) {
        if (i.lat == null || i.lon == null) { return; }
        var src = safeUrl(i.source_url);
        var m = L.marker([i.lat, i.lon], { icon: icon("inv", false), title: i.company });
        m.bindPopup("<b>" + esc(i.company) + (i.company_zh ? " " + esc(i.company_zh) : "") + "</b><br>" + esc([i.city, i.state].filter(Boolean).join(", ")) + " · " + esc(i.sector) +
          "<br>" + esc(money(i.amount_usd_m)) + "<br>" + esc(L2(i, "summary")) +
          (src ? '<br><a href="' + esc(src) + '" target="_blank" rel="noopener">' + esc(t("source")) + ": " + esc(i.source_name) + " ↗</a>" : ""));
        m.addTo(layerInv); invMarkers[i.id] = m; pts.push([i.lat, i.lon]);
      });
    }
    if (fit && pts.length) { map.fitBounds(pts, { padding: [30, 30], maxZoom: 11 }); }
  }
  function focusOrg(id) {
    state.sel = id; renderList(); renderMap(false);
    var m = markers[id];
    if (m) { map.setView(m.getLatLng(), Math.max(map.getZoom(), 11)); m.openPopup(); }
  }

  /* ---------- charts ---------- */
  var FONT = { family: 'Inter, "Segoe UI", "Helvetica Neue", "PingFang TC", "Microsoft JhengHei", Arial, sans-serif', color: "#16233A", size: 13 };
  function renderCharts() {
    if (!$("tp-chart-cats")) { return; }
    var order = CATS.slice().reverse();
    function count(cat, tier) { return D.companies.filter(function (c) { return c.category === cat && c.tier === tier; }).length; }
    var y = order.map(function (c) { return c[lang]; });
    var core = order.map(function (c) { return count(c.id, "core"); });
    var other = order.map(function (c) { return count(c.id, "other"); });
    var bar = { type: "bar", orientation: "h", y: y, marker: { line: { color: "#FFFFFF", width: 2 } }, hovertemplate: "%{y}<br>%{fullData.name}: %{x}<extra></extra>" };
    Plotly.react("tp-chart-cats", [
      Object.assign({}, bar, { name: t("core"), x: core, marker: { color: "#1F5FA8", line: { color: "#FFFFFF", width: 2 } } }),
      Object.assign({}, bar, { name: t("other"), x: other, marker: { color: "#A9C4E6", line: { color: "#FFFFFF", width: 2 } },
        text: order.map(function (c, i) { return String(core[i] + other[i]); }), textposition: "outside", textfont: { color: "#16233A", size: 13 }, cliponaxis: false })
    ], {
      barmode: "stack", font: FONT, margin: { l: 10, r: 30, t: 30, b: 30 }, bargap: 0.38,
      xaxis: { dtick: 2, gridcolor: "#E6EBF2", zeroline: false, fixedrange: true },
      yaxis: { automargin: true, fixedrange: true, ticksuffix: "  " },
      legend: { orientation: "h", x: 0, y: 1.12, traceorder: "normal" },
      paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)"
    }, { displayModeBar: false, responsive: true });

    var byMonth = {}, undated = 0;
    D.news.forEach(function (n) { if (!n.date) { undated += 1; return; } var m = n.date.slice(0, 7); byMonth[m] = (byMonth[m] || 0) + 1; });
    var months = Object.keys(byMonth).sort();
    Plotly.react("tp-chart-news", [{
      type: "bar", x: months.map(function (m) { return m + "-15"; }), y: months.map(function (m) { return byMonth[m]; }),
      width: 20 * 24 * 3600 * 1000, marker: { color: "#1F5FA8" }, hovertemplate: "%{x|%b %Y}: %{y}<extra></extra>"
    }], {
      font: FONT, margin: { l: 28, r: 10, t: 8, b: 30 },
      xaxis: { type: "date", tickformat: "%b %Y", gridcolor: "#E6EBF2", fixedrange: true },
      yaxis: { dtick: 1, gridcolor: "#E6EBF2", zeroline: false, fixedrange: true, rangemode: "tozero" },
      paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)", showlegend: false
    }, { displayModeBar: false, responsive: true });
    $("tp-news-undated").textContent = undated ? undated + " " + t("undated") : "";

    $("tp-pipeline").innerHTML = '<p class="tp-pipe-line">' + LEVELS.map(function (l) {
      var n = D.companies.filter(function (c) { return c.level === l.id; }).length;
      return "<span>" + esc(l.id + " " + l[lang]) + " <b>" + n + "</b></span>";
    }).join("") + "</p>";
  }

  /* ---------- news and investments ---------- */
  function renderNews() {
    var counts = {};
    D.news.forEach(function (n) { counts[n.topic] = (counts[n.topic] || 0) + 1; });
    $("tp-topics").innerHTML = Object.keys(TOPICS).filter(function (k) { return k === "all" || counts[k]; }).map(function (k) {
      return '<button type="button" class="tp-chip" data-topic="' + k + '" aria-pressed="' + String(state.topic === k) + '">' + esc(TOPICS[k][lang]) + "</button>";
    }).join("");
    var rows = D.news.filter(function (n) { return state.topic === "all" || n.topic === state.topic; })
      .slice().sort(function (a, b) { return (b.date || "0").localeCompare(a.date || "0"); });
    $("tp-news").innerHTML = rows.map(function (n) {
      var url = safeUrl(n.url);
      return '<div class="tp-news"><div class="t">' + (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(L2(n, "title")) + " ↗</a>" : esc(L2(n, "title"))) + "</div>" +
        '<div class="m">' + esc(n.date || t("undatedTag")) + " · " + esc(n.source) + " · " + esc(TOPICS[n.topic][lang]) + "</div></div>";
    }).join("");
  }
  function renderInv() {
    $("tp-inv").innerHTML = '<table class="tp-table"><thead><tr><th>' + esc(t("thCompany")) + "</th><th>" + esc(t("thWhere")) + "</th><th>" + esc(t("thAmount")) + "</th><th>" + esc(t("thWhat")) + "</th></tr></thead><tbody>" +
      D.investments.map(function (i) {
        var src = safeUrl(i.source_url);
        return '<tr class="tp-invrow" data-inv="' + esc(i.id) + '"><td><b>' + esc(i.company) + "</b>" + (i.company_zh ? "<br><span class='tp-muted'>" + esc(i.company_zh) + "</span>" : "") + "</td><td>" +
          esc(i.city ? i.city + ", " + i.state : t("tbv")) + '</td><td class="num">' + esc(money(i.amount_usd_m)) + "</td><td>" + esc(L2(i, "summary")) +
          (src ? ' <a href="' + esc(src) + '" target="_blank" rel="noopener">' + esc(i.source_name) + " ↗</a>" : "") + "</td></tr>";
      }).join("") + "</tbody></table>";
  }

  /* ---------- export ---------- */
  function exportCsv() {
    var cols = ["name", "category", "tier", "level", "area", "city", "state", "address", "phone", "email", "website", "verified", "last_checked", "source_url"];
    var lines = [cols.join(",")].concat(filtered().map(function (c) {
      return cols.map(function (k) {
        var v = k === "category" ? catOf(c).en : (c[k] == null ? "" : String(c[k]));
        return '"' + v.replace(/"/g, '""') + '"';
      }).join(",");
    }));
    var blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "tstp-houston-service-directory.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* ---------- wiring ---------- */
  function renderAll(fit) { renderStatic(); renderKpis(); renderCats(); renderStatus(); renderList(); renderMap(fit); renderCharts(); renderNews(); renderInv(); }
  function refilter() { renderCats(); renderList(); renderMap(true); }

  document.addEventListener("DOMContentLoaded", function () {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    initMap();
    renderAll(true);
    $("tp-sidebar").addEventListener("toggle", function () {
  requestAnimationFrame(function () {
    map.invalidateSize();
  });
});

document.querySelectorAll("#tstp .tp-tabs button")
  .forEach(function (button) {
    button.addEventListener("click", function () {
      var tab = button.getAttribute("data-tab");

      document.querySelectorAll("#tstp .tp-tabs button")
        .forEach(function (b) {
          b.setAttribute("aria-pressed",
            String(b === button));
        });

      document.querySelectorAll("#tstp .tp-panel")
        .forEach(function (panel) {
          panel.hidden = panel.id !== "tp-panel-" + tab;
        });
    });
  });
  
    document.querySelector("#tstp .tp-lang").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lang]"); if (!b) { return; }
      lang = b.getAttribute("data-lang");
      try { localStorage.setItem("tstp-lang", lang); } catch (err) { /* storage unavailable */ }
      document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
      renderAll(false);
    });
    $("tp-cats").addEventListener("click", function (e) {
      var all = e.target.closest("[data-catall]");
      if (all) { var on = all.getAttribute("data-catall") === "1"; CATS.forEach(function (c) { state.cats[c.id] = on; }); refilter(); return; }
      var b = e.target.closest("[data-cat]"); if (!b) { return; }
      var id = b.getAttribute("data-cat"); state.cats[id] = !state.cats[id]; refilter();
    });
    $("tp-q").addEventListener("input", function (e) { state.q = e.target.value; renderList(); renderMap(true); });
    $("tp-status").addEventListener("change", function (e) {
      var b = e.target.closest("[data-ver]"); if (!b) { return; }
      state.ver[b.getAttribute("data-ver")] = b.checked; renderList(); renderMap(true);
    });
    $("tp-tier").addEventListener("change", function (e) { state.tier = e.target.value; refilter(); });
    $("tp-layer-prov").addEventListener("change", function (e) { state.prov = e.target.checked; renderMap(true); });
    $("tp-layer-inv").addEventListener("change", function (e) { state.inv = e.target.checked; renderMap(true); });
    $("tp-export").addEventListener("click", exportCsv);
    $("tp-list").addEventListener("click", function (e) {
      if (e.target.closest("a")) { return; }
      var o = e.target.closest(".tp-org"); if (!o) { return; }
      var id = o.getAttribute("data-id");
      if (state.sel === id) { state.sel = null; renderList(); renderMap(false); } else { focusOrg(id); }
    });
    $("tp-inv").addEventListener("click", function (e) {
      if (e.target.closest("a")) { return; }
      var r = e.target.closest("[data-inv]"); if (!r) { return; }
      var m = invMarkers[r.getAttribute("data-inv")];
      if (m) { map.setView(m.getLatLng(), Math.max(map.getZoom(), 9)); m.openPopup(); }
    });
    $("tp-list").addEventListener("keydown", function (e) {
      if (e.key !== "Enter") { return; }
      var o = e.target.closest(".tp-org"); if (o) { focusOrg(o.getAttribute("data-id")); }
    });
    $("tp-topics").addEventListener("click", function (e) {
      var b = e.target.closest("[data-topic]"); if (!b) { return; }
      state.topic = b.getAttribute("data-topic"); renderNews();
    });
  });
})();
