import { describe, it, expect } from "vitest";
import {
  analyze, parseNumber, parseDate, fmtDate, hasText, classifyRow, zoneOf, zoneRow,
  reliefOf, reliefCap, toCsv, gradeOf, bandOf, AXES, STAGES, LIMITS, ZONES, RELIEF_TYPES,
  parseTable, parseCsvLine, RULE_DATE, fmtArea,
} from "../assets/siteplan.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

const row = (over = {}) => ({
  noRaw: "P-01", addressRaw: "성남시 분당구 정자동 100", zoneRaw: "제2종일반주거지역", districtRaw: "",
  siteAreaRaw: "1000", coverLimitRaw: "60", farLimitRaw: "250", buildingAreaRaw: "580",
  grossAreaRaw: "2300", excludedRaw: "0", excludedWhatRaw: "", floorsRaw: "4", reliefRaw: "",
  reliefRateRaw: "", permitRaw: "2026-10-05", basisRaw: "토지이용계획 열람·조례 제12조", clerkRaw: "김주무",
  existingBRaw: "", existingGRaw: "", noteRaw: "",
  ...over,
});

describe("값 해석", () => {
  it("쉼표·단위가 붙은 수를 읽는다", () => {
    expect(parseNumber("1,000")).toBe(1000);
    expect(parseNumber("1,000㎡")).toBe(1000);
    expect(parseNumber("250%")).toBe(250);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("없음")).toBeNull();
  });

  it("날짜 세 표기를 같은 날로 읽는다", () => {
    expect(parseDate("2026-10-05")).toBe(Date.UTC(2026, 9, 5));
    expect(parseDate("2026.10.5.")).toBe(Date.UTC(2026, 9, 5));
    expect(parseDate("2026년 10월 5일")).toBe(Date.UTC(2026, 9, 5));
    expect(parseDate("10/05")).toBeNull();
  });

  it("면적을 ㎡로 적는다", () => {
    expect(fmtArea(1000)).toBe("1000㎡");
    expect(fmtArea(12.5)).toBe("12.5㎡");
    expect(fmtArea(null)).toBe("—");
  });

  it("용도지역을 한글·영문에서 알아본다", () => {
    expect(zoneOf("제2종일반주거지역")).toBe("제2종일반주거지역");
    expect(zoneOf("2종 일반주거")).toBe("제2종일반주거지역");
    expect(zoneOf("제1종전용주거지역")).toBe("제1종전용주거지역");
    expect(zoneOf("계획관리지역")).toBe("계획관리지역");
    expect(zoneOf("Class 2 general residential")).toBe("제2종일반주거지역");
    expect(zoneOf("Natural green")).toBe("자연녹지지역");
    expect(zoneOf("")).toBeNull();
    expect(zoneOf("준농림지역")).toBeNull();
    expect(zoneOf("Semi-agricultural")).toBeNull();
  });

  it("법정 상한 표가 21개 용도지역과 맞는다", () => {
    expect(ZONES.length).toBe(21);
    expect(zoneRow("제2종일반주거지역").cover).toBe(60);
    expect(zoneRow("제2종일반주거지역").farMin).toBe(100);
    expect(zoneRow("제2종일반주거지역").farMax).toBe(250);
    expect(zoneRow("계획관리지역").cover).toBe(40);
    expect(zoneRow("중심상업지역").farMax).toBe(1500);
    expect(zoneRow("자연녹지지역").cover).toBe(20);
  });

  it("완화 유형과 상한을 읽는다", () => {
    expect(reliefOf("공공임대주택")).toEqual(["공공임대"]);
    expect(reliefOf("Public rental housing")).toEqual(["공공임대"]);
    expect(reliefCap(["공공임대"])).toBe(120);
    expect(reliefCap(["방재지구"])).toBe(140);
    expect(reliefCap(["공공시설부지"])).toBe(200);
    expect(reliefCap([])).toBeNull();
    expect(RELIEF_TYPES.length).toBe(7);
  });

  it("기준과 배점이 100점에 맞는다", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(STAGES.length).toBe(8);
    expect(AXES.length).toBe(8);
    expect(LIMITS.reliefMin).toBe(100);
    expect(RULE_DATE).toBe("2026-12-10");
  });

  it("쉼표·탭과 따옴표를 읽는다", () => {
    expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b", "c"].length ? ["a", "b,c", "d"] : []);
    const t = parseTable("관리번호\t소재지\t용도지역\nP-1\t정자동 100\t제2종일반주거지역");
    expect(t.ok).toBe(true);
    expect(t.rows[0].addressRaw).toBe("정자동 100");
  });
});

