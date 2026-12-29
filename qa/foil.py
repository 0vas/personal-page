from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for w,h in [(1440,900),(390,844),(320,680)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,1100/w),has_touch=True)
  t.add_init_script("sessionStorage.setItem('ovas-intro-v4','1');sessionStorage.setItem('ovas-contact-ring-3','1')")
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark#/contact',wait_until='domcontentloaded')
  q=t.locator
  card=q('.light-card')
  card.wait_for(timeout=4000)
  assert q('.card-foil').count()==1
  assert not q('.foil-emblem').count()
  q('.contact-portrait').evaluate('e=>e.decode()')
  t.wait_for_timeout(550)
  qr=q('.light-print svg').inner_html()
  if w>500:card.hover(position={'x':165,'y':110})
  else:card.tap(position={'x':110,'y':90})
  t.wait_for_timeout(230)
  expect(card).to_have_attribute('data-shine','true')
  assert q('.light-card canvas').evaluate('e=>getComputedStyle(e).opacity==="1"')
  assert qr==q('.light-print svg').inner_html()
  t.screenshot(path=out/f'{w}.png')
  t.mouse.move(0,0)
  t.wait_for_timeout(850)
  assert card.get_attribute('data-shine')!='true'
  t.emulate_media(reduced_motion='reduce')
  t.wait_for_timeout(250)
  card.hover()
  assert card.evaluate("e=>getComputedStyle(e).transform==='none'")
  print(w,'passed',flush=True)
  t.close()
