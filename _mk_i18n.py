#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 노드(data/_nodes.json)에 영어판을 짝지어 i18n.js 와 data/i18n-pairs.json 을 만든다.

사전은 노드 순서와 무관한 key→value 표다. 빠진 키가 있으면 개수와 함께 알려 준다.
사용법: python3 _mk_i18n.py          (검사만)
        python3 _mk_i18n.py --write  (두 파일을 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent

TITLE_EN = "Siteplan — how much a lot will carry"
META_EN = {
    "og:locale": "en_US",
    "og:title": "How much a lot will carry",
    "og:description": "Coverage, floor area ratio, statutory limits, relief and buildable storeys — a site table judged by eight signals.",
    "twitter:title": "Siteplan — how much a lot will carry",
    "twitter:description": "Coverage, FAR, ordinance limits, relief and buildable storeys, checked from one site table.",
    "og:image:alt": "Siteplan screen — eight signals on one lot's coverage and floor area ratio",
}

DICT = {
"Siteplan — 땅 한 장에 얼마나 지을 수 있나": TITLE_EN,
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
"건폐율은 대지면적에 대한 건축면적의 비율이고, 용적률은 지상층 연면적의 비율입니다. 두 비율의 상한은 용도지역마다 국토계획법 시행령이 정하고, 실제 적용값은 시·군 도시·군계획조례가 그 범위 안에서 정합니다. 이 도구는 대지 표 한 장을 여덟 신호에 견주어, 조례 상한을 넘은 필지, 제외면적의 사유가 빠진 필지, 완화 사유 없이 상한을 올린 필지, 두 상한으로는 나올 수 없는 층수를 행 번호로 먼저 짚습니다. 표는 저장되지도 전송되지도 않습니다.":
    "Coverage is the footprint divided by the site area; the floor area ratio is the above-ground floor area divided by the same site. The National Land Planning Act Enforcement Decree sets the ceiling for each use zone, and the city or county ordinance sets the applied figure within it. This tool sets one site table against eight signals and points, row by row, to a parcel over the ordinance limit, a parcel that deducted floor area without saying why, a parcel that raised its limit without a statutory ground, and a storey count the two limits cannot produce. The table is neither stored nor sent.",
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
"머리글 한 줄과 필지당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 용도지역은 주거·상업·공업·녹지·관리·농림·자연환경보전 일곱 계열, 스물한 가지 가운데 하나로 적고, 조례 건폐율·용적률은 시·군 조례의 값을, 대지면적·건축면적은 ㎡ 단위로 적습니다. 지상층 연면적은 각 층 바닥면적의 합계이고, 여기서 뺀 제외면적은 지하층·지상 주차·피난안전구역·경사지붕 대피공간 가운데 무엇인지 사유에 적습니다. 완화를 적용했다면 사유와 완화율을 함께 적습니다. 판정 기준일은 2026-12-10입니다. 표는 브라우저 안에서만 읽습니다.":
    "One header line and one line per parcel. Commas and tabs both work, and a table copied from a spreadsheet pastes in. Write one of the 21 use zones (seven families: residential, commercial, industrial, green, management, agricultural, conservation), the coverage and FAR the city or county ordinance applies, and site and building areas in square metres. The above-ground floor area is the sum of each storey's floor area; for anything deducted from it, say whether it is a basement, surface parking, a refuge floor or a roof refuge. If relief was applied, record the ground and the rate. The reference date is 2026-12-10. The table is read inside the browser only.",
"대지·건축물 표": "Site and building table",
"표 파일 고르기": "Choose a table file",
"표본 — 어긋난 표": "Sample — a table that fails",
"표본 — 상한 안에 드는 표": "Sample — a table within the limits",
"검산하기": "Check",
"비우기": "Clear",
"머리글 예 — 관리번호, 소재지, 용도지역, 지구·구역, 대지면적, 조례 건폐율, 조례 용적률, 건축면적, 지상층 연면적, 제외면적, 제외사유, 층수, 완화사유, 완화율, 허가일, 근거, 담당, 기존건축면적, 기존연면적, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.":
    "Header example — ref no, site address, zone, district, site area, coverage limit, FAR limit, building area, gross floor area, excluded area, exclusion, floors, relief, relief rate, permit date, basis, officer, existing building area, existing floor area, note. Slightly different names are recognised, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 표는 상한 안에서 계산이 맞는가": "Does the arithmetic fit inside the limits",
"여덟 신호는 각각 다른 자리를 봅니다. 대지 기준은 소재지·용도지역·대지면적·조례 상한이 있는가, 건폐율은 건축면적이 대지면적을 넘지 않고 상한 안에 있는가, 용적률은 지상층 연면적에서 제외면적을 뺀 값이 상한 안에 있고 제외 사유가 건축법이 정한 네 가지인가, 법정 상한은 조례 값이 법정 범위 안에 있는가, 지을 수 있는 규모는 최대 건축면적·최대 연면적·가능 층수와 설계 층수가 맞는가, 완화·특례는 사유와 완화율이 유형별 상한 안에 있는가, 근거·기록은 토지이용계획·조례 조문·허가일·담당자가 있는가, 변경·증축은 기존 면적과 최종 면적이 맞는가입니다. 각 신호는 그 신호에 걸린 필지의 비율만큼 점수를 잃습니다.":
    "Each signal looks somewhere else. Site basis: is there an address, a zone, a site area and an ordinance limit. Coverage: does the footprint stay under the site area and the limit. FAR: does the floor area minus deductions stay under the limit, and are the deductions one of the four the Building Act allows. Statutory limit: does the ordinance figure sit inside the statutory range. Buildable envelope: do the maximum footprint, maximum floor area and buildable storeys match the design. Relief: is there a ground and a rate inside the cap for that ground. Evidence: land use plan, ordinance article, permit date and officer. Change: do the existing and final areas fit. Each signal loses points in proportion to the parcels it flags.",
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
"막대 하나가 필지 하나이고, 길이는 그 행이 여덟 신호에 얼마나 걸렸는지입니다. 그 아래 표가 이 도구의 중심입니다 — 용도지역, 건폐율과 용적률의 계산값과 상한, 층수와 가능 층수, 완화율을 나란히 놓고 상한을 넘은 칸을 붉게 표시합니다. 마지막 단계 판은 필지마다 여덟 단계를 놓고 계산이 끝난 단계를 채웁니다.":
    "One bar is one parcel, and its length is how far the row got through the eight signals. The table below is the heart of the tool: zone, computed coverage and FAR against their limits, storeys against buildable storeys, and the relief rate — with any cell over a limit in red. The stage board at the end lays the eight stages beside each parcel and fills the ones the calculation reached.",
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
"점수를 가장 많이 잃은 신호부터 정합니다. 조례 상한이 비었으면 토지이용계획 확인서와 조례 조문에서 채우고, 건폐율이 넘으면 건축면적을 외벽 중심선으로 다시 잽니다. 용적률은 지하층·주차·피난안전구역·대피공간만 빼고 다시 계산하고, 완화를 적용했다면 법에 정한 사유와 유형별 상한(120·140·200%)을 확인합니다. 고친 뒤 같은 표를 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.":
    "Start with the signal that lost the most. If an ordinance limit is blank, fill it from the land use plan and the ordinance. If coverage is over, re-measure the footprint on the outer wall centre line. Recompute the FAR deducting only basement, parking, refuge floor and roof refuge, and if relief was applied, check the statutory ground and the cap for that ground (120, 140 or 200%). After fixing, put the same table back in and record how the score and the findings moved.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 필지 가운데 몇 필지인지, 어떤 법정 상한과 기준일로 셈했는지를 함께 적습니다. 이 보고서는 인허가 가능 여부를 새로 판정하지 않고, 허가권자에게 가기 전에 다시 볼 자리를 정리할 뿐입니다.":
    "It says how many out of how many, and which statutory limits and reference date the figures used. The report does not decide whether a permit will issue; it lists what to look at again before going to the permitting authority.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it does not",
"건폐율·용적률의 상한은 용도지역과 조례가 정한다": "The zone and the ordinance set the ceiling",
"국토계획법 제77조·제78조와 같은 법 시행령 제84조·제85조는 21개 용도지역마다 건폐율 상한과 용적률 범위를 정하고, 실제 적용 비율은 시·군 도시·군계획조례가 그 범위 안에서 정하도록 합니다. 예를 들어 제2종일반주거지역은 건폐율 60% 이하, 용적률 100~250%이고, 계획관리지역은 건폐율 40% 이하, 용적률 50~100%입니다. 그래서 이 도구는 조례 값을 입력받고, 그 값이 법정 범위를 벗어나면 따로 짚습니다.":
    "Articles 77 and 78 of the National Land Planning Act and articles 84 and 85 of its Enforcement Decree set a coverage ceiling and an FAR range for each of the 21 use zones, and leave the applied ratio to the city or county urban planning ordinance within that range. Class 2 general residential, for example, allows coverage up to 60% and an FAR of 100–250%; planning management allows 40% and 50–100%. So this tool takes the ordinance figure as input and flags it separately when it falls outside the statutory range.",
"용적률에서 빼는 면적은 네 가지뿐이다": "Only four areas come out of the floor area",
"건축법 시행령 제119조제1항제4호는 용적률을 산정할 때 지하층의 면적, 지상층의 주차용(부속용도) 면적, 초고층·준초고층 건축물의 피난안전구역 면적, 경사지붕 아래 대피공간의 면적을 연면적에서 제외합니다. 발코니 확장이나 설비 공간처럼 다른 이유로 뺀 면적은 제외 사유로 인정되지 않습니다. 이 도구는 제외면적에 사유가 있는지, 그 사유가 네 가지 가운데 하나인지 봅니다.":
    "Article 119(1)(4) of the Building Act Enforcement Decree excludes four areas when the FAR is computed: basement floor area, above-ground parking (as an accessory use), refuge floors in high-rise and quasi-high-rise buildings, and the refuge space under a sloped roof. Area deducted for any other reason — an expanded balcony or a plant space — is not an allowed deduction. This tool checks that a deduction has a stated ground and that the ground is one of the four.",
"완화는 사유가 있을 때만, 상한 안에서": "Relief only on a ground, only within the cap",
"시행령은 공공임대주택 120%, 방재지구 140%, 공원·광장에 접한 상업지역 건축물 등 120%, 공공시설부지 제공 200%처럼 유형별 완화 상한을 둡니다. 사유 없이 완화율만 올려 적으면 그 계산은 근거가 없고, 유형별 상한을 넘겨도 마찬가지입니다. 이 도구는 완화 사유와 완화율을 함께 보고, 둘 중 하나만 있거나 상한을 넘으면 행 번호로 짚습니다. 지구단위계획·건축협정·경관심의는 세지 않습니다.":
    "The Enforcement Decree sets a cap for each kind of relief — public rental housing 120%, a disaster prevention district 140%, a commercial building fronting a park or plaza 120%, a site provided for public facilities 200%. A rate raised with no ground has no basis in the calculation, and neither has one above its cap. This tool reads the ground and the rate together and flags a row where only one is present or the cap is exceeded. District unit plans, building agreements and design review are not counted.",
"낮은 점수는 “이 표의 계산으로는 상한을 확인할 수 없다”는 뜻입니다. 인허가 가능 여부, 조례의 세부 조문, 지구단위계획·건축협정·경관심의를 새로 판정하는 것이 아니며, 건축사와 허가권자의 판단이 우선합니다. 토지이용계획 확인서와 조례 원문이 이 표보다 앞섭니다. 이 페이지는 감사나 평가가 아닙니다.":
    "A low score means the table's arithmetic cannot confirm the limits. It does not decide whether a permit will issue, nor the detail of the ordinance or of district unit plans, building agreements and design review; the architect and the permitting authority come first. The land use plan and the ordinance text stand ahead of this table. This page is not an audit or an evaluation.",
"대지면적·건축면적·연면적과 용도지역별 법정 상한, 조례 건폐율·용적률을 여덟 신호와 견주어, 상한을 넘은 필지와 근거가 빠진 필지를 행 번호로 짚는 정적 페이지입니다. 표를 저장하거나 어디로 보내지 않습니다.":
    "A static page that sets site area, footprint and floor area, the statutory ceiling for each zone and the ordinance coverage and FAR against eight signals, and points by row number to a parcel over a limit or missing its basis. It neither stores nor sends the table.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "How to use",
"MIT 라이선스": "MIT licence",
"만든 사람": "About the author",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
}


def main() -> int:
    nodes = json.loads((ROOT / "data" / "_nodes.json").read_text(encoding="utf-8"))
    nodes = list(dict.fromkeys(nodes))
    missing = [n for n in nodes if n not in DICT]
    extra = [k for k in DICT if k not in nodes]
    if missing:
        print(f"누락 {len(missing)}개 / 노드 {len(nodes)}개")
        for m in missing[:12]:
            print("  -", m[:70])
        return 1
    if extra:
        print(f"참고: 노드에 없는 키 {len(extra)}개 — {extra[:3]}")
    pairs = {n: DICT[n] for n in nodes}
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    body = json.dumps(pairs, ensure_ascii=False, indent=1)
    tail = (ROOT / "data/i18n-runtime.txt").read_text(encoding="utf-8")
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  """ + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
