"""Academic activities are accessible from the collection in both languages."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    for w,h,lang,theme in [(1434,757,"es","dark"),(1024,720,"en","light"),(390,844,"es","light"),(320,680,"en","dark")]:
        page = browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,1000/w))
        page.add_init_script("sessionStorage.setItem('ovas-intro-v4','1')")
        page.goto(f"http://127.0.0.1:4186/?lang={lang}&theme={theme}#/education")
        q = page.locator
        q(".niche").first.wait_for()
        page.evaluate("document.fonts.ready")
        switch = q(".study-switch button")
        assert switch.count()==2
        page.screenshot(path=f"/tmp/books37-{w}.png")
        switch.last.click()
        expect(switch.last).to_have_attribute("aria-pressed","true")
        expect(q(".niche").first).to_be_hidden()
        cards=q(".study-activities article")
        expect(cards).to_have_count(3)
        for i,org in enumerate(["NIXVOID","GAME DEVS UNI","ACM — FIIS UNI"]):
            expect(cards.nth(i)).to_contain_text(org)
        page.wait_for_timeout(700)
        page.screenshot(path=f"/tmp/activities37-{w}.png")
        assert q(".study-activities").evaluate("e=>e.scrollWidth<=e.clientWidth && (innerWidth<761 || e.scrollHeight<=e.clientHeight)")
        assert cards.evaluate_all("els=>els.every(e=>e.scrollHeight<=e.clientHeight+1)")
        switch.first.click()
        q(".niche").first.click()
        expect(q(".archive-detail")).to_be_visible()
        page.keyboard.press("Escape")
        expect(switch.first).to_have_attribute("aria-pressed","true")
        print(w,"ok",flush=True)
        page.close()
