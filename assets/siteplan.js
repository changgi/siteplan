/*!
 * siteplan.js — 대지 한 장에 지을 수 있는 크기의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거
 *  · 「국토의 계획 및 이용에 관한 법률」 제77조(건폐율)·제78조(용적률)
 *    및 같은 법 시행령 제84조(용도지역 안에서의 건폐율)·제85조(용도지역 안에서의 용적률)
 *    - 21개 용도지역별 법정 상한(건폐율)과 법정 범위(용적률)를 싣고, 실제 적용 비율은
 *      시·군 도시·군계획조례가 그 범위 안에서 정한다는 점을 전제로 조례 값을 입력받는다.
 *    - 시행령 제84조제4항(취락지구·개발진흥지구·자연공원 등), 제6항(방화지구·방재지구 등 완화),
 *      제85조제3항(공공임대주택 120%, 기숙사, 직장어린이집, 감염병관리시설 120%),
 *      제5항(방재지구 140%), 제7항(상업지역 120%), 제8항(공공시설부지 제공 200%)을 완화 상한의 근거로 쓴다.
 *  · 「건축법」 제55조(건폐율)·제56조(용적률): 대지면적에 대한 건축면적·연면적의 비율.
 *  · 「건축법 시행령」 제119조제1항
 *    - 제1호 대지면적: 대지의 수평투영면적(건축선과 도로 사이, 도시·군계획시설 도로·공원 등은 제외)
 *    - 제2호 건축면적: 외벽 중심선으로 둘러싸인 부분의 수평투영면적
 *    - 제4호 연면적: 각 층 바닥면적의 합계. 다만 용적률을 산정할 때는
 *      가. 지하층의 면적, 나. 지상층의 주차용(부속용도) 면적, 마. 초고층·준초고층 피난안전구역,
 *      바. 경사지붕 아래 대피공간의 면적을 제외한다.
 *
 * 이 도구는 대지와 건축물의 면적, 용도지역, 조례 상한, 완화 사유만 셉니다. 실제 인허가 가능 여부,
 * 조례의 세부 조문, 지구단위계획·건축협정·경관심의 같은 별도 기준은 판정하지 않으며
 * 건축사와 허가권자의 판단이 우선합니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

/* 21개 용도지역 — 건폐율 상한(%), 용적률 법정 범위(%). 국토계획법 시행령 제84조·제85조. */
export const ZONES = [
  { key: "제1종전용주거지역", ko: "제1종전용주거지역", en: "Class 1 exclusive residential", cover: 50, farMin: 50, farMax: 100 },
  { key: "제2종전용주거지역", ko: "제2종전용주거지역", en: "Class 2 exclusive residential", cover: 50, farMin: 50, farMax: 150 },
  { key: "제1종일반주거지역", ko: "제1종일반주거지역", en: "Class 1 general residential", cover: 60, farMin: 100, farMax: 200 },
  { key: "제2종일반주거지역", ko: "제2종일반주거지역", en: "Class 2 general residential", cover: 60, farMin: 100, farMax: 250 },
  { key: "제3종일반주거지역", ko: "제3종일반주거지역", en: "Class 3 general residential", cover: 50, farMin: 100, farMax: 300 },
  { key: "준주거지역", ko: "준주거지역", en: "Quasi-residential", cover: 70, farMin: 200, farMax: 500 },
  { key: "중심상업지역", ko: "중심상업지역", en: "Central commercial", cover: 90, farMin: 200, farMax: 1500 },
  { key: "일반상업지역", ko: "일반상업지역", en: "General commercial", cover: 80, farMin: 200, farMax: 1300 },
  { key: "근린상업지역", ko: "근린상업지역", en: "Neighborhood commercial", cover: 70, farMin: 200, farMax: 900 },
  { key: "유통상업지역", ko: "유통상업지역", en: "Distribution commercial", cover: 80, farMin: 200, farMax: 1100 },
  { key: "전용공업지역", ko: "전용공업지역", en: "Exclusive industrial", cover: 70, farMin: 150, farMax: 300 },
  { key: "일반공업지역", ko: "일반공업지역", en: "General industrial", cover: 70, farMin: 150, farMax: 350 },
  { key: "준공업지역", ko: "준공업지역", en: "Quasi-industrial", cover: 70, farMin: 150, farMax: 400 },
  { key: "보전녹지지역", ko: "보전녹지지역", en: "Preservation green", cover: 20, farMin: 50, farMax: 80 },
  { key: "생산녹지지역", ko: "생산녹지지역", en: "Productive green", cover: 20, farMin: 50, farMax: 100 },
  { key: "자연녹지지역", ko: "자연녹지지역", en: "Natural green", cover: 20, farMin: 50, farMax: 100 },
  { key: "보전관리지역", ko: "보전관리지역", en: "Preservation management", cover: 20, farMin: 50, farMax: 80 },
  { key: "생산관리지역", ko: "생산관리지역", en: "Production management", cover: 20, farMin: 50, farMax: 80 },
  { key: "계획관리지역", ko: "계획관리지역", en: "Planning management", cover: 40, farMin: 50, farMax: 100 },
  { key: "농림지역", ko: "농림지역", en: "Agricultural and forest", cover: 20, farMin: 50, farMax: 80 },
  { key: "자연환경보전지역", ko: "자연환경보전지역", en: "Natural environment conservation", cover: 20, farMin: 50, farMax: 80 },
];

