from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h in [(1280,720),(390,844),(1440,900),(320,680)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,930/w),reduced_motion='reduce')
  t.set_default_timeout(4000)
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark&talk=devopsdays-medellin-2026#/speaking',wait_until='domcontentloaded')
  q=t.locator
  for idx in range(2):
   photo=q('.tp-media img')
   photo.scroll_into_view_if_needed()
   photo.evaluate('e=>e.decode()')
   assert photo.evaluate('e=>getComputedStyle(e).objectFit==="contain"'), 'cropped image'
   assert q('.tp-media').bounding_box()['height']>=min(200,w*.48)
   assert q('.tp-steps').evaluate("e=>e.getBoundingClientRect().bottom<=document.querySelector('.tp-media').getBoundingClientRect().top")
   assert q('.screen').evaluate('e=>e.scrollWidth<=e.clientWidth')
   t.screenshot(path=out/f'{w}-{idx}.png')
   photo.click()
   expect(q('dialog[open]')).to_be_visible()
   expect(q('dialog img')).to_have_attribute('src',photo.evaluate('e=>e.currentSrc'))
   t.keyboard.press('Escape')
   expect(q('dialog[open]')).to_have_count(0)
   q('.tp-steps button').last.click()
  print(w,'ok',flush=True)
  t.close()
