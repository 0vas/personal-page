from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome",args=['--enable-unsafe-swiftshader'])
 for w,h,theme in [(1440,900,'dark'),(390,844,'light')]:
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('console',lambda m:errors.append(m.text) if 'Shader Error' in m.text else None)
  t.goto(f'http://127.0.0.1:4186/?lang=es&theme={theme}#/projects',wait_until='domcontentloaded')
  q=t.locator
  q('.cd-view canvas').wait_for(timeout=7000)
  for n in range(9,0,-1):
   q('.cd-links button').click()
   expect(q('.cd-credits')).to_be_visible()
   t.wait_for_timeout(450)
   assert not errors,errors
   if n==9:
    assert t.evaluate("performance.getEntriesByType('resource').some(e=>e.name.endsWith('/shadowclick.svg'))")
   q('.cd-view').screenshot(path=out/f'{w}-{n}.png')
   t.keyboard.press('Escape')
   q('.cd-title button').first.click()
   if w<500 and n==7:break
  print(w,'ok',flush=True)
  t.close()
