from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h in [(1440,900),(390,844),(320,680),(1280,720),(768,1024)]:
  for lay in ['duo','focus']:
   t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,980/w),reduced_motion='reduce')
   t.set_default_timeout(4500)
   errors=[]
   t.on('pageerror',lambda e:errors.append(str(e)))
   t.goto(f'http://127.0.0.1:4186/?lang=es&theme=dark&layout={lay}#/speaking',wait_until='domcontentloaded')
   q=t.locator
   q('.tour-globe svg').first.wait_for()
   expect(q('.tp-places button')).to_have_count(3)
   for i,label in enumerate(['EE. UU.','JAPÓN','ALEMANIA']):
    q('.tp-places button').nth(i).click()
    expect(q('.globe-marker.active')).to_contain_text(label)
   q('.tp-places button').first.click()
   def shot(n):
    t.wait_for_timeout(300)
    assert q('.screen').evaluate('e=>e.clientWidth===e.scrollWidth')
    if w>900:
     top,bottom=t.locator('.tp-slide').evaluate('e=>[e.getBoundingClientRect().top,e.getBoundingClientRect().bottom]')
     assert q('.tp-steps').evaluate('e=>e.getBoundingClientRect().bottom')<top
     assert q('.season-links').evaluate('e=>e.getBoundingClientRect().top')>bottom
    t.screenshot(path=out/f'{lay}{w}{n}.png')
   shot('a')
   if w<=900 and lay=='focus':
    q('.view-switch button').last.click()
    shot('b')
   q('select').select_option('1')
   expect(q('.tp-story h2')).to_contain_text("F13")
   shot('c')
   print(lay,w,q('.screen').evaluate('e=>e.scrollHeight-e.clientHeight'),round(q('.tp-media').bounding_box()['height']),errors,flush=True)
   q('.tp-year').last.click()
   expect(q('select option')).to_have_count(3)
   q('.tp-steps button').first.click()
   t.close()
