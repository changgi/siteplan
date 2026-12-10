#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Postline 표본 대장(KO/EN)을 만든다. 모두 가상의 기관·사람·번호입니다."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent

HEAD_KO = ["관리번호", "발송일", "우편종류", "수신처", "수신인", "주소", "담당자", "등기번호", "요금",
           "배달일", "수령인", "수령방법", "배달증명서", "수령증번호", "반송사유", "반송일", "재발송일",
           "비밀구분", "봉인", "증빙보관", "보존연한", "비고"]
HEAD_EN = ["Ref no", "Sent on", "Postal type", "Recipient org", "Recipient unit", "Address", "Clerk",
           "Registration no", "Postage", "Delivered on", "Received by", "Receipt method", "Proof of delivery",
           "Receipt no", "Return reason", "Returned on", "Resent on", "Class", "Seal", "Evidence kept",
           "Retention (yr)", "Note"]

# no, sent, kind, org, unit, addr, clerk, regno, fee, delivered, receiver, method, proof, receipt, reason, returned, resent, class, seal, evidence, retention
CLEAN = [
    ["2026-1201", "2026-11-02", "등기", "성남시 수정구청", "민원여권과", "성남시 수정구 수정로 123", "김주무", "6123456789012", 2030, "2026-11-04", "박민수", "본인", "해당없음", "R-1201", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1202", "2026-11-03", "등기", "성남시 분당구청", "건축과", "성남시 분당구 불정로 45", "이주무", "6123456789029", 2030, "2026-11-05", "최영희", "본인", "해당없음", "R-1202", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1203", "2026-11-03", "일반", "국가기록원", "기록정책과", "대전 유성구 대학로 88", "박주무", "", 430, "", "", "", "해당없음", "", "", "", "", "일반", "", "보관", 1],
    ["2026-1204", "2026-11-04", "내용증명", "한국저작권위원회", "권리보호팀", "진주시 충의로 2", "정주무", "6123456789037", 2930, "2026-11-06", "김철수", "본인", "수령", "R-1204", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1205", "2026-11-05", "등기", "성남시 중원구청", "세무과", "성남시 중원구 성남대로 10", "한주무", "6123456789045", 2030, "2026-11-07", "윤지훈", "본인", "해당없음", "R-1205", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1206", "2026-11-05", "등기", "경기도교육청", "재무과", "수원시 팔달구 매산로 20", "오주무", "6123456789053", 2030, "2026-11-09", "장미란", "본인", "해당없음", "R-1206", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1207", "2026-11-06", "등기", "고양시 일산동구청", "경제지원과", "고양시 일산동구 중앙로 30", "윤주무", "6123456789061", 2030, "2026-11-10", "배성민", "본인", "해당없음", "R-1207", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1208", "2026-11-06", "배달증명", "성남시 상수도사업소", "요금과", "성남시 중원구 둔촌대로 40", "문주무", "6123456789078", 2430, "2026-11-09", "서지연", "본인", "수령", "R-1208", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1209", "2026-11-09", "등기", "용인시 처인구청", "건설과", "용인시 처인구 중부대로 50", "임주무", "6123456789086", 2030, "2026-11-12", "남궁석", "대리(배우자)", "해당없음", "R-1209", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1210", "2026-11-10", "등기", "안양시 만안구청", "위생과", "안양시 만안구 만안로 60", "강주무", "6123456789094", 2030, "2026-11-13", "조은비", "본인", "해당없음", "R-1210", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1211", "2026-11-10", "일반", "국가기록원", "보존서비스과", "대전 유성구 대학로 88", "김주무", "", 430, "", "", "", "해당없음", "", "", "", "", "일반", "", "보관", 1],
    ["2026-1212", "2026-11-11", "등기", "성남시 수정구청", "회계과", "성남시 수정구 수정로 123", "이주무", "6123456789108", 2030, "2026-11-13", "황보라", "본인", "해당없음", "R-1212", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1213", "2026-11-12", "등기", "광주시청", "허가과", "광주시 경안천로 70", "박주무", "6123456789116", 2030, "2026-11-16", "구자철", "본인", "해당없음", "R-1213", "", "", "", "일반", "봉인", "보관", 3],
    ["2026-1214", "2026-11-13", "등기", "화성시청", "감사담당관", "화성시 남양읍 시청로 2", "정주무", "6123456789124", 2030, "2026-11-17", "박진영", "본인", "해당없음", "R-1214", "", "", "", "대외비", "봉인", "보관", 3],
]

# 잘못 적힌 표본 — 행 번호(1부터) → {열: 값}
FAULTS = {
    2: {"배달일": "2026-11-13", "수령증번호": "", "증빙보관": "", "비고": "배달까지 10일, 수령증 미기재"},
    3: {"담당자": "", "보존연한": "", "비고": "담당자·보존연한 공란"},
    4: {"보존연한": "", "비고": "보존연한 공란"},
    5: {"등기번호": "", "수령증번호": "", "비고": "등기인데 등기번호 없음"},
    6: {"등기번호": "61234567890", "수령증번호": "", "증빙보관": "", "비고": "등기번호 11자리"},
    7: {"담당자": "", "배달일": "", "수령인": "", "수령방법": "", "비고": "발송 34일 지나도 배달 확인 없음"},
    8: {"배달증명서": "미수령", "수령증번호": "", "비고": "배달증명서 미수령"},
    9: {"반송사유": "수취인 불명", "반송일": "2026-11-11", "재발송일": "", "비고": "반송 뒤 재발송 없음"},
    10: {"담당자": "", "반송사유": "주소 불명", "반송일": "2026-11-12", "재발송일": "2026-11-22", "비고": "재발송 10일 소요"},
    11: {"요금": 0, "비고": "요금 0원"},
    12: {"요금": 500, "비고": "등기 단가와 1,530원 차이"},
    13: {"주소": "", "수령인": "", "담당자": "", "비고": "주소·수령인·담당자 공란"},
    14: {"봉인": "미봉인", "보존연한": "", "비고": "대외비인데 봉인 표시 없음"},
}

NAMES = {
    "성남시 수정구청": "Seongnam Sujeong-gu Office", "성남시 분당구청": "Seongnam Bundang-gu Office",
    "국가기록원": "National Archives of Korea", "한국저작권위원회": "Korea Copyright Commission",
    "성남시 중원구청": "Seongnam Jungwon-gu Office", "경기도교육청": "Gyeonggi Provincial Office of Education",
    "고양시 일산동구청": "Goyang Ilsandong-gu Office", "성남시 상수도사업소": "Seongnam Waterworks Office",
    "용인시 처인구청": "Yongin Cheoin-gu Office", "안양시 만안구청": "Anyang Manan-gu Office",
    "광주시청": "Gwangju City Hall", "화성시청": "Hwaseong City Hall",
    "민원여권과": "Civil Service & Passport Div.", "건축과": "Building Div.", "기록정책과": "Records Policy Div.",
    "권리보호팀": "Rights Protection Team", "세무과": "Tax Div.", "재무과": "Finance Div.",
    "경제지원과": "Economic Support Div.", "요금과": "Billing Div.", "건설과": "Construction Div.",
    "위생과": "Sanitation Div.", "보존서비스과": "Preservation Services Div.", "회계과": "Accounting Div.",
    "허가과": "Permits Div.", "감사담당관": "Audit Office",
    "성남시 수정구 수정로 123": "123 Sujeong-ro, Sujeong-gu, Seongnam", "성남시 분당구 불정로 45": "45 Buljeong-ro, Bundang-gu, Seongnam",
    "대전 유성구 대학로 88": "88 Daehak-ro, Yuseong-gu, Daejeon", "진주시 충의로 2": "2 Chungui-ro, Jinju",
    "성남시 중원구 성남대로 10": "10 Seongnam-daero, Jungwon-gu, Seongnam", "수원시 팔달구 매산로 20": "20 Maesan-ro, Paldal-gu, Suwon",
    "고양시 일산동구 중앙로 30": "30 Jungang-ro, Ilsandong-gu, Goyang", "성남시 중원구 둔촌대로 40": "40 Dunchon-daero, Jungwon-gu, Seongnam",
    "용인시 처인구 중부대로 50": "50 Jungbu-daero, Cheoin-gu, Yongin", "안양시 만안구 만안로 60": "60 Manan-ro, Manan-gu, Anyang",
    "광주시 경안천로 70": "70 Gyeongancheon-ro, Gwangju", "화성시 남양읍 시청로 2": "2 Cheong-ro, Namyang-eup, Hwaseong",
    "김주무": "Kim", "이주무": "Lee", "박주무": "Park", "정주무": "Jung", "한주무": "Han", "오주무": "Oh",
    "윤주무": "Yun", "문주무": "Mun", "임주무": "Im", "강주무": "Kang",
    "박민수": "Park Minsu", "최영희": "Choi Younghee", "김철수": "Kim Cheolsu", "윤지훈": "Yun Jihun",
    "장미란": "Jang Miran", "배성민": "Bae Seongmin", "서지연": "Seo Jiyun", "남궁석": "Namgung Seok",
    "조은비": "Jo Eunbi", "황보라": "Hwang Bora", "구자철": "Gu Jacheol", "박진영": "Park Jinyoung",
    "등기": "Registered", "일반": "Ordinary", "내용증명": "Content-certified", "배달증명": "Delivery proof",
    "본인": "In person", "대리(배우자)": "Proxy (spouse)", "수령": "Received", "미수령": "Not received",
    "해당없음": "N/A", "봉인": "Sealed", "미봉인": "Not sealed", "보관": "Kept", "일반 ": "Normal", "대외비": "Restricted",
    "수취인 불명": "Addressee unknown", "주소 불명": "Address unknown",
    "배달까지 10일, 수령증 미기재": "10 days to deliver, no receipt no.",
    "담당자·보존연한 공란": "Clerk and retention blank",
    "보존연한 공란": "Retention blank",
    "등기인데 등기번호 없음": "Registered mail with no registration no.",
    "등기번호 11자리": "Registration no. has 11 digits",
    "발송 34일 지나도 배달 확인 없음": "No delivery proof 34 days after posting",
    "배달증명서 미수령": "Delivery proof not received",
    "반송 뒤 재발송 없음": "Returned, never resent",
    "재발송 10일 소요": "Resent after 10 days",
    "요금 0원": "Postage zero",
    "등기 단가와 1,530원 차이": "KRW 1,530 below the registered rate",
    "주소·수령인·담당자 공란": "Address, receiver and clerk blank",
    "대외비인데 봉인 표시 없음": "Restricted mail with no seal",
}

CLASS = {"일반": "Normal", "대외비": "Restricted", "비밀": "Secret"}


def build(faults: dict) -> list[list]:
    rows = []
    for i, r in enumerate(CLEAN, start=1):
        row = dict(zip(HEAD_KO, list(r) + [""] * (len(HEAD_KO) - len(r))))
        for k, v in faults.get(i, {}).items():
            row[k] = v
        rows.append([row[h] for h in HEAD_KO])
    return rows


def to_en(rows: list[list]) -> list[list]:
    out = []
    for r in rows:
        d = dict(zip(HEAD_KO, r))
        d["수신처"] = NAMES.get(d["수신처"], d["수신처"])
        d["수신인"] = NAMES.get(d["수신인"], d["수신인"])
        d["주소"] = NAMES.get(d["주소"], d["주소"])
        d["담당자"] = NAMES.get(d["담당자"], d["담당자"])
        d["우편종류"] = NAMES.get(d["우편종류"], d["우편종류"])
        d["수령방법"] = NAMES.get(d["수령방법"], d["수령방법"])
        d["배달증명서"] = NAMES.get(d["배달증명서"], d["배달증명서"])
        d["반송사유"] = NAMES.get(d["반송사유"], d["반송사유"])
        d["봉인"] = NAMES.get(d["봉인"], d["봉인"])
        d["증빙보관"] = NAMES.get(d["증빙보관"], d["증빙보관"])
        d["수령인"] = NAMES.get(d["수령인"], d["수령인"])
        d["비밀구분"] = CLASS.get(d["비밀구분"], d["비밀구분"])
        d["비고"] = NAMES.get(d["비고"], d["비고"])
        out.append([d[h] for h in HEAD_KO])
    return out


def csv(head, rows):
    def q(v):
        s = "" if v is None else str(v)
        return '"' + s.replace('"', '""') + '"' if any(c in s for c in ',"\n') else s
    return "\n".join([",".join(q(h) for h in head)] + [",".join(q(v) for v in r) for r in rows]) + "\n"


def block(name, head, rows):
    lines = [f"const {name} = [", f"  /* {head[0]} … {head[-1]} */"]
    for r in rows:
        lines.append("  [" + ", ".join(json.dumps(str(v), ensure_ascii=False) for v in r) + "],")
    lines.append("];")
    return "\n".join(lines)


def main():
    bad, clean = build(FAULTS), build({})
    bad_en, clean_en = to_en(bad), to_en(clean)
    src = f"""/* 표본 우편·등기 발송 대장 — 모두 가상의 기관·사람·번호입니다. 실제 기관의 대장이 아닙니다. */
const HEAD_KO = {json.dumps(HEAD_KO, ensure_ascii=False)};
const HEAD_EN = {json.dumps(HEAD_EN, ensure_ascii=False)};

{block("BAD_KO", HEAD_KO, bad)}
{block("BAD_EN", HEAD_EN, bad_en)}
{block("CLEAN_KO", HEAD_KO, clean)}
{block("CLEAN_EN", HEAD_EN, clean_en)}

const join = (head, rows) =>
  [head.join(","), ...rows.map((r) => r.map((v) => (/[",\\n]/.test(String(v)) ? `"${{String(v).replace(/"/g, '""')}}"` : String(v))).join(","))].join("\\n") + "\\n";

export const SAMPLE_BAD_KO = join(HEAD_KO, BAD_KO);
export const SAMPLE_CLEAN_KO = join(HEAD_KO, CLEAN_KO);
export const SAMPLE_BAD_EN = join(HEAD_EN, BAD_EN);
export const SAMPLE_CLEAN_EN = join(HEAD_EN, CLEAN_EN);

export function sample(kind, lang = "ko") {{
  const e = lang === "en";
  if (kind === "clean") return e ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return e ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}}

export const SAMPLE_META = {{ items: {len(bad)}, fields: {len(HEAD_KO)} }};
"""
    (ROOT / "data" / "samples.js").write_text(src, encoding="utf-8")
    print("wrote data/samples.js", len(bad), "rows")


if __name__ == "__main__":
    main()
