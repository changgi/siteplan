/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
 "Siteplan — 땅 한 장에 얼마나 지을 수 있나": "Siteplan — how much a lot will carry",
 "대지 표 넣기로 바로 가기": "Skip to the site table",
 "Siteplan 홈": "Siteplan home",
 "대지·건축물 규모 검산": "Site and building envelope check",
 "주요 섹션": "Main sections",
 "대지 표": "Site table",
 "판정": "Verdict",
 "필지별": "By parcel",
 "할 일": "To do",
 "보고서": "Report",
 "기준": "Rules",
 "땅 한 장에,": "One lot,",
 "얼마나 지을 수 있나": "how much will it carry",
 "건폐율은 대지면적에 대한 건축면적의 비율이고, 용적률은 지상층 연면적의 비율입니다. 두 비율의 상한은 용도지역마다 국토계획법 시행령이 정하고, 실제 적용값은 시·군 도시·군계획조례가 그 범위 안에서 정합니다. 이 도구는 대지 표 한 장을 여덟 신호에 견주어, 조례 상한을 넘은 필지, 제외면적의 사유가 빠진 필지, 완화 사유 없이 상한을 올린 필지, 두 상한으로는 나올 수 없는 층수를 행 번호로 먼저 짚습니다. 표는 저장되지도 전송되지도 않습니다.": "Coverage is the footprint divided by the site area; the floor area ratio is the above-ground floor area divided by the same site. The National Land Planning Act Enforcement Decree sets the ceiling for each use zone, and the city or county ordinance sets the applied figure within it. This tool sets one site table against eight signals and points, row by row, to a parcel over the ordinance limit, a parcel that deducted floor area without saying why, a parcel that raised its limit without a statutory ground, and a storey count the two limits cannot produce. The table is neither stored nor sent.",
 "바로 검산하기": "Check the sample",
 "내 대지 표 넣기": "Add my own table",
 "판정 기준": "How it judges",
 "표본 필지": "sample parcels",
 "판정 신호": "signals",
 "용도지역": "Use zone",
 "전송": "sent",
 "표본 대지 표 판정 요약": "Sample site table verdict summary",
 "표본 · 가상 대지 12필지": "Sample · 12 fictional parcels",
 "12행 · 20열": "12 rows · 20 fields",
 "지적 18건": "18 findings",
 "필지별 판정 분포 — 건폐율·용적률 4 · 상한·규모 2 · 완화 2 · 대지·근거·변경 4": "Verdict mix by parcel — coverage or FAR 4 · limit or envelope 2 · relief 2 · site, evidence or change 4",
 "건폐율·용적률 4": "Coverage or FAR 4",
 "상한·규모 2": "Limit or envelope 2",
 "완화 2": "Relief 2",
 "대지·근거·변경 4": "Site, evidence or change 4",
 "필지": "Parcel",
 "어긋난 자리": "Where it fails",
 "정자동 100": "Jeongja-dong 100",
 "건폐율": "Coverage",
 "70%인데 조례 상한은 60%": "70% against an ordinance limit of 60%",
 "성남동 5": "Seongnam-dong 5",
 "용적률": "FAR",
 "110%인데 상한은 100%": "110% against a limit of 100%",
 "금곡동 2": "Geumgok-dong 2",
 "완화": "Relief",
 "사유 없이 완화율 150%": "150% relief with no ground",
 "상한 초과 3필지": "3 over a limit",
 "층수 초과 4필지": "4 over the storeys",
 "완화 2필지": "2 with relief",
 "01 — 대지 표": "01 — Site table",
 "필지 하나에 한 줄이면 됩니다": "One row per parcel is enough",
 "머리글 한 줄과 필지당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 용도지역은 주거·상업·공업·녹지·관리·농림·자연환경보전 일곱 계열, 스물한 가지 가운데 하나로 적고, 조례 건폐율·용적률은 시·군 조례의 값을, 대지면적·건축면적은 ㎡ 단위로 적습니다. 지상층 연면적은 각 층 바닥면적의 합계이고, 여기서 뺀 제외면적은 지하층·지상 주차·피난안전구역·경사지붕 대피공간 가운데 무엇인지 사유에 적습니다. 완화를 적용했다면 사유와 완화율을 함께 적습니다. 판정 기준일은 2026-12-10입니다. 표는 브라우저 안에서만 읽습니다.": "One header line and one line per parcel. Commas and tabs both work, and a table copied from a spreadsheet pastes in. Write one of the 21 use zones (seven families: residential, commercial, industrial, green, management, agricultural, conservation), the coverage and FAR the city or county ordinance applies, and site and building areas in square metres. The above-ground floor area is the sum of each storey's floor area; for anything deducted from it, say whether it is a basement, surface parking, a refuge floor or a roof refuge. If relief was applied, record the ground and the rate. The reference date is 2026-12-10. The table is read inside the browser only.",
 "대지·건축물 표": "Site and building table",
 "표 파일 고르기": "Choose a table file",
 "표본 — 어긋난 표": "Sample — a table that fails",
 "표본 — 상한 안에 드는 표": "Sample — a table within the limits",
 "검산하기": "Check",
 "비우기": "Clear",
 "머리글 예 — 관리번호, 소재지, 용도지역, 지구·구역, 대지면적, 조례 건폐율, 조례 용적률, 건축면적, 지상층 연면적, 제외면적, 제외사유, 층수, 완화사유, 완화율, 허가일, 근거, 담당, 기존건축면적, 기존연면적, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — ref no, site address, zone, district, site area, coverage limit, FAR limit, building area, gross floor area, excluded area, exclusion, floors, relief, relief rate, permit date, basis, officer, existing building area, existing floor area, note. Slightly different names are recognised, and missing columns are skipped.",
 "02 — 판정": "02 — Verdict",
 "이 표는 상한 안에서 계산이 맞는가": "Does the arithmetic fit inside the limits",
 "여덟 신호는 각각 다른 자리를 봅니다. 대지 기준은 소재지·용도지역·대지면적·조례 상한이 있는가, 건폐율은 건축면적이 대지면적을 넘지 않고 상한 안에 있는가, 용적률은 지상층 연면적에서 제외면적을 뺀 값이 상한 안에 있고 제외 사유가 건축법이 정한 네 가지인가, 법정 상한은 조례 값이 법정 범위 안에 있는가, 지을 수 있는 규모는 최대 건축면적·최대 연면적·가능 층수와 설계 층수가 맞는가, 완화·특례는 사유와 완화율이 유형별 상한 안에 있는가, 근거·기록은 토지이용계획·조례 조문·허가일·담당자가 있는가, 변경·증축은 기존 면적과 최종 면적이 맞는가입니다. 각 신호는 그 신호에 걸린 필지의 비율만큼 점수를 잃습니다.": "Each signal looks somewhere else. Site basis: is there an address, a zone, a site area and an ordinance limit. Coverage: does the footprint stay under the site area and the limit. FAR: does the floor area minus deductions stay under the limit, and are the deductions one of the four the Building Act allows. Statutory limit: does the ordinance figure sit inside the statutory range. Buildable envelope: do the maximum footprint, maximum floor area and buildable storeys match the design. Relief: is there a ground and a rate inside the cap for that ground. Evidence: land use plan, ordinance article, permit date and officer. Change: do the existing and final areas fit. Each signal loses points in proportion to the parcels it flags.",
 "표 점수": "Table score",
 "높음": "High",
 "보통": "Medium",
 "낮음": "Low",
 "여덟 신호": "Eight signals",
 "발견한 것": "What we found",
 "심각도 필터": "Severity filter",
 "전체": "All",
 "03 — 필지별": "03 — By parcel",
 "어느 필지부터 다시 볼까": "Which parcel to look at first",
 "막대 하나가 필지 하나이고, 길이는 그 행이 여덟 신호에 얼마나 걸렸는지입니다. 그 아래 표가 이 도구의 중심입니다 — 용도지역, 건폐율과 용적률의 계산값과 상한, 층수와 가능 층수, 완화율을 나란히 놓고 상한을 넘은 칸을 붉게 표시합니다. 마지막 단계 판은 필지마다 여덟 단계를 놓고 계산이 끝난 단계를 채웁니다.": "One bar is one parcel, and its length is how far the row got through the eight signals. The table below is the heart of the tool: zone, computed coverage and FAR against their limits, storeys against buildable storeys, and the relief rate — with any cell over a limit in red. The stage board at the end lays the eight stages beside each parcel and fills the ones the calculation reached.",
 "필지별 완성도": "Completeness by parcel",
 "90점 이상": "90 and above",
 "75–90점": "75–90",
 "75점 미만": "Below 75",
 "대지면적 합계": "Total site area",
 "건축면적 합계": "Total footprint",
 "상한 초과": "Over a limit",
 "연면적 여유": "Floor headroom",
 "필지별 건폐율·용적률·층수": "Coverage, FAR and storeys by parcel",
 "층수": "Storeys",
 "단계 판 — 대지에서 변경까지": "Stage board — site to change",
 "계산됨": "Computed",
 "비어 있음": "Blank",
 "어긋남·상한 초과": "Off or over the limit",
 "필지·용도지역·건폐율·판정": "Parcel, zone, coverage, verdict",
 "문제 유형 필터": "Problem filter",
 "상한": "Limit",
 "변경": "Change",
 "대지면적": "Site area",
 "04 — 할 일": "04 — To do",
 "이번 주에 볼 세 가지": "Three things this week",
 "점수를 가장 많이 잃은 신호부터 정합니다. 조례 상한이 비었으면 토지이용계획 확인서와 조례 조문에서 채우고, 건폐율이 넘으면 건축면적을 외벽 중심선으로 다시 잽니다. 용적률은 지하층·주차·피난안전구역·대피공간만 빼고 다시 계산하고, 완화를 적용했다면 법에 정한 사유와 유형별 상한(120·140·200%)을 확인합니다. 고친 뒤 같은 표를 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. If an ordinance limit is blank, fill it from the land use plan and the ordinance. If coverage is over, re-measure the footprint on the outer wall centre line. Recompute the FAR deducting only basement, parking, refuge floor and roof refuge, and if relief was applied, check the statutory ground and the cap for that ground (120, 140 or 200%). After fixing, put the same table back in and record how the score and the findings moved.",
 "확인 목록": "Checklist",
 "05 — 보고서": "05 — Report",
 "숫자에 조건을 붙여": "Numbers with their conditions",
 "몇 필지 가운데 몇 필지인지, 어떤 법정 상한과 기준일로 셈했는지를 함께 적습니다. 이 보고서는 인허가 가능 여부를 새로 판정하지 않고, 허가권자에게 가기 전에 다시 볼 자리를 정리할 뿐입니다.": "It says how many out of how many, and which statutory limits and reference date the figures used. The report does not decide whether a permit will issue; it lists what to look at again before going to the permitting authority.",
 "문장 복사": "Copy text",
 "Markdown 저장": "Save Markdown",
 "TXT 저장": "Save TXT",
 "JSON 저장": "Save JSON",
 "CSV 저장": "Save CSV",
 "인쇄 · PDF": "Print · PDF",
 "06 — 기준": "06 — Rules",
 "무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it does not",
 "건폐율·용적률의 상한은 용도지역과 조례가 정한다": "The zone and the ordinance set the ceiling",
 "국토계획법 제77조·제78조와 같은 법 시행령 제84조·제85조는 21개 용도지역마다 건폐율 상한과 용적률 범위를 정하고, 실제 적용 비율은 시·군 도시·군계획조례가 그 범위 안에서 정하도록 합니다. 예를 들어 제2종일반주거지역은 건폐율 60% 이하, 용적률 100~250%이고, 계획관리지역은 건폐율 40% 이하, 용적률 50~100%입니다. 그래서 이 도구는 조례 값을 입력받고, 그 값이 법정 범위를 벗어나면 따로 짚습니다.": "Articles 77 and 78 of the National Land Planning Act and articles 84 and 85 of its Enforcement Decree set a coverage ceiling and an FAR range for each of the 21 use zones, and leave the applied ratio to the city or county urban planning ordinance within that range. Class 2 general residential, for example, allows coverage up to 60% and an FAR of 100–250%; planning management allows 40% and 50–100%. So this tool takes the ordinance figure as input and flags it separately when it falls outside the statutory range.",
 "용적률에서 빼는 면적은 네 가지뿐이다": "Only four areas come out of the floor area",
 "건축법 시행령 제119조제1항제4호는 용적률을 산정할 때 지하층의 면적, 지상층의 주차용(부속용도) 면적, 초고층·준초고층 건축물의 피난안전구역 면적, 경사지붕 아래 대피공간의 면적을 연면적에서 제외합니다. 발코니 확장이나 설비 공간처럼 다른 이유로 뺀 면적은 제외 사유로 인정되지 않습니다. 이 도구는 제외면적에 사유가 있는지, 그 사유가 네 가지 가운데 하나인지 봅니다.": "Article 119(1)(4) of the Building Act Enforcement Decree excludes four areas when the FAR is computed: basement floor area, above-ground parking (as an accessory use), refuge floors in high-rise and quasi-high-rise buildings, and the refuge space under a sloped roof. Area deducted for any other reason — an expanded balcony or a plant space — is not an allowed deduction. This tool checks that a deduction has a stated ground and that the ground is one of the four.",
 "완화는 사유가 있을 때만, 상한 안에서": "Relief only on a ground, only within the cap",
 "시행령은 공공임대주택 120%, 방재지구 140%, 공원·광장에 접한 상업지역 건축물 등 120%, 공공시설부지 제공 200%처럼 유형별 완화 상한을 둡니다. 사유 없이 완화율만 올려 적으면 그 계산은 근거가 없고, 유형별 상한을 넘겨도 마찬가지입니다. 이 도구는 완화 사유와 완화율을 함께 보고, 둘 중 하나만 있거나 상한을 넘으면 행 번호로 짚습니다. 지구단위계획·건축협정·경관심의는 세지 않습니다.": "The Enforcement Decree sets a cap for each kind of relief — public rental housing 120%, a disaster prevention district 140%, a commercial building fronting a park or plaza 120%, a site provided for public facilities 200%. A rate raised with no ground has no basis in the calculation, and neither has one above its cap. This tool reads the ground and the rate together and flags a row where only one is present or the cap is exceeded. District unit plans, building agreements and design review are not counted.",
 "낮은 점수는 “이 표의 계산으로는 상한을 확인할 수 없다”는 뜻입니다. 인허가 가능 여부, 조례의 세부 조문, 지구단위계획·건축협정·경관심의를 새로 판정하는 것이 아니며, 건축사와 허가권자의 판단이 우선합니다. 토지이용계획 확인서와 조례 원문이 이 표보다 앞섭니다. 이 페이지는 감사나 평가가 아닙니다.": "A low score means the table's arithmetic cannot confirm the limits. It does not decide whether a permit will issue, nor the detail of the ordinance or of district unit plans, building agreements and design review; the architect and the permitting authority come first. The land use plan and the ordinance text stand ahead of this table. This page is not an audit or an evaluation.",
 "대지면적·건축면적·연면적과 용도지역별 법정 상한, 조례 건폐율·용적률을 여덟 신호와 견주어, 상한을 넘은 필지와 근거가 빠진 필지를 행 번호로 짚는 정적 페이지입니다. 표를 저장하거나 어디로 보내지 않습니다.": "A static page that sets site area, footprint and floor area, the statutory ceiling for each zone and the ordinance coverage and FAR against eight signals, and points by row number to a parcel over a limit or missing its basis. It neither stores nor sends the table.",
 "바닥글 링크": "Footer links",
 "GitHub 저장소": "GitHub repository",
 "사용 안내": "How to use",
 "MIT 라이선스": "MIT licence",
 "만든 사람": "About the author",
 "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
 "버전": "Version",
 "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Siteplan — how much a lot will carry";
  var META_EN = {"og:locale": "en_US", "og:title": "How much a lot will carry", "og:description": "Coverage, floor area ratio, statutory limits, relief and buildable storeys — a site table judged by eight signals.", "twitter:title": "Siteplan — how much a lot will carry", "twitter:description": "Coverage, FAR, ordinance limits, relief and buildable storeys, checked from one site table.", "og:image:alt": "Siteplan screen — eight signals on one lot's coverage and floor area ratio"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
