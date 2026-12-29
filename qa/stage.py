"""Verify stage framing and current credential highlighting."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import sys,re
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h,lang,theme in [(1440,900,'es','dark'),(1280,720,'en','light'),(390,844,'es','light'),(320,680,'en','dark')]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,900/w),reduced_motion='reduce')
  t.set_default_timeout(4000)
  t.goto(f'http://127.0.0.1:4186/?lang={lang}&theme={theme}#/speaking',wait_until='domcontentloaded')
  q=t.locator
  q('.tour-globe svg').first.wait_for()
  q('.scene-speaking').evaluate('img=>img.decode()')
  assert q('.scene-speaking').evaluate("img=>getComputedStyle(img).objectPosition.endsWith('100%')")
  t.wait_for_timeout(500)
  t.screenshot(path=out/f's{w}.png')
  q('.cb-item').nth(1).click()
  expect(q('.hanger[data-current=true]')).to_have_count(1)
  current=q('.hanger[data-current=true]')
  expect(current.locator('.hit')).to_have_accessible_name(re.compile('Cobre.*PRESENT'))
  t.wait_for_timeout(350)
  t.screenshot(path=out/f'c{w}.png')
  current.locator('.hit').click()
  expect(q('.record-top .current-period')).to_contain_text('PRESENT')
  t.keyboard.press('Escape')
  q('.record-list').click()
  expect(q('.tl-item.active .tl-org')).to_contain_text('COBRE')
  print(w,'ok',flush=True)
  t.close()
