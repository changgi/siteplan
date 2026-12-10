#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 표 → 필터 → 단계 판 → 내보내기 → 영문판 → 모바일(Siteplan).

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.0"

    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def open_page(browser, url: str, wait_ready: bool = True, ctx_args: dict | None = None, tries: int = 3):
    """샌드박스에서 컨텍스트가 죽는 경우가 있어 새 컨텍스트로 3회까지 다시 연다."""
    last = None
    for i in range(tries):
        ctx = browser.new_context(**(ctx_args or {"viewport": {"width": 1920, "height": 1080}, "accept_downloads": True}))
        try:
            page = ctx.new_page()
            page.goto(url, wait_until="load", timeout=30000)
            if wait_ready:
                page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
            return ctx, page
        except Exception as exc:  # noqa: BLE001
            last = exc
            try:
                ctx.close()
            except Exception:
                pass
            time.sleep(0.8)
    raise RuntimeError(f"페이지 열기 실패({tries}회): {type(last).__name__}: {str(last)[:120]}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []
    err2: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print((" ✓ " if ok else " ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx, page = open_page(browser, url)
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        resp = page.evaluate("() => 200") and page.request.get(url)
        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 점수 81.1", page.inner_text("#score") == "81.1", page.inner_text("#score"))
        check("등급 B", page.inner_text("#grade") == "B", page.inner_text("#grade"))
        check("입력 상태", "12필지" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("발견 18건", page.locator("#findings li").count() == 18, str(page.locator("#findings li").count()))
        check("높음 11건", page.inner_text("#c-high") == "11", page.inner_text("#c-high"))
        check("보통 4건", page.inner_text("#c-med") == "4", page.inner_text("#c-med"))
        check("낮음 3건", page.inner_text("#c-low") == "3", page.inner_text("#c-low"))
        check("여덟 신호 막대", page.locator("#axis-bars .axis").count() == 8, str(page.locator("#axis-bars .axis").count()))
        check("행 막대 12", page.locator("#row-chart .srow").count() == 12, str(page.locator("#row-chart .srow").count()))
        check("면적표 12행", page.locator("#due-table tbody tr").count() == 12, str(page.locator("#due-table tbody tr").count()))
        check("면적표 붉은 칸", page.locator('#due-table td[data-k="over"]').count() >= 6, str(page.locator('#due-table td[data-k="over"]').count()))
        check("층수 표시", "/" in page.inner_text("#due-table"))
        check("단계 판 12행", page.locator("#stage-grid .qrow").count() == 12, str(page.locator("#stage-grid .qrow").count()))
        check("단계 칸 96", page.locator("#stage-grid .cell").count() == 96, str(page.locator("#stage-grid .cell").count()))
        check("표 12행", page.locator("#ident-table tbody tr").count() == 12, str(page.locator("#ident-table tbody tr").count()))
        check("필지 12", page.inner_text("#k-rows") == "12", page.inner_text("#k-rows"))
        check("대지면적 10,800㎡", page.inner_text("#k-site") == "10,800㎡", page.inner_text("#k-site"))
        check("건축면적 4,940㎡", page.inner_text("#k-building") == "4,940㎡", page.inner_text("#k-building"))
        check("상한 초과 3", page.inner_text("#k-over") == "3", page.inner_text("#k-over"))
        check("게이트 닫힘", "상한을 넘었거나" in page.inner_text("#gate"), page.inner_text("#gate"))
        check("보고서 5문장", page.locator("#report-body li").count() == 5, str(page.locator("#report-body li").count()))
        check("할 일 카드 3장", page.locator("#fix-cards .fixcard").count() == 3, str(page.locator("#fix-cards .fixcard").count()))
        check("건폐율 지적", "건폐율이 상한을 넘은" in page.inner_text("#findings"))
        check("용적률 지적", "용적률이 상한을 넘은" in page.inner_text("#findings"))
        check("완화 지적", "완화 사유 없이 상한을 올린" in page.inner_text("#findings"))
        check("층수 지적", "지을 수 있는 층수를 넘은" in page.inner_text("#findings"))
        check("단계 판 요약", "여덟 단계를 모두 채움" in page.inner_text("#stage-note"), page.inner_text("#stage-note"))

        if shots:
            page.screenshot(path=str(shots / "siteplan-01-bad-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        check("높음 필터 11건", page.locator("#findings li").count() == 11, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="med"]')
        check("보통 필터 4건", page.locator("#findings li").count() == 4, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="low"]')
        check("낮음 필터 3건", page.locator("#findings li").count() == 3, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        for code, want in (("cover", 3), ("floor", 3), ("limit", 1), ("relief", 2), ("change", 1)):
            page.click(f'.seg2[data-code="{code}"]')
            page.wait_for_timeout(150)
            got = page.locator("#ident-table tbody tr").count()
            check(f"{code} 필터 {want}행", got == want, str(got))
        page.click('.seg2[data-code="all"]')
        page.wait_for_timeout(150)

        with page.expect_download(timeout=20000) as dl:
            page.click("#export-md")
        check("Markdown 내려받기", dl.value.suggested_filename == "siteplan-report.md", dl.value.suggested_filename)
        with page.expect_download(timeout=20000) as dl2:
            page.click("#export-csv")
        check("CSV 내려받기", dl2.value.suggested_filename == "siteplan-rows.csv", dl2.value.suggested_filename)
        with page.expect_download(timeout=20000) as dl3:
            page.click("#export-json")
        check("JSON 내려받기", dl3.value.suggested_filename == "siteplan-report.json", dl3.value.suggested_filename)

        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=20000)
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("상한 안 표본 100.0", page.inner_text("#score") == "100.0", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+", page.inner_text("#grade"))
        check("지적 0건", page.locator("#findings .finding--empty").count() == 1)
        check("상한 초과 0", page.inner_text("#k-over") == "0", page.inner_text("#k-over"))
        check("상한 안 표본 게이트", "상한 안에서 계산이 맞는" in page.inner_text("#gate"), page.inner_text("#gate"))

        ctx2, page2 = open_page(browser, url + "?lang=en")
        page2.on("console", lambda m: err2.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: err2.append(str(e)))
        body = page2.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.001 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 81.1", page2.inner_text("#score") == "81.1", page2.inner_text("#score"))
        check("영문판 lang=en", page2.evaluate("document.documentElement.lang") == "en")
        check("영문판 낱말", "parcels" in page2.inner_text("#input-status"), page2.inner_text("#input-status"))
        check("영문판 보고서", "eight signals" in page2.inner_text("#report-body"), page2.inner_text("#report-body")[:60])
        check("영문 신호 이름", "Coverage" in page2.inner_text("#axis-bars"), page2.inner_text("#axis-bars")[:60])
        check("영문 면적표", "Storeys" in page2.inner_text("#due-table"), page2.inner_text("#due-table")[:60])
        check("영문판 콘솔 0", len(err2) == 0, "; ".join(err2[:2]))
        if shots:
            page2.screenshot(path=str(shots / "siteplan-01-bad-en-1920.png"), full_page=True)

        try:
            ctx2.close()
            ctx.close()
        except Exception:
            pass
        browser.close()
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        m, mp = open_page(browser, url, wait_ready=False,
                          ctx_args={"viewport": {"width": 390, "height": 844}, "is_mobile": True, "has_touch": True})
        mp.wait_for_timeout(1200)
        over = mp.evaluate("() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390px 넘침 0", over <= 0, f"{over}px")
        if shots:
            mp.screenshot(path=str(shots / "siteplan-01-bad-390.png"), full_page=True)
        browser.close()

    check("콘솔 오류 0", len([e for e in errors if "favicon" not in e.lower()]) == 0, "; ".join(errors[:3]))
    ok = sum(1 for _, passed, _ in results if passed)
    print(f"\n{ok}/{len(results)} 통과")
    httpd.shutdown()
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
