/* 표본 대지·건축물 — 모두 가상의 필지·면적입니다. 실제 토지나 인허가 기록이 아닙니다. */
const HEAD_KO = ["관리번호", "소재지", "용도지역", "지구·구역", "대지면적", "조례 건폐율", "조례 용적률", "건축면적", "지상층 연면적", "제외면적", "제외사유", "층수", "완화사유", "완화율", "허가일", "근거", "담당", "기존건축면적", "기존연면적", "비고"];
const HEAD_EN = ["Ref no", "Site address", "Zone", "District", "Site area", "Coverage limit", "FAR limit", "Building area", "Gross floor area", "Excluded area", "Exclusion", "Floors", "Relief", "Relief rate", "Permit date", "Basis", "Officer", "Existing building area", "Existing floor area", "Note"];

const BAD_KO = [
  ["2026-대지-101", "성남시 분당구 정자동 100", "제2종일반주거지역", "지구단위계획구역", "1000", "60", "250", "700", "2600", "0", "", "5", "", "", "2026-09-02", "토지이용계획 열람·조례 제12조", "김주무", "", "", "건폐율 70%, 용적률 260%"],
  ["2026-대지-102", "성남시 수정구 신흥동 22", "제1종일반주거지역", "", "500", "60", "200", "300", "900", "120", "지상 주차장", "4", "", "", "2026-08-21", "토지이용계획 열람·조례 제9조", "이주무", "", "", "가능 층수 3층인데 4층"],
  ["2026-대지-103", "성남시 중원구 성남동 5", "계획관리지역", "", "2000", "40", "100", "900", "2200", "0", "", "3", "", "", "2026-07-14", "토지이용계획 열람·조례 제14조", "박주무", "", "", "건폐율 45%, 용적률 110%"],
  ["2026-대지-104", "성남시 분당구 서현동 7", "준주거지역", "방화지구", "800", "70", "500", "600", "3000", "0", "", "6", "", "", "2026-09-30", "토지이용계획 열람·조례 제11조", "최주무", "", "", "건폐율 75%"],
  ["2026-대지-105", "성남시 수정구 위례동 11", "제2종일반주거지역", "", "1000", "70", "250", "500", "2000", "0", "", "5", "", "", "2026-06-03", "토지이용계획 열람·조례 제12조", "김주무", "", "", "조례 건폐율이 법정 60%를 넘음"],
  ["2026-대지-106", "성남시 중원구 은행동 33", "준농림지역", "", "1200", "20", "100", "240", "480", "0", "", "2", "", "", "2026-05-19", "토지이용계획 열람", "정주무", "", "", "없는 용도지역 이름"],
  ["2026-대지-107", "성남시 분당구 야탑동 9", "제3종일반주거지역", "", "", "50", "300", "200", "400", "0", "", "2", "", "", "2026-04-02", "토지이용계획 열람·조례 제10조", "한주무", "", "", "대지면적 공란"],
  ["2026-대지-108", "성남시 수정구 태평동 44", "제1종전용주거지역", "", "600", "50", "100", "300", "250", "300", "", "2", "", "", "2026-03-11", "토지이용계획 열람·조례 제8조", "오주무", "", "", "제외면적이 연면적보다 큼"],
  ["2026-대지-109", "성남시 분당구 금곡동 2", "제3종일반주거지역", "", "600", "50", "300", "300", "1500", "0", "", "5", "", "150", "2026-10-01", "토지이용계획 열람·조례 제10조", "서주무", "", "", "완화 사유 없이 150%"],
  ["2026-대지-110", "성남시 중원구 하대원동 18", "제2종일반주거지역", "", "900", "60", "250", "400", "2000", "0", "", "4", "공공임대주택", "150", "2026-08-05", "토지이용계획 열람·조례 제12조", "김주무", "", "", "공공임대 완화 상한 120% 초과"],
  ["2026-대지-111", "성남시 수정구 복정동 6", "제1종일반주거지역", "", "700", "60", "200", "300", "900", "60", "주차장", "3", "", "", "2026-09-12", "토지이용계획 열람·조례 제9조", "이주무", "400", "950", "증축인데 기존 면적이 더 큼"],
  ["2026-대지-112", "성남시 분당구 판교동 3", "자연녹지지역", "", "1500", "20", "100", "200", "400", "0", "", "2", "", "", "", "", "", "", "", "허가일·근거·담당 공란"],
];

