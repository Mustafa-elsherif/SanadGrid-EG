"""Exercise the public build on desktop and mobile, without external services."""

import os
import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright


def exercise(page, width):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(12000)
    page.goto(f"http://127.0.0.1:{http.server_port}/",wait_until="networkidle")
    page.wait_for_selector("article b")
    assert page.locator("article").count()==4
    page.locator('select').first.select_option(index=1)
    page.wait_for_function("location.hash.startsWith('#1-')")
    page.reload(wait_until="networkidle")
    page.wait_for_selector("tbody tr")
    assert page.locator("select").first.evaluate("el=>el.selectedIndex")==1
    page.fill("#search","no-matches-123456")
    assert page.locator("tbody tr").count()==0
    page.fill("#search","")
    with page.expect_download() as download:
        page.click("#export")
    assert download.value.suggested_filename.endswith(".csv")
    page.click("#reset")
    page.wait_for_function("document.querySelector('select').selectedIndex===0")
    page.evaluate("window.scrollTo(0,0)")
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    assert not errors, errors
    if os.getenv("CAPTURE") and width == 1280:
        page.screenshot(path="docs/images/live.png",full_page=True)


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory="_site")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as http:
        Thread(target=http.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(
                    executable_path=os.getenv("CHROME_BIN") or shutil.which("google-chrome")
                )
                for size in [(390,844),(1280,900)]:
                    tab=browser.new_page(viewport=dict(zip(("width","height"),size,strict=True)))
                    exercise(tab,size[0])
                    print("Passed",size)
                    tab.close()
                browser.close()
        finally:
            http.shutdown()