/* 완화 유형 — 사유 문구에서 알아보고, 유형별 법정 완화 상한을 배율(%)로 둔다. */
export const RELIEF_TYPES = [
  { key: "공공시설부지", ko: "공공시설부지 제공", en: "Public site provided", cap: 200 },
  { key: "방재지구", ko: "방재지구", en: "Disaster prevention district", cap: 140 },
  { key: "공공임대", ko: "공공임대주택", en: "Public rental housing", cap: 120 },
  { key: "감염병", ko: "감염병관리시설", en: "Infectious disease facility", cap: 120 },
  { key: "기숙사", ko: "기숙사", en: "Dormitory", cap: 100 },
  { key: "직장어린이집", ko: "직장어린이집", en: "Workplace childcare", cap: 100 },
  { key: "방화지구", ko: "방화지구", en: "Fire prevention district", cap: 90 },
];

export const LIMITS = {
  coverTol: 0.05,
  farTol: 0.05,
  reliefMin: 100,
  floorsMin: 1,
};

export const AXES = [
  { key: "site", ko: "대지 기준", en: "Site basis", max: 12 },
  { key: "cover", ko: "건폐율", en: "Coverage", max: 14 },
  { key: "floor", ko: "용적률", en: "Floor area ratio", max: 14 },
  { key: "limit", ko: "법정 상한", en: "Statutory limit", max: 14 },
  { key: "buildable", ko: "지을 수 있는 규모", en: "Buildable envelope", max: 12 },
  { key: "relief", ko: "완화·특례", en: "Relief", max: 12 },
  { key: "record", ko: "근거·기록", en: "Evidence", max: 11 },
  { key: "change", ko: "변경·증축", en: "Change", max: 11 },
];

export const STAGES = [
  { key: "site", ko: "대지", en: "Site" },
  { key: "cover", ko: "건폐율", en: "Coverage" },
  { key: "floor", ko: "용적률", en: "FAR" },
  { key: "limit", ko: "상한", en: "Limit" },
  { key: "buildable", ko: "규모", en: "Envelope" },
  { key: "relief", ko: "완화", en: "Relief" },
  { key: "record", ko: "근거", en: "Evidence" },
  { key: "change", ko: "변경", en: "Change" },
];

