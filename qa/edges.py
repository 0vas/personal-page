from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
out=Path(sys.argv[1]);out.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for w,h in [(1434,757),(1280,720),(390,844),(320,680),(768,1024),(1920,1080)]:
  t=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=min(1,1100/w),reduced_motion='reduce')
  t.goto('http://127.0.0.1:4186/?lang=es&theme=dark#/career',wait_until='domcontentloaded')
  q=t.locator
  q('.hit').first.wait_for()
  t.evaluate('document.fonts.ready')
  t.wait_for_timeout(250)
  for i in range(4):
   if i:q('.badge-pair').nth(i).evaluate('e=>e.scrollIntoView({block:"center"})')
   t.wait_for_timeout(350)
   assert q('.hit').nth(i*2).bounding_box()['x']<q('.hit').nth(i*2+1).bounding_box()['x']
   assert q('.badge-pair:not([inert]) .hit').count()==8
   assert q('.badge-pair > .wire').count()==4
   assert q('.screen').evaluate('e=>e.clientHeight===innerHeight')
   assert q('.wire').first.evaluate('e=>e.clientHeight<e.clientWidth/10')
   assert q('.badge-pair').evaluate_all("els=>els.every(e=>getComputedStyle(e).opacity==='1' && getComputedStyle(e).transform==='none')")
   for j in [2*i,2*i+1]:
    assert q('.card-place').nth(j).evaluate("""el=>{let r=el.getBoundingClientRect(),s=el.closest('.screen').getBoundingClientRect();return r.top>=document.querySelector(".chrome-top").getBoundingClientRect().bottom&&r.bottom<=document.querySelector(".chrome-bottom").getBoundingClientRect().top}"""),(w,i,j)
   if i in (0,2):t.screenshot(path=out/f'career-{w}-{i}.png')
  q('.cb-item').nth(4).click()
  q('.cd-view canvas').first.wait_for()
  for i in range(3):
   q('.cd-modes button').nth(i).click()
   q('.cd-view').focus()
   t.wait_for_timeout(350)
   t.screenshot(path=out/f'cd-{w}-{i}.png')
   assert q('.cd-view').evaluate('e=>getComputedStyle(e).outlineStyle==="none"')
  print(w,'ok',flush=True)
  t.close()