const BAD_EN = [
  ["2026-P-101", "100 Jeongja-dong, Bundang-gu, Seongnam", "Class 2 general residential", "District unit plan", "1000", "60", "250", "700", "2600", "0", "", "5", "", "", "2026-09-02", "Land use plan · Ordinance art. 12", "Kim", "", "", "Coverage 70%, FAR 260%"],
  ["2026-P-102", "22 Sinheung-dong, Sujeong-gu, Seongnam", "Class 1 general residential", "", "500", "60", "200", "300", "900", "120", "Surface parking", "4", "", "", "2026-08-21", "Land use plan · Ordinance art. 9", "Lee", "", "", "3 floors allowed, 4 proposed"],
  ["2026-P-103", "5 Seongnam-dong, Jungwon-gu, Seongnam", "Planning management", "", "2000", "40", "100", "900", "2200", "0", "", "3", "", "", "2026-07-14", "Land use plan · Ordinance art. 14", "Park", "", "", "Coverage 45%, FAR 110%"],
  ["2026-P-104", "7 Seohyeon-dong, Bundang-gu, Seongnam", "Quasi-residential", "Fire prevention district", "800", "70", "500", "600", "3000", "0", "", "6", "", "", "2026-09-30", "Land use plan · Ordinance art. 11", "Choi", "", "", "Coverage 75%"],
  ["2026-P-105", "11 Wirye-dong, Sujeong-gu, Seongnam", "Class 2 general residential", "", "1000", "70", "250", "500", "2000", "0", "", "5", "", "", "2026-06-03", "Land use plan · Ordinance art. 12", "Kim", "", "", "Ordinance coverage above the statutory 60%"],
  ["2026-P-106", "33 Eunhaeng-dong, Jungwon-gu, Seongnam", "Semi-agricultural", "", "1200", "20", "100", "240", "480", "0", "", "2", "", "", "2026-05-19", "Land use plan", "Jung", "", "", "A zone name that does not exist"],
  ["2026-P-107", "9 Yatap-dong, Bundang-gu, Seongnam", "Class 3 general residential", "", "", "50", "300", "200", "400", "0", "", "2", "", "", "2026-04-02", "Land use plan · Ordinance art. 10", "Han", "", "", "Site area blank"],
  ["2026-P-108", "44 Taepyeong-dong, Sujeong-gu, Seongnam", "Class 1 exclusive residential", "", "600", "50", "100", "300", "250", "300", "", "2", "", "", "2026-03-11", "Land use plan · Ordinance art. 8", "Oh", "", "", "Excluded area larger than the floor area"],
  ["2026-P-109", "2 Geumgok-dong, Bundang-gu, Seongnam", "Class 3 general residential", "", "600", "50", "300", "300", "1500", "0", "", "5", "", "150", "2026-10-01", "Land use plan · Ordinance art. 10", "Seo", "", "", "150% with no relief ground"],
  ["2026-P-110", "18 Hadaewon-dong, Jungwon-gu, Seongnam", "Class 2 general residential", "", "900", "60", "250", "400", "2000", "0", "", "4", "Public rental housing", "150", "2026-08-05", "Land use plan · Ordinance art. 12", "Kim", "", "", "Public rental cap is 120%"],
  ["2026-P-111", "6 Bokjeong-dong, Sujeong-gu, Seongnam", "Class 1 general residential", "", "700", "60", "200", "300", "900", "60", "Parking", "3", "", "", "2026-09-12", "Land use plan · Ordinance art. 9", "Lee", "400", "950", "Extension with a larger existing area"],
  ["2026-P-112", "3 Pangyo-dong, Bundang-gu, Seongnam", "Natural green", "", "1500", "20", "100", "200", "400", "0", "", "2", "", "", "", "", "", "", "", "Permit date, basis and officer blank"],
];