const COLS = {
  no: ["관리번호", "대지번호", "필지번호", "고유번호", "no", "parcel no", "ref no", "case no"],
  address: ["소재지", "대지위치", "주소", "위치", "address", "site address", "location"],
  zone: ["용도지역", "지역", "zone", "use zone", "zoning"],
  district: ["지구", "구역", "지구·구역", "지구구역", "district", "overlay", "zone district"],
  siteArea: ["대지면적", "대지 면적", "site area", "land area", "parcel area"],
  coverLimit: ["건폐율", "건폐율상한", "조례건폐율", "coverage", "coverage limit", "bcr"],
  farLimit: ["용적률", "용적률상한", "조례용적률", "far", "far limit", "floor area ratio"],
  buildingArea: ["건축면적", "건축 면적", "building area", "footprint", "coverage area"],
  grossArea: ["연면적", "지상층연면적", "지상 연면적", "gross floor area", "floor area", "gfa"],
  excluded: ["제외면적", "용적률제외", "용적률 제외 면적", "excluded", "excluded area"],
  excludedWhat: ["제외사유", "제외 항목", "exclusion", "excluded items", "exclusion reason"],
  floors: ["층수", "지상층수", "층", "floors", "storeys", "stories"],
  relief: ["완화사유", "완화", "특례", "relief", "relief ground", "incentive"],
  reliefRate: ["완화율", "완화배율", "완화 비율", "relief rate", "bonus", "bonus rate"],
  permit: ["허가일", "신고일", "접수일", "permit date", "permit", "submitted"],
  basis: ["근거", "확인서", "근거자료", "basis", "evidence", "source"],
  clerk: ["담당", "담당자", "clerk", "officer"],
  existingB: ["기존건축면적", "기정건축면적", "existing building area", "existing footprint"],
  existingG: ["기존연면적", "기정연면적", "existing floor area", "existing gfa"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const YES_WORD = /(있음|완료|확인|해당|예|yes|kept|confirmed|done|ok|on)/i;
const NO_WORD = /(미확인|미기재|없음|아니오|no|not|missing|none|off)/i;

const ZONE_ALIASES = [
  { key: "제1종전용주거지역", rx: /(제?\s*1\s*종\s*전용\s*주거|1\s*종\s*전용|class\s*1\s*exclusive)/i },
  { key: "제2종전용주거지역", rx: /(제?\s*2\s*종\s*전용\s*주거|2\s*종\s*전용|class\s*2\s*exclusive)/i },
  { key: "제1종일반주거지역", rx: /(제?\s*1\s*종\s*일반\s*주거|1\s*종\s*일반|class\s*1\s*general\s*res)/i },
  { key: "제2종일반주거지역", rx: /(제?\s*2\s*종\s*일반\s*주거|2\s*종\s*일반|class\s*2\s*general\s*res)/i },
  { key: "제3종일반주거지역", rx: /(제?\s*3\s*종\s*일반\s*주거|3\s*종\s*일반|class\s*3\s*general\s*res)/i },
  { key: "준주거지역", rx: /(준\s*주거|quasi[- ]residential)/i },
  { key: "중심상업지역", rx: /(중심\s*상업|central\s*commercial)/i },
  { key: "일반상업지역", rx: /(일반\s*상업|general\s*commercial)/i },
  { key: "근린상업지역", rx: /(근린\s*상업|neighbou?rhood\s*commercial)/i },
  { key: "유통상업지역", rx: /(유통\s*상업|distribution\s*commercial)/i },
  { key: "전용공업지역", rx: /(전용\s*공업|exclusive\s*industrial)/i },
  { key: "일반공업지역", rx: /(일반\s*공업|general\s*industrial)/i },
  { key: "준공업지역", rx: /(준\s*공업|quasi[- ]industrial)/i },
  { key: "보전녹지지역", rx: /(보전\s*녹지|preservation\s*green)/i },
  { key: "생산녹지지역", rx: /(생산\s*녹지|productive\s*green)/i },
  { key: "자연녹지지역", rx: /(자연\s*녹지|natural\s*green)/i },
  { key: "보전관리지역", rx: /(보전\s*관리|preservation\s*management)/i },
  { key: "생산관리지역", rx: /(생산\s*관리|production\s*management)/i },
  { key: "계획관리지역", rx: /(계획\s*관리|planning\s*management)/i },
  { key: "농림지역", rx: /(농림|agricultural)/i },
  { key: "자연환경보전지역", rx: /(자연\s*환경\s*보전|natural\s*environment)/i },
];

const RELIEF_ALIASES = [
  { key: "공공시설부지", rx: /(공공시설\s*부지|공공\s*시설|public\s*site|public\s*facility)/i },
  { key: "방재지구", rx: /(방재\s*지구|disaster\s*prevention)/i },
  { key: "공공임대", rx: /(공공\s*임대|임대\s*주택|public\s*rental|rental\s*housing)/i },
  { key: "감염병", rx: /(감염병|infectious)/i },
  { key: "기숙사", rx: /(기숙사|dormitory)/i },
  { key: "직장어린이집", rx: /(직장\s*어린이집|workplace\s*childcare)/i },
  { key: "방화지구", rx: /(방화\s*지구|fire\s*prevention)/i },
];

const EXCLUDE_OK = /(지하|주차|피난안전구역|대피공간|basement|parking|shelter|refuge)/i;

export function zoneOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  /* 폐지된 「준농림지역」·「준도시지역」은 현행 21개 용도지역이 아니다. */
  if (/(준\s*농림|준\s*도시|semi[- ]?agricultural|semi[- ]?urban)/i.test(s)) return null;
  for (const z of ZONE_ALIASES) if (z.rx.test(s)) return z.key;
  return null;
}

export function zoneRow(key) {
  return ZONES.find((z) => z.key === key) || null;
}

export function reliefOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return [];
  return RELIEF_ALIASES.filter((r) => r.rx.test(s)).map((r) => r.key);
}

