"""Single cold Chrome session. Compare production builds on the same machine."""
import os
from playwright.sync_api import sync_playwright

routes = {
    "profile": ".hs-hero",
    "career": ".hit",
    "community": "iframe",
    "speaking": ".tp-world svg",
    "projects": ".cd-view canvas",
    "education": ".niche",
    "certifications": ".sun-logo",
    "contact": ".light-card",
}
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.set_default_timeout(15000)
    page.add_init_script("""new MutationObserver(records => {
      for (const record of records) for (const node of record.removedNodes) {
        if (node.classList?.contains('opening-sequence')) window.introEnd = performance.now();
      }
    }).observe(document, {childList:true, subtree:true});""")
    page.goto(os.getenv("URL", "http://127.0.0.1:4186/") + "?lang=es&theme=dark#/profile",
              wait_until="domcontentloaded")
    for index, (name, selector) in enumerate(routes.items()):
        if index:
            page.locator(".cb-item").nth(index).click()
        page.locator(selector).first.wait_for()
        if not index:
            page.wait_for_selector(".opening-sequence", state="detached")
            print("Intro removed at (ms)", page.evaluate("window.introEnd"))
        page.wait_for_timeout(950)
        resources = page.evaluate("""() => {
            const data = performance.getEntriesByType('resource').map(r => [r.name,r.transferSize]);
            performance.clearResourceTimings();
            return data;
        }""")
        print("Initial + background" if name == "profile" else name, round(sum(size for _, size in resources) / 1024), "KiB")
        if name == "profile":
            page.wait_for_function("document.querySelectorAll('main[inert] .screen').length===7")
        if name == "projects":
            assert not any("/web/hyperion.webp" in url for url, _ in resources)
        if name == "certifications":
            lens = page.locator(".atlas-lens > span")
            lens.hover(position={"x": 70, "y": 100}, force=True)
            page.wait_for_function("document.querySelector('.atlas-lens > span').style.transform")
    browser.close()