const CLEAN_KO = [
  ["2026-대지-201", "성남시 분당구 정자동 210", "제2종일반주거지역", "지구단위계획구역", "1000", "60", "250", "580", "2300", "0", "", "4", "", "", "2026-10-05", "토지이용계획 열람·조례 제12조", "김주무", "", "", "여유 20㎡"],
  ["2026-대지-202", "성남시 수정구 신흥동 31", "제1종일반주거지역", "", "900", "60", "200", "500", "1500", "100", "지상 주차장", "3", "", "", "2026-09-18", "토지이용계획 열람·조례 제9조", "이주무", "", "", ""],
  ["2026-대지-203", "성남시 중원구 성남동 12", "계획관리지역", "", "1200", "40", "100", "400", "900", "100", "지하층", "2", "", "", "2026-08-27", "토지이용계획 열람·조례 제14조", "박주무", "", "", ""],
  ["2026-대지-204", "성남시 분당구 서현동 55", "근린상업지역", "", "700", "70", "900", "450", "2000", "200", "지상 주차장", "5", "", "", "2026-07-30", "토지이용계획 열람·조례 제11조", "최주무", "", "", ""],
  ["2026-대지-205", "성남시 수정구 위례동 77", "제1종전용주거지역", "", "500", "50", "100", "240", "480", "0", "", "2", "", "", "2026-06-11", "토지이용계획 열람·조례 제8조", "정주무", "", "", ""],
];

const CLEAN_EN = [
  ["2026-P-201", "210 Jeongja-dong, Bundang-gu, Seongnam", "Class 2 general residential", "District unit plan", "1000", "60", "250", "580", "2300", "0", "", "4", "", "", "2026-10-05", "Land use plan · Ordinance art. 12", "Kim", "", "", "20㎡ headroom"],
  ["2026-P-202", "31 Sinheung-dong, Sujeong-gu, Seongnam", "Class 1 general residential", "", "900", "60", "200", "500", "1500", "100", "Surface parking", "3", "", "", "2026-09-18", "Land use plan · Ordinance art. 9", "Lee", "", "", ""],
  ["2026-P-203", "12 Seongnam-dong, Jungwon-gu, Seongnam", "Planning management", "", "1200", "40", "100", "400", "900", "100", "Basement", "2", "", "", "2026-08-27", "Land use plan · Ordinance art. 14", "Park", "", "", ""],
  ["2026-P-204", "55 Seohyeon-dong, Bundang-gu, Seongnam", "Neighborhood commercial", "", "700", "70", "900", "450", "2000", "200", "Surface parking", "5", "", "", "2026-07-30", "Land use plan · Ordinance art. 11", "Choi", "", "", ""],
  ["2026-P-205", "77 Wirye-dong, Sujeong-gu, Seongnam", "Class 1 exclusive residential", "", "500", "50", "100", "240", "480", "0", "", "2", "", "", "2026-06-11", "Land use plan · Ordinance art. 8", "Jung", "", "", ""],
];

const join = (head, rows) =>
  [head.join(","), ...rows.map((r) => r.map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v))).join(","))].join("\n") + "\n";

export const SAMPLE_BAD_KO = join(HEAD_KO, BAD_KO);
export const SAMPLE_CLEAN_KO = join(HEAD_KO, CLEAN_KO);
export const SAMPLE_BAD_EN = join(HEAD_EN, BAD_EN);
export const SAMPLE_CLEAN_EN = join(HEAD_EN, CLEAN_EN);

export function sample(kind, lang = "ko") {
  const e = lang === "en";
  if (kind === "clean") return e ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return e ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}

export const SAMPLE_META = { items: 12, fields: 20 };