export function reliefCap(keys) {
  if (!keys || !keys.length) return null;
  const caps = keys.map((k) => (RELIEF_TYPES.find((r) => r.key === k) || {}).cap || 100);
  return Math.max(...caps);
}

export function parseNumber(raw) {
  const s = norm(raw).replace(/,/g, "").replace(/[㎡m²제곱미터%원]/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const d = s.match(/(\d{4})\D{1,3}(\d{1,2})\D{1,3}(\d{1,2})/);
  if (!d) return null;
  const y = Number(d[1]);
  const mo = Number(d[2]);
  const day = Number(d[3]);
  if (mo < 1 || mo > 12 || day < 1 || day > 31) return null;
  return Date.UTC(y, mo - 1, day);
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function fmtArea(v) {
  if (v === null || v === undefined) return "—";
  return `${Number(v).toFixed(1).replace(/\.0$/, "")}㎡`;
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.address === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

const round1 = (v) => Math.round(v * 10) / 10;
const round2 = (v) => Math.round(v * 100) / 100;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const zoneKey = zoneOf(row.zoneRaw);
  const z = zoneRow(zoneKey);
  const siteArea = parseNumber(row.siteAreaRaw);
  const coverLimit = parseNumber(row.coverLimitRaw);
  const farLimit = parseNumber(row.farLimitRaw);
  const buildingArea = parseNumber(row.buildingAreaRaw);
  const grossArea = parseNumber(row.grossAreaRaw);
  const excluded = parseNumber(row.excludedRaw) || 0;
  const floors = parseNumber(row.floorsRaw);
  const reliefKeys = reliefOf(row.reliefRaw);
  const reliefType = reliefKeys.length ? reliefKeys[0] : null;
  const reliefRate = parseNumber(row.reliefRateRaw);
  const cap = reliefCap(reliefKeys);
  const factor = reliefRate !== null && reliefRate > 0 ? reliefRate / 100 : 1;
  const existingB = parseNumber(row.existingBRaw);
  const existingG = parseNumber(row.existingGRaw);

  const effCover = coverLimit !== null ? coverLimit * factor : null;
  const effFar = farLimit !== null ? farLimit * factor : null;
  const netGross = grossArea !== null ? grossArea - excluded : null;
  const coverPct = siteArea && siteArea > 0 && buildingArea !== null ? (buildingArea / siteArea) * 100 : null;
  const farPct = siteArea && siteArea > 0 && netGross !== null ? (netGross / siteArea) * 100 : null;
  const maxBuilding = siteArea && siteArea > 0 && effCover !== null ? (siteArea * effCover) / 100 : null;
  const maxGross = siteArea && siteArea > 0 && effFar !== null ? (siteArea * effFar) / 100 : null;
  const maxFloors = maxBuilding && maxBuilding > 0 && maxGross !== null ? Math.floor(maxGross / maxBuilding + 1e-9) : null;
  const headroomCover = maxBuilding !== null && buildingArea !== null ? maxBuilding - buildingArea : null;
  const headroomFar = maxGross !== null && netGross !== null ? maxGross - netGross : null;
  const avgFloor = floors && floors > 0 && grossArea !== null ? grossArea / floors : null;

  return {
    zoneKey, zone: z, siteArea, coverLimit, farLimit, buildingArea, grossArea, excluded, excludedWhatRaw: row.excludedWhatRaw,
    floors, reliefKeys, reliefType, reliefRate, cap, factor, effCover, effFar, netGross,
    coverPct, farPct, maxBuilding, maxGross, maxFloors, headroomCover, headroomFar, avgFloor,
    existingB, existingG,
    hasNo: hasText(row.noRaw), hasAddress: hasText(row.addressRaw), hasDistrict: hasText(row.districtRaw),
    hasBasis: hasText(row.basisRaw), hasClerk: hasText(row.clerkRaw), hasPermit: parseDate(row.permitRaw) !== null,
    hasReliefText: hasText(row.reliefRaw),
    hasExcludeReason: hasText(row.excludedWhatRaw),
    excludeOk: EXCLUDE_OK.test(norm(row.excludedWhatRaw)),
    siteMissing: siteArea === null, siteZero: siteArea !== null && siteArea <= 0,
    coverLimitMissing: coverLimit === null, farLimitMissing: farLimit === null,
    coverLimitZero: coverLimit !== null && coverLimit <= 0, farLimitZero: farLimit !== null && farLimit <= 0,
    buildingMissing: buildingArea === null, buildingZero: buildingArea !== null && buildingArea <= 0,
    grossMissing: grossArea === null, grossZero: grossArea !== null && grossArea <= 0,
    buildingOverSite: siteArea !== null && buildingArea !== null && buildingArea > siteArea + 1e-9,
    grossLtBuilding: grossArea !== null && buildingArea !== null && grossArea < buildingArea - 1e-9,
    excludedNegative: excluded < 0,
    excludedOverGross: grossArea !== null && excluded > grossArea + 1e-9,
    coverOver: coverPct !== null && effCover !== null && coverPct > effCover + LIMITS.coverTol,
    farOver: farPct !== null && effFar !== null && farPct > effFar + LIMITS.farTol,
    coverLawOver: !!(z && coverLimit !== null && coverLimit > z.cover + 1e-9),
    farLawOver: !!(z && farLimit !== null && farLimit > z.farMax + 1e-9),
    farLawUnder: !!(z && farLimit !== null && farLimit > 0 && farLimit < z.farMin - 1e-9),
    floorsMissing: floors === null, floorsZero: floors !== null && floors <= 0,
    floorsOver: maxFloors !== null && floors !== null && floors > maxFloors + 1e-9,
    floorTooWide: avgFloor !== null && maxBuilding !== null && avgFloor > maxBuilding + 1e-9,
    envelopeBroken: maxGross !== null && maxBuilding !== null && maxGross < maxBuilding - 1e-9,
    reliefNoGround: (reliefRate !== null && reliefRate > LIMITS.reliefMin + 1e-9) && reliefKeys.length === 0,
    reliefMissingRate: reliefKeys.length > 0 && (reliefRate === null || reliefRate <= LIMITS.reliefMin + 1e-9),
    reliefRateLow: reliefRate !== null && reliefRate > 0 && reliefRate < LIMITS.reliefMin - 1e-9,
    reliefOverCap: cap !== null && reliefRate !== null && reliefRate > cap + 1e-9,
    reliefUnknown: reliefKeys.length === 0 && hasText(row.reliefRaw),
    existingPartial: (existingB !== null) !== (existingG !== null),
    existingOverB: existingB !== null && buildingArea !== null && existingB > buildingArea + 1e-9,
    existingOverG: existingG !== null && netGross !== null && existingG > netGross + 1e-9,
    changeNotIncrease: (existingB !== null && buildingArea !== null && existingB >= buildingArea - 1e-9) ||
      (existingG !== null && netGross !== null && existingG >= netGross - 1e-9),
    basisZoning: /(토지이용|열람|용도지역|land use|zoning)/i.test(norm(row.basisRaw)),
    basisOrdinance: /(조례|ordinance)/i.test(norm(row.basisRaw)),
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

/* ── 판정 ─────────────────────────────────────────────── */
export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    const list = Array.isArray(row) ? row : row == null ? [] : [row];
    for (const v of list) if (!f.rows.includes(v)) f.rows.push(v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number" && f.data[k] === undefined) f.data[k] = v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  const zoneSeen = new Map();
  for (const r of rows) {
    const k = norm(r.noRaw);
    if (k) zoneSeen.set(k, (zoneSeen.get(k) || 0) + 1);
  }

  for (const r of rows) {
    const c = classifyRow(r);
    const who = (() => {
      const zone = c.zoneKey ? c.zoneKey : "";
      const addr = r.addressRaw || "";
      return { sample: addr || r.noRaw || `#${r.i}`, zone, value: null };
    })();
    const withValue = (v, extra = {}) => ({ ...who, value: v, ...extra });

    /* 1 — 대지 기준 */
    if (!c.hasNo) { flag("site", r.i); add("no_missing", "med", r.i, who); }
    if (!c.hasAddress) { flag("site", r.i); add("address_missing", "med", r.i, who); }
    if (!c.zoneKey) { flag("site", r.i); add("zone_unknown", "high", r.i, { sample: who.sample, value: r.zoneRaw }); }
    if (c.siteMissing) { flag("site", r.i); add("site_missing", "high", r.i, who); }
    else if (c.siteZero) { flag("site", r.i); add("site_zero", "high", r.i, withValue(c.siteArea)); }
    if (c.coverLimitMissing) { flag("site", r.i); add("cover_limit_missing", "med", r.i, who); }
    if (c.farLimitMissing) { flag("site", r.i); add("far_limit_missing", "med", r.i, who); }
    if (c.hasNo && zoneSeen.get(norm(r.noRaw)) > 1) { flag("site", r.i); add("no_duplicate", "med", r.i, withValue(r.noRaw)); }

    /* 2 — 건폐율 */
    if (c.buildingMissing) { flag("cover", r.i); add("building_missing", "high", r.i, who); }
    else if (c.buildingZero) { flag("cover", r.i); add("building_zero", "high", r.i, withValue(c.buildingArea)); }
    if (c.buildingOverSite) { flag("cover", r.i); add("building_over_site", "high", r.i, withValue(c.buildingArea, { site: c.siteArea })); }
    if (c.coverOver) { flag("cover", r.i); add("cover_over", "high", r.i, withValue(round2(c.coverPct), { limit: round2(c.effCover) })); }

    /* 3 — 용적률 */
    if (c.grossMissing) { flag("floor", r.i); add("gross_missing", "high", r.i, who); }
    else if (c.grossZero) { flag("floor", r.i); add("gross_zero", "high", r.i, withValue(c.grossArea)); }
    if (c.grossLtBuilding) { flag("floor", r.i); add("gross_lt_building", "med", r.i, withValue(c.grossArea, { building: c.buildingArea })); }
    if (c.excludedNegative) { flag("floor", r.i); add("excluded_negative", "med", r.i, withValue(c.excluded)); }
    if (c.excludedOverGross) { flag("floor", r.i); add("excluded_over_gross", "high", r.i, withValue(c.excluded, { gross: c.grossArea })); }
    if (c.excluded > 0 && !c.hasExcludeReason) { flag("floor", r.i); add("excluded_no_reason", "med", r.i, withValue(c.excluded)); }
    if (c.excluded > 0 && c.hasExcludeReason && !c.excludeOk) { flag("floor", r.i); add("excluded_unknown_reason", "med", r.i, { sample: who.sample, value: r.excludedWhatRaw }); }
    if (c.farOver) { flag("floor", r.i); add("far_over", "high", r.i, withValue(round2(c.farPct), { limit: round2(c.effFar) })); }

    /* 4 — 법정 상한 */
    if (c.coverLimitZero) { flag("limit", r.i); add("cover_limit_zero", "high", r.i, withValue(c.coverLimit)); }
    if (c.farLimitZero) { flag("limit", r.i); add("far_limit_zero", "high", r.i, withValue(c.farLimit)); }
    if (c.coverLawOver) { flag("limit", r.i); add("cover_law_over", "high", r.i, withValue(c.coverLimit, { law: c.zone.cover })); }
    if (c.farLawOver) { flag("limit", r.i); add("far_law_over", "high", r.i, withValue(c.farLimit, { law: c.zone.farMax })); }
    if (c.farLawUnder) { flag("limit", r.i); add("far_law_under", "med", r.i, withValue(c.farLimit, { law: c.zone.farMin })); }

    /* 5 — 지을 수 있는 규모 */
    if (c.envelopeBroken) { flag("buildable", r.i); add("envelope_broken", "high", r.i, withValue(round1(c.maxGross), { building: round1(c.maxBuilding) })); }
    if (c.floorsMissing) { flag("buildable", r.i); add("floors_missing", "low", r.i, who); }
    else if (c.floorsZero) { flag("buildable", r.i); add("floors_zero", "med", r.i, withValue(c.floors)); }
    else if (c.floorsOver) { flag("buildable", r.i); add("floors_over", "high", r.i, withValue(c.floors, { max: c.maxFloors })); }
    if (c.floorTooWide) { flag("buildable", r.i); add("floor_too_wide", "med", r.i, withValue(round1(c.avgFloor), { building: round1(c.maxBuilding) })); }

    /* 6 — 완화·특례 */
    if (c.reliefNoGround) { flag("relief", r.i); add("relief_no_ground", "high", r.i, withValue(c.reliefRate)); }
    if (c.reliefMissingRate) { flag("relief", r.i); add("relief_missing_rate", "med", r.i, withValue(r.reliefRaw)); }
    if (c.reliefUnknown) { flag("relief", r.i); add("relief_unknown", "med", r.i, withValue(r.reliefRaw)); }
    if (c.reliefRateLow) { flag("relief", r.i); add("relief_rate_low", "low", r.i, withValue(c.reliefRate)); }
    if (c.reliefOverCap) { flag("relief", r.i); add("relief_over_cap", "high", r.i, withValue(c.reliefRate, { cap: c.cap, type: c.reliefType })); }

    /* 7 — 근거·기록 */
    if (!c.hasBasis) { flag("record", r.i); add("basis_missing", "med", r.i, who); }
    else {
      if (!c.basisZoning) { flag("record", r.i); add("basis_no_zoning", "low", r.i, who); }
      if (!c.basisOrdinance) { flag("record", r.i); add("basis_no_ordinance", "low", r.i, who); }
    }
    if (!c.hasPermit) { flag("record", r.i); add("permit_missing", "low", r.i, who); }
    if (!c.hasClerk) { flag("record", r.i); add("clerk_missing", "low", r.i, who); }

    /* 8 — 변경·증축 */
    if (c.existingPartial) { flag("change", r.i); add("existing_partial", "med", r.i, who); }
    if (c.existingOverB) { flag("change", r.i); add("existing_over_building", "high", r.i, withValue(c.existingB, { total: c.buildingArea })); }
    if (c.existingOverG) { flag("change", r.i); add("existing_over_gross", "high", r.i, withValue(c.existingG, { total: c.netGross })); }
    if ((c.existingB !== null || c.existingG !== null) && c.changeNotIncrease) {
      flag("change", r.i); add("change_not_increase", "med", r.i, who);
    }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasNo) lost += 1;
    if (!c.hasAddress) lost += 2;
    if (!c.zoneKey) lost += 3;
    if (c.siteMissing || c.siteZero) lost += 3;
    if (c.coverLimitMissing) lost += 2;
    if (c.farLimitMissing) lost += 2;
    if (c.buildingMissing || c.buildingZero) lost += 4;
    if (c.buildingOverSite) lost += 4;
    if (c.coverOver) lost += 4;
    if (c.grossMissing || c.grossZero) lost += 4;
    if (c.grossLtBuilding) lost += 2;
    if (c.excludedNegative) lost += 2;
    if (c.excludedOverGross) lost += 4;
    if (c.excluded > 0 && !c.hasExcludeReason) lost += 2;
    if (c.excluded > 0 && c.hasExcludeReason && !c.excludeOk) lost += 2;
    if (c.farOver) lost += 4;
    if (c.coverLimitZero) lost += 2;
    if (c.farLimitZero) lost += 2;
    if (c.coverLawOver) lost += 4;
    if (c.farLawOver) lost += 4;
    if (c.farLawUnder) lost += 2;
    if (c.envelopeBroken) lost += 3;
    if (c.floorsMissing) lost += 1;
    else if (c.floorsZero) lost += 2;
    else if (c.floorsOver) lost += 4;
    if (c.floorTooWide) lost += 2;
    if (c.reliefNoGround) lost += 3;
    if (c.reliefMissingRate) lost += 2;
    if (c.reliefUnknown) lost += 2;
    if (c.reliefRateLow) lost += 1;
    if (c.reliefOverCap) lost += 3;
    if (!c.hasBasis) lost += 2;
    else {
      if (!c.basisZoning) lost += 1;
      if (!c.basisOrdinance) lost += 1;
    }
    if (!c.hasPermit) lost += 1;
    if (!c.hasClerk) lost += 1;
    if (c.existingPartial) lost += 2;
    if (c.existingOverB) lost += 3;
    if (c.existingOverG) lost += 3;
    if ((c.existingB !== null || c.existingG !== null) && c.changeNotIncrease) lost += 2;

    const rowFlags = {};
    for (const a of AXES) rowFlags[a.key] = flags[a.key].has(r.i);
    rowScore.push({
      i: r.i,
      title: r.addressRaw || r.noRaw || `#${r.i}`,
      zone: c.zoneKey,
      siteArea: c.siteArea,
      buildingArea: c.buildingArea,
      netGross: c.netGross,
      coverPct: c.coverPct,
      farPct: c.farPct,
      maxBuilding: c.maxBuilding,
      maxGross: c.maxGross,
      maxFloors: c.maxFloors,
      floors: c.floors,
      reliefRate: c.reliefRate,
      score: Math.max(0, round1(100 - lost)),
      flags: rowFlags,
      overLimit: c.coverOver || c.farOver,
      cells: {
        no: r.noRaw,
        address: r.addressRaw,
        zone: c.zoneKey,
        siteArea: c.siteArea,
        coverLimit: c.coverLimit,
        farLimit: c.farLimit,
        buildingArea: c.buildingArea,
        grossArea: c.grossArea,
        excluded: c.excluded,
        coverPct: c.coverPct,
        farPct: c.farPct,
        floors: c.floors,
      },
    });
  }

  const rank = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const medCount = findings.filter((f) => f.severity === "med").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const totalSite = rows.reduce((s, r) => s + Math.max(0, parseNumber(r.siteAreaRaw) || 0), 0);
  const totalBuilding = rowScore.reduce((s, x) => s + Math.max(0, x.buildingArea || 0), 0);
  const totalGross = rowScore.reduce((s, x) => s + Math.max(0, x.netGross || 0), 0);
  const covers = rowScore.map((x) => x.coverPct).filter((v) => v !== null && Number.isFinite(v));
  const fars = rowScore.map((x) => x.farPct).filter((v) => v !== null && Number.isFinite(v));
  const overRows = rowScore.filter((x) => x.overLimit).length;
  const zones = [...new Set(rowScore.map((x) => x.zone).filter(Boolean))];
  const worst = rowScore.slice().sort((x, y) => x.score - y.score)[0] || null;
  const headroom = rowScore.reduce((s, x) => s + Math.max(0, (x.maxGross || 0) - (x.netGross || 0)), 0);
  const stats = {
    rows: rows.length,
    totalSite,
    totalBuilding,
    totalGross,
    avgCover: covers.length ? round1(covers.reduce((a, b) => a + b, 0) / covers.length) : 0,
    avgFar: fars.length ? round1(fars.reduce((a, b) => a + b, 0) / fars.length) : 0,
    maxCover: covers.length ? round1(Math.max(...covers)) : 0,
    maxFar: fars.length ? round1(Math.max(...fars)) : 0,
    overRows,
    zones,
    zoneCount: zones.length,
    headroom,
    floors: rowScore.reduce((s, x) => s + Math.max(0, x.floors || 0), 0),
    axisRows: Object.fromEntries(AXES.map((a) => [a.key, flags[a.key].size])),
    findings: findings.length,
    highCount, medCount, lowCount,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    worst,
    worstRows: rowScore.filter((x) => x.score < 75).length,
  };
  const blocked = findings.some((f) => f.severity === "high" && [
    "cover_over", "far_over", "building_over_site", "site_zero", "cover_law_over", "far_law_over",
    "zone_unknown", "excluded_over_gross", "relief_no_ground",
  ].includes(f.code));
  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band: bandOf(score, blocked),
    blocked,
    axes,
    findings,
    rows: rowScore,
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

export function stageOf(row) {
  const c = classifyRow(row);
  const out = {};
  out.site = c.hasNo && c.hasAddress && c.zoneKey !== null && !c.siteMissing && !c.siteZero && !c.coverLimitMissing && !c.farLimitMissing;
  out.cover = !c.buildingMissing && !c.buildingZero && !c.buildingOverSite && !c.coverOver;
  out.floor = !c.grossMissing && !c.grossZero && !c.grossLtBuilding && !c.excludedOverGross && !c.farOver;
  out.limit = !c.coverLimitZero && !c.farLimitZero && !c.coverLawOver && !c.farLawOver && !c.farLawUnder;
  out.buildable = !c.envelopeBroken && !c.floorsMissing && !c.floorsZero && !c.floorsOver && !c.floorTooWide;
  out.relief = !c.reliefNoGround && !c.reliefMissingRate && !c.reliefOverCap && !c.reliefUnknown && !c.reliefRateLow;
  out.record = c.hasBasis && c.basisZoning && c.basisOrdinance && c.hasPermit && c.hasClerk;
  out.change = !c.existingPartial && !c.existingOverB && !c.existingOverG && !c.changeNotIncrease;
  return out;
}

export function rowVerdict(row) {
  const st = stageOf(row);
  for (const a of AXES) if (!st[a.key]) return a.key;
  return "clear";
}

export function toCsv(result) {
  const head = ["행", "관리번호", "소재지", "용도지역", "대지면적", "건축면적", "용적률 제외 면적", "지상층 연면적", "건폐율", "용적률", "층수", "가능 층수", "판정", "점수"];
  const lines = [head.join(",")];
  for (const r of result && result.rows ? result.rows : []) {
    const q = (v) => {
      const s = v === null || v === undefined ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    lines.push([
      r.i, r.cells.no, r.cells.address, r.cells.zone || "",
      r.cells.siteArea === null ? "" : r.cells.siteArea,
      r.cells.buildingArea === null ? "" : r.cells.buildingArea,
      r.cells.excluded === 0 ? "" : r.cells.excluded,
      r.cells.grossArea === null ? "" : r.cells.grossArea,
      r.coverPct === null ? "" : round2(r.coverPct),
      r.farPct === null ? "" : round2(r.farPct),
      r.cells.floors === null ? "" : r.cells.floors,
      r.maxFloors === null ? "" : r.maxFloors,
      r.flags ? Object.keys(r.flags).filter((k) => r.flags[k]).join(" ") : "",
      r.score,
    ].map(q).join(","));
  }
  return lines.join("\n") + "\n";
}