describe("행의 성격", () => {
  it("상한 안에 드는 행을 계산한다", () => {
    const c = classifyRow(row());
    expect(c.zoneKey).toBe("제2종일반주거지역");
    expect(c.coverPct).toBeCloseTo(58, 6);
    expect(c.farPct).toBeCloseTo(230, 6);
    expect(c.maxBuilding).toBeCloseTo(600, 6);
    expect(c.maxGross).toBeCloseTo(2500, 6);
    expect(c.maxFloors).toBe(4);
    expect(c.coverOver).toBe(false);
    expect(c.farOver).toBe(false);
    expect(c.floorsOver).toBe(false);
  });

  it("제외면적을 빼고 용적률을 센다", () => {
    const c = classifyRow(row({ excludedRaw: "300", excludedWhatRaw: "지하층", grossAreaRaw: "2600" }));
    expect(c.netGross).toBe(2300);
    expect(c.farPct).toBeCloseTo(230, 6);
    expect(c.excludeOk).toBe(true);
    expect(c.excludedOverGross).toBe(false);
  });

  it("완화를 곱해 상한을 올린다", () => {
    const c = classifyRow(row({ reliefRaw: "공공임대주택", reliefRateRaw: "120" }));
    expect(c.factor).toBe(1.2);
    expect(c.effCover).toBeCloseTo(72, 6);
    expect(c.effFar).toBeCloseTo(300, 6);
    expect(c.reliefOverCap).toBe(false);
    expect(c.reliefNoGround).toBe(false);
  });

  it("용도지역이 없으면 법정 대조를 건너뛴다", () => {
    const c = classifyRow(row({ zoneRaw: "준농림지역" }));
    expect(c.zoneKey).toBeNull();
    expect(c.coverLawOver).toBe(false);
    expect(c.farLawOver).toBe(false);
  });
});

describe("표본 판정", () => {
  it("어긋난 표본을 81.1 B로 판정한다", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(81.1);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("blocked");
    expect(bad.findings.length).toBe(18);
    expect(bad.stats.highCount).toBe(11);
    expect(bad.stats.medCount).toBe(4);
    expect(bad.stats.lowCount).toBe(3);
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.overRows).toBe(3);
  });

  it("상한 안의 표본을 100.0 A+로 판정한다", () => {
    expect(clean.ok).toBe(true);
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.findings.length).toBe(0);
    expect(clean.stats.rows).toBe(5);
    expect(clean.stats.overRows).toBe(0);
  });

  it("영문 표본도 같은 수치를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.findings.length).toBe(bad.findings.length);
    expect(cleanEn.score).toBe(100);
    expect(cleanEn.findings.length).toBe(0);
  });

  it("신호별 점수의 합이 총점이다", () => {
    const sum = AXES.reduce((s, a) => s + bad.axes[a.key], 0);
    expect(Math.abs(sum - bad.score)).toBeLessThan(0.11);
    for (const a of AXES) {
      expect(bad.axes[a.key]).toBeGreaterThanOrEqual(0);
      expect(bad.axes[a.key]).toBeLessThanOrEqual(a.max);
    }
  });

  it("건폐율·용적률 초과를 높음으로 짚는다", () => {
    const cover = bad.findings.find((f) => f.code === "cover_over");
    const far = bad.findings.find((f) => f.code === "far_over");
    expect(cover.severity).toBe("high");
    expect(cover.rows).toEqual([1, 3, 4]);
    expect(far.rows).toEqual([1, 3]);
  });

  it("조례가 법정 상한을 넘은 행을 짚는다", () => {
    const f = bad.findings.find((x) => x.code === "cover_law_over");
    expect(f.rows).toEqual([5]);
    expect(f.data.value).toBe(70);
    expect(f.data.law).toBe(60);
  });

  it("완화 사유와 상한을 함께 짚는다", () => {
    const noGround = bad.findings.find((f) => f.code === "relief_no_ground");
    const overCap = bad.findings.find((f) => f.code === "relief_over_cap");
    expect(noGround.rows).toEqual([9]);
    expect(overCap.rows).toEqual([10]);
    expect(overCap.data.cap).toBe(120);
  });

  it("가능 층수를 넘은 행을 짚는다", () => {
    const f = bad.findings.find((x) => x.code === "floors_over");
    expect(f.severity).toBe("high");
    expect(f.rows).toEqual([1, 2, 3, 5]);
  });

  it("기존 면적과 최종 면적의 어긋남을 짚는다", () => {
    const f = bad.findings.find((x) => x.code === "existing_over_building");
    expect(f.rows).toEqual([11]);
    expect(f.data.value).toBe(400);
    expect(f.data.total).toBe(300);
  });

  it("지적을 심각도 순으로 놓는다", () => {
    const order = { high: 0, med: 1, low: 2 };
    const ranks = bad.findings.map((f) => order[f.severity]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it("CSV로 같은 수의 행을 내보낸다", () => {
    const csv = toCsv(bad);
    expect(csv.split("\n").filter((l) => l.trim()).length).toBe(13);
    expect(csv.split("\n")[0]).toContain("건폐율");
    expect(csv).toContain("제2종일반주거지역");
  });

  it("등급 경계가 규칙과 맞는다", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(bandOf(95)).toBe("ready");
    expect(bandOf(80)).toBe("partial");
    expect(bandOf(95, true)).toBe("blocked");
    expect(fmtDate(Date.UTC(2026, 11, 10))).toBe("2026-12-10");
  });

  it("텍스트 판정 도우미가 있다", () => {
    expect(hasText("정자동")).toBe(true);
    expect(hasText("없음")).toBe(false);
  });
});
