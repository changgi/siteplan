/*!
 * app.js — Siteplan 화면. 셈은 siteplan.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, fmtArea, RELIEF_TYPES } from "./siteplan.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const pi = (n) => pl(n, "parcel", "parcels");
const pn = (n) => pl(n, "finding", "findings");
const area = (v) => (v === null || v === undefined || !Number.isFinite(v) ? "—" : `${NF.format(Math.round(v * 10) / 10)}㎡`);
const pct = (v) => (v === null || v === undefined || !Number.isFinite(v) ? "—" : `${(Math.round(v * 10) / 10).toFixed(1)}%`);

let state = null;
let filter = "all";
let codeFilter = "all";

const ZONE = {
  ko: {
    "제1종전용주거지역": "제1종전용주거", "제2종전용주거지역": "제2종전용주거", "제1종일반주거지역": "제1종일반주거",
    "제2종일반주거지역": "제2종일반주거", "제3종일반주거지역": "제3종일반주거", "준주거지역": "준주거",
    "중심상업지역": "중심상업", "일반상업지역": "일반상업", "근린상업지역": "근린상업", "유통상업지역": "유통상업",
    "전용공업지역": "전용공업", "일반공업지역": "일반공업", "준공업지역": "준공업", "보전녹지지역": "보전녹지",
    "생산녹지지역": "생산녹지", "자연녹지지역": "자연녹지", "보전관리지역": "보전관리", "생산관리지역": "생산관리",
    "계획관리지역": "계획관리", "농림지역": "농림", "자연환경보전지역": "자연환경보전",
  },
  en: {
    "제1종전용주거지역": "Class 1 exclusive res.", "제2종전용주거지역": "Class 2 exclusive res.", "제1종일반주거지역": "Class 1 general res.",
    "제2종일반주거지역": "Class 2 general res.", "제3종일반주거지역": "Class 3 general res.", "준주거지역": "Quasi-residential",
    "중심상업지역": "Central commercial", "일반상업지역": "General commercial", "근린상업지역": "Neighborhood commercial",
    "유통상업지역": "Distribution commercial", "전용공업지역": "Exclusive industrial", "일반공업지역": "General industrial",
    "준공업지역": "Quasi-industrial", "보전녹지지역": "Preservation green", "생산녹지지역": "Productive green",
    "자연녹지지역": "Natural green", "보전관리지역": "Preservation management", "생산관리지역": "Production management",
    "계획관리지역": "Planning management", "농림지역": "Agricultural and forest", "자연환경보전지역": "Natural environment",
  },
};
const zoneLabel = (k) => (k ? (ZONE[EN ? "en" : "ko"][k] || k) : "—");
const reliefLabel = (k) => {
  const r = RELIEF_TYPES.find((x) => x.key === k);
  return r ? (EN ? r.en : r.ko) : k || "—";
};

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `대지 ${NF.format(s.stats.rows)}필지 · 대지면적 ${area(s.stats.totalSite)} · 건축면적 ${area(s.stats.totalBuilding)} · 초과 ${NF.format(s.stats.overRows)}필지 · 기준일 ${s.ruleDate}`,
    empty: "대지·건축물 표를 기다리는 중입니다.",
    noDoc: "판정할 대지·건축물 표가 없습니다.",
    badHeader: "머리글에서 관리번호(또는 소재지) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "표에 읽을 행이 없습니다.",
    scoreNote: (v) => `기준 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 허가권자 확인과 조례·지구단위계획 대조입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `관리번호가 없는 행 ${NF.format(d.n)}건`, text: () => `번호가 없으면 같은 필지를 두 번 세거나 빠뜨리기 쉽습니다.` },
      address_missing: { title: (d) => `소재지가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 소재지가 없으면 어느 필지의 계산인지 확인할 수 없습니다.` },
      zone_unknown: { title: (d) => `용도지역을 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”는 현행 21개 용도지역이 아닙니다. 토지이용계획 확인서의 표기를 그대로 옮기세요.` },
      site_missing: { title: (d) => `대지면적이 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 대지면적이 없으면 건폐율·용적률을 셀 수 없습니다.` },
      site_zero: { title: (d) => `대지면적이 0 이하인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)}로 적혀 있습니다.` },
      cover_limit_missing: { title: (d) => `조례 건폐율이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `법정 상한은 조례가 정하는 비율의 범위입니다. 시·군 도시·군계획조례 값을 적어 주세요.` },
      far_limit_missing: { title: (d) => `조례 용적률이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `법정 범위 안에서 조례가 정한 용적률을 적어 주세요.` },
      no_duplicate: { title: (d) => `같은 관리번호가 두 번 적힌 행 ${NF.format(d.n)}건`, text: (d) => `“${d.value || "—"}” — 한 필지에 한 번호입니다.` },
      building_missing: { title: (d) => `건축면적이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `건축면적은 외벽 중심선으로 둘러싸인 부분의 수평투영면적입니다(건축법 시행령 제119조).` },
      building_zero: { title: (d) => `건축면적이 0 이하인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)}로 적혀 있습니다.` },
      building_over_site: { title: (d) => `건축면적이 대지면적보다 큰 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 건축 ${area(d.value)} · 대지 ${area(d.site)}. 두 면적의 단위와 산정 범위를 확인하세요.` },
      cover_over: { title: (d) => `건폐율이 상한을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}인데 상한은 ${pct(d.limit)}입니다. 건축면적을 줄이거나 완화 근거를 확인하세요.` },
      gross_missing: { title: (d) => `지상층 연면적이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `용적률은 지상층 연면적을 대지면적으로 나눈 비율입니다.` },
      gross_zero: { title: (d) => `지상층 연면적이 0 이하인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)}로 적혀 있습니다.` },
      gross_lt_building: { title: (d) => `연면적이 건축면적보다 작은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 연면적 ${area(d.value)} · 건축면적 ${area(d.building)}. 한 층 건물이 아니면 연면적이 더 커야 합니다.` },
      excluded_negative: { title: (d) => `제외면적이 음수인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)}.` },
      excluded_over_gross: { title: (d) => `제외면적이 연면적보다 큰 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 제외 ${area(d.value)} · 연면적 ${area(d.gross)}. 제외는 연면적 안에서만 뺄 수 있습니다.` },
      excluded_no_reason: { title: (d) => `제외면적에 사유가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)}를 뺐는데 지하층·주차·피난안전구역·대피공간 가운데 무엇인지 적혀 있지 않습니다.` },
      excluded_unknown_reason: { title: (d) => `제외 사유를 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”. 건축법 시행령 제119조제1항제4호의 네 가지(지하층·지상 주차·피난안전구역·경사지붕 대피공간)만 뺄 수 있습니다.` },
      far_over: { title: (d) => `용적률이 상한을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}인데 상한은 ${pct(d.limit)}입니다.` },
      cover_limit_zero: { title: (d) => `조례 건폐율이 0인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}. 조례 값을 다시 확인하세요.` },
      far_limit_zero: { title: (d) => `조례 용적률이 0인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}. 조례 값을 다시 확인하세요.` },
      cover_law_over: { title: (d) => `조례 건폐율이 법정 상한을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조례 ${pct(d.value)} · 법정 상한 ${pct(d.law)}. 조례 조문과 개정 연도를 확인하세요.` },
      far_law_over: { title: (d) => `조례 용적률이 법정 최대를 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조례 ${pct(d.value)} · 법정 최대 ${pct(d.law)}.` },
      far_law_under: { title: (d) => `조례 용적률이 법정 최소보다 낮은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조례 ${pct(d.value)} · 법정 최소 ${pct(d.law)}.` },
      envelope_broken: { title: (d) => `용적률 상한으로 지을 수 있는 연면적이 건축면적보다 작은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 최대 연면적 ${area(d.value)} · 최대 건축면적 ${area(d.building)}. 두 상한이 서로 맞지 않습니다.` },
      floors_missing: { title: (d) => `층수가 비어 있는 행 ${NF.format(d.n)}건`, text: () => `층수가 있어야 가능 층수와 한 층 면적을 견줄 수 있습니다.` },
      floors_zero: { title: (d) => `층수가 0 이하인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}층으로 적혀 있습니다.` },
      floors_over: { title: (d) => `층수가 지을 수 있는 층수를 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}층인데 두 상한으로는 ${NF.format(d.max)}층까지입니다.` },
      floor_too_wide: { title: (d) => `한 층 평균 면적이 최대 건축면적을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 한 층 ${area(d.value)} · 최대 건축면적 ${area(d.building)}.` },
      relief_no_ground: { title: (d) => `완화 사유 없이 상한을 올린 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 완화율 ${pct(d.value)}인데 사유가 없습니다. 완화는 법에 정한 사유가 있을 때만 됩니다.` },
      relief_missing_rate: { title: (d) => `완화 사유만 있고 완화율이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”. 적용할 완화율을 조례에서 확인해 적으세요.` },
      relief_unknown: { title: (d) => `완화 사유를 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”. 공공임대·방재지구·공공시설부지 등 법에 정한 사유인지 확인하세요.` },
      relief_rate_low: { title: (d) => `완화율이 100%보다 낮은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}. 완화는 상한을 올리는 것이므로 100% 이상이어야 합니다.` },
      relief_over_cap: { title: (d) => `완화율이 유형별 상한을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)} · ${reliefLabel(d.type)} 상한 ${pct(d.cap)}.` },
      basis_missing: { title: (d) => `근거가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 토지이용계획 확인서와 조례 조문을 적어 두어야 나중에 같은 계산을 다시 할 수 있습니다.` },
      basis_no_zoning: { title: (d) => `근거에 토지이용계획 확인이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 용도지역은 토지이용계획 확인서로 확인합니다.` },
      basis_no_ordinance: { title: (d) => `근거에 조례 조문이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 실제 상한은 시·군 도시·군계획조례가 정합니다. 조문 번호를 적으세요.` },
      permit_missing: { title: (d) => `허가일·신고일이 없는 행 ${NF.format(d.n)}건`, text: () => `언제 기준으로 계산했는지 남겨야 조례 개정 전후를 가릴 수 있습니다.` },
      clerk_missing: { title: (d) => `담당자가 비어 있는 행 ${NF.format(d.n)}건`, text: () => `담당자가 없으면 계산의 출처를 물을 사람이 없습니다.` },
      existing_partial: { title: (d) => `기존 건축면적과 기존 연면적 가운데 하나만 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 증축 전후를 견주려면 두 면적이 모두 필요합니다.` },
      existing_over_building: { title: (d) => `기존 건축면적이 최종 건축면적보다 큰 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기존 ${area(d.value)} · 최종 ${area(d.total)}.` },
      existing_over_gross: { title: (d) => `기존 연면적이 최종 연면적보다 큰 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기존 ${area(d.value)} · 최종 ${area(d.total)}.` },
      change_not_increase: { title: (d) => `증축인데 면적이 늘지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기존 면적이 최종 면적과 같거나 큽니다. 신축인지 증축인지 확인하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 허가권자 확인과 조례·지구단위계획 대조입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      site: "소재지·용도지역·대지면적·조례 상한을 행마다 채웁니다. 용도지역은 토지이용계획 확인서의 표기를 그대로 옮기세요.",
      cover: "건축면적을 외벽 중심선 기준으로 다시 재고, 대지면적과 나눈 값이 조례 건폐율 안에 있는지 봅니다.",
      floor: "지상층 연면적에서 지하층·주차·피난안전구역·대피공간만 빼고 용적률을 다시 계산합니다.",
      limit: "조례 건폐율·용적률이 법정 상한 안에 있는지, 조문 번호와 개정 연도를 함께 확인합니다.",
      buildable: "최대 건축면적·최대 연면적·가능 층수를 다시 계산해 설계 층수와 견줍니다.",
      relief: "완화를 적용했다면 법에 정한 사유인지, 유형별 상한(120·140·200%)을 넘지 않는지 확인합니다.",
      record: "토지이용계획 확인서, 조례 조문, 허가일, 담당자를 적어 계산의 출처를 남깁니다.",
      change: "증축이면 기존 건축면적과 연면적을 함께 적고, 최종 면적이 그보다 큰지 확인합니다.",
    },
    report: (r) => [
      `대지 ${NF.format(r.stats.rows)}필지(대지면적 합계 ${area(r.stats.totalSite)}, 건축면적 합계 ${area(r.stats.totalBuilding)})를 대지 기준, 건폐율, 용적률, 법정 상한, 지을 수 있는 규모, 완화·특례, 근거·기록, 변경·증축의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `건폐율은 평균 ${pct(r.stats.avgCover)}(최대 ${pct(r.stats.maxCover)}), 용적률은 평균 ${pct(r.stats.avgFar)}(최대 ${pct(r.stats.maxFar)})이고, 상한을 넘은 필지는 ${NF.format(r.stats.overRows)}필지입니다. 조례 상한으로 계산한 연면적 여유는 모두 ${area(r.stats.headroom)}입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 필지 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 필지는 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `용도지역은 ${NF.format(r.stats.zoneCount)}종(${r.stats.zones.map((z) => zoneLabel(z)).join(", ") || "—"})입니다. 법정 상한은 국토계획법 시행령 제84조·제85조를, 면적 산정은 건축법 시행령 제119조를 따랐습니다.`,
      `이 도구는 대지면적·건축면적·연면적과 조례 상한만 셉니다. 실제 인허가 가능 여부, 지구단위계획·건축협정·경관심의, 조례의 세부 조문은 판정하지 않으며 건축사와 허가권자의 판단이 우선합니다. 이 페이지는 감사나 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}필지`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}필지가 여덟 단계를 모두 채움`,
    dueNote: (n) => `${NF.format(n)}필지 · 오늘 2026-12-10`,
    dueLegend: "건폐율·용적률은 계산값 / 조례 상한입니다. 붉은 칸은 상한을 넘었거나, 층수·완화·제외면적에 문제가 있는 행입니다.",
    dueEmpty: "필지를 읽지 못했습니다.",
    identNote: (n) => `${NF.format(n)}필지`,
    identHint: (n) => (n ? `${NF.format(n)}필지를 보여 줍니다. “건폐율”은 건축면적이 상한을 넘은 행, “용적률”은 연면적이 상한을 넘었거나 제외면적이 어긋난 행, “상한”은 조례 값이 법정 범위를 벗어난 행, “완화”는 사유·배율이 맞지 않는 행, “변경”은 기존 면적과 최종 면적이 어긋난 행입니다.` : "—"),
    band: {
      ready: "상한 안에서 계산이 맞는 표 — 남은 것은 허가권자 확인과 조례 대조",
      partial: "계산은 있지만 상한·완화·근거가 얇은 표",
      poor: "아직 규모 검산이 아닌 목록 — 대지면적·용도지역·상한부터 세우세요",
      blocked: "상한을 넘었거나 용도지역·면적이 비어 있는 필지가 있습니다 — 그 필지부터 보세요",
    },
    verdict: { site: "대지 미비", cover: "건폐율", floor: "용적률", limit: "법정 상한", buildable: "규모", relief: "완화", record: "근거", change: "변경", clear: "적합" },
    countCell: (n) => NF.format(n),
    areaCell: (v) => area(v),
    coverCell: (v, limit) => `${pct(v)} / ${pct(limit)}`,
    floorsCell: (v, max) => `${v === null ? "—" : NF.format(v)} / ${max === null ? "—" : NF.format(max)}`,
    reliefCell: (v) => (v === null ? "—" : pct(v)),
  },
  en: {
    ready: (s) => `${pi(s.stats.rows)} · site ${area(s.stats.totalSite)} · footprint ${area(s.stats.totalBuilding)} · ${NF.format(s.stats.overRows)} over limit · reference ${s.ruleDate}`,
    empty: "Waiting for a site and building table.",
    noDoc: "No site table to judge.",
    badHeader: "No reference (or address) column in the header. Put column names on the first line.",
    emptyTable: "The table has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is the permitting authority's check and the ordinance comparison.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${NF.format(d.n)} rows without a reference`, text: () => `Without a reference a parcel is easily counted twice or missed.` },
      address_missing: { title: (d) => `${NF.format(d.n)} rows without an address`, text: (d) => `“${d.sample || "—"}” — without an address the calculation cannot be tied to a parcel.` },
      zone_unknown: { title: (d) => `${NF.format(d.n)} rows with an unreadable zone`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}” is not one of the 21 current use zones. Copy the wording from the land use plan.` },
      site_missing: { title: (d) => `${NF.format(d.n)} rows without a site area`, text: (d) => `“${d.sample || "—"}” — without a site area neither ratio can be computed.` },
      site_zero: { title: (d) => `${NF.format(d.n)} rows with a site area of zero`, text: (d) => `“${d.sample || "—"}” — recorded as ${area(d.value)}.` },
      cover_limit_missing: { title: (d) => `${NF.format(d.n)} rows without an ordinance coverage limit`, text: () => `The statutory figure is a range; the ordinance sets the applied ratio. Add the city or county value.` },
      far_limit_missing: { title: (d) => `${NF.format(d.n)} rows without an ordinance FAR`, text: () => `Add the FAR the ordinance sets within the statutory range.` },
      no_duplicate: { title: (d) => `${NF.format(d.n)} rows sharing one reference`, text: (d) => `“${d.value || "—"}” — one parcel, one reference.` },
      building_missing: { title: (d) => `${NF.format(d.n)} rows without a building area`, text: () => `Building area is the horizontal projection enclosed by the outer wall centre line (Building Act Enforcement Decree art. 119).` },
      building_zero: { title: (d) => `${NF.format(d.n)} rows with a building area of zero`, text: (d) => `“${d.sample || "—"}” — recorded as ${area(d.value)}.` },
      building_over_site: { title: (d) => `${NF.format(d.n)} rows with a footprint larger than the site`, text: (d) => `“${d.sample || "—"}” — building ${area(d.value)} · site ${area(d.site)}. Check the units and what each figure includes.` },
      cover_over: { title: (d) => `${NF.format(d.n)} rows over the coverage limit`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)} against a limit of ${pct(d.limit)}.` },
      gross_missing: { title: (d) => `${NF.format(d.n)} rows without a floor area`, text: () => `FAR is the above-ground floor area divided by the site area.` },
      gross_zero: { title: (d) => `${NF.format(d.n)} rows with a floor area of zero`, text: (d) => `“${d.sample || "—"}” — recorded as ${area(d.value)}.` },
      gross_lt_building: { title: (d) => `${NF.format(d.n)} rows whose floor area is below the footprint`, text: (d) => `“${d.sample || "—"}” — floor area ${area(d.value)} · footprint ${area(d.building)}. A building over one storey should have more.` },
      excluded_negative: { title: (d) => `${NF.format(d.n)} rows with a negative excluded area`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)}.` },
      excluded_over_gross: { title: (d) => `${NF.format(d.n)} rows excluding more than the floor area`, text: (d) => `“${d.sample || "—"}” — excluded ${area(d.value)} · floor area ${area(d.gross)}. You can only deduct within it.` },
      excluded_no_reason: { title: (d) => `${NF.format(d.n)} rows with no exclusion ground`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)} deducted without saying whether it is basement, parking, a refuge floor or a roof refuge.` },
      excluded_unknown_reason: { title: (d) => `${NF.format(d.n)} rows with an unrecognised exclusion`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”. Only the four grounds in art. 119(1)(4) may be deducted.` },
      far_over: { title: (d) => `${NF.format(d.n)} rows over the FAR limit`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)} against a limit of ${pct(d.limit)}.` },
      cover_limit_zero: { title: (d) => `${NF.format(d.n)} rows with a coverage limit of zero`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}. Check the ordinance.` },
      far_limit_zero: { title: (d) => `${NF.format(d.n)} rows with an FAR limit of zero`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}. Check the ordinance.` },
      cover_law_over: { title: (d) => `${NF.format(d.n)} rows whose ordinance coverage exceeds the statute`, text: (d) => `“${d.sample || "—"}” — ordinance ${pct(d.value)} · statutory ${pct(d.law)}. Check the article and its amendment year.` },
      far_law_over: { title: (d) => `${NF.format(d.n)} rows whose ordinance FAR exceeds the statute`, text: (d) => `“${d.sample || "—"}” — ordinance ${pct(d.value)} · statutory maximum ${pct(d.law)}.` },
      far_law_under: { title: (d) => `${NF.format(d.n)} rows whose ordinance FAR is below the statutory floor`, text: (d) => `“${d.sample || "—"}” — ordinance ${pct(d.value)} · statutory minimum ${pct(d.law)}.` },
      envelope_broken: { title: (d) => `${NF.format(d.n)} rows where the FAR allows less floor area than one footprint`, text: (d) => `“${d.sample || "—"}” — max floor ${area(d.value)} · max footprint ${area(d.building)}. The two limits do not fit.` },
      floors_missing: { title: (d) => `${NF.format(d.n)} rows without a storey count`, text: () => `The storey count is what the buildable envelope is compared against.` },
      floors_zero: { title: (d) => `${NF.format(d.n)} rows with zero storeys`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)} storeys.` },
      floors_over: { title: (d) => `${NF.format(d.n)} rows above the buildable storeys`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)} storeys against ${NF.format(d.max)} allowed by the two limits.` },
      floor_too_wide: { title: (d) => `${NF.format(d.n)} rows whose average storey exceeds the footprint`, text: (d) => `“${d.sample || "—"}” — ${area(d.value)} per storey · max footprint ${area(d.building)}.` },
      relief_no_ground: { title: (d) => `${NF.format(d.n)} rows raised without a relief ground`, text: (d) => `“${d.sample || "—"}” — relief ${pct(d.value)} with no ground. Relief is allowed only on statutory grounds.` },
      relief_missing_rate: { title: (d) => `${NF.format(d.n)} rows with a ground but no rate`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”. Add the rate the ordinance applies.` },
      relief_unknown: { title: (d) => `${NF.format(d.n)} rows with an unrecognised relief ground`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”. Check whether it is a statutory ground such as public rental or a disaster district.` },
      relief_rate_low: { title: (d) => `${NF.format(d.n)} rows with a relief rate below 100%`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)}. Relief raises the limit, so it must be at least 100%.` },
      relief_over_cap: { title: (d) => `${NF.format(d.n)} rows above the relief cap`, text: (d) => `“${d.sample || "—"}” — ${pct(d.value)} · ${reliefLabel(d.type)} cap ${pct(d.cap)}.` },
      basis_missing: { title: (d) => `${NF.format(d.n)} rows without a basis`, text: (d) => `“${d.sample || "—"}” — record the land use plan and the ordinance article so the calculation can be repeated.` },
      basis_no_zoning: { title: (d) => `${NF.format(d.n)} rows whose basis lacks the land use plan`, text: (d) => `“${d.sample || "—"}” — the zone is confirmed from the land use plan.` },
      basis_no_ordinance: { title: (d) => `${NF.format(d.n)} rows whose basis lacks the ordinance`, text: (d) => `“${d.sample || "—"}” — the applied limits come from the city or county ordinance. Add the article.` },
      permit_missing: { title: (d) => `${NF.format(d.n)} rows without a permit date`, text: () => `A date fixes which version of the ordinance applies.` },
      clerk_missing: { title: (d) => `${NF.format(d.n)} rows without an officer`, text: () => `Without an officer there is no one to ask about the calculation.` },
      existing_partial: { title: (d) => `${NF.format(d.n)} rows with only one existing figure`, text: (d) => `“${d.sample || "—"}” — both existing areas are needed to compare before and after.` },
      existing_over_building: { title: (d) => `${NF.format(d.n)} rows whose existing footprint exceeds the final`, text: (d) => `“${d.sample || "—"}” — existing ${area(d.value)} · final ${area(d.total)}.` },
      existing_over_gross: { title: (d) => `${NF.format(d.n)} rows whose existing floor area exceeds the final`, text: (d) => `“${d.sample || "—"}” — existing ${area(d.value)} · final ${area(d.total)}.` },
      change_not_increase: { title: (d) => `${NF.format(d.n)} rows marked as an extension with no increase`, text: (d) => `“${d.sample || "—"}” — the existing area is equal to or larger than the final.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points were lost. What remains is the permitting authority's check and the ordinance comparison.",
    fixNote: (n) => `${pn(n)} to check`,
    next: {
      site: "Fill address, zone, site area and the ordinance limits on every row. Copy the zone wording from the land use plan.",
      cover: "Re-measure the footprint on the outer wall centre line and compare it with the ordinance coverage.",
      floor: "Deduct only basement, parking, refuge floor and roof refuge from the floor area, then recompute the FAR.",
      limit: "Check the ordinance coverage and FAR against the statutory range, with the article and amendment year.",
      buildable: "Recompute the maximum footprint, maximum floor area and buildable storeys, then compare with the design.",
      relief: "If relief was applied, confirm a statutory ground and the cap (120, 140 or 200%).",
      record: "Record the land use plan, the ordinance article, the permit date and the officer.",
      change: "For an extension, record the existing areas and confirm the final is larger.",
    },
    report: (r) => [
      `${pi(r.stats.rows)} (site area ${area(r.stats.totalSite)}, footprint ${area(r.stats.totalBuilding)}) were set against eight signals — site basis, coverage, floor area ratio, statutory limit, buildable envelope, relief, evidence, and change (reference ${r.ruleDate}).`,
      `Coverage averages ${pct(r.stats.avgCover)} (max ${pct(r.stats.maxCover)}) and FAR averages ${pct(r.stats.avgFar)} (max ${pct(r.stats.maxFar)}); ${NF.format(r.stats.overRows)} parcels exceed a limit. Headroom under the ordinance limits totals ${area(r.stats.headroom)}.`,
      `There are ${pn(r.stats.findings)} (high ${NF.format(r.stats.highCount)}, medium ${NF.format(r.stats.medCount)}, low ${NF.format(r.stats.lowCount)}); the average parcel scores ${d1(r.stats.avgRow)} and the weakest is ${r.stats.worst ? `row ${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The table scores ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `Zones covered: ${NF.format(r.stats.zoneCount)}${r.stats.zones.length ? ` (${r.stats.zones.map((z) => zoneLabel(z)).join(", ")})` : ""}. Statutory limits follow the National Land Planning Act Enforcement Decree arts. 84–85; areas follow the Building Act Enforcement Decree art. 119.`,
      `This tool counts only site area, footprint, floor area and the ordinance limits. It does not decide whether a permit will issue, nor the effect of district unit plans, building agreements or design review; the architect and the permitting authority come first. This page is not an audit or an evaluation.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "This file is over 2MB. Paste only the part you need.",
    fileOk: (n) => `${NF.format(n)} rows read.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} parcels`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} with all eight stages`,
    dueNote: (n) => `${NF.format(n)} parcels · today 2026-12-10`,
    dueLegend: "Coverage and FAR are shown as computed / ordinance limit. Red cells exceed a limit or show a problem with storeys, relief or an exclusion.",
    dueEmpty: "No parcels were read.",
    identNote: (n) => `${NF.format(n)} parcels`,
    identHint: (n) => (n ? `Showing ${NF.format(n)} parcels. “Coverage” is a footprint over the limit, “FAR” a floor area over the limit or a broken exclusion, “Limit” an ordinance value outside the statute, “Relief” a missing ground or rate, “Change” an existing area that does not fit.` : "—"),
    band: {
      ready: "The arithmetic fits inside the limits — what remains is the authority's check and the ordinance",
      partial: "The figures are there but limits, relief or evidence are thin",
      poor: "Not yet a buildability check — start with site area, zone and limits",
      blocked: "Some parcels exceed a limit or lack a zone or area — start with those",
    },
    verdict: { site: "Site", cover: "Coverage", floor: "FAR", limit: "Limit", buildable: "Envelope", relief: "Relief", record: "Evidence", change: "Change", clear: "Fits" },
    countCell: (n) => NF.format(n),
    areaCell: (v) => area(v),
    coverCell: (v, limit) => `${pct(v)} / ${pct(limit)}`,
    floorsCell: (v, max) => `${v === null ? "—" : NF.format(v)} / ${max === null ? "—" : NF.format(max)}`,
    reliefCell: (v) => (v === null ? "—" : pct(v)),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-site", "#k-building", "#k-over", "#k-headroom"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#stage-grid", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#due-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#due-note").textContent = "—";
  $("#due-legend").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderDue(r);
  renderStages(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rows) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} — ${row.score}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-site").textContent = area(r.stats.totalSite);
  $("#k-building").textContent = area(r.stats.totalBuilding);
  $("#k-over").textContent = t.countCell(r.stats.overRows);
  $("#k-headroom").textContent = area(r.stats.headroom);
}

function renderDue(r) {
  const tb = $("#due-table tbody");
  tb.innerHTML = "";
  $("#due-note").textContent = r.rows.length ? t.dueNote(r.rows.length) : t.dueEmpty;
  $("#due-legend").textContent = t.dueLegend;
  for (const row of r.rows) {
    const tr = document.createElement("tr");
    const off = row.flags.cover || row.flags.floor || row.flags.buildable || row.flags.relief;
    if (off) tr.dataset.k = "over";
    const cells = [
      [clip(row.title, 22), ""],
      [zoneLabel(row.zone), row.flags.site || row.flags.limit ? "over" : ""],
      [t.coverCell(row.coverPct, row.cells.coverLimit), row.flags.cover ? "over" : ""],
      [t.coverCell(row.farPct, row.cells.farLimit), row.flags.floor ? "over" : ""],
      [t.floorsCell(row.floors, row.maxFloors), row.flags.buildable ? "over" : ""],
      [t.reliefCell(row.reliefRate), row.flags.relief ? "over" : ""],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls === "over") td.dataset.k = "over";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function verdictOf(row) {
  for (const a of AXES) if (row.flags[a.key]) return a.key;
  return "clear";
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Parcel" : "필지";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const filled = AXES.filter((a) => !row.flags[a.key]).length;
    if (filled === 8) full++;
    const verdict = verdictOf(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === 8 ? "ok" : "short";
    el.title = `${row.title} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.title, 18);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const bad = row.flags[stage.key];
      cell.dataset.k = bad ? "late" : "stage";
      cell.dataset.on = bad ? "0" : "1";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : row.flags[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = EN ? "No parcel matches this filter." : "조건에 맞는 필지가 없습니다.";
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = verdictOf(row);
    const cells = [
      [clip(row.title, 24), ""],
      [zoneLabel(row.zone), row.flags.site || row.flags.limit ? "bad" : ""],
      [t.areaCell(row.cells.siteArea), row.flags.site ? "bad" : ""],
      [t.coverCell(row.coverPct, row.cells.coverLimit), row.flags.cover ? "bad" : ""],
      [t.coverCell(row.farPct, row.cells.farLimit), row.flags.floor ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function findingsJson(r) {
  return JSON.stringify({
    tool: "siteplan",
    version: r.version,
    ruleDate: r.ruleDate,
    score: r.score,
    grade: r.grade,
    band: r.band,
    stats: r.stats,
    axes: r.axes,
    findings: r.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows, ...findingText(f) })),
  }, null, 2);
}

function findingsMd(r) {
  const lines = [
    "# Siteplan — 대지·건축물 규모 검산",
    "",
    `- 기준일: ${r.ruleDate}`,
    `- 판정: ${r.score.toFixed(1)} / 100 (${r.grade})`,
    `- 필지: ${r.stats.rows}건 · 대지면적 ${area(r.stats.totalSite)} · 건축면적 ${area(r.stats.totalBuilding)} · 상한 초과 ${r.stats.overRows}필지`,
    "",
    "## 여덟 신호",
    ...AXES.map((s) => `- ${s.ko}: ${r.axes[s.key]} / ${s.max}`),
    "",
    "## 발견한 것",
    ...r.findings.map((f) => {
      const { title, text } = findingText(f);
      return `- **${t.sev[f.severity]}** ${title} — ${text}`;
    }),
    "",
    "> 대지면적·건축면적·연면적과 조례 상한만 셉니다. 건축사와 허가권자의 판단이 우선입니다.",
    "",
  ];
  return lines.join("\n");
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    $("#input-status").textContent = t.empty;
    renderEmpty();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { $("#input-status").textContent = t.fileBig; return; }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      run();
      $("#input-status").textContent = t.fileOk(state && state.ok ? state.stats.rows : 0);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  for (const b of $$(".seg")) {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      for (const x of $$(".seg")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state && state.ok) renderFindings(state);
    });
  }
  for (const b of $$(".seg2")) {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      for (const x of $$(".seg2")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state && state.ok) renderIdentTable(state);
    });
  }

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("siteplan-report.txt", t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("siteplan-report.json", findingsJson(state) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("siteplan-report.md", findingsMd(state), "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("siteplan-rows.csv", "\ufeff" + toCsv(state), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
